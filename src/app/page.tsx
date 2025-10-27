'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface User {
  id: number;
  name: string;
  role: 'admin' | 'coordinator' | 'agent';
  email: string;
}

interface Task {
  id: number;
  title: string;
  description: string;
  assignedTo: string;
  createdBy: string;
  priority: 'alta' | 'media' | 'baja';
  status: 'pending' | 'in-progress' | 'completed';
  category: string;
  deadline: string;
  createdAt: string;
}

interface Appointment {
  id: number;
  title: string;
  description: string;
  date: string;
  time: string;
  duration: number;
  attendees: string[];
  location: string;
  createdBy: string;
  status: 'confirmed' | 'pending';
}

export default function Home() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  const users: User[] = [
    { id: 1, name: "María González", email: "maria@workflowai.com", role: "coordinator" },
    { id: 2, name: "Carlos Ruiz", email: "carlos@workflowai.com", role: "agent" },
    { id: 3, name: "Ana García", email: "ana@workflowai.com", role: "admin" },
  ];

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 1,
      title: "Verificar entrega - Familia González",
      description: "Confirmar que la entrega llegó correctamente",
      assignedTo: "Carlos Ruiz",
      createdBy: "María González",
      priority: "alta",
      status: "pending",
      category: "Entrega",
      deadline: "2025-10-19",
      createdAt: "2025-10-18 09:30"
    },
    {
      id: 2,
      title: "Actualizar base de datos beneficiarios",
      description: "Revisar y actualizar información de contacto",
      assignedTo: "Ana García",
      createdBy: "María González",
      priority: "media",
      status: "in-progress",
      category: "Administración",
      deadline: "2025-10-20",
      createdAt: "2025-10-17 14:15"
    },
    {
      id: 3,
      title: "Preparar reporte mensual",
      description: "Compilar estadísticas del mes",
      assignedTo: "María González",
      createdBy: "Ana García",
      priority: "baja",
      status: "completed",
      category: "Reportes",
      deadline: "2025-10-18",
      createdAt: "2025-10-16 11:00"
    }
  ]);

  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: 1,
      title: "Reunión con beneficiarios Zona Norte",
      description: "Revisar necesidades y distribución",
      date: "2025-10-19",
      time: "10:00",
      duration: 60,
      attendees: ["María González", "Carlos Ruiz"],
      location: "Centro Comunitario Norte",
      createdBy: "María González",
      status: "confirmed"
    },
    {
      id: 2,
      title: "Evaluación mensual de procesos",
      description: "Revisión de KPIs y mejoras",
      date: "2025-10-20",
      time: "14:30",
      duration: 90,
      attendees: ["Ana García", "María González"],
      location: "Oficina Principal",
      createdBy: "Ana García",
      status: "pending"
    }
  ]);

  const kpis = {
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.status === 'completed').length,
    pendingTasks: tasks.filter(t => t.status === 'pending').length,
    inProgressTasks: tasks.filter(t => t.status === 'in-progress').length,
    upcomingAppointments: appointments.filter(a => new Date(a.date) >= new Date()).length,
    myTasks: tasks.filter(t => t.assignedTo === currentUser?.name).length,
    tasksCreatedByMe: tasks.filter(t => t.createdBy === currentUser?.name).length
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.email === loginForm.email);
    if (user) {
      setCurrentUser(user);
      setLoginForm({ email: '', password: '' });
    } else {
      alert('Usuario no encontrado');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveSection('dashboard');
  };

  const createTask = () => {
    const title = prompt('Título de la tarea:');
    const description = prompt('Descripción:');
    const assignedTo = prompt('Asignar a:') || 'Sin asignar';
    const priority = prompt('Prioridad (alta/media/baja):') as 'alta' | 'media' | 'baja' || 'media';
    const category = prompt('Categoría:') || 'General';
    
    if (title && currentUser) {
      const newTask: Task = {
        id: Date.now(),
        title,
        description: description || '',
        assignedTo,
        createdBy: currentUser.name,
        priority,
        status: "pending",
        category,
        deadline: new Date(Date.now() + 3*24*60*60*1000).toISOString().split('T')[0],
        createdAt: new Date().toLocaleString('es-ES')
      };
      setTasks([newTask, ...tasks]);
    }
  };

  const createAppointment = () => {
    const title = prompt('Título de la reunión:');
    const description = prompt('Descripción:');
    const date = prompt('Fecha (YYYY-MM-DD):');
    const time = prompt('Hora (HH:MM):');
    const location = prompt('Ubicación:');
    
    if (title && date && time && currentUser) {
      const newAppointment: Appointment = {
        id: Date.now(),
        title,
        description: description || '',
        date,
        time,
        duration: 60,
        attendees: [currentUser.name],
        location: location || 'Por definir',
        createdBy: currentUser.name,
        status: "pending"
      };
      setAppointments([newAppointment, ...appointments]);
    }
  };

  const updateTaskStatus = (taskId: number, newStatus: 'pending' | 'in-progress' | 'completed') => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, status: newStatus } : task
    ));
  };

  const sections = [
    { id: 'dashboard', name: '📊 Dashboard' },
    { id: 'tasks', name: '✅ Gestión de Tareas' },
    { id: 'appointments', name: '📅 Agenda' },
    { id: 'reports', name: '📈 Reportes' },
  ];

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">🤖 WorkflowAI</CardTitle>
            <CardDescription>Sistema de Gestión de Tareas y Productividad</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                  className="w-full p-3 border rounded-lg"
                  placeholder="usuario@workflowai.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Contraseña</label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                  className="w-full p-3 border rounded-lg"
                  placeholder="••••••••"
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                🔐 Ingresar
              </Button>
            </form>
            
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Usuarios disponibles:</p>
              <div className="text-xs space-y-1">
                <div>👩‍💼 <strong>Coordinadora:</strong> maria@workflowai.com</div>
                <div>👨‍💻 <strong>Agente:</strong> carlos@workflowai.com</div>
                <div>👩‍💼 <strong>Admin:</strong> ana@workflowai.com</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">🤖 WorkflowAI</h1>
            <p className="text-lg text-gray-600">Sistema de Gestión de Tareas y Productividad</p>
          </div>
          <div className="text-right">
            <p className="font-medium">👋 Hola, {currentUser.name}</p>
            <p className="text-sm text-gray-600 capitalize">{currentUser.role}</p>
            <Button onClick={handleLogout} variant="outline" size="sm" className="mt-2">
              🚪 Cerrar Sesión
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {sections.map(section => (
            <Button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              variant={activeSection === section.id ? "default" : "outline"}
              className="text-sm"
            >
              {section.name}
            </Button>
          ))}
        </div>

        {activeSection === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Mis Tareas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{kpis.myTasks}</div>
                  <p className="text-xs opacity-80">Asignadas a mí</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Completadas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{kpis.completedTasks}</div>
                  <p className="text-xs opacity-80">Total del equipo</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Pendientes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{kpis.pendingTasks}</div>
                  <p className="text-xs opacity-80">Requieren atención</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Reuniones</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{kpis.upcomingAppointments}</div>
                  <p className="text-xs opacity-80">Próximas</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>🎯 Mis Tareas Pendientes</CardTitle>
                </CardHeader>
                <CardContent>
                  {tasks.filter(t => t.assignedTo === currentUser.name && t.status !== 'completed').slice(0, 3).map(task => (
                    <div key={task.id} className="flex justify-between items-center p-3 border-l-4 border-blue-400 bg-blue-50 mb-3 rounded">
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-sm text-gray-600">Creado por: {task.createdBy}</p>
                        <p className="text-xs text-gray-500">{task.category}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded text-xs ${
                          task.priority === 'alta' ? 'bg-red-100 text-red-700' :
                          task.priority === 'media' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {task.priority}
                        </span>
                        <p className="text-xs text-gray-500 mt-1">{task.deadline}</p>
                      </div>
                    </div>
                  ))}
                  {tasks.filter(t => t.assignedTo === currentUser.name && t.status !== 'completed').length === 0 && (
                    <p className="text-gray-500 text-center py-4">¡No tienes tareas pendientes! 🎉</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>📅 Próximas Reuniones</CardTitle>
                </CardHeader>
                <CardContent>
                  {appointments.filter(apt => apt.attendees.includes(currentUser.name)).slice(0, 3).map(apt => (
                    <div key={apt.id} className="flex justify-between items-center p-3 border-l-4 border-green-400 bg-green-50 mb-3 rounded">
                      <div>
                        <p className="font-medium">{apt.title}</p>
                        <p className="text-sm text-gray-600">📍 {apt.location}</p>
                        <p className="text-xs text-gray-500">Creado por: {apt.createdBy}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{apt.date}</p>
                        <p className="text-sm text-gray-600">{apt.time}</p>
                        <p className="text-xs text-gray-500">{apt.duration} min</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeSection === 'tasks' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">✅ Gestión de Tareas</h2>
              <Button onClick={createTask}>➕ Nueva Tarea</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="bg-yellow-50">
                  <CardTitle className="text-yellow-800">📋 Pendientes ({tasks.filter(t => t.status === 'pending').length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {tasks.filter(t => t.status === 'pending').map(task => (
                    <div key={task.id} className="p-3 border rounded-lg bg-white hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-sm">{task.title}</h3>
                        <span className={`px-2 py-1 rounded text-xs ${
                          task.priority === 'alta' ? 'bg-red-100 text-red-700' :
                          task.priority === 'media' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mb-2">{task.description}</p>
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>👤 {task.assignedTo}</span>
                        <span>📅 {task.deadline}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-gray-400 mt-1">
                        <span>Creado por: {task.createdBy}</span>
                        <span>{task.category}</span>
                      </div>
                      <div className="flex gap-1 mt-2">
                        <Button 
                          onClick={() => updateTaskStatus(task.id, 'in-progress')} 
                          size="sm" 
                          variant="outline"
                          className="text-xs"
                        >
                          ▶️ Iniciar
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="bg-blue-50">
                  <CardTitle className="text-blue-800">🔄 En Progreso ({tasks.filter(t => t.status === 'in-progress').length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {tasks.filter(t => t.status === 'in-progress').map(task => (
                    <div key={task.id} className="p-3 border rounded-lg bg-white hover:shadow-md transition-shadow border-blue-200">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-sm">{task.title}</h3>
                        <span className={`px-2 py-1 rounded text-xs ${
                          task.priority === 'alta' ? 'bg-red-100 text-red-700' :
                          task.priority === 'media' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mb-2">{task.description}</p>
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>👤 {task.assignedTo}</span>
                        <span>📅 {task.deadline}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-gray-400 mt-1">
                        <span>Creado por: {task.createdBy}</span>
                        <span>{task.category}</span>
                      </div>
                      <div className="flex gap-1 mt-2">
                        <Button 
                          onClick={() => updateTaskStatus(task.id, 'pending')} 
                          size="sm" 
                          variant="outline"
                          className="text-xs"
                        >
                          ⏸️ Pausar
                        </Button>
                        <Button 
                          onClick={() => updateTaskStatus(task.id, 'completed')} 
                          size="sm" 
                          className="text-xs bg-green-600 hover:bg-green-700"
                        >
                          ✅ Completar
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="bg-green-50">
                  <CardTitle className="text-green-800">✅ Completadas ({tasks.filter(t => t.status === 'completed').length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {tasks.filter(t => t.status === 'completed').map(task => (
                    <div key={task.id} className="p-3 border rounded-lg bg-white opacity-75">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-sm line-through">{task.title}</h3>
                        <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-700">
                          Completada
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mb-2">{task.description}</p>
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>👤 {task.assignedTo}</span>
                        <span>📅 {task.deadline}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-gray-400 mt-1">
                        <span>Creado por: {task.createdBy}</span>
                        <span>{task.category}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeSection === 'appointments' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">📅 Agenda</h2>
              <Button onClick={createAppointment}>➕ Nueva Reunión</Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>📆 Próximas Reuniones</CardTitle>
                </CardHeader>
                <CardContent>
                  {appointments.filter(apt => new Date(apt.date) >= new Date()).map(apt => (
                    <div key={apt.id} className="p-4 border rounded-lg mb-3 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-medium text-lg">{apt.title}</h3>
                          <p className="text-gray-600">{apt.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                            <span>📍 {apt.location}</span>
                            <span>⏱️ {apt.duration} min</span>
                          </div>
                          <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                            <span>Creado por: {apt.createdBy}</span>
                            <span>• Asistentes: {apt.attendees.join(', ')}</span>
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-sm font-medium">{apt.date}</p>
                          <p className="text-sm text-gray-600">{apt.time}</p>
                          <span className={`px-2 py-1 rounded text-xs mt-2 inline-block ${
                            apt.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {apt.status === 'confirmed' ? '✅ Confirmada' : '⏳ Pendiente'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>📊 Estadísticas de Agenda</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                      <span>Total reuniones programadas</span>
                      <span className="font-bold text-blue-600">{appointments.length}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded">
                      <span>Reuniones confirmadas</span>
                      <span className="font-bold text-green-600">{appointments.filter(a => a.status === 'confirmed').length}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-yellow-50 rounded">
                      <span>Pendientes de confirmar</span>
                      <span className="font-bold text-yellow-600">{appointments.filter(a => a.status === 'pending').length}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-purple-50 rounded">
                      <span>Mis reuniones</span>
                      <span className="font-bold text-purple-600">
                        {appointments.filter(a => a.attendees.includes(currentUser.name)).length}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeSection === 'reports' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">📈 Reportes</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>📊 Productividad del Equipo</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Tareas creadas por mí</span>
                      <span className="font-bold">{kpis.tasksCreatedByMe}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Tareas asignadas a mí</span>
                      <span className="font-bold">{kpis.myTasks}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Tareas completadas (total)</span>
                      <span className="font-bold text-green-600">{kpis.completedTasks}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Tareas pendientes (total)</span>
                      <span className="font-bold text-orange-600">{kpis.pendingTasks}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Tareas en progreso (total)</span>
                      <span className="font-bold text-blue-600">{kpis.inProgressTasks}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>📋 Resumen por Usuario</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Usuario</th>
                          <th className="text-left p-2">Rol</th>
                          <th className="text-left p-2">Tareas Asignadas</th>
                          <th className="text-left p-2">Tareas Creadas</th>
                          <th className="text-left p-2">Reuniones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(user => (
                          <tr key={user.id} className="border-b">
                            <td className="p-2 font-medium">{user.name}</td>
                            <td className="p-2 capitalize">{user.role}</td>
                            <td className="p-2">{tasks.filter(t => t.assignedTo === user.name).length}</td>
                            <td className="p-2">{tasks.filter(t => t.createdBy === user.name).length}</td>
                            <td className="p-2">{appointments.filter(a => a.attendees.includes(user.name)).length}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}