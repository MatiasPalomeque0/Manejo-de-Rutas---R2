/**
 * Archivo: contextoGuardiaNavegacion.ts.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { createContext } from 'react';

export interface GuardiaNavegacionValue {
  setDirty: (dirty: boolean) => void;
  markClean: () => void;
}

export const GuardiaNavegacionContext = createContext<GuardiaNavegacionValue | undefined>(undefined);


