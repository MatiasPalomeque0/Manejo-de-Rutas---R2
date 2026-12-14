/**
 * Archivo: Encabezado.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { NavLink } from 'react-router-dom';
import { useTareas } from '../contextos/useTareas';
import { SelectorTema } from './SelectorTema';

/**
 * Navegación principal de React Router. NavLink actualiza el estado activo sin
 * recarga y el botón de descarga usa la misma fuente de datos del contexto.
 */
export function Encabezado() {
  const { downloadTasks } = useTareas();

  return (
    <nav className="navbar navbar-expand-md app-navbar">
      <div className="container">
        <NavLink className="navbar-brand d-flex align-items-center gap-2" to="/">
          <span className="brand-mark" aria-hidden="true">✓</span>
          <span>Manejo de Rutas R2</span>
        </NavLink>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavigation" aria-controls="mainNavigation" aria-expanded="false" aria-label="Abrir navegación">
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="mainNavigation">
          <div className="navbar-nav ms-auto align-items-md-center gap-md-2">
            <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/">Inicio</NavLink>
            <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/crear">Crear tarea</NavLink>
            <button className="btn btn-sm btn-outline-primary ms-md-2 mt-2 mt-md-0" type="button" onClick={downloadTasks}>Descargar tareas</button>
          </div>
        </div>
        <SelectorTema />
      </div>
    </nav>
  );
}


