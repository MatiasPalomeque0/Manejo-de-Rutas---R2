/**
 * Archivo: PaginaInicio.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DialogoConfirmacion } from '../componentes/DialogoConfirmacion';
import { ListaTareas } from '../componentes/ListaTareas';
import { EstadisticasTareas } from '../componentes/EstadisticasTareas';
import { BarraHerramientasTareas } from '../componentes/BarraHerramientasTareas';
import type { SortOption, StatusFilter } from '../componentes/BarraHerramientasTareas';
import { useTareas } from '../contextos/useTareas';
import type { Task } from '../tipos/tarea';
import { normalizeTaskTitle } from '../utilidades/utilidadesTareas';

/**
 * Inicio del gestor. Coordina estado de búsqueda/filtros/ordenamiento y entrega
 * las tareas resultantes a componentes visuales especializados; las mutaciones
 * siguen pasando por ContextoTareas para que estadísticas y persistencia coincidan.
 */
export function PaginaInicio() {
  const { tareas, deleteTask, toggleTask } = useTareas();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [sort, setSort] = useState<SortOption>('recent');
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [feedback, setFeedback] = useState('');
  const hasTasks = tareas.length > 0;

  // La copia devuelta por filter permite ordenar sin modificar el arreglo del contexto.
  const filteredTasks = useMemo(() => {
    const result = tareas.filter((task) => {
      // La búsqueda usa la misma normalización que los duplicados, pero no
      // modifica el título almacenado ni la presentación original.
      const matchesQuery = normalizeTaskTitle(task.title).includes(normalizeTaskTitle(query));
      const matchesStatus = status === 'all'
        || (status === 'completed' ? task.completed : !task.completed);
      return matchesQuery && matchesStatus;
    });

    return result.sort((first, second) => {
      if (sort === 'az') return first.title.localeCompare(second.title, 'es');
      if (sort === 'za') return second.title.localeCompare(first.title, 'es');
      const firstDate = new Date(first.createdAt).getTime();
      const secondDate = new Date(second.createdAt).getTime();
      return sort === 'recent' ? secondDate - firstDate : firstDate - secondDate;
    });
  }, [tareas, query, status, sort]);

  /** Cambia el estado y deja feedback local sin duplicar la fuente de verdad. */
  const handleToggle = async (task: Task) => {
    const result = await toggleTask(task.id, task);
    setFeedback(result.success ? (task.completed ? 'Tarea reabierta.' : 'Tarea completada.') : result.message ?? 'No se pudo cambiar el estado.');
  };

  return (
    <div className="page-section">
      <section className="hero-panel mb-4" aria-labelledby="home-title">
        <p className="eyebrow mb-2">Organización simple, progreso visible</p>
        <h1 id="home-title" className="display-5 fw-bold mb-2">Tus tareas, en un solo lugar.</h1>
        <p className="hero-copy mb-0">Creá, ordená y actualizá tus tareas sin perder el control de tu progreso.</p>
      </section>

      {hasTasks && <EstadisticasTareas tareas={tareas} />}
      {feedback && <div className="alert alert-info" role="status">{feedback}</div>}
      {typeof location.state?.message === 'string' && <div className="alert alert-success" role="status">{location.state.message}</div>}

      <section aria-labelledby="tareas-heading">
        <div className="section-heading d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-4">
          <div><p className="eyebrow mb-2">Listado de tareas</p><h2 id="tareas-heading" className="h3 mb-0">Actividad reciente</h2></div>
          {hasTasks && <Link className="btn btn-primary" to="/crear">+ Crear tarea</Link>}
        </div>

        {hasTasks && <BarraHerramientasTareas query={query} status={status} sort={sort} onQueryChange={setQuery} onStatusChange={setStatus} onSortChange={setSort} />}

        {!hasTasks ? <div className="empty-state text-center"><h3 className="h5">Todavía no hay tareas</h3><p className="mb-3">Creá la primera para comenzar a organizarte.</p><Link className="btn btn-primary" to="/crear">Crear tarea</Link></div>
          : filteredTasks.length === 0 ? <div className="empty-state text-center"><h3 className="h5">No hay coincidencias</h3><p className="mb-0">Probá con otra búsqueda o cambiá los filtros.</p></div>
            : <ListaTareas tareas={filteredTasks} onToggle={handleToggle} onDelete={setTaskToDelete} />}
      </section>

      {taskToDelete && <DialogoConfirmacion title="Eliminar tarea" message={`¿Querés eliminar “${taskToDelete.title}”? Esta acción no se puede deshacer.`} onCancel={() => setTaskToDelete(null)} onConfirm={async () => { const result = await deleteTask(taskToDelete.id, taskToDelete); setTaskToDelete(null); setFeedback(result.success ? 'Tarea eliminada.' : result.message ?? 'No se pudo eliminar la tarea.'); }} />}
    </div>
  );
}


