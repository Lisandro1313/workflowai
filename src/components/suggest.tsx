'use client';

import { useState, type FormEvent } from 'react';
import { formatDate } from '@/lib/dates';
import { MAX_NOTES_LENGTH, type TaskInput } from '@/lib/schemas';
import { PriorityBadge } from './priority-badge';
import { Button } from './ui/button';

const EXAMPLE = `Nos juntamos a repasar la semana.
Carlos tiene que confirmar la entrega en Zona Norte mañana, es urgente.
Ana: revisar las facturas antes del viernes.
Hay que armar el informe mensual, sin apuro.`;

type Result = { provider: 'simulated' | 'http'; tasks: TaskInput[] };
type Props = { today: string; onAdd: (tasks: TaskInput[]) => void };

/** The suggestions are only a draft: nothing reaches the board until a person confirms. */
export function Suggest({ today, onAdd }: Props) {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [selected, setSelected] = useState<number[]>([]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const response = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes, today }),
      });
      const data = await response.json();
      if (!response.ok) return setError(data.error);
      setResult(data);
      setSelected(data.tasks.map((_: TaskInput, index: number) => index));
    } catch {
      setError('No hay conexión con el servidor. Probá de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  const toggle = (index: number) =>
    setSelected((current) => (current.includes(index) ? current.filter((i) => i !== index) : [...current, index]));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold">De notas a tareas</h2>
        <p className="mt-1 text-muted">Pegá las notas de una reunión y elegí qué tareas pasan al tablero.</p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <form onSubmit={submit} className="panel">
          <label className="label">
            Notas de la reunión
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={MAX_NOTES_LENGTH}
              rows={9}
              className="field"
            />
          </label>
          <p className="mt-1 text-right text-xs tabular-nums text-muted">{notes.length} / {MAX_NOTES_LENGTH}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="submit" disabled={loading || notes.trim().length < 10}>
              {loading ? 'Analizando…' : 'Buscar tareas'}
            </Button>
            <Button variant="outline" onClick={() => setNotes(EXAMPLE)}>Usar un ejemplo</Button>
          </div>
        </form>

        <section aria-live="polite" className="panel">
          <h3 className="font-semibold">Tareas sugeridas</h3>
          {error && <p role="alert" className="error mt-3">{error}</p>}
          {loading && <p className="mt-3 text-muted">Analizando las notas…</p>}
          {!loading && !error && !result && <p className="mt-3 text-muted">Las sugerencias van a aparecer acá.</p>}
          {result?.tasks.length === 0 && (
            <p className="mt-3 text-muted">No encontré tareas. Probá con frases como “Ana tiene que…” o “Hay que…”.</p>
          )}
          {result && result.tasks.length > 0 && (
            <>
              <ul className="mt-2 divide-y">
                {result.tasks.map((task, index) => (
                  <li key={index}>
                    <label className="flex cursor-pointer gap-3 py-3">
                      <input
                        type="checkbox"
                        checked={selected.includes(index)}
                        onChange={() => toggle(index)}
                        className="mt-1 size-4 shrink-0 accent-brand"
                      />
                      <span className="min-w-0">
                        <span className="block font-medium">{task.title}</span>
                        <span className="my-1 block text-sm text-muted">
                          {task.assignedTo} · vence el {formatDate(task.deadline)} · {task.category}
                        </span>
                        <PriorityBadge priority={task.priority} />
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <Button
                className="mt-3"
                disabled={selected.length === 0}
                onClick={() => onAdd(result.tasks.filter((_, index) => selected.includes(index)))}
              >
                Agregar al tablero ({selected.length})
              </Button>
            </>
          )}
          {result?.provider === 'simulated' && (
            <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Modo simulado: las sugerencias salen de reglas simples, no de un modelo de IA.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
