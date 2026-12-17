import test from 'node:test';
import assert from 'node:assert/strict';
import {notes} from '../ui/notes-data.js';
import {noteHash, parseNoteHash} from '../ui/NoteLinks.js';

test('each note has a unique bookmark that opens the same note', () => {
  for (const {id} of notes) {
    assert.match(noteHash(id), /^#notes\/[a-z0-9-]+$/);
    assert.equal(parseNoteHash(noteHash(id)), id);
  }
  assert.equal(parseNoteHash('#notes/jml'), 0);
  assert.equal(parseNoteHash('#notes/sod'), 13);
});

test('ordinary anchors and malformed bookmarks never open a reader', () => {
  for (const hash of ['', '#notes', '#notes/', '#notes/%', '#notes/jml/other', '#home']) {
    assert.equal(parseNoteHash(hash), null);
  }
});
