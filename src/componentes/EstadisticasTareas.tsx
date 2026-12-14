/**
 * Archivo: EstadisticasTareas.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import type { Task } from '../tipos/tarea';

export function EstadisticasTareas({ tareas }: { tareas: Task[] }) {
  const completed = tareas.filter((task) => task.completed).length;
  const pending = tareas.length - completed;
  const percentage = tareas.length ? Math.round((completed / tareas.length) * 100) : 0;
  const stats = [
    ['Total', tareas.length],
    ['Pendientes', pending],
    ['Completadas', completed],
    ['Progreso', `${percentage}%`],
  ] as const;

  return (
    <div className="row g-3 mb-4">
      {stats.map(([label, value]) => (
        <div className="col-6 col-lg-3" key={label}>
          <div className="stat-card"><strong>{value}</strong><span>{label}</span></div>
        </div>
      ))}
    </div>
  );
}


