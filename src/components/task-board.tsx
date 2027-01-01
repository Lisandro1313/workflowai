'use client';

import { useState } from 'react';
import { formatDate } from '@/lib/dates';
import type { Task, TaskInput } from '@/lib/schemas';
import { PriorityBadge } from './priority-badge';
import { TaskForm } from './task-form';
import { Button } from './ui/button';

type Status = Task['status'];

// Each column says which moves its tasks allow.
const COLUMNS: { status: Status; title: string; border: string; moves: { label: string; to: Status }[] }[] = [
  {
    status: 'pending', title: 'Pendientes', border: 'border-t-amber-500',
    moves: [{ label: 'Iniciar', to: 'in-progress' }],
  },
  {
    status: 'in-progress', title: 'En progreso', border: 'border-t-sky-600',
    moves: [{ label: 'Completar', to: 'completed' }, { label: 'Pausar', to: 'pending' }],
  },
  {
    status: 'completed', title: 'Completadas', border: 'border-t-brand',
    moves: [{ label: 'Reabrir', to: 'in-progress' }],
  },
];

type Props = {
  tasks: Task[];
  today: string;
  onCreate: (task: TaskInput) => void;
  onMove: (id: string, status: Status) => void;
  onRemove: (id: string) => void;
};

export function TaskBoard({ tasks, today, onCreate, onMove, onRemove }: Props) {
  const [creating, setCreating] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Tareas</h2>
        {!creating && <Button onClick={() => setCreating(true)}>Nueva tarea</Button>}
      </div>

      {creating && (
        <TaskForm
          today={today}
          onCancel={() => setCreating(false)}
          onSave={(task) => {
            onCreate(task);
            setCreating(false);
          }}
        />
      )}

      <div className="grid items-start gap-5 md:grid-cols-3">
        {COLUMNS.map(({ status, title, border, moves }) => {
          const column = tasks.filter((task) => task.status === status);
          return (
            <section key={status} className={`rounded-lg border border-t-4 bg-white ${border}`}>
              <h3 className="px-4 py-3 font-semibold">
                {title} <span className="font-normal text-muted">({column.length})</span>
              </h3>
              {column.length === 0 && <p className="border-t px-4 py-4 text-sm text-muted">No hay tareas acá.</p>}
              <ul className="divide-y border-t">
                {column.map((task) => (
                  <li key={task.id} className="px-4 py-4">
                    <p className="font-medium">{task.title}</p>
                    {task.description && <p className="mt-1 text-sm text-muted">{task.description}</p>}
                    <p className="mt-2 text-sm">{task.assignedTo}</p>
                    <p className="text-sm text-muted">
                      {status !== 'completed' && task.deadline < today ? 'Venció el' : 'Vence el'}{' '}
                      {formatDate(task.deadline)} · {task.category}
                    </p>
                    {status !== 'completed' && <div className="mt-2"><PriorityBadge priority={task.priority} /></div>}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {moves.map((move) => (
                        <Button
                          key={move.to}
                          size="sm"
                          variant={move.to === 'completed' ? 'default' : 'outline'}
                          aria-label={`${move.label}: ${task.title}`}
                          onClick={() => onMove(task.id, move.to)}
                        >
                          {move.label}
                        </Button>
                      ))}
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Eliminar: ${task.title}`}
                        onClick={() => confirm(`¿Eliminar"${task.title}"?`) && onRemove(task.id)}
                      >
                        Eliminar
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
