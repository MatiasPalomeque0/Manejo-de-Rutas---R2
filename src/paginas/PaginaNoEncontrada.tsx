/**
 * Archivo: PaginaNoEncontrada.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { Link } from 'react-router-dom';

/** Fallback para rutas inexistentes, incluidos IDs que no pertenecen a una ruta conocida. */
export function PaginaNoEncontrada() {
  return (
    <div className="page-section narrow-section">
      <div className="message-panel text-center">
        <span className="message-icon" aria-hidden="true">404</span>
        <p className="eyebrow mb-2">Página inexistente</p>
        <h1 className="h3 mb-3">Esta ruta no existe</h1>
        <p className="mb-4">La dirección ingresada no corresponde a una sección de Manejo de Rutas R2.</p>
        <Link className="btn btn-primary" to="/">Volver al inicio</Link>
      </div>
    </div>
  );
}


