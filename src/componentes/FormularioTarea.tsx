/**
 * Archivo: FormularioTarea.tsx
 * Proyecto: R2 - Manejo de rutas.
 *
 * Propósito: formulario controlado de creación y edición con vista previa.
 * Responsabilidad: validar el borrador y emitir una operación al contexto;
 * no contiene consultas directas ni modifica localStorage.
 */
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Task, TaskDraft } from '../tipos/tarea';
import type { TaskOperationResult } from '../contextos/definicionesContextoTareas';
import { cleanTitle, countGraphemes, hasVisibleTitleContent } from '../utilidades/utilidadesTareas';
import { TarjetaTarea } from './TarjetaTarea';
import { SelectorEstadoTarea } from './SelectorEstadoTarea';
import { useGuardiaNavegacion } from './usarGuardiaNavegacion';

interface FormularioTareaProps {
  initialValues?: Task;
  storageVersion?: string | null;
  submitLabel: string;
  onSubmit: (draft: TaskDraft, originalValues?: Task, originalStorageVersion?: string | null) => TaskOperationResult | Promise<TaskOperationResult>;
}

interface FormErrors {
  title?: string;
  description?: string;
  form?: string;
}

function validateForm(draft: TaskDraft): FormErrors {
  const errors: FormErrors = {};
  const title = cleanTitle(draft.title);
  const titleLength = countGraphemes(title);

  if (!draft.title) errors.title = 'El título es obligatorio.';
  else if (!hasVisibleTitleContent(title)) errors.title = 'El título no puede contener solamente espacios o caracteres invisibles.';
  else if (titleLength < 2) errors.title = 'El título debe tener al menos 2 caracteres visibles.';
  else if (titleLength > 100) errors.title = 'El título no puede superar los 100 caracteres visibles.';
  if (draft.description.trim().length > 2000) errors.description = 'La descripción no puede superar los 2000 caracteres.';
  return errors;
}

export function FormularioTarea({ initialValues, storageVersion, submitLabel, onSubmit }: FormularioTareaProps) {
  const [initialDraft] = useState<TaskDraft>(() => ({
    title: initialValues?.title ?? '',
    description: initialValues?.description ?? '',
    completed: initialValues?.completed ?? false,
  }));
  const [draft, setDraft] = useState(initialDraft);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLock = useRef(false);
  const originalValues = useRef(initialValues);
  const originalStorageVersion = useRef(storageVersion);
  const { setDirty, markClean } = useGuardiaNavegacion();
  const hasChanges = draft.title !== initialDraft.title
    || draft.description !== initialDraft.description
    || draft.completed !== initialDraft.completed;

  useEffect(() => {
    setDirty(hasChanges);
  }, [hasChanges, setDirty]);
  useEffect(() => () => markClean(), [markClean]);

  const updateValue = <K extends keyof TaskDraft>(field: K, value: TaskDraft[K]) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
  };

  const title = cleanTitle(draft.title);
  const description = draft.description.trim();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current) return;

    const nextErrors = validateForm(draft);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);
    try {
      const result = await onSubmit({ title, description, completed: draft.completed }, originalValues.current, originalStorageVersion.current);
      if (result.success) {
        markClean();
      } else {
        // Crear puede reintentarse después de revisar la lista. Editar conserva su instantánea.
        if (!initialValues) originalStorageVersion.current = result.storageVersion === undefined ? storageVersion : result.storageVersion;
        submitLock.current = false;
        setErrors({ form: result.message ?? 'No se pudo guardar la tarea.' });
      }
    } catch {
      submitLock.current = false;
      setErrors({ form: 'No se pudo guardar la tarea. Intentá nuevamente.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="task-editor mt-4">
      <div className="form-panel">
        <h1 className="display-6 fw-bold mb-4">{initialValues ? 'Editar tarea' : 'Crear tarea'}</h1>
        <form onSubmit={handleSubmit} noValidate aria-describedby={errors.form ? 'task-form-error' : undefined}>
          <div className="mb-4">
            <label className="form-label" htmlFor="task-title">Título <span aria-hidden="true">*</span><span className="visually-hidden"> obligatorio</span></label>
            <input
              className={`form-control ${errors.title ? 'is-invalid' : ''}`}
              id="task-title" value={draft.title} onChange={(event) => updateValue('title', event.target.value)}
              required aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'title-help title-error' : 'title-help'}
            />
            <div className="form-text" id="title-help">{countGraphemes(title)}/100 caracteres visibles</div>
            {errors.title && <div className="invalid-feedback" id="title-error" role="alert">{errors.title}</div>}
          </div>
          <div className="mb-4">
            <label className="form-label" htmlFor="task-description">Descripción <span className="fw-normal text-muted">(opcional)</span></label>
            <textarea
              className={`form-control ${errors.description ? 'is-invalid' : ''}`}
              id="task-description" rows={5} value={draft.description} onChange={(event) => updateValue('description', event.target.value)}
              maxLength={2000} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'description-help description-error' : 'description-help'}
            />
            <div className="form-text" id="description-help">{draft.description.length}/2000 caracteres</div>
            {errors.description && <div className="invalid-feedback" id="description-error" role="alert">{errors.description}</div>}
          </div>

          <SelectorEstadoTarea label={initialValues ? 'Estado' : 'Estado inicial'} completed={draft.completed} onChange={(completed) => updateValue('completed', completed)} />

          {errors.form && <div className="alert alert-danger" id="task-form-error" role="alert">{errors.form}</div>}
          <div className="d-flex flex-column flex-sm-row gap-3 pt-2">
            <button className="btn btn-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Guardando...' : submitLabel}</button>
            <Link className="btn btn-outline-secondary" to="/">Cancelar</Link>
          </div>
        </form>
      </div>
      <aside aria-labelledby="preview-title">
        <h2 className="h5 mb-3" id="preview-title">Vista previa</h2>
        <TarjetaTarea task={{
          title: hasVisibleTitleContent(title) ? title : 'Título de la tarea',
          description,
          completed: draft.completed,
          createdAt: initialValues?.createdAt ?? new Date().toISOString(),
        }} />
      </aside>
    </div>
  );
}


