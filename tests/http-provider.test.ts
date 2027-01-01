import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, expect, test } from 'vitest';
import { getProvider } from '@/lib/ai/provider';

// A local server plays the part of the real model, so no test needs a key.
let server: Server | undefined;
afterEach(() => server?.close());

const task = {
  title: 'Llamar', description: '', assignedTo: 'Carlos Ruiz',
  priority: 'alta', category: 'General', deadline: '2026-03-12',
};

async function providerThatAnswers(status: number, content: string) {
  const received: { authorization?: string; body: string } = { body: '' };
  server = createServer((req, res) => {
    received.authorization = req.headers.authorization;
    req.on('data', (chunk) => { received.body += chunk; });
    req.on('end', () => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ choices: [{ message: { content } }] }));
    });
  });
  await new Promise<void>((resolve) => { server!.listen(0, '127.0.0.1', resolve); });
  const { port } = server.address() as AddressInfo;
  const provider = getProvider({
    AI_PROVIDER: 'http', AI_BASE_URL: `http://127.0.0.1:${port}/v1/`, AI_MODEL: 'test', AI_API_KEY: 'fake',
  });
  return { provider, received };
}

const request = { notes: 'Carlos llama al proveedor', today: '2026-03-10' };

test('sends the notes and returns the valid tasks', async () => {
  const { provider, received } = await providerThatAnswers(200, JSON.stringify({ tasks: [task] }));
  expect(await provider.suggestTasks(request)).toEqual([task]);
  expect(received.authorization).toBe('Bearer fake');
  expect(JSON.parse(received.body).messages[1].content).toBe(request.notes);
});

test('leaves the task unassigned when the model invents a person', async () => {
  const { provider } = await providerThatAnswers(200, JSON.stringify({ tasks: [{ ...task, assignedTo: 'Pepe' }] }));
  expect((await provider.suggestTasks(request))[0].assignedTo).toBe('Sin asignar');
});

test.each([
  ['an error status', 500, '{}'],
  ['text that is not JSON', 200, 'Claro, acá van las tareas'],
  ['a task with an impossible date', 200, JSON.stringify({ tasks: [{ ...task, deadline: '2026-02-30' }] })],
])('fails on %s', async (_name, status, content) => {
  const { provider } = await providerThatAnswers(status, content);
  await expect(provider.suggestTasks(request)).rejects.toThrow();
});

test('is simulated by default and refuses an incomplete setup', () => {
  expect(getProvider({}).name).toBe('simulated');
  expect(() => getProvider({ AI_PROVIDER: 'http' })).toThrow('AI_BASE_URL');
  expect(() => getProvider({ AI_PROVIDER: 'other' })).toThrow('Unknown');
});
