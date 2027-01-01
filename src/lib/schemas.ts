import { z } from 'zod';
import { isIsoDate } from './dates';

export const TEAM = [
  { id: 1, name: 'María González', role: 'Coordinación' },
  { id: 2, name: 'Carlos Ruiz', role: 'Operaciones' },
  { id: 3, name: 'Ana García', role: 'Administración' },
] as const;

export type User = (typeof TEAM)[number];

export const UNASSIGNED = 'Sin asignar';
export const ASSIGNEES: string[] = [...TEAM.map((user) => user.name), UNASSIGNED];

export const MAX_NOTES_LENGTH = 4000;
export const MAX_SUGGESTIONS = 10;

const isoDate = z.string().refine(isIsoDate, 'La fecha no es válida.');
const requiredText = (max: number, message: string) => z.string().trim().min(1, message).max(max);

/** The fields a person fills in, or the AI suggests. */
export const taskInputSchema = z.object({
  title: requiredText(120, 'Escribí un título.'),
  description: z.string().trim().max(500),
  assignedTo: z.string().refine((name) => ASSIGNEES.includes(name), 'Esa persona no está en el equipo.'),
  priority: z.enum(['alta', 'media', 'baja']),
  category: requiredText(40, 'Escribí una categoría.'),
  deadline: isoDate,
});

export const taskSchema = taskInputSchema.extend({
  id: z.string(),
  createdBy: z.string(),
  status: z.enum(['pending', 'in-progress', 'completed']),
});

export const meetingInputSchema = z.object({
  title: requiredText(120, 'Escribí un título.'),
  description: z.string().trim().max(500),
  date: isoDate,
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'La hora no es válida.'),
  location: z.string().trim().max(120),
});

export const meetingSchema = meetingInputSchema.extend({
  id: z.string(),
  duration: z.number(),
  attendees: z.array(z.string()),
  createdBy: z.string(),
  status: z.enum(['confirmed', 'pending']),
});

export const boardSchema = z.object({
  tasks: z.array(taskSchema),
  meetings: z.array(meetingSchema),
});

/** What the browser sends to POST /api/suggest. */
export const suggestRequestSchema = z.object({
  notes: z
    .string()
    .trim()
    .min(10, 'Escribí al menos 10 caracteres.')
    .max(MAX_NOTES_LENGTH, `El texto puede tener hasta ${MAX_NOTES_LENGTH} caracteres.`),
  today: isoDate,
});

export type TaskInput = z.infer<typeof taskInputSchema>;
export type Task = z.infer<typeof taskSchema>;
export type MeetingInput = z.infer<typeof meetingInputSchema>;
export type Meeting = z.infer<typeof meetingSchema>;
export type Board = z.infer<typeof boardSchema>;
export type SuggestRequest = z.infer<typeof suggestRequestSchema>;
