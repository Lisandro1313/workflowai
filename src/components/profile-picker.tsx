import { TEAM, type User } from '@/lib/schemas';

/** There are no accounts: this only chooses whose tasks are "mine". */
export function ProfilePicker({ onPick }: { onPick: (user: User) => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">WorkflowAI</h1>
      <p className="mt-2 text-muted">Tareas y reuniones del equipo en un solo lugar.</p>

      <h2 className="mt-8 text-sm font-semibold">¿Con qué perfil querés entrar?</h2>
      <ul className="mt-3 space-y-2">
        {TEAM.map((user) => (
          <li key={user.id}>
            <button
              type="button"
              onClick={() => onPick(user)}
              className="flex w-full items-center justify-between rounded-lg border bg-white px-4 py-3 text-left hover:border-brand hover:bg-brand-soft"
            >
              <span className="font-medium">{user.name}</span>
              <span className="text-sm text-muted">{user.role}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">
        Es una demostración con personas de ejemplo: no hay contraseñas y lo que cargues queda solo en este navegador.
      </p>
    </main>
  );
}
