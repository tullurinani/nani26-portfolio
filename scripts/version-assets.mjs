import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';

const index = new URL('../index.html', import.meta.url);
const original = await readFile(index, 'utf8');
let html = original;
for (const file of ['main.css','portfolio.js']) {
  const path = 'assets/build/' + file;
  const bytes = await readFile(new URL('../' + path, import.meta.url));
  const version = createHash('sha256').update(bytes).digest('hex').slice(0,12);
  const pattern = new RegExp(path.replace('.', '\\.') + '(?:\\?v=[\\w-]+)?(?=")', 'g');
  if (html.match(pattern)?.length !== 1) throw new Error('Expected one entry for ' + path);
  html = html.replace(pattern, path + '?v=' + version);
}
if (html !== original) await writeFile(index, html);

// Use the same portfolio assets and fallback links on the secondary page.
const secondary = html.replace('<head>', '<head>\n  <base href="/">\n  <meta name="robots" content="noindex,nofollow,noarchive">')
  .replace(/  <script>\s+if \(window.self[\s\S]*?<\/script>\n/, '');
await writeFile(new URL('../amulya/index.html', import.meta.url), secondary);
