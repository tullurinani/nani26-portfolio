import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {notes} from '../ui/notes-data.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || undefined});
try {
  const page = await browser.newPage({viewport:{width:320,height:568}, reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://localhost') return route.abort();
    const file = resolve(root, '.' + url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep)) return route.abort();
    try {
      await readFile(file);
      await route.fulfill({path:file});
    } catch {
      errors.push('Missing ' + url.pathname);
      await route.fulfill({status:404, body:'Missing'});
    }
  });
  await page.goto('http://localhost/');
  const button = name => page.getByRole('button',{name});
  const focused = locator => locator.evaluate(el => el === document.activeElement);
  const escape = async () => {
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({state:'detached'});
  };
  await button(/Browse all/).click();
  const rows = page.locator('.notes-row');
  assert.equal(await rows.count(), notes.length);
  for (const [i,note] of notes.entries()) {
    const row = rows.nth(i);
    await row.click();
    await page.locator('.note-reader[open]').waitFor();
    assert.equal(await page.locator('#reader-title').textContent(), note.title);
    assert.equal(await page.locator('.note-reader code').textContent(), note.snippet);
    assert.ok(await page.locator('.note-reader').evaluate(el => el.scrollWidth <= el.clientWidth));
    if (i%2) await escape();
    else await button('Close study note').click();
    await page.locator('.note-reader').waitFor({state:'detached'});
    assert.ok(await focused(row), 'Reader should return focus to its opener');
  }
  const cards = page.locator('.prj-actions button');
  assert.ok(await cards.count());
  for (const card of await cards.all()) {
    await card.click();
    await page.locator('.prj-dialog[open]').waitFor();
    const last = page.locator('.prj-flow button').last();
    await last.click();
    assert.equal(await page.locator('.prj-stage strong').textContent(), await last.textContent());
    await escape();
    assert.ok(await focused(card));
  }
  assert.deepEqual(errors, []);
  console.log('Passed',notes.length,'study notes and',await cards.count(),'project dialogs.');
} finally {
  await browser.close();
}
