import { addDays } from './dates';
import { boardSchema, TEAM, type Board, type MeetingInput, type Task, type TaskInput } from './schemas';

const STORAGE_KEY = 'workflowai:board:v1';

/** Sample data, dated around today so the demo never looks abandoned. */
export function sampleBoard(today: string): Board {
  return {
    tasks: [
      {
        id: 'sample-1', title: 'Verificar entrega - Familia González',
        description: 'Confirmar que la entrega llegó correctamente',
        assignedTo: 'Carlos Ruiz', createdBy: 'María González', priority: 'alta',
        status: 'pending', category: 'Entrega', deadline: addDays(today, 1),
      },
      {
        id: 'sample-2', title: 'Actualizar base de datos de beneficiarios',
        description: 'Revisar y actualizar información de contacto',
        assignedTo: 'Ana García', createdBy: 'María González', priority: 'media',
        status: 'in-progress', category: 'Administración', deadline: addDays(today, 2),
      },
      {
        id: 'sample-3', title: 'Preparar reporte mensual',
        description: 'Compilar estadísticas del mes',
        assignedTo: 'María González', createdBy: 'Ana García', priority: 'baja',
        status: 'completed', category: 'Reportes', deadline: today,
      },
    ],
    meetings: [
      {
        id: 'sample-4', title: 'Reunión con beneficiarios Zona Norte',
        description: 'Revisar necesidades y distribución', date: addDays(today, 1), time: '10:00',
        duration: 60, attendees: ['María González', 'Carlos Ruiz'], location: 'Centro Comunitario Norte',
        createdBy: 'María González', status: 'confirmed',
      },
      {
        id: 'sample-5', title: 'Evaluación mensual de procesos',
        description: 'Revisión de indicadores y mejoras', date: addDays(today, 2), time: '14:30',
        duration: 90, attendees: ['Ana García', 'María González'], location: 'Oficina Principal',
        createdBy: 'Ana García', status: 'pending',
      },
    ],
  };
}

export function addTasks(board: Board, inputs: TaskInput[], createdBy: string): Board {
  const tasks = inputs.map((input): Task => ({
    ...input, id: crypto.randomUUID(), createdBy, status: 'pending',
  }));
  return { ...board, tasks: [...tasks, ...board.tasks] };
}

export function setTaskStatus(board: Board, id: string, status: Task['status']): Board {
  return { ...board, tasks: board.tasks.map((task) => (task.id === id ? { ...task, status } : task)) };
}

export function removeTask(board: Board, id: string): Board {
  return { ...board, tasks: board.tasks.filter((task) => task.id !== id) };
}

export function addMeeting(board: Board, input: MeetingInput, createdBy: string): Board {
  const meeting = {
    ...input,
    location: input.location || 'Por definir',
    id: crypto.randomUUID(),
    duration: 60,
    attendees: [createdBy],
    createdBy,
    status: 'pending' as const,
  };
  return { ...board, meetings: [...board.meetings, meeting] };
}

export function confirmMeeting(board: Board, id: string): Board {
  return {
    ...board,
    meetings: board.meetings.map((m) => (m.id === id ? { ...m, status: 'confirmed' as const } : m)),
  };
}

/** Meetings from today on, soonest first. Today's meetings count. */
export function upcomingMeetings(board: Board, today: string) {
  return board.meetings
    .filter((meeting) => meeting.date >= today)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

export function summaryByUser(board: Board) {
  return TEAM.map(({ name, role }) => ({
    name,
    role,
    assigned: board.tasks.filter((task) => task.assignedTo === name).length,
    completed: board.tasks.filter((task) => task.assignedTo === name && task.status === 'completed').length,
    created: board.tasks.filter((task) => task.createdBy === name).length,
    meetings: board.meetings.filter((meeting) => meeting.attendees.includes(name)).length,
  }));
}

type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** Reads the saved board. Missing or damaged data falls back to the samples. */
export function loadBoard(store: Store, today: string): Board {
  try {
    return boardSchema.parse(JSON.parse(store.getItem(STORAGE_KEY) ?? ''));
  } catch {
    return sampleBoard(today);
  }
}

/** Returns false when the browser refuses to save (private mode, full storage). */
export function saveBoard(store: Store, board: Board): boolean {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(board));
    return true;
  } catch {
    return false;
  }
}
