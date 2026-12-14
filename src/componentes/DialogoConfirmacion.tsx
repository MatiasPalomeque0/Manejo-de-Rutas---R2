/**
 * Archivo: DialogoConfirmacion.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useEffect, useRef, useState } from 'react';

/** Propiedades del diálogo reutilizado para eliminaciones y confirmaciones. */
interface DialogoConfirmacionProps {
  title: string;
  message: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmClassName?: string;
}

/**
 * Diálogo accesible para acciones destructivas.
 *
 * Al abrirse devuelve el foco a Cancelar, captura Escape y mantiene el foco
 * dentro de sus dos botones para que el teclado no escape al contenido de fondo.
 */
export function DialogoConfirmacion({ title, message, onConfirm, onCancel, confirmLabel = 'Eliminar', cancelLabel = 'Cancelar', confirmClassName = 'btn-danger' }: DialogoConfirmacionProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const inProgress = useRef(false);
  const [pending, setPending] = useState(false);
  const confirm = async () => {
    if (inProgress.current) return;
    inProgress.current = true;
    setPending(true);
    try {
      await onConfirm();
    } finally {
      inProgress.current = false;
      setPending(false);
    }
  };

  useEffect(() => {
    cancelButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !inProgress.current) onCancel();
      if (event.key === 'Tab') {
        event.preventDefault();
        const activeElement = document.activeElement;
        if (event.shiftKey && activeElement === cancelButtonRef.current) confirmButtonRef.current?.focus();
        else if (!event.shiftKey && activeElement === confirmButtonRef.current) cancelButtonRef.current?.focus();
        else if (event.shiftKey) confirmButtonRef.current?.focus();
        else cancelButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  return <div className="confirm-backdrop" role="presentation"><div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message"><h2 id="confirm-title">{title}</h2><p id="confirm-message">{message}</p><div className="d-flex justify-content-end gap-2"><button ref={cancelButtonRef} className="btn btn-outline-secondary" type="button" aria-disabled={pending} onClick={() => { if (!inProgress.current) onCancel(); }}>{cancelLabel}</button><button ref={confirmButtonRef} className={`btn ${confirmClassName}`} type="button" aria-disabled={pending} onClick={confirm}>{confirmLabel}</button></div></div></div>;
}


