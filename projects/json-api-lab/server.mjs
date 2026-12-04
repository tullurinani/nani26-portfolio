import { createServer } from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const databasePath = process.env.LAB_DB_PATH || './data/lab.sqlite';
mkdirSync(dirname(databasePath), { recursive: true });
const db = new DatabaseSync(databasePath);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    workspace TEXT NOT NULL,
    title TEXT NOT NULL,
    completed INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS tasks_workspace ON tasks (workspace, updated_at);
`);

const collection = '/api/tasks';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const week = 7 * 24 * 60 * 60 * 1000;
const columns = 'id, title, completed, updated_at';
const getTask = db.prepare(`SELECT ${columns} FROM tasks WHERE workspace = ? AND id = ? AND updated_at > ?`);
const listTasks = db.prepare(`SELECT ${columns} FROM tasks WHERE workspace = ? AND updated_at > ? ORDER BY updated_at DESC, id`);
const expireTasks = db.prepare('DELETE FROM tasks WHERE updated_at <= ?');
const insertTask = db.prepare(`
  INSERT INTO tasks (id, workspace, title, completed, updated_at)
  SELECT ?, ?, ?, ?, ?
  WHERE (SELECT count(*) FROM tasks WHERE workspace = ?) < 50
    AND (SELECT count(*) FROM tasks) < 10000
`);
const updateTask = db.prepare('UPDATE tasks SET title = ?, completed = ?, updated_at = ? WHERE workspace = ? AND id = ?');
const deleteTask = db.prepare('DELETE FROM tasks WHERE workspace = ? AND id = ? AND updated_at > ?');

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(response, status, data, headers = {}) {
  const body = data === undefined ? '' : JSON.stringify(data);
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(data === undefined ? {} : { 'Content-Length': Buffer.byteLength(body) }),
    ...headers,
  });
  response.end(body);
}

function serialize(task) {
  return {
    id: task.id,
    title: task.title,
    completed: Boolean(task.completed),
    updatedAt: new Date(task.updated_at).toISOString(),
  };
}

async function readTask(request, method) {
  if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new HttpError(415, 'Set Content-Type to application/json.');
  }

  // Keep the request stream available so the server can send a JSON 413 response.
  let size = 0;
  const chunks = [];
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 8192) {
      request.resume();
      throw new HttpError(413, 'The JSON body must be at most 8 KB.');
    }
    chunks.push(chunk);
  }

  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'Send valid JSON.');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).some(key => !['title', 'completed'].includes(key))) {
    throw new HttpError(400, 'Send a JSON object with title and completed fields.');
  }
  const hasTitle = Object.hasOwn(body, 'title');
  const hasCompleted = Object.hasOwn(body, 'completed');
  if (hasTitle && (typeof body.title !== 'string' || !body.title.trim() || body.title.trim().length > 120)) {
    throw new HttpError(400, 'Title must be a string of 1 to 120 characters.');
  }
  if (hasCompleted && typeof body.completed !== 'boolean') {
    throw new HttpError(400, 'Completed must be true or false.');
  }
  if ((method === 'POST' && !hasTitle) || (method === 'PUT' && (!hasTitle || !hasCompleted)) ||
      (method === 'PATCH' && !hasTitle && !hasCompleted)) {
    throw new HttpError(400, 'POST requires title, PUT requires both fields, and PATCH requires at least one field.');
  }
  if (hasTitle) body.title = body.title.trim();
  return body;
}

async function handle(request, response) {
  const path = new URL(request.url, 'http://localhost').pathname.replace(/\/$/, '') || '/';
  const { method } = request;
  const id = path.startsWith(collection + '/') ? path.slice(collection.length + 1) : '';
  const isInfo = path === '/' || path === '/health';
  const isCreate = path === '/create';
  const isCollection = path === collection;
  const isItem = uuid.test(id);
  let allow;
  if (isInfo) allow = 'GET, HEAD, OPTIONS';
  else if (isCreate) allow = 'POST, OPTIONS';
  else if (isCollection) allow = 'GET, HEAD, POST, OPTIONS';
  else if (isItem) allow = 'GET, HEAD, PUT, PATCH, DELETE, OPTIONS';
  else throw new HttpError(404, 'Route not found.');

  if (method === 'OPTIONS') return json(response, 204, undefined, { Allow: allow });
  if (!allow.split(', ').includes(method)) return json(response, 405, { error: 'Method not allowed.' }, { Allow: allow });
  if (path === '/health') return json(response, 200, { status: 'ok' });
  if (path === '/') {
    return json(response, 200, {
      name: 'Nani26 JSON API Lab',
      collection,
      create: '/create',
      authentication: 'Authorization: Bearer <your random UUID v4>',
    });
  }

  const token = /^Bearer (\S+)$/i.exec(request.headers.authorization || '')?.[1];
  if (!token || !uuid.test(token)) {
    return json(response, 401, { error: 'Send a random UUID v4 as a Bearer token.' }, { 'WWW-Authenticate': 'Bearer' });
  }
  const workspace = createHash('sha256').update(token.toLowerCase()).digest('hex');

  if (method === 'GET' || method === 'HEAD') {
    const cutoff = Date.now() - week;
    if (isCollection) return json(response, 200, { tasks: listTasks.all(workspace, cutoff).map(serialize) });
    const task = getTask.get(workspace, id, cutoff);
    if (!task) throw new HttpError(404, 'Task not found.');
    return json(response, 200, serialize(task));
  }

  if (method === 'DELETE') {
    if (!deleteTask.run(workspace, id, Date.now() - week).changes) throw new HttpError(404, 'Task not found.');
    return json(response, 204);
  }

  const body = await readTask(request, method);
  const now = Date.now();
  const cutoff = now - week;
  // All database operations below are synchronous, including the PATCH read and write.
  if (method === 'POST') {
    expireTasks.run(cutoff);
    const taskId = randomUUID();
    const added = insertTask.run(taskId, workspace, body.title, Number(body.completed ?? false), now, workspace);
    if (!added.changes) throw new HttpError(429, 'Storage limit reached. Delete an old task or try later.');
    return json(response, 201, serialize(getTask.get(workspace, taskId, cutoff)), { Location: collection + '/' + taskId });
  }

  const task = getTask.get(workspace, id, cutoff);
  if (!task) throw new HttpError(404, 'Task not found.');
  updateTask.run(body.title ?? task.title, Number(body.completed ?? task.completed), now, workspace, id);
  return json(response, 200, serialize(getTask.get(workspace, id, cutoff)));
}

const server = createServer({ requestTimeout: 15000, rejectNonStandardBodyWrites: false }, (request, response) => {
  handle(request, response).catch(error => {
    if (response.destroyed || response.headersSent) return;
    if (error instanceof HttpError) {
      json(response, error.status, { error: error.message });
    } else {
      console.error(error);
      json(response, 500, { error: 'Unexpected server error.' });
    }
  });
});

server.listen(Number(process.env.PORT || 8787), process.env.HOST || '127.0.0.1');
