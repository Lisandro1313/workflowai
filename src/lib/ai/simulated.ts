import { addDays, isIsoDate } from '../dates';
import { MAX_SUGGESTIONS, TEAM, UNASSIGNED, type TaskInput } from '../schemas';
import type { AiProvider } from './provider';

// No AI here: plain text rules that always give the same answer for the same notes.

const BULLET = /^\s*(?:[-*•]|\d+[.)])\s+/;
const NAMES = TEAM.map((user) => user.name.split(' ')[0]).join('|');
// "Carlos tiene que llamar" -> "llamar", "Ana: revisar" -> "revisar"
const LEAD_IN = new RegExp(
  `^(?:urgente:?\\s+)?(?:(?:${NAMES})(?::|,)?\\s+)?(?:(?:hay|tiene|tienen|tenemos) que|debe|deben|debemos|necesitamos|va a|falta)?\\s*`,
  'i',
);
const OBLIGATION = /\b(hay que|tiene que|tienen que|tenemos que|debe|deben|debemos|necesitamos|va a|falta)\b/;
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

/** Lower case and no accents, so "Mañana" and "manana" match. */
const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

function findDeadline(text: string, today: string): string {
  const date = text.match(/\b(\d{1,2})\/(\d{1,2})\b/);
  if (date) {
    const monthAndDay = `${date[2].padStart(2, '0')}-${date[1].padStart(2, '0')}`;
    const year = Number(today.slice(0, 4));
    const thisYear = `${year}-${monthAndDay}`;
    const candidate = thisYear >= today ? thisYear : `${year + 1}-${monthAndDay}`;
    if (isIsoDate(candidate)) return candidate;
  }
  if (/\bhoy\b/.test(text)) return today;
  if (/\bpasado manana\b/.test(text)) return addDays(today, 2);
  // "a la mañana" means "in the morning", not "tomorrow".
  if (/(?<!\b(?:la|esta) )\bmanana\b/.test(text)) return addDays(today, 1);

  const weekday = WEEKDAYS.findIndex((day) => new RegExp(`\\b${day}\\b`).test(text));
  if (weekday >= 0) {
    const current = new Date(`${today}T00:00:00Z`).getUTCDay();
    return addDays(today, (weekday - current + 7) % 7 || 7);
  }
  return addDays(today, 3);
}

function findPriority(text: string): TaskInput['priority'] {
  if (/\b(urgente|cuanto antes|hoy|importante)\b/.test(text)) return 'alta';
  if (/\b(sin apuro|cuando se pueda|mas adelante)\b/.test(text)) return 'baja';
  return 'media';
}

function findCategory(text: string): string {
  if (/\b(entreg|envi|repart)/.test(text)) return 'Entrega';
  if (/\b(reporte|informe|estadistic)/.test(text)) return 'Reportes';
  if (/\b(factura|pago|pagar|presupuesto|base de datos|contacto)/.test(text)) return 'Administración';
  return 'General';
}

function findAssignee(text: string): string {
  const user = TEAM.find(({ name }) => new RegExp(`\\b${normalize(name.split(' ')[0])}\\b`).test(text));
  return user?.name ?? UNASSIGNED;
}

function toTask(line: string, today: string): TaskInput | null {
  const original = line.replace(BULLET, '').trim();
  const title = original.replace(LEAD_IN, '').replace(/[.;,!\s]+$/, '');
  const text = normalize(original);
  // A task is a bullet, an obligation ("hay que...") or starts with an infinitive ("Llamar...").
  const isTask = BULLET.test(line) || OBLIGATION.test(text) || /^\w{2,}(?:ar|er|ir)\b/.test(normalize(title));
  if (!isTask || !title) return null;

  return {
    title: (title[0].toUpperCase() + title.slice(1)).slice(0, 120),
    description: original.slice(0, 500),
    assignedTo: findAssignee(text),
    priority: findPriority(text),
    category: findCategory(text),
    deadline: findDeadline(text, today),
  };
}

export const simulatedProvider: AiProvider = {
  name: 'simulated',
  async suggestTasks({ notes, today }) {
    return notes
      .split(/\n|(?<=[.;!?])\s+(?=\p{Lu})/u)
      .map((line) => toTask(line, today))
      .filter((task) => task !== null)
      .slice(0, MAX_SUGGESTIONS);
  },
};
