'use client';

import { useState, type FormEvent } from 'react';
import { upcomingMeetings } from '@/lib/board';
import { formatDate } from '@/lib/dates';
import { meetingInputSchema, type Board, type MeetingInput } from '@/lib/schemas';
import { Button } from './ui/button';

type Props = {
  board: Board;
  today: string;
  onCreate: (meeting: MeetingInput) => void;
  onConfirm: (id: string) => void;
};

export function Agenda({ board, today, onCreate, onConfirm }: Props) {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const meetings = upcomingMeetings(board, today);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = meetingInputSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!result.success) return setError(result.error.issues[0].message);
    if (result.data.date < today) return setError('La fecha ya pasó.');
    onCreate(result.data);
    close();
  }

  function close() {
    setCreating(false);
    setError('');
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Agenda</h2>
        {!creating && <Button onClick={() => setCreating(true)}>Nueva reunión</Button>}
      </div>

      {creating && (
        <form onSubmit={submit} noValidate className="panel grid gap-4 sm:grid-cols-2">
          <label className="label sm:col-span-2">
            Título
            <input name="title" maxLength={120} autoFocus className="field" />
          </label>
          <label className="label sm:col-span-2">
            Descripción (opcional)
            <textarea name="description" maxLength={500} rows={2} className="field" />
          </label>
          <label className="label">
            Fecha
            <input name="date" type="date" min={today} defaultValue={today} className="field" />
          </label>
          <label className="label">
            Hora
            <input name="time" type="time" defaultValue="10:00" className="field" />
          </label>
          <label className="label sm:col-span-2">
            Lugar (opcional)
            <input name="location" maxLength={120} className="field" />
          </label>
          {error && <p role="alert" className="error sm:col-span-2">{error}</p>}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit">Guardar reunión</Button>
            <Button variant="outline" onClick={close}>Cancelar</Button>
          </div>
        </form>
      )}

      <section className="panel">
        <h3 className="font-semibold">Próximas reuniones</h3>
        {meetings.length === 0 && <p className="mt-3 text-muted">No hay reuniones programadas.</p>}
        <ul className="divide-y">
          {meetings.map((meeting) => (
            <li key={meeting.id} className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[9rem_1fr_auto]">
              <p className="font-medium">
                {formatDate(meeting.date)}
                <span className="block text-sm font-normal text-muted">{meeting.time} · {meeting.duration} min</span>
              </p>
              <div className="min-w-0">
                <p className="font-medium">{meeting.title}</p>
                {meeting.description && <p className="text-sm text-muted">{meeting.description}</p>}
                <p className="text-sm text-muted">{meeting.location} · {meeting.attendees.join(', ')}</p>
              </div>
              {meeting.status === 'confirmed' ? (
                <p className="text-sm font-medium text-brand">Confirmada</p>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="self-start justify-self-start"
                  aria-label={`Confirmar: ${meeting.title}`}
                  onClick={() => onConfirm(meeting.id)}
                >
                  Confirmar
                </Button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
