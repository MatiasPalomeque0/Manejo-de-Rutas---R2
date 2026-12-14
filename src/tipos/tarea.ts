/**
 * Archivo: tarea.ts.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Manejo de Rutas - R2.
 * Propósito: Implementa la responsabilidad principal indicada por el nombre y la ubicación del módulo.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
/** Modelo de una tarea y sus fechas internas. */
export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt?: string;
  completed: boolean;
  completedAt?: string;
}

export type TaskDraft = Pick<Task, 'title' | 'description' | 'completed'>;

export type Theme = 'light' | 'dark';



