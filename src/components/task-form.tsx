'use client';

import { useState, type FormEvent } from 'react';
import { addDays } from '@/lib/dates';
import { ASSIGNEES, taskInputSchema, type TaskInput } from '@/lib/schemas';
import { Button } from './ui/button';

type Props = { today: string; onSave: (task: TaskInput) => void; onCancel: () => void };

export function TaskForm({ today, onSave, onCancel }: Props) {
  const [error, setError] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = taskInputSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (result.success) onSave(result.data);
    else setError(result.error.issues[0].message);
  }

  return (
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
        Responsable
        <select name="assignedTo" className="field">
          {ASSIGNEES.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="label">
        Prioridad
        <select name="priority" defaultValue="media" className="field">
          <option value="alta">Alta</option>
          <option value="media">Media</option>
          <option value="baja">Baja</option>
        </select>
      </label>
      <label className="label">
        Categoría
        <input name="category" defaultValue="General" maxLength={40} className="field" />
      </label>
      <label className="label">
        Vence
        <input name="deadline" type="date" defaultValue={addDays(today, 3)} className="field" />
      </label>
      {error && <p role="alert" className="error sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit">Guardar tarea</Button>
        <Button variant="outline" onClick={onCancel}>Cancelar</Button>
      </div>
    </form>
  );
}
