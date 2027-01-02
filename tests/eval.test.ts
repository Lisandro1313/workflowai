import { expect, test } from 'vitest';
import heldOut from '../evals/held-out.json';
import notes from '../evals/meeting-notes.json';
import { evaluate, percent, type EvalSet } from '../evals/score';
import type { AiProvider } from '@/lib/ai/provider';
import { simulatedProvider } from '@/lib/ai/simulated';
import type { TaskInput } from '@/lib/schemas';

const task = (title: string, more: Partial<TaskInput> = {}): TaskInput => ({
  title, description: '', assignedTo: 'Ana García', priority: 'media', category: 'General', deadline: '2026-03-11', ...more,
});
const answering = (suggestTasks: AiProvider['suggestTasks']): AiProvider => ({ name: 'http', suggestTasks });
const set: EvalSet = {
  today: '2026-03-10',
  cases: [{ name: 'one', notes: 'x', tasks: [
    { find: 'informe', assignedTo: 'Ana García', deadline: '2026-03-11' },
    { find: 'banco', assignedTo: 'Carlos Ruiz' },
  ] }],
};

test('counts missed tasks, invented tasks and wrong fields', async () => {
  const report = await evaluate(answering(async () => [task('Mandar el INFORME', { deadline: '2026-03-12' }), task('Comprar café')]), set);
  expect(report).toMatchObject({
    precision: { right: 1, total: 2 }, recall: { right: 1, total: 2 },
    assignee: { right: 1, total: 1 }, deadline: { right: 0, total: 1 }, errors: 0,
  });
  expect(report.mistakes[0].problems).toHaveLength(3);
});

test('a provider that fails does not get a perfect score', async () => {
  const report = await evaluate(answering(async () => { throw new Error('down'); }), set);
  expect(report.errors).toBe(1);
  expect(percent(report.recall)).toBe(0);
});

test('one suggestion cannot count for two expected tasks', async () => {
  const report = await evaluate(answering(async () => [task('Llevar el informe al banco')]), set);
  expect(report.recall).toEqual({ right: 1, total: 2 });
});

// A change that makes the rules worse fails here.
test.each([
  ['meeting-notes', notes, 93, 85],
  ['held-out', heldOut, 91, 77],
])('the rules keep their score on %s', async (_name, file, precision, recall) => {
  const report = await evaluate(simulatedProvider, file as EvalSet);
  expect(percent(report.precision)).toBeGreaterThanOrEqual(precision);
  expect(percent(report.recall)).toBeGreaterThanOrEqual(recall);
});
