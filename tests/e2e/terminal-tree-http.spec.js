import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { STRICT, collectErrors, events, mount, recordEvents } from './helpers.js';

const ESC = '\u001b';

test.describe('<vt-terminal>', () => {
  /** @type {string[]} */
  let errors;
  test.beforeEach(async ({ page }) => {
    errors = collectErrors(page);
    await page.goto(STRICT);
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('splits commands and output and renders ANSI styles', async ({ page }) => {
    await mount(
      page,
      'vt-terminal',
      { variant: 'full' },
      `$ npm test\n${ESC}[1;32mPASS${ESC}[0m all good\nloading 10%\rloading 100%\n$ echo done\ndone`,
    );
    const el = page.locator('#el');
    await expect(el.locator('[part~="command"]')).toHaveCount(2);
    await expect(el.locator('[part~="prompt"]').first()).toHaveText('$ ');
    await expect(el.locator('.fg-10.bold')).toHaveText('PASS');
    await expect(el.locator('[part~="output"]').first()).toContainText('loading 100%');
    await expect(el.locator('[part~="output"]').first()).not.toContainText('loading 10%');
    expect(await page.evaluate(() => document.getElementById('el').commands)).toEqual([
      'npm test',
      'echo done',
    ]);
  });

  test('copies a command without its prompt, and all commands from the header', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions are Chromium-only in Playwright');
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await mount(page, 'vt-terminal', { variant: 'full' }, 'ada@box:~$ ls -la\nfile\n$ pwd\n/home');
    const el = page.locator('#el');
    await el.locator('[part~="command"]').first().hover();
    await el.getByRole('button', { name: 'Copy command', exact: true }).first().click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('ls -la');
    await el.getByRole('button', { name: 'Copy commands' }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('ls -la\npwd');
  });

  test('collapses long output and search opens it', async ({ page }) => {
    const output = Array.from({ length: 30 }, (_, i) => `line ${i + 1}`).join('\n');
    await mount(
      page,
      'vt-terminal',
      { variant: 'full', 'collapse-output': '5' },
      `$ make\n${output}`,
    );
    const el = page.locator('#el');
    const more = el.getByRole('button', { name: 'Show 25 more lines' });
    await expect(more).toBeVisible();
    await expect(el.getByText('line 20', { exact: true })).toBeHidden();
    await el.getByRole('button', { name: 'Search' }).click();
    await el.getByRole('searchbox').fill('line 20');
    await expect(el.locator('mark.current')).toBeVisible();
  });

  test('typing replay ends with the full transcript', async ({ page }) => {
    await page.evaluate(() => {
      const el = document.createElement('vt-terminal');
      el.id = 'el';
      el.setAttribute('typing', '');
      el.setAttribute('typing-speed', '5');
      el.content = '$ echo hi\nhi';
      window.__ended = new Promise((resolve) => el.addEventListener('vt-typing-end', resolve));
      document.getElementById('root').replaceChildren(el);
    });
    await page.evaluate(() => window.__ended);
    const el = page.locator('#el');
    await expect(el.locator('.typing-hidden')).toHaveCount(0);
    await expect(el.locator('[part~="command-text"]')).toHaveText('echo hi');
  });

  test('only http(s) links are kept', async ({ page }) => {
    await mount(
      page,
      'vt-terminal',
      { prompt: 'none' },
      `${ESC}]8;;https://example.com${ESC}\\docs${ESC}]8;;${ESC}\\ ${ESC}]8;;javascript:alert(1)${ESC}\\bad${ESC}]8;;${ESC}\\`,
    );
    const links = page.locator('#el a');
    await expect(links).toHaveCount(1);
    await expect(links).toHaveAttribute('href', 'https://example.com');
    await expect(links).toHaveAttribute('rel', 'noopener noreferrer nofollow');
  });
});

test.describe('<vt-tree>', () => {
  /** @type {string[]} */
  let errors;
  test.beforeEach(async ({ page }) => {
    errors = collectErrors(page);
    await page.goto(STRICT);
  });
  test.afterEach(() => expect(errors).toEqual([]));

  const TREE = 'src/\n  lib/\n    util.js\n  app.js  # entry\nREADME.md\npackage.json';

  test('renders an ARIA tree with levels, notes and counts', async ({ page }) => {
    await mount(page, 'vt-tree', { variant: 'full' }, TREE);
    const el = page.locator('#el');
    await expect(el.getByRole('tree')).toBeVisible();
    await expect(el.getByRole('treeitem')).toHaveCount(6);
    await expect(el.getByRole('treeitem', { name: /util\.js/ })).toHaveAttribute('aria-level', '3');
    await expect(el.locator('[part~="note"]')).toHaveText('entry');
    await expect(el.locator('[part="badge"]')).toHaveText('2 folders, 4 files');
  });

  test('keyboard: arrows, open and close, type-ahead, select', async ({ page }) => {
    await mount(page, 'vt-tree', { variant: 'full' }, TREE);
    await recordEvents(page, ['vt-select', 'vt-toggle']);
    const el = page.locator('#el');
    const src = el.getByRole('treeitem', { name: /^src/ });
    await src.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(src).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('ArrowDown');
    await expect(el.getByRole('treeitem', { name: /README/ })).toBeFocused();
    await page.keyboard.press('p');
    await expect(el.getByRole('treeitem', { name: /package/ })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(el.locator('[part="path"] code')).toHaveText('package.json');
    const recorded = await events(page);
    expect(recorded[0]).toEqual({ type: 'vt-toggle', detail: { path: 'src', expanded: false } });
    expect(recorded.at(-1)).toMatchObject({
      type: 'vt-select',
      detail: { path: 'package.json', type: 'file' },
    });
  });

  test('search filters the tree to matches and their folders', async ({ page }) => {
    await mount(page, 'vt-tree', { variant: 'full' }, TREE);
    const el = page.locator('#el');
    await el.getByRole('button', { name: 'Search' }).click();
    await el.getByRole('searchbox').fill('util');
    await expect(el.getByRole('treeitem')).toHaveCount(3);
    await el.getByRole('searchbox').fill('');
    await expect(el.getByRole('treeitem')).toHaveCount(6);
  });

  test('href-template links files and refuses unsafe URLs', async ({ page }) => {
    await mount(
      page,
      'vt-tree',
      { 'href-template': 'https://github.com/ada/app/blob/main/{path}' },
      'src/\n  a b.js',
    );
    await expect(page.locator('#el a')).toHaveAttribute(
      'href',
      'https://github.com/ada/app/blob/main/src/a%20b.js',
    );
    await mount(page, 'vt-tree', { 'href-template': 'javascript:alert(1)//{path}' }, 'a.js');
    await expect(page.locator('#el a')).toHaveCount(0);
  });

  test('depth closes deeper folders and expand all opens them', async ({ page }) => {
    await mount(page, 'vt-tree', { variant: 'full', depth: '0' }, TREE);
    const el = page.locator('#el');
    await expect(el.getByRole('treeitem')).toHaveCount(3);
    await el.getByRole('button', { name: 'Expand all' }).click();
    await expect(el.getByRole('treeitem')).toHaveCount(6);
  });
});

test.describe('<vt-http>', () => {
  /** @type {string[]} */
  let errors;
  test.beforeEach(async ({ page }) => {
    errors = collectErrors(page);
    await page.goto(STRICT);
  });
  test.afterEach(() => expect(errors).toEqual([]));

  const RAW = [
    'POST /v1/tasks?api_key=demo_key_1234567890abcdef HTTP/1.1',
    'Host: api.example.com',
    'Content-Type: application/json',
    'Authorization: Bearer abcdefghijklmnopqrstuvwxyz',
    '',
    '{"title":"Docs","n":9007199254740993}',
    '',
    'HTTP/1.1 201 Created',
    'Content-Type: application/json',
    '',
    '{"id":981}',
  ].join('\n');

  test('shows method, URL, status and a formatted body', async ({ page }) => {
    await mount(page, 'vt-http', { variant: 'full' }, RAW);
    const el = page.locator('#el');
    await expect(el.locator('[part~="method"]')).toHaveText('POST');
    await expect(el.locator('[part~="status"]')).toHaveText('201 Created');
    await expect(el.locator('[part~="status"]')).toHaveAttribute('part', /status-2xx/);
    await expect(el.locator('[part~="request"] [part~="message-body"]')).toContainText(
      '"n": 9007199254740993',
    );
  });

  test('masks secrets until revealed, everywhere', async ({ page }) => {
    await mount(page, 'vt-http', { variant: 'full' }, RAW);
    const el = page.locator('#el');
    await expect(el.locator('[part~="url"]')).toContainText('api_key=••••••••');
    await el
      .getByRole('tab', { name: /Headers/ })
      .first()
      .click();
    await expect(el.getByRole('cell', { name: 'Bearer ••••••••wxyz' })).toBeVisible();
    await el.getByRole('tab', { name: 'Code' }).click();
    await expect(el.locator('[part~="snippet"]')).not.toContainText('abcdefghijklmnop');
    await el.getByRole('button', { name: 'Show secrets' }).click();
    await expect(el.locator('[part~="snippet"]')).toContainText('abcdefghijklmnopqrstuvwxyz');
  });

  test('writes the request for each language', async ({ page }) => {
    await mount(page, 'vt-http', { variant: 'full', view: 'code', 'mask-secrets': 'false' }, RAW);
    await recordEvents(page, ['vt-tab-change']);
    const el = page.locator('#el');
    const snippet = el.locator('[part~="snippet"]');
    await expect(snippet).toContainText("curl 'https://api.example.com/v1/tasks?api_key=");
    await el.getByRole('tab', { name: 'Python' }).click();
    await expect(snippet).toContainText('requests.post(');
    await expect(snippet).toContainText('"n": 9007199254740993');
    await el.getByRole('tab', { name: 'fetch' }).click();
    await expect(snippet).toContainText('await fetch(');
    expect((await events(page)).map((e) => e.detail.tab)).toEqual(['python', 'fetch']);
  });

  test('reads a curl command', async ({ page }) => {
    await mount(
      page,
      'vt-http',
      { variant: 'full' },
      "curl -X PATCH 'https://x.dev/items/7' -H 'Accept: application/json' --data-raw '{\"done\":true}'",
    );
    const el = page.locator('#el');
    await expect(el.locator('[part~="method"]')).toHaveText('PATCH');
    await expect(el.locator('[part~="url"]')).toHaveText('https://x.dev/items/7');
  });

  const PNG =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
  /** @param {object} response */
  const harEntry = (response) =>
    JSON.stringify({
      serverIPAddress: '192.0.2.10',
      _securityDetails: {
        protocol: 'TLS 1.3',
        subjectName: 'static.example.org',
        issuer: 'R11',
        validFrom: '2020-01-01T00:00:00Z',
        validTo: '2021-01-01T00:00:00Z',
      },
      request: { method: 'GET', url: 'https://static.example.org/a', headers: [] },
      response: { status: 200, headers: [], httpVersion: 'HTTP/2', bodySize: 70, ...response },
    });

  test('shows the connection: server IP, TLS and an expired certificate', async ({ page }) => {
    await mount(
      page,
      'vt-http',
      { variant: 'full' },
      harEntry({ content: { mimeType: 'text/css', size: 12, text: 'a{color:red}' } }),
    );
    const el = page.locator('#el');
    await expect(el.locator('[part~="response"] .meta')).toContainText('TLS 1.3');
    await el.getByRole('tab', { name: 'Connection' }).click();
    const table = el.locator('[part~="connection"]');
    await expect(table).toContainText('192.0.2.10');
    await expect(table).toContainText('static.example.org');
    await expect(table.locator('tr.expired')).toContainText('expired');
  });

  test('opens the certificate of the capture in vt-cert', async ({ page }) => {
    const pem = readFileSync(new URL('../unit/fixtures/cert/leaf.pem', import.meta.url), 'utf8');
    const entry = JSON.parse(harEntry({ content: { mimeType: 'text/css', size: 1, text: 'a' } }));
    entry._securityDetails.certificate = pem;
    await mount(page, 'vt-http', { variant: 'full' }, JSON.stringify(entry));
    const el = page.locator('#el');
    await el.getByRole('tab', { name: 'Connection' }).click();
    const button = el.getByRole('button', { name: 'Show the certificate' });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.click();
    await expect(el.getByRole('button', { name: 'Hide the certificate' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    const cert = el.locator('vt-cert');
    await expect(cert).toBeVisible();
    await expect
      .poll(() => cert.evaluate((node) => node.shadowRoot?.textContent ?? ''))
      .toContain('shop.example.com');
  });

  test('shows images and icons, and sums up other binary bodies', async ({ page }) => {
    await mount(
      page,
      'vt-http',
      { variant: 'full' },
      harEntry({ content: { mimeType: 'image/png', encoding: 'base64', text: PNG } }),
    );
    const img = page.locator('#el [part~="body-image"]');
    await expect(img).toHaveAttribute('src', `data:image/png;base64,${PNG}`);
    await expect.poll(() => img.evaluate((node) => node.naturalWidth)).toBe(1);

    await mount(
      page,
      'vt-http',
      { variant: 'full' },
      harEntry({ content: { mimeType: 'font/woff2', encoding: 'base64', text: 'd09GMgABAAA=' } }),
    );
    await expect(page.locator('#el [part~="response"]')).toContainText(
      'Binary content (font/woff2)',
    );
  });

  test('browses the entries of a HAR file', async ({ page }) => {
    const har = JSON.stringify({
      log: {
        entries: ['/', '/app.css', '/logo.png'].map((path) => ({
          request: { method: 'GET', url: `https://example.org${path}`, headers: [] },
          response: { status: 200, headers: [], content: { mimeType: 'text/plain' } },
        })),
      },
    });
    await mount(page, 'vt-http', { variant: 'full', entry: 'app.css' }, har);
    await recordEvents(page, ['vt-tab-change']);
    const el = page.locator('#el');
    const url = el.locator('[part~="url"]');
    await expect(url).toHaveText('https://example.org/app.css');
    await expect(el.locator('[part~="entries"]')).toContainText('2 of 3');
    await el.getByRole('button', { name: 'Next entry' }).click();
    await expect(url).toHaveText('https://example.org/logo.png');
    await expect(el.getByRole('button', { name: 'Next entry' })).toBeDisabled();
    await el.getByLabel('Entry', { exact: true }).selectOption('0');
    await expect(url).toHaveText('https://example.org/');
    expect((await events(page)).map((e) => e.detail.tab)).toEqual(['entry-2', 'entry-0']);
  });

  test('explains what is wrong with an unreadable message', async ({ page }) => {
    await mount(page, 'vt-http', {}, 'curl -s');
    await expect(page.locator('#el [part~="notice"]')).toContainText(
      'The curl command has no URL.',
    );
  });
});
