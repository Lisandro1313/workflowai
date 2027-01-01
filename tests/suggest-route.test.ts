import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createRateLimiter } from '@/lib/rate-limit';

let POST: (request: Request) => Promise<Response>;

beforeEach(async () => {
  vi.stubEnv('AI_PROVIDER', '');
  vi.resetModules(); // each test starts with an unused rate limit
  ({ POST } = await import('@/app/api/suggest/route'));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const valid = { notes: 'Carlos tiene que llamar al proveedor', today: '2026-03-10' };

function send(body: unknown, contentType = 'application/json') {
  return POST(new Request('http://localhost/api/suggest', {
    method: 'POST',
    headers: { 'Content-Type': contentType },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }));
}

test('returns the suggested tasks and says which provider made them', async () => {
  const response = await send(valid);
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    provider: 'simulated',
    tasks: [{ title: 'Llamar al proveedor', assignedTo: 'Carlos Ruiz' }],
  });
});

test.each([
  ['broken JSON', '{', 400],
  ['missing fields', {}, 400],
  ['short notes', { ...valid, notes: '   hola   ' }, 400],
  ['long notes', { ...valid, notes: 'a'.repeat(4001) }, 400],
  ['a wrong date', { ...valid, today: '2026-02-30' }, 400],
  ['a huge body', { ...valid, notes: 'a'.repeat(30_000) }, 413],
])('rejects %s', async (_name, body, status) => {
  const response = await send(body);
  expect(response.status).toBe(status);
  expect((await response.json()).error).toBeTypeOf('string');
});

test('only accepts JSON', async () => {
  expect((await send(valid, 'text/plain')).status).toBe(415);
});

test('stops after 20 requests in a minute', async () => {
  for (let i = 0; i < 20; i += 1) expect((await send(valid)).status).toBe(200);
  const response = await send(valid);
  expect(response.status).toBe(429);
  expect(Number(response.headers.get('Retry-After'))).toBeGreaterThan(0);
});

test('hides the detail when the provider fails', async () => {
  vi.stubEnv('AI_PROVIDER', 'http');
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const response = await send(valid);
  expect(response.status).toBe(502);
  expect(await response.text()).not.toContain('AI_BASE_URL');
  expect(log).toHaveBeenCalledOnce();
});

test('the limit opens again when the window ends', () => {
  let time = 0;
  const secondsToWait = createRateLimiter(1, 60_000, () => time);
  expect(secondsToWait()).toBe(0);
  time = 15_000;
  expect(secondsToWait()).toBe(45);
  time = 60_000;
  expect(secondsToWait()).toBe(0);
});
