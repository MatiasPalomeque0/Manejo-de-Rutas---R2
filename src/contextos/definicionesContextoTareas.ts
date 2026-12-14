/**
 * Archivo: definicionesContextoTareas.ts.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { createContext } from 'react';
import type { Task, TaskDraft, Theme } from '../tipos/tarea';

/** Resultado uniforme para mostrar errores de negocio en los formularios. */
export interface TaskOperationResult {
  success: boolean;
  message?: string;
  task?: Task;
  storageVersion?: string | null;
}

/** API pública que comparten las páginas y los componentes de tareas. */
export interface ContextoTareasValue {
  tareas: Task[];
  storageVersion: string | null;
  theme: Theme;
  persistenceError: string;
  createTask: (draft: TaskDraft, expectedStorageVersion?: string | null) => Promise<TaskOperationResult>;
  updateTask: (id: string, draft: TaskDraft, expectedTask?: Partial<Task>, expectedStorageVersion?: string | null) => Promise<TaskOperationResult>;
  deleteTask: (id: string, expected?: Task) => Promise<TaskOperationResult>;
  toggleTask: (id: string, expected?: Task) => Promise<TaskOperationResult>;
  getTask: (id: string) => Task | undefined;
  toggleTheme: () => void;
  downloadTasks: () => void;
  clearPersistedTasks: () => Promise<TaskOperationResult>;
}

/**
 * Contexto compartido por las páginas y componentes de tareas.
 *
 * Mantener la definición separada del provider evita importar una implementación
 * concreta en los consumidores y hace explícito el contrato disponible.
 */
export const ContextoTareas = createContext<ContextoTareasValue | undefined>(undefined);


