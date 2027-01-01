import { upcomingMeetings } from '@/lib/board';
import { formatDate } from '@/lib/dates';
import type { Board, User } from '@/lib/schemas';
import { PriorityBadge } from './priority-badge';

export function Dashboard({ board, user, today }: { board: Board; user: User; today: string }) {
  const myTasks = board.tasks
    .filter((task) => task.assignedTo === user.name && task.status !== 'completed')
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  const meetings = upcomingMeetings(board, today);
  const myMeetings = meetings.filter((meeting) => meeting.attendees.includes(user.name));
  const count = (status: string) => board.tasks.filter((task) => task.status === status).length;

  const totals = [
    ['Mis tareas abiertas', myTasks.length],
    ['Pendientes del equipo', count('pending')],
    ['Completadas del equipo', count('completed')],
    ['Próximas reuniones', meetings.length],
  ] as const;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Resumen</h2>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-line lg:grid-cols-4">
        {totals.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end bg-white p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-3xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel">
          <h3 className="font-semibold">Lo que tengo que hacer</h3>
          {myTasks.length === 0 && <p className="mt-3 text-muted">No tenés tareas abiertas.</p>}
          <ul className="divide-y">
            {myTasks.slice(0, 5).map((task) => (
              <li key={task.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium">{task.title}</p>
                  <p className={`text-sm ${task.deadline < today ? 'font-medium text-red-800' : 'text-muted'}`}>
                    {task.deadline < today ? 'Venció el' : 'Vence el'} {formatDate(task.deadline)}
                  </p>
                </div>
                <PriorityBadge priority={task.priority} />
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <h3 className="font-semibold">Mis próximas reuniones</h3>
          {myMeetings.length === 0 && <p className="mt-3 text-muted">No tenés reuniones programadas.</p>}
          <ul className="divide-y">
            {myMeetings.slice(0, 5).map((meeting) => (
              <li key={meeting.id} className="py-3">
                <p className="font-medium">{meeting.title}</p>
                <p className="text-sm text-muted">
                  {formatDate(meeting.date)}, {meeting.time} · {meeting.location}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
