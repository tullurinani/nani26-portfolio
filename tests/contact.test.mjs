import test from 'node:test';
import assert from 'node:assert/strict';
import {contactDraft} from '../ui/contact.js';

test('email drafts preserve special characters and keep message text out of headers', () => {
  const draft = contactDraft('test@example.org', {
    name:' Nani & José\nTeam ', email:'a+b@example.org', message:'  A? #1 &bcc=x\n100% ✓  '
  });
  const url = new URL(draft.href);
  assert.deepEqual([...url.searchParams.keys()], ['subject', 'body']);
  assert.equal(url.searchParams.get('subject'), 'Portfolio enquiry from Nani & José Team');
  assert.equal(url.searchParams.get('body'), 'A? #1 &bcc=x\r\n100% ✓\r\n\r\nNani & José Team\r\na+b@example.org');
  assert.ok(draft.text.endsWith(url.searchParams.get('body')));
});
