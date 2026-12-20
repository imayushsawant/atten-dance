import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../scripts/service-worker.js', import.meta.url), 'utf8');
const origin = 'https://example.test';
const offline = new Response('<h1>Offline</h1>');
const calculator = new Response('<h1>Attendance calculator</h1>');

function worker(fetch) {
  const handlers = new Map();
  const cached = new Map([
    ['/offline.html', offline],
    ['/attendance-calculator/index.html', calculator],
  ]);
  let activatesEarly = 0;
  runInNewContext(source, {
    CACHE_NAME: 'atten-dance-static-test',
    STATIC_URLS: [...cached.keys()],
    PUBLIC_PAGES: { '/attendance-calculator': '/attendance-calculator/index.html' },
    Response,
    URL,
    fetch,
    caches: { open: async () => ({ match: async path => cached.get(path) }) },
    self: {
      location: { origin },
      addEventListener(type, handler) { handlers.set(type, handler); },
      async skipWaiting() { activatesEarly++; },
    },
  });
  return {
    request(path, { method = 'GET', mode = 'navigate' } = {}) {
      let handled;
      handlers.get('fetch')({
        request: { method, mode, url: new URL(path, origin).href },
        respondWith(value) { handled = value; },
      });
      return handled;
    },
    async message(type) {
      let done;
      handlers.get('message')({ data: { type }, waitUntil(value) { done = value; } });
      await done;
      return activatesEarly;
    },
  };
}

test('the worker leaves attendance, authentication, writes and cross-origin requests alone', () => {
  const sw = worker(() => assert.fail('Worker handled an excluded request'));
  assert.equal(sw.request('/api/attendance'), undefined);
  assert.equal(sw.request('/api/auth/get-session', { mode: 'cors' }), undefined);
  assert.equal(sw.request('/dashboard', { method: 'POST' }), undefined);
  assert.equal(sw.request('https://other.example/assets/app.js', { mode: 'cors' }), undefined);
});

test('the worker uses network navigation and falls back to public content or the offline page', async () => {
  const serverError = new Response('Unavailable', { status: 503 });
  const online = worker(async () => serverError);
  assert.equal(await online.request('/dashboard'), serverError);

  const disconnected = worker(async () => { throw new TypeError('Offline'); });
  assert.equal(await disconnected.request('/dashboard?date=2026-12-20'), offline);
  assert.equal(await disconnected.request('/attendance-calculator/'), calculator);
});

test('a waiting worker activates early only when the app requests the update', async () => {
  const sw = worker(() => assert.fail('Unexpected request'));
  assert.equal(await sw.message('OTHER'), 0);
  assert.equal(await sw.message('APPLY_UPDATE'), 1);
});
