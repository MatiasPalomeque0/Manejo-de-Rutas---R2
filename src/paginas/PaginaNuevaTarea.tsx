/**
 * Archivo: PaginaNuevaTarea.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { Link, useNavigate } from 'react-router-dom';
import { FormularioTarea } from '../componentes/FormularioTarea';
import { useGuardiaNavegacion } from '../componentes/usarGuardiaNavegacion';
import { useTareas } from '../contextos/useTareas';
import { taskPath } from '../utilidades/rutasTareas';

export function PaginaNuevaTarea() {
  const { createTask, storageVersion } = useTareas();
  const navigate = useNavigate();
  const { markClean } = useGuardiaNavegacion();

  return (
    <div className="page-section task-editor-section">
      <Link className="back-link" to="/">← Volver al listado</Link>
      <FormularioTarea
        storageVersion={storageVersion}
        submitLabel="Guardar tarea"
        onSubmit={async (draft, _originalValues, originalStorageVersion) => {
          const result = await createTask(draft, originalStorageVersion);
          if (result.success && result.task) {
            markClean();
            navigate(taskPath(result.task.id), { state: { message: 'Tarea creada correctamente.' } });
          }
          return result;
        }}
      />
    </div>
  );
}


