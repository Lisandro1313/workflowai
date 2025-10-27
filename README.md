# 🤖 WorkflowAI

Sistema completo de gestión de tareas y productividad para equipos, desarrollado con Next.js 15 y TypeScript.

## ✨ Características Principales

### 🔐 **Sistema de Autenticación**

- Login con roles de usuario (Admin, Coordinador, Agente)
- Seguimiento de quién crea y asigna tareas
- Gestión de permisos por rol

### ✅ **Gestión de Tareas**

- **Tablero Kanban** con 3 estados: Pendientes, En Progreso, Completadas
- **Seguimiento completo**: Quién creó la tarea, quién la tiene asignada
- **Prioridades**: Alta, Media, Baja con códigos de color
- **Categorías** personalizables para organizar el trabajo
- **Fechas límite** y seguimiento temporal

### 📅 **Sistema de Agenda**

- **Programación de reuniones** y citas
- **Gestión de asistentes** y ubicaciones
- **Estados de reunión**: Confirmada, Pendiente
- **Notificaciones** de próximas reuniones

### 📈 **Reportes y Analytics**

- **Dashboard personalizado** con métricas en tiempo real
- **Estadísticas por usuario**: tareas asignadas, creadas, completadas
- **Métricas del equipo**: productividad y distribución de trabajo
- **Reportes visuales** con gráficos y tablas

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+
- npm o yarn

### Instalación

```bash
npm install
npm run dev
```

La aplicación estará disponible en `http://localhost:3001`

### Usuarios de Prueba

- **Coordinadora**: maria@workflowai.com
- **Agente**: carlos@workflowai.com
- **Admin**: ana@workflowai.com

## 🛠️ Tecnologías

- **Framework**: Next.js 15
- **Lenguaje**: TypeScript
- **Estilos**: TailwindCSS + Shadcn/ui
- **Estado**: React Hooks
- **Iconos**: Emojis + Lucide React

## 📱 Funcionalidades

### Dashboard

- Resumen de tareas personales
- Métricas del equipo en tiempo real
- Próximas reuniones
- Indicadores de productividad

### Gestión de Tareas

- Crear nuevas tareas con asignación
- Mover tareas entre estados (Kanban)
- Filtros por usuario, prioridad, categoría
- Historial de cambios y seguimiento

### Agenda

- Crear reuniones y citas
- Gestionar asistentes
- Confirmación de reuniones
- Vista de calendario

### Reportes

- Análisis de productividad individual
- Estadísticas del equipo
- Distribución de trabajo
- Métricas de tiempo y eficiencia

## 🎯 Casos de Uso

- **Equipos de trabajo** que necesiten coordinar tareas
- **Organizaciones** que requieran seguimiento de responsabilidades
- **Proyectos colaborativos** con múltiples participantes
- **Gestión de reuniones** y agenda compartida

## 🔧 Desarrollo

### Estructura del Proyecto

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   └── ui/
│       ├── button.tsx
│       └── card.tsx
└── lib/
    └── utils.ts
```

### Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run start` - Servidor de producción
- `npm run lint` - Linting del código

## 📋 Próximas Funcionalidades

- [ ] Notificaciones en tiempo real
- [ ] Integración con calendario externo
- [ ] Comentarios en tareas
- [ ] Archivos adjuntos
- [ ] API REST para integraciones
- [ ] Modo offline
- [ ] Exportación de reportes

## 🤝 Contribución

1. Fork del proyecto
2. Crear rama de feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit de cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abrir Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

---

**WorkflowAI** - Automatiza tu flujo de trabajo con inteligencia artificial 🤖
