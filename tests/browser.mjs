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
    // Stub media responses to test the reveal independently of browser codecs.
    if (url.pathname.startsWith('/amulya/memories/')) return route.fulfill({status:204});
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
  await page.getByRole('heading',{name:/Nani Tulluri/}).waitFor();
  const surprise = button('Are U Amulya?');
  assert.equal(await surprise.count(), 0);
  const resources = () => page.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name));
  assert.ok(!(await resources()).some(url=>/amulya/i.test(url)));
  await button('6 Segregation of duties').click();
  await button('Block').click();
  await page.getByText(/Correct. A different person/).waitFor();
  await button('Next decision').click();
  await page.locator('#atlas h3').getByText('Authentication').waitFor();
  await page.goto('http://localhost/amulya/');
  await surprise.waitFor();
  await page.getByRole('link',{name:'Explore my work'}).click();
  assert.equal(new URL(page.url()).pathname, '/amulya/');
  assert.equal(new URL(page.url()).hash, '#projects');
  await page.getByRole('link',{name:'Back to top'}).click();
  const love = page.getByRole('dialog',{name:'I Love youuu!🫠❤️'});
  await surprise.click();
  await page.getByRole('button',{name:'No',exact:true}).click();
  const declined = page.getByRole('dialog',{name:'Sorry, you missed your chance!'});
  await declined.waitFor();
  assert.equal(await declined.locator('.love-rain').count(), 0);
  await declined.waitFor({state:'detached'});
  assert.ok(await focused(surprise));
  await surprise.click();
  await button('Yes').click();
  const proposalDate = page.getByLabel('Our proposal date');
  assert.equal(await page.locator('.love-memory, .love-rain').count(), 0);
  await proposalDate.fill('2023-01-25');
  await button('Verify date').click();
  await page.getByRole('alert').getByText('Only Amulya knows this one. Try again 💕').waitFor();
  assert.equal(await love.count(), 0);
  assert.ok(!(await resources()).some(url=>url.includes('/memories/')));
  await proposalDate.fill('2023-01-26');
  await button('Verify date').click();
  await love.waitFor();
  assert.equal(await love.locator("h2").textContent(), "I Love youuu!🫠❤️");
  assert.equal(await love.locator('.love-rain i').first().evaluate(el => el.getAnimations().length), 0);
  const album = page.locator('.love-dialog');
  assert.ok(await album.evaluate(el=>el.scrollWidth<=el.clientWidth));
  await button('Previous memory').click();
  await album.getByText('19 / 19').waitFor();
  await button('Next memory').click();
  await album.getByText('1 / 19').waitFor();
  await escape();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await surprise.click();
  await button('Yes').click();
  await proposalDate.fill('2023-01-26');
  await button('Verify date').click();
  await love.waitFor();
  assert.equal(await love.locator('.love-rain i').first().evaluate(el => el.getAnimations().length), 1);
  await love.locator('.love-memory video').waitFor({state:'attached'});
  assert.equal(await love.locator('.love-memory img').count(), 18);
  assert.equal(await love.locator('.love-memories').evaluate(el => getComputedStyle(el).zIndex), '3');
  await love.getByRole('button', {name:'Stop animation'}).click();
  assert.equal(await love.locator('.love-memories, .love-rain, video').count(), 0);
  assert.ok(await focused(love.getByRole('button', {name:'Close'})));
  await love.getByRole('button',{name:'Close'}).click();
  assert.ok(await focused(surprise));
  await page.emulateMedia({reducedMotion:'reduce'});

  assert.equal(await page.getByText('JSON API Lab', {exact:true}).count(), 0);
  await page.goto('http://localhost/');
  await page.getByRole('heading',{name:/Nani Tulluri/}).waitFor();
  assert.equal(await surprise.count(), 0);
  const fallback = await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}});
  try {
    await fallback.route('**/*', route => route.request().url() === 'http://localhost/'
      ? route.fulfill({path:resolve(root,'index.html')}) : route.abort());
    await fallback.goto('http://localhost/');
    const links = await fallback.locator('nav a').evaluateAll(items => items.map(a => a.href));
    const cards = await page.locator('.prj-actions').evaluateAll(items => items.map(item =>
      [...item.querySelectorAll('a')].map(a => a.href)));
    assert.equal(links.length, cards.length);
    for (const targets of cards) assert.ok(targets.some(url => links.includes(url)), targets.join(', '));
    assert.equal(await fallback.locator('a[download]').getAttribute('href'), 'assets/Nani-Tulluri-Resume.pdf');
    assert.ok(await fallback.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  } finally {
    await fallback.close();
  }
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
  const menu = button('Toggle navigation');
  await menu.click();
  await page.waitForSelector('#primary-nav a:focus');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.hamb:focus');
  await menu.click();
  await page.getByRole('link',{name:'Contact',exact:true}).click();
  await page.waitForSelector('#contact:focus');
  assert.equal(await menu.getAttribute('aria-expanded'),'false');
  await page.getByLabel('Your name').fill('   ');
  await page.getByLabel('Email address').fill('test@example.org');
  await page.getByLabel('Message',{exact:true}).fill('Example');
  await button('Open email draft').click();
  assert.ok(await page.locator('input[name=name]').evaluate(el=>el.validity.customError));
  await page.getByLabel('Your name').fill('Example');
  assert.ok(await page.locator('input[name=name]').evaluate(el=>el.validity.valid));

  const trigger = button(/Open command palette/);
  await trigger.click();
  const query = page.getByRole('textbox',{name:'Search commands'});
  await query.press('ArrowUp');
  await page.waitForSelector('.results button:last-child:focus');
  await page.keyboard.press('ArrowDown');
  assert.ok(await focused(query));
  await query.fill('access');
  await page.waitForFunction(() => document.querySelector('.results').scrollTop === 0);
  await query.fill('previousDepartment');
  await query.press('ArrowDown');
  await page.waitForSelector('.results button:focus');
  await page.keyboard.press('ArrowUp');
  assert.ok(await focused(query));
  await query.press('Enter');
  await page.waitForSelector('.note-reader[open]');
  await escape();
  assert.ok(await focused(trigger), 'Palette reader should return to the search button');
  const search = page.getByRole('searchbox');
  await search.fill('zzzzdoesnotexist');
  await button('Clear search and filters').click();
  assert.ok(await focused(search));
  assert.equal(await search.inputValue(),'');
  await button('Recruiter quick brief').click();
  await page.waitForSelector('#brief:focus');
  await button('Close brief').click();
  await page.waitForSelector('.brief-toggle:focus');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {configurable:true, value:{
      writeText: async text => { window.copiedText = text; }
    }});
  });
  await button('Copy email draft').click();
  await page.waitForFunction(() => window.copiedText?.includes('test@example.org'));
  await menu.click();
  await page.waitForSelector('#primary-nav a:focus');
  await page.keyboard.press('Control+k');
  await query.fill('resume');
  assert.match(await page.locator('.results button').first().innerText(), /Download Resume/);
  await escape();
  assert.ok(await focused(menu));
  await trigger.click();
  await query.fill('OpenCV');
  await query.press('Enter');
  await page.waitForSelector('.prj-dialog[open]');
  assert.equal(await page.locator('#architecture-name').textContent(), 'Driver Drowsiness Detection');
  await escape();
  assert.ok(await focused(trigger));
  await trigger.click();
  await query.fill('Go to Contact');
  await query.press('Enter');
  await page.waitForSelector('#contact:focus');
  await page.locator('.lab-options button').nth(1).click();
  await button('Reset simulation').click();
  const download = page.getByRole('link',{name:'Download JSON'});
  assert.equal(await download.count(), 0);
  for (const [index,event] of ['employee.joined','department.changed','contract.ended'].entries()) {
    await page.locator('.lab-options button').nth(index).click();
    await download.waitFor();
    const [file] = await Promise.all([page.waitForEvent('download'),download.click()]);
    const data = JSON.parse(await readFile(await file.path(),'utf8'));
    assert.equal(data.event, event);
    assert.equal(data.operations.length, 3);
    assert.deepEqual(data, JSON.parse(await page.locator('.lab-log pre').textContent()));
    await file.delete();
    await button('Reset simulation').click();
    assert.ok(await button('Reset simulation').isDisabled());
  }
  await page.getByRole('button',{name:'Orbit',exact:true}).click();
  for (const width of [320, 760, 1280]) {
    await page.setViewportSize({width, height:720});
    for (const category of await page.locator('.lab-categories button').all()) {
      await category.click();
      const labels = page.locator('.lab-orbit li');
      const count = await labels.count();
      assert.ok(count > 0);
      for (let i = 0; i < count; i++) {
        const fits = await labels.evaluateAll(items => {
          const box = items[0].closest('.lab-orbit').getBoundingClientRect();
          const rects = items.map(el => el.getBoundingClientRect());
          return rects.every((a,i) => a.left >= box.left && a.right <= box.right &&
            a.top >= box.top && a.bottom <= box.bottom && !rects.some((b,j) =>
              i !== j && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top));
        });
        assert.ok(fits, width + 'px, ' + await category.innerText() + ', rotation ' + i);
        await button('Rotate skill orbit right').click();
      }
    }
  }
  await page.goto('http://localhost/?source=test#notes/jml');
  await page.waitForSelector('.note-reader[open]');
  assert.equal(await page.locator('#reader-title').textContent(), notes[0].title);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {value:undefined}));
  await button('Copy note link').click();
  assert.equal(await page.getByLabel('Study note URL').inputValue(), 'http://localhost/#notes/jml');
  await page.locator('.review-questions summary').click();
  assert.deepEqual(await page.locator('.review-questions li').allTextContents(), notes[0].questions);
  await button('Next note').click();
  await page.getByRole('heading',{name:notes[1].title}).waitFor();
  assert.equal(new URL(page.url()).hash, '#notes/identity-accounts');
  await button('Previous note').click();
  await page.getByRole('heading',{name:notes[0].title}).waitFor();
  assert.ok(await button('Previous note').isDisabled());
  await page.goto('http://localhost/?source=test#notes/sod');
  await page.getByRole('heading',{name:notes[13].title}).waitFor();
  await escape();
  assert.equal(new URL(page.url()).hash, '#notes');
  await button(/Browse all/).click();
  await page.waitForSelector('.notes-row:nth-child(5):focus');
  await search.fill('#JDBC');
  const filtered = await rows.locator('strong').allTextContents();
  assert.ok(filtered.length > 1);
  await rows.first().click();
  for (const title of filtered.slice(1)) {
    await button('Next note').click();
    await page.getByRole('heading',{name:title,exact:true}).waitFor();
  }
  assert.ok(await button('Next note').isDisabled());
  await escape();
  assert.ok(await focused(rows.first()));
  await page.goto('http://localhost/?source=test#notes/nonexistent');
  await page.getByText(/Study note unavailable/).waitFor();
  assert.equal(new URL(page.url()).hash, '#notes');
  assert.equal(await page.locator('dialog[open]').count(), 0);
  assert.equal(await page.locator('.nt-play button').count(), 0);
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  for (const width of [320,375,430,768,1051,1280]) {
    await page.setViewportSize({width,height:680});
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll('html,.navrow,.lab-console,.lab-skill-box,.lab-controls,.lab-output')]
        .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className || el.tagName));
    assert.deepEqual(clipped, [], 'Overflow at 200% text and ' + width + 'px: ' + clipped);
    if (await menu.isVisible()) {
      await menu.click();
      await page.locator('#primary-nav a').last().focus();
      assert.ok(await page.locator('#primary-nav a').last().evaluate(el => el.getBoundingClientRect().bottom <= innerHeight));
      await page.keyboard.press('Escape');
    }
  }
  await page.evaluate(() => document.documentElement.style.removeProperty('font-size'));
  await page.emulateMedia({reducedMotion:'no-preference'});
  // A lazy chunk importing the unversioned entry mounts the application twice.
  if (await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')) &&
      await button('Play 3D').count()) {
    const entries = [];
    const watch = request => entries.push(new URL(request.url()).pathname);
    page.on('request', watch);
    await button('Play 3D').click();
    await page.waitForSelector('.nt-canvas canvas', {timeout:15000});
    await page.waitForFunction(() => !document.querySelector('.nt-play span').textContent);
    await button('Stop 3D').click();
    await page.locator('.nt-canvas').waitFor({state:'detached'});
    page.off('request', watch);
    assert.ok(!entries.includes('/assets/build/portfolio.js'));
  }
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'deviceMemory', {value:8});
    window.WebGL2RenderingContext ||= class {};
    const get = HTMLCanvasElement.prototype.getContext;
    window.glAttempts = 0;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === 'webgl2') { window.glAttempts++; return null; }
      return get.call(this, type, ...args);
    };
  });
  const chunks = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/assets/build/') && path.endsWith('.js')) chunks.push(path);
  });
  await page.goto('http://localhost/');
  await button('Play 3D').waitFor();
  assert.equal(await page.evaluate(() => window.glAttempts), 0);
  await button('Play 3D').click();
  await page.getByText('3D unavailable').waitFor();
  assert.equal(await page.evaluate(() => window.glAttempts), 1);
  assert.equal(chunks.length, 3);
  assert.equal(chunks[0], '/assets/build/portfolio.js');
  assert.match(chunks.find(path=>path.includes('/modal-')), /^\/assets\/build\/modal-[\w-]+\.js$/);
  assert.match(chunks.find(path=>path.includes('/react-')), /^\/assets\/build\/react-[\w-]+\.js$/);
  assert.ok(await page.locator('.nt-frame img').isVisible());
  assert.deepEqual(errors, []);
  console.log('Passed',notes.length,'study notes and',await cards.count(),'project dialogs.');
} finally {
  await browser.close();
}
