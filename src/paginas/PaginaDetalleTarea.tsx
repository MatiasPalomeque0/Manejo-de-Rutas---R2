/**
 * Archivo: PaginaDetalleTarea.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DialogoConfirmacion } from '../componentes/DialogoConfirmacion';
import { InsigniaEstadoTarea } from '../componentes/InsigniaEstadoTarea';
import { useTareas } from '../contextos/useTareas';
import { formatTaskDate } from '../utilidades/utilidadesTareas';
import { taskIdFromSegment, taskPath } from '../utilidades/rutasTareas';

/**
 * Ruta /tareas/:id. `useParams` aporta el ID dinámico; si no existe, la página
 * ofrece una salida comprensible en lugar de intentar renderizar datos faltantes.
 */
export function PaginaDetalleTarea() {
  const { id } = useParams<{ id: string }>();
  const { getTask, toggleTask, deleteTask } = useTareas();
  const navigate = useNavigate();
  const location = useLocation();
  const [taskToDelete, setTaskToDelete] = useState<ReturnType<typeof getTask>>();
  const [error, setError] = useState('');
  const taskId = taskIdFromSegment(id);
  const task = taskId ? getTask(taskId) : undefined;

  if (!task) return <div className="page-section narrow-section"><div className="message-panel text-center"><span className="message-icon" aria-hidden="true">?</span><p className="eyebrow mb-2">Tarea no encontrada</p><h1 className="h3 mb-3">No pudimos encontrar esa tarea</h1><p className="mb-4">El identificador ingresado no corresponde a ninguna tarea disponible.</p><Link className="btn btn-primary" to="/">Volver al inicio</Link></div></div>;

  /** Completa o reabre la tarea y muestra cualquier rechazo de la regla de negocio. */
  const handleToggle = async () => {
    const result = await toggleTask(task.id, task);
    if (!result.success) setError(result.message ?? 'No se pudo cambiar el estado.');
    else setError('');
  };

  return <div className="page-section narrow-section"><Link className="back-link" to="/">← Volver al listado</Link><article className="detail-panel mt-4"><div className="d-flex flex-column flex-sm-row justify-content-between gap-3 mb-4"><div><p className="eyebrow mb-2">Detalle de tarea</p><h1 className="display-6 fw-bold mb-0">{task.title}</h1></div><div className="d-flex flex-wrap gap-2 align-self-start"><InsigniaEstadoTarea completed={task.completed} className="detail-badge" /></div></div>{typeof location.state?.message === 'string' && <div className="alert alert-success" role="status">{location.state.message}</div>}{error && <div className="alert alert-danger" role="alert">{error}</div>}<div className="detail-description mb-4"><h2 className="h6 text-uppercase">Descripción</h2><p className="mb-0">{task.description || 'Sin descripción.'}</p></div><dl className="detail-meta row g-3 mb-4"><div className="col-sm-6"><dt>Fecha de creación</dt><dd>{formatTaskDate(task.createdAt)}</dd></div><div className="col-sm-6"><dt>Identificador</dt><dd>{task.id}</dd></div>{task.updatedAt && <div className="col-sm-6"><dt>Última modificación</dt><dd>{formatTaskDate(task.updatedAt)}</dd></div>}{task.completedAt && <div className="col-sm-6"><dt>Fecha de finalización</dt><dd>{formatTaskDate(task.completedAt)}</dd></div>}</dl><div className="d-flex flex-wrap gap-2"><Link className="btn btn-primary" to={taskPath(task.id) + '/editar'}>Editar</Link><button className="btn btn-outline-success" type="button" onClick={handleToggle}>{task.completed ? 'Reabrir tarea' : 'Completar tarea'}</button><button className="btn btn-outline-danger" type="button" onClick={() => setTaskToDelete(task)}>Eliminar</button></div></article>{taskToDelete && <DialogoConfirmacion title="Eliminar tarea" message={`¿Querés eliminar “${taskToDelete.title}”? Esta acción no se puede deshacer.`} onCancel={() => setTaskToDelete(undefined)} onConfirm={async () => { const result = await deleteTask(taskToDelete.id, taskToDelete); if (result.success) navigate('/', { state: { message: 'Tarea eliminada correctamente.' } }); else { setTaskToDelete(undefined); setError(result.message ?? 'No se pudo eliminar la tarea.'); } }} />}</div>;
}


