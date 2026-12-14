/**
 * Archivo: EstructuraAplicacion.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import type { ReactNode } from 'react';
import { Encabezado } from './Encabezado';
import { DesplazarArriba } from './DesplazarArriba';
import { useTareas } from '../contextos/useTareas';

/**
 * Estructura visual común: navegación, aviso de persistencia, contenido,
 * footer y controles flotantes. No conoce reglas CRUD; solo compone la SPA.
 */
export function EstructuraAplicacion({ children }: { children: ReactNode }) {
  const { persistenceError } = useTareas();

  return (
    <div className="app-shell">
      <Encabezado />
      {persistenceError && <div className="container pt-3"><div className="alert alert-warning" role="alert">{persistenceError}</div></div>}
      <main className="container app-content">{children}</main>
      <footer className="app-footer"><div className="container text-center">Manejo de Rutas R2</div></footer>
      <DesplazarArriba />
    </div>
  );
}


