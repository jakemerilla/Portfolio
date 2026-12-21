const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {once} = require('node:events');
const server = require('../server.js');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const pagesBase = new URL('https://example.org/Portfolio/');

function referencedFiles() {
  const files = new Set(['index.html']);
  const add = (reference, base) => {
    const url = new URL(reference, base);
    if (url.origin !== pagesBase.origin) return;
    assert.ok(url.pathname.startsWith(pagesBase.pathname), 'Outside the Pages path: ' + reference);
    files.add(decodeURIComponent(url.pathname.slice(pagesBase.pathname.length)));
  };
  for (const [, ref] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    if (!ref.startsWith('#')) add(ref, pagesBase);
  }
  for (const file of files) {
    if (!file.endsWith('.css')) continue;
    for (const [, ref] of read(file).matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      add(ref, new URL(file, pagesBase));
    }
  }
  for (const page of [1, 2, 3, 4]) files.add('ImportantFile/graphic-design/uts-comic/page-' + page + '.png');
  return files;
}

test('navigation links match the sections in order, with unique IDs', () => {
  const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  const links = Array.from(html.matchAll(/href="#([^"]+)"/g), match => match[1]);
  const sections = Array.from(html.matchAll(/<section id="([^"]+)"/g), match => match[1]);
  assert.ok(links.length);
  assert.deepEqual(links, sections);
});

test('asset paths resolve with exact case on GitHub Pages', () => {
  for (const file of referencedFiles()) {
    let directory = root;
    for (const part of file.split('/')) {
      assert.ok(fs.readdirSync(directory).includes(part), 'Missing or wrong case: ' + file);
      directory = path.join(directory, part);
    }
    assert.ok(fs.statSync(directory).isFile(), file);
  }
});

test('preview serves the portfolio and keeps local-only files out', async t => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  assert.equal(await (await fetch(base)).text(), html);
  for (const file of referencedFiles()) {
    const response = await fetch(base + file + '?v=1', {method: 'HEAD'});
    assert.equal(response.status, 200, file);
    if (file.endsWith('.css')) assert.match(response.headers.get('content-type'), /^text\/css/);
    if (file.endsWith('.js')) assert.match(response.headers.get('content-type'), /^text\/javascript/);
  }
  for (const file of ['server.js', 'data/schedule.json', 'tests/portfolio.test.cjs', '.git/config']) {
    assert.equal((await fetch(base + file, {method: 'HEAD'})).status, 404, file);
  }
});
