import { expect, test } from 'vitest';
import {
  addMeeting, addTasks, confirmMeeting, loadBoard, removeTask, sampleBoard,
  saveBoard, setTaskStatus, summaryByUser, upcomingMeetings,
} from '@/lib/board';

const today = '2026-03-10';
const input = {
  title: 'Llamar', description: '', assignedTo: 'Carlos Ruiz',
  priority: 'media' as const, category: 'General', deadline: today,
};

function memoryStore(initial: string | null = null) {
  let value = initial;
  return { getItem: () => value, setItem: (_key: string, next: string) => { value = next; } };
}

test('new tasks start as pending, first in the list', () => {
  const board = addTasks(sampleBoard(today), [input], 'Ana García');
  expect(board.tasks).toHaveLength(4);
  expect(board.tasks[0]).toMatchObject({ title: 'Llamar', status: 'pending', createdBy: 'Ana García' });
});

test('changes and removes only the chosen task', () => {
  const board = setTaskStatus(sampleBoard(today), 'sample-1', 'completed');
  expect(board.tasks.map((task) => task.status)).toEqual(['completed', 'in-progress', 'completed']);
  expect(removeTask(board, 'sample-1').tasks.map((task) => task.id)).toEqual(['sample-2', 'sample-3']);
});

test("the agenda includes today's meetings, hides past ones and sorts by time", () => {
  let board = { tasks: [], meetings: [] } as ReturnType<typeof sampleBoard>;
  for (const [date, time] of [['2026-03-09', '10:00'], [today, '15:00'], [today, '09:00']]) {
    board = addMeeting(board, { title: time, description: '', date, time, location: '' }, 'Ana García');
  }
  const upcoming = upcomingMeetings(board, today);
  expect(upcoming.map((meeting) => meeting.time)).toEqual(['09:00', '15:00']);
  expect(upcoming[0].location).toBe('Por definir');
});

test('confirms a meeting', () => {
  expect(confirmMeeting(sampleBoard(today), 'sample-5').meetings[1].status).toBe('confirmed');
});

test('counts the work of each person', () => {
  expect(summaryByUser(sampleBoard(today))[0]).toMatchObject({
    name: 'María González', assigned: 1, completed: 1, created: 2, meetings: 2,
  });
});

test('reads back what it saved', () => {
  const store = memoryStore();
  const board = addTasks(sampleBoard(today), [input], 'Ana García');
  expect(saveBoard(store, board)).toBe(true);
  expect(loadBoard(store, today)).toEqual(board);
});

test('falls back to the samples when the saved data is missing or damaged', () => {
  expect(loadBoard(memoryStore(), today)).toEqual(sampleBoard(today));
  expect(loadBoard(memoryStore('{broken'), today)).toEqual(sampleBoard(today));
  expect(loadBoard(memoryStore('{"tasks":[{"id":1}]}'), today)).toEqual(sampleBoard(today));
});

test('reports when the browser refuses to save', () => {
  const full = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
  expect(saveBoard(full, sampleBoard(today))).toBe(false);
});
