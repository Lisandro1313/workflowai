import { expect, test } from 'vitest';
import { simulatedProvider } from '@/lib/ai/simulated';
import { taskInputSchema } from '@/lib/schemas';

const today = '2026-03-10'; // Tuesday
const suggest = (notes: string) => simulatedProvider.suggestTasks({ notes, today });

test('finds the tasks and skips the rest of the conversation', async () => {
  const tasks = await suggest(
    'Estuvimos hablando del clima. Carlos tiene que confirmar la entrega mañana. Ana: revisar las facturas antes del viernes, es urgente.\n- Armar el informe, sin apuro',
  );
  expect(tasks).toMatchObject([
    { title: 'Confirmar la entrega mañana', assignedTo: 'Carlos Ruiz', category: 'Entrega', deadline: '2026-03-11', priority: 'media' },
    { assignedTo: 'Ana García', category: 'Administración', deadline: '2026-03-13', priority: 'alta' },
    { assignedTo: 'Sin asignar', category: 'Reportes', deadline: '2026-03-13', priority: 'baja' },
  ]);
  for (const task of tasks) expect(taskInputSchema.safeParse(task).success).toBe(true);
});

test.each([
  ['Llamar hoy', '2026-03-10'],
  ['Llamar pasado mañana', '2026-03-12'],
  ['Llamar el martes', '2026-03-17'],
  ['Llamar el martes a la mañana', '2026-03-17'],
  ['Llamar el 25/3', '2026-03-25'],
  ['Llamar el 5/1', '2027-01-05'],
  ['Llamar el 31/2', '2026-03-13'],
  ['Llamar al proveedor', '2026-03-13'],
  ['Llamar el 15 de abril', '2026-04-15'],
  ['Llamar en dos semanas', '2026-03-24'],
  ['Llamar en 5 días', '2026-03-15'],
])('%s -> %s', async (notes, deadline) => {
  expect((await suggest(notes))[0].deadline).toBe(deadline);
});

test('returns nothing when there are no tasks, and never more than ten', async () => {
  expect(await suggest('Fue una reunión corta y tranquila.')).toEqual([]);
  expect(await suggest('- Llamar\n'.repeat(30))).toHaveLength(10);
});

test('understands orders, but not decisions against doing something', async () => {
  expect(await suggest('Ana, mandá el informe. No hay que imprimir nada. Ana, quizás otro día.')).toMatchObject([
    { assignedTo: 'Ana García', description: 'Ana, mandá el informe.' },
  ]);
});
