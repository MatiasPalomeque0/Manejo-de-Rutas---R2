/**
 * Archivo: GuardiaNavegacion.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import { useBeforeUnload, useBlocker } from 'react-router-dom';
import { DialogoConfirmacion } from './DialogoConfirmacion';
import { GuardiaNavegacionContext } from '../contextos/contextoGuardiaNavegacion';

export function GuardiaNavegacionProvider({ children }: { children: ReactNode }) {
  const dirty = useRef(false);
  const setDirty = useCallback((value: boolean) => { dirty.current = value; }, []);
  const markClean = useCallback(() => setDirty(false), [setDirty]);

  const blocker = useBlocker(({ currentLocation, nextLocation, historyAction }) => {
    if (!dirty.current) return false;
    return historyAction === 'POP' || currentLocation.pathname !== nextLocation.pathname;
  });
  useBeforeUnload(useCallback((event) => {
    if (!dirty.current) return;
    event.preventDefault();
    event.returnValue = '';
  }, []));

  return <>
    <GuardiaNavegacionContext.Provider value={{ setDirty, markClean }}>
      {children}
    </GuardiaNavegacionContext.Provider>
    {blocker.state === 'blocked' && <DialogoConfirmacion
      title="Cambios sin guardar"
      message="Tenés cambios sin guardar. ¿Querés salir sin guardarlos?"
      confirmLabel="Descartar cambios"
      cancelLabel="Continuar editando"
      onConfirm={() => { markClean(); blocker.proceed(); }}
      onCancel={blocker.reset}
    />}
  </>;
}


