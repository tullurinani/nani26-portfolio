import {test} from 'node:test';
import assert from 'node:assert/strict';
import {notes, searchNotes} from '../ui/notes-data.js';

test('blank search keeps all notes in reading order', () => {
  assert.deepEqual(searchNotes('  '), notes);
});
test('combined tags require every selected tag and ignore case', () => {
  const matches = searchNotes('#saviynt #JmL');
  assert.ok(matches.length);
  assert.deepEqual(matches, notes.filter(n => n.tags.includes('Saviynt') && n.tags.includes('JML')));
});
test('exact titles rank first and note identifiers are unique', () => {
  assert.equal(new Set(notes.map(n => n.id)).size, notes.length);
  for (const note of notes) assert.equal(searchNotes(note.title)[0]?.id, note.id);
});
test('unknown topics and impossible tag combinations have no hits', () => {
  assert.deepEqual(searchNotes('zzunlistedword'), []);
  assert.deepEqual(searchNotes('#missingtag JDBC'), []);
});

test('search finds identifiers shown only in examples', () => {
  assert.ok(searchNotes('previousDepartment').some(n => n.snippet.includes('previousDepartment')));
  assert.ok(searchNotes('getConnection').some(n => n.snippet.includes('getConnection')));
});
test('short terms do not match fragments of longer words', () => {
  assert.deepEqual(searchNotes('dbc'), []);
});
