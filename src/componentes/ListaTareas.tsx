/**
 * Archivo: ListaTareas.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import type { Task } from '../tipos/tarea';
import { TarjetaTarea } from './TarjetaTarea';

interface ListaTareasProps {
  tareas: Task[];
  onToggle: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function ListaTareas({ tareas, onToggle, onDelete }: ListaTareasProps) {
  return (
    <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
      {tareas.map((task) => (
        <div className="col" key={task.id}>
          <TarjetaTarea task={task} actions={{ id: task.id, onToggle: () => onToggle(task), onDelete: () => onDelete(task) }} />
        </div>
      ))}
    </div>
  );
}


