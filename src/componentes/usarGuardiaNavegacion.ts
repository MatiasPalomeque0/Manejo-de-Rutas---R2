/**
 * Archivo: usarGuardiaNavegacion.ts.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useContext } from 'react';
import { GuardiaNavegacionContext } from '../contextos/contextoGuardiaNavegacion';
import type { GuardiaNavegacionValue } from '../contextos/contextoGuardiaNavegacion';

/** Expone al formulario las acciones para marcar cambios y proteger salidas. */
export function useGuardiaNavegacion(): GuardiaNavegacionValue {
  const context = useContext(GuardiaNavegacionContext);
  if (!context) throw new Error('useGuardiaNavegacion debe utilizarse dentro de GuardiaNavegacionProvider.');
  return context;
}


