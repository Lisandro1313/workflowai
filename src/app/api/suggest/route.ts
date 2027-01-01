import { NextResponse } from 'next/server';
import { getProvider } from '@/lib/ai/provider';
import { createRateLimiter } from '@/lib/rate-limit';
import { readBody } from '@/lib/read-body';
import { suggestRequestSchema } from '@/lib/schemas';

const MAX_BODY_BYTES = 20_000;
const secondsToWait = createRateLimiter(20, 60_000);

const fail = (status: number, error: string, headers?: HeadersInit) =>
  NextResponse.json({ error }, { status, headers });

/** Turns meeting notes into suggested tasks. It stores nothing. */
export async function POST(request: Request) {
  // Asking for JSON also stops plain HTML forms on other sites from calling this.
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return fail(415, 'El pedido tiene que ser JSON.');
  }

  const body = await readBody(request, MAX_BODY_BYTES);
  if (body === null) return fail(413, 'El texto es demasiado largo.');

  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return fail(400, 'El pedido no es JSON válido.');
  }

  const parsed = suggestRequestSchema.safeParse(json);
  if (!parsed.success) return fail(400, parsed.error.issues[0].message);

  const wait = secondsToWait();
  if (wait > 0) {
    return fail(429, `Hay muchos pedidos. Probá de nuevo en ${wait} segundos.`, { 'Retry-After': String(wait) });
  }

  try {
    const provider = getProvider();
    return NextResponse.json({ provider: provider.name, tasks: await provider.suggestTasks(parsed.data) });
  } catch (error) {
    // Only our own errors are logged in full: a parsing error can quote the notes.
    const { name, message } = error as Error;
    console.error('suggest failed:', name === 'Error' ? message : name);
    return fail(502, 'No se pudo analizar el texto. Probá de nuevo en un rato.');
  }
}
