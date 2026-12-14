/**
 * Archivo: useTareas.ts.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useContext } from 'react';
import { ContextoTareas } from './definicionesContextoTareas';
import type { ContextoTareasValue } from './definicionesContextoTareas';

/**
 * Hook de acceso al estado global de tareas.
 *
 * Centraliza la comprobación de provider para que las páginas consuman una API
 * tipada y reciban un error claro si se montan fuera de TaskProvider.
 */
export function useTareas(): ContextoTareasValue {
  const context = useContext(ContextoTareas);
  if (!context) throw new Error('useTareas debe utilizarse dentro de TaskProvider.');
  return context;
}


