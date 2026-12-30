import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';

const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const origin = 'https://calco.test';

function worker(response = new Response()) {
  const handlers: Record<string, (event: object) => void> = {};
  const skipWaiting = vi.fn();
  const claim = vi.fn(async () => {});
  const self = {
    skipWaiting,
    clients: { claim },
    addEventListener(name: string, handler: (event: object) => void) {
      handlers[name] = handler;
    },
  };
  const fetch = vi.fn(async () => response);
  runInNewContext(source, { self, location: { origin }, fetch, URL, Headers, Response });

  function request(url: string, mode = 'cors', cache = 'default') {
    const respondWith = vi.fn<(result: Promise<Response>) => void>();
    handlers.fetch({ request: { url, mode, cache }, respondWith });
    return respondWith;
  }

  return { handlers, skipWaiting, claim, fetch, request };
}

it('skips waiting on install and waits for the clients to be claimed on activation', () => {
  const { handlers, skipWaiting, claim } = worker();
  handlers.install({});
  expect(skipWaiting).toHaveBeenCalledOnce();
  const waitUntil = vi.fn();
  handlers.activate({ waitUntil });
  expect(claim).toHaveBeenCalledOnce();
  expect(waitUntil).toHaveBeenCalledWith(claim.mock.results[0].value);
});

it.each([
  [origin + '/app.js', 'cors'],
  ['https://other.test/', 'navigate'],
])('adds isolation headers and preserves the response for %s', async (url, mode) => {
  const { request } = worker(new Response('chunk', {
    status: 206, statusText: 'Partial Content', headers: { 'Content-Type': 'audio/wav' },
  }));
  const respondWith = request(url, mode);
  expect(respondWith).toHaveBeenCalledOnce();
  const response = await respondWith.mock.calls[0][0];
  expect(response.headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
  expect(response.headers.get('Cross-Origin-Embedder-Policy')).toBe('credentialless');
  expect(response.headers.get('Content-Type')).toBe('audio/wav');
  expect(response.status).toBe(206);
  expect(response.statusText).toBe('Partial Content');
  expect(await response.text()).toBe('chunk');
});

it.each([
  ['https://other.test/app.js', 'default'],
  [origin + '/app.js', 'only-if-cached'],
])('leaves %s with cache mode %s to the browser', (url, cache) => {
  const { request, fetch } = worker();
  expect(request(url, 'cors', cache)).not.toHaveBeenCalled();
  expect(fetch).not.toHaveBeenCalled();
});

it('returns an opaque response unchanged', async () => {
  const opaque = { type: 'opaque', status: 0 };
  const { request } = worker(opaque as Response);
  const respondWith = request(origin + '/audio');
  expect(await respondWith.mock.calls[0][0]).toBe(opaque);
});
