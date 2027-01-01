import type { Task } from '@/lib/schemas';

const COLORS = {
  alta: 'bg-red-100 text-red-800',
  media: 'bg-amber-100 text-amber-900',
  baja: 'bg-slate-100 text-slate-700',
};

export function PriorityBadge({ priority }: { priority: Task['priority'] }) {
  return (
    <span className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium ${COLORS[priority]}`}>
      Prioridad {priority}
    </span>
  );
}
