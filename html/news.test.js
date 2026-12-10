const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, 'news.js'), 'utf8');

async function renderNews(response) {
  const container = {
    textContent: '',
    replaceChildren(child) { this.child = child; }
  };
  const errors = [];
  const requests = [];
  const context = {
    document: {
      getElementById() { return container; },
      createElement(tag) {
        return { tag, children: [], appendChild(child) { this.children.push(child); } };
      }
    },
    fetch: async (url, options) => {
      requests.push({ url, cache: options.cache });
      return response;
    },
    console: { error: (...args) => errors.push(args) }
  };
  vm.runInNewContext(script, context);
  await new Promise(resolve => setImmediate(resolve));
  return { container, errors, requests };
}

test('displays announcements as text in their configured order', async () => {
  const { container, errors, requests } = await renderNews({
    ok: true,
    json: async () => ({ announcements: ['Meeting on Saturday', '<b>Field open</b>\nSunday'] })
  });
  assert.equal(container.child.tag, 'ul');
  assert.deepEqual(container.child.children.map(item => item.textContent),
    ['Meeting on Saturday', '<b>Field open</b>\nSunday']);
  assert.deepEqual(requests, [{ url: './news.json', cache: 'no-cache' }]);
  assert.equal(errors.length, 0);
});

test('shows an empty state when there are no announcements', async () => {
  const { container, errors } = await renderNews({
    ok: true,
    json: async () => ({ announcements: [] })
  });
  assert.equal(container.textContent, 'No breaking news at this time.');
  assert.equal(errors.length, 0);
});

test('reports unavailable or invalid news instead of displaying stale content', async () => {
  for (const response of [
    { ok: false, status: 404 },
    { ok: true, json: async () => ({ announcements: ['valid', ''] }) }
  ]) {
    const { container, errors } = await renderNews(response);
    assert.equal(container.textContent, 'Breaking news is temporarily unavailable.');
    assert.equal(errors.length, 1);
  }
});
