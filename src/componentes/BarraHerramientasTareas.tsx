/**
 * Archivo: BarraHerramientasTareas.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
export type StatusFilter = 'all' | 'pending' | 'completed';
export type SortOption = 'recent' | 'oldest' | 'az' | 'za';

/** Valores controlados por PaginaInicio para mantener búsqueda y ordenamiento sincronizados. */
interface BarraHerramientasTareasProps {
  query: string;
  status: StatusFilter;
  sort: SortOption;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: StatusFilter) => void;
  onSortChange: (value: SortOption) => void;
}

/** Controles controlados de búsqueda, filtro y orden del listado principal. */
export function BarraHerramientasTareas({ query, status, sort, onQueryChange, onStatusChange, onSortChange }: BarraHerramientasTareasProps) {
  return (
    <div className="task-toolbar row g-2 mb-4">
      <div className="col-lg-5">
        <label className="visually-hidden" htmlFor="task-search">Buscar tareas</label>
        <input id="task-search" className="form-control" placeholder="Buscar por título..." value={query} onChange={(event) => onQueryChange(event.target.value)} />
      </div>
      <div className="col-sm-6 col-lg-3">
        <label className="visually-hidden" htmlFor="status-filter">Filtrar estado</label>
        <select id="status-filter" className="form-select" value={status} onChange={(event) => onStatusChange(event.target.value as StatusFilter)}>
          <option value="all">Todas</option><option value="pending">Incompletas</option><option value="completed">Completas</option>
        </select>
      </div>
      <div className="col-sm-6 col-lg-4">
        <label className="visually-hidden" htmlFor="task-sort">Ordenar</label>
        <select id="task-sort" className="form-select" value={sort} onChange={(event) => onSortChange(event.target.value as SortOption)}>
          <option value="recent">Más recientes</option><option value="oldest">Más antiguas</option><option value="az">Título A-Z</option><option value="za">Título Z-A</option>
        </select>
      </div>
    </div>
  );
}


