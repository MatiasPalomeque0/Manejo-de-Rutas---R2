/**
 * Archivo: SelectorEstadoTarea.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
interface SelectorEstadoTareaProps {
  label: string;
  completed: boolean;
  onChange: (completed: boolean) => void;
}

export function SelectorEstadoTarea({ label, completed, onChange }: SelectorEstadoTareaProps) {
  return (
    <fieldset className="mb-4">
      <legend className="form-label fs-6">{label}</legend>
      <div className="status-options">
        <label className={`status-option ${!completed ? 'selected' : ''}`}>
          <input type="radio" name="task-status" checked={!completed} onChange={() => onChange(false)} />
          <strong>Incompleta</strong>
        </label>
        <label className={`status-option ${completed ? 'selected' : ''}`}>
          <input type="radio" name="task-status" checked={completed} onChange={() => onChange(true)} />
          <strong>Completa</strong>
        </label>
      </div>
    </fieldset>
  );
}


