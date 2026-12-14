/**
 * Archivo: PaginaEditarTarea.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useRef } from 'react';
import { FormularioTarea } from '../componentes/FormularioTarea';
import { useGuardiaNavegacion } from '../componentes/usarGuardiaNavegacion';
import { useTareas } from '../contextos/useTareas';
import { taskIdFromSegment, taskPath } from '../utilidades/rutasTareas';

export function PaginaEditarTarea() {
  const { id } = useParams<{ id: string }>();
  return <EditTask key={id} id={taskIdFromSegment(id)} />;
}

function EditTask({ id }: { id?: string }) {
  const { getTask, updateTask, storageVersion } = useTareas();
  const navigate = useNavigate();
  const { markClean } = useGuardiaNavegacion();
  // La instantánea conserva el borrador y permite detectar cambios de otra pestaña.
  const originalTask = useRef(id ? getTask(id) : undefined).current;

  if (!originalTask) return <div className="page-section narrow-section"><div className="message-panel text-center"><h1 className="h3">Tarea no encontrada</h1><p className="mb-4">No se puede editar una tarea que no existe.</p><Link className="btn btn-primary" to="/">Volver al inicio</Link></div></div>;

  const detailPath = taskPath(originalTask.id);

  return (
    <div className="page-section task-editor-section">
      <Link className="back-link" to={detailPath}>← Volver al detalle</Link>
      <FormularioTarea
        initialValues={originalTask}
        storageVersion={storageVersion}
        submitLabel="Guardar cambios"
        onSubmit={async (draft, originalValues, originalStorageVersion) => {
          const result = await updateTask(originalTask.id, draft, originalValues, originalStorageVersion);
          if (result.success) {
            markClean();
            navigate(detailPath, { state: { message: 'Tarea actualizada correctamente.' } });
          }
          return result;
        }}
      />
    </div>
  );
}


