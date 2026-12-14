/**
 * Archivo: TarjetaTarea.tsx
 * Proyecto: R2 - Manejo de rutas.
 *
 * Propósito: representa una tarea y sus acciones accesibles.
 * Entradas: tarea y callbacks de operación.
 * Salidas: marcado React sin efectos de persistencia.
 */
import { Link } from 'react-router-dom';
import { InsigniaEstadoTarea } from './InsigniaEstadoTarea';
import type { Task } from '../tipos/tarea';
import { formatTaskDate, truncateText } from '../utilidades/utilidadesTareas';
import { taskPath } from '../utilidades/rutasTareas';

interface TarjetaTareaProps {
  task: Pick<Task, 'title' | 'description' | 'createdAt' | 'completed'>;
  actions?: { id: string; onToggle: () => void; onDelete: () => void };
}

/** Inicio aporta acciones. El formulario muestra la misma tarjeta con controles inertes. */
export function TarjetaTarea({ task, actions }: TarjetaTareaProps) {
  return (
    <article className="card task-card h-100">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
          <InsigniaEstadoTarea completed={task.completed} />
          <small className="task-date">{formatTaskDate(task.createdAt)}</small>
        </div>
        <h2 className="h5 card-title">{task.title}</h2>
        <p className="card-text task-description flex-grow-1">{truncateText(task.description || 'Sin descripción', 118)}</p>
        <div className="d-flex flex-wrap gap-2 position-relative z-2" inert={!actions}>
          {actions ? (
            <>
              <Link className="btn btn-sm btn-primary" to={taskPath(actions.id)}>Ver detalle</Link>
              <Link className="btn btn-sm btn-outline-secondary" to={taskPath(actions.id) + '/editar'}>Editar</Link>
            </>
          ) : (
            <>
              <span className="btn btn-sm btn-primary">Ver detalle</span>
              <span className="btn btn-sm btn-outline-secondary">Editar</span>
            </>
          )}
          <button className="btn btn-sm btn-outline-success" type="button" onClick={actions?.onToggle}>{task.completed ? 'Reabrir' : 'Completar'}</button>
          <button className="btn btn-sm btn-outline-danger" type="button" onClick={actions?.onDelete}>Eliminar</button>
        </div>
      </div>
    </article>
  );
}


