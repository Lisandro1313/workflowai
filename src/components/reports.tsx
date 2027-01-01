import { summaryByUser } from '@/lib/board';
import type { Board } from '@/lib/schemas';

export function Reports({ board }: { board: Board }) {
  const columns = ['Asignadas', 'Hechas', 'Creadas', 'Citas'];

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold">Reportes</h2>
      <section className="panel">
        <h3 className="font-semibold">Trabajo por persona</h3>
        <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Trabajo por persona">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted">
                <th scope="col" className="py-2 pr-2 text-left font-medium">Persona</th>
                {columns.map((name) => (
                  <th key={name} scope="col" className="px-1 py-2 text-right text-xs font-medium sm:px-3 sm:text-sm">{name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summaryByUser(board).map((row) => (
                <tr key={row.name} className="border-b last:border-0">
                  <th scope="row" className="py-3 sm:whitespace-nowrap pr-2 text-left font-medium">
                    {row.name}
                    <span className="block font-normal text-muted">{row.role}</span>
                  </th>
                  {[row.assigned, row.completed, row.created, row.meetings].map((value, index) => (
                    <td key={columns[index]} className="px-1 py-3 text-right sm:px-3 tabular-nums">{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
