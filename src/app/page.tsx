'use client';

import { useState } from 'react';
import { Agenda } from '@/components/agenda';
import { Dashboard } from '@/components/dashboard';
import { ProfilePicker } from '@/components/profile-picker';
import { Reports } from '@/components/reports';
import { Suggest } from '@/components/suggest';
import { TaskBoard } from '@/components/task-board';
import { Button } from '@/components/ui/button';
import {
  addMeeting, addTasks, confirmMeeting, loadBoard, removeTask, sampleBoard, saveBoard, setTaskStatus,
} from '@/lib/board';
import { toIsoDate } from '@/lib/dates';
import type { Board, User } from '@/lib/schemas';

const SECTIONS = {
  dashboard: 'Resumen',
  tasks: 'Tareas',
  suggest: 'Notas',
  agenda: 'Agenda',
  reports: 'Reportes',
};
type Section = keyof typeof SECTIONS;

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [section, setSection] = useState<Section>('dashboard');
  const [board, setBoard] = useState<Board | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const today = toIsoDate(new Date());

  // localStorage only exists in the browser, so the board is read after picking a profile.
  function enter(picked: User) {
    setBoard(loadBoard(localStorage, today));
    setUser(picked);
  }

  function update(next: Board) {
    setBoard(next);
    setSaveFailed(!saveBoard(localStorage, next));
  }

  if (!user || !board) return <ProfilePicker onPick={enter} />;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10">
      <header className="flex items-center justify-between gap-4 py-4">
        <h1 className="text-xl font-bold tracking-tight">WorkflowAI</h1>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-right">
            {user.name}
            <span className="block text-muted">{user.role}</span>
          </span>
          <Button size="sm" variant="outline" onClick={() => setUser(null)}>Cambiar</Button>
        </div>
      </header>

      <nav aria-label="Secciones" className="mb-6 flex flex-wrap gap-x-5 border-b">
        {(Object.keys(SECTIONS) as Section[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-current={section === id ? 'page' : undefined}
            onClick={() => setSection(id)}
            className="-mb-px min-h-11 border-b-2 border-transparent text-sm font-medium text-muted hover:text-ink aria-[current]:border-brand aria-[current]:text-brand"
          >
            {SECTIONS[id]}
          </button>
        ))}
      </nav>

      {saveFailed && (
        <p role="alert" className="error mb-5">
          Este navegador no deja guardar datos: los cambios se pierden al cerrar la página.
        </p>
      )}

      <main>
        {section === 'dashboard' && <Dashboard board={board} user={user} today={today} />}
        {section === 'tasks' && (
          <TaskBoard
            tasks={board.tasks}
            today={today}
            onCreate={(task) => update(addTasks(board, [task], user.name))}
            onMove={(id, status) => update(setTaskStatus(board, id, status))}
            onRemove={(id) => update(removeTask(board, id))}
          />
        )}
        {section === 'suggest' && (
          <Suggest
            today={today}
            onAdd={(tasks) => {
              update(addTasks(board, tasks, user.name));
              setSection('tasks');
            }}
          />
        )}
        {section === 'agenda' && (
          <Agenda
            board={board}
            today={today}
            onCreate={(meeting) => update(addMeeting(board, meeting, user.name))}
            onConfirm={(id) => update(confirmMeeting(board, id))}
          />
        )}
        {section === 'reports' && <Reports board={board} />}
      </main>

      <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm text-muted">
        <p>Demostración: los datos se guardan solo en este navegador.</p>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => confirm('¿Borrar tus cambios y volver a los datos de ejemplo?') && update(sampleBoard(today))}
        >
          Volver a los datos de ejemplo
        </Button>
      </footer>
    </div>
  );
}
