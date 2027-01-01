import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WorkflowAI - Tareas y reuniones del equipo',
  description: 'Tablero de tareas, agenda y notas de reunión que se convierten en tareas.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
