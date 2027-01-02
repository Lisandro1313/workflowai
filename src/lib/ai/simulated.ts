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
const HEADING = /^(?:pendientes?|tareas?|para hacer):\s*/i;
// "No hay que imprimir" is a decision not to do something.
const NOT_NEEDED = /\bno (?:hay|tiene|tienen|tenemos|debe|deben|debemos|necesitamos|hace falta)\b/;
// "Ana, mandá el informe", "Carlos: fijate". It needs the name, or "Quizá" would be an order.
const ORDER = new RegExp(`^(?:${NAMES})[,:]\\s+\\p{L}+(?:[áéí]|[áéí]l[aeo]s?|[aei]te)(?!\\p{L})`, 'iu');
const OBLIGATION = /\b(hay que|tiene que|tienen que|tenemos que|debe|deben|debemos|necesitamos|va a|falta)\b/;
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const NUMBERS = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

/** Lower case and no accents, so "Mañana" and "manana" match. */
const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

function findDeadline(text: string, today: string): string {
  const numeric = text.match(/\b(\d{1,2})\/(\d{1,2})\b/);
  const spelled = text.match(new RegExp(`\\b(\\d{1,2}) de (${MONTHS.join('|')})\\b`));
  const day = (numeric ?? spelled)?.[1];
  const month = numeric?.[2] ?? (spelled && String(MONTHS.indexOf(spelled[2]) + 1));
  if (day && month) {
    const monthAndDay = `${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    const year = Number(today.slice(0, 4));
    const thisYear = `${year}-${monthAndDay}`;
    const candidate = thisYear >= today ? thisYear : `${year + 1}-${monthAndDay}`;
    if (isIsoDate(candidate)) return candidate;
  }
  const wait = text.match(new RegExp(`\\ben (\\d{1,2}|${NUMBERS.join('|')}|una) (dia|semana)s?\\b`));
  if (wait) {
    const amount = wait[1] === 'una' ? 1 : NUMBERS.includes(wait[1]) ? NUMBERS.indexOf(wait[1]) : Number(wait[1]);
    return addDays(today, amount * (wait[2] === 'semana' ? 7 : 1));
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
  const original = line.replace(BULLET, '').trim().replace(HEADING, '');
  const title = original.replace(LEAD_IN, '').replace(/[.;,!\s]+$/, '');
  const text = normalize(original);
  const isOnlyAName = TEAM.some(({ name }) => [name, name.split(' ')[0]].some((known) => normalize(known) === text));
  if (isOnlyAName || NOT_NEEDED.test(text)) return null;

  // A task is a bullet, an order, an obligation ("hay que...") or starts with an infinitive ("Llamar...").
  const isTask = BULLET.test(line) || ORDER.test(original) || OBLIGATION.test(text) || /^\w{2,}(?:ar|er|ir)\b/.test(normalize(title));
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
