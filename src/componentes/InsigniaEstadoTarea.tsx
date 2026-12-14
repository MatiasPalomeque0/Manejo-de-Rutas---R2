/**
 * Archivo: InsigniaEstadoTarea.tsx.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Manejo de Rutas - R2.
 * Propósito: Renderiza una parte reutilizable de la interfaz.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
/** Estado booleano convertido a una etiqueta visual consistente. */
interface InsigniaEstadoTareaProps {
  completed: boolean;
  className?: string;
}

/**
 * Centraliza la forma de mostrar el estado para que las cards y el detalle
 * mantengan exactamente la misma etiqueta y los mismos estilos de Bootstrap.
 */
export function InsigniaEstadoTarea({ completed, className = '' }: InsigniaEstadoTareaProps) {
  const statusClass = completed ? 'text-bg-success' : 'text-bg-warning';
  const statusLabel = completed ? 'Completa' : 'Incompleta';

  return <span className={`badge rounded-pill ${statusClass} ${className}`.trim()}>{statusLabel}</span>;
}



