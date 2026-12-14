/**
 * Archivo: ContextoTareas.tsx
 * Proyecto: R2 - Manejo de rutas.
 *
 * Propósito: concentra el estado de tareas, el tema y la persistencia.
 * Responsabilidad: coordinar operaciones atómicas sobre localStorage y
 * sincronización entre pestañas, sin mezclar componentes visuales.
 * Excepciones de nomenclatura: ContextoTareas y Task mantienen sus nombres
 * porque son contratos internos ya referenciados por pruebas e imports.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { initialTasks } from '../datos/tareas';
import type { Task, TaskDraft } from '../tipos/tarea';
import {
  downloadTasksAsJson, generateUniqueTaskId, hasPendingDuplicate, loadTasks, loadTheme,
  saveTasks, saveTheme, TASKS_STORAGE_KEY,
} from '../utilidades/utilidadesTareas';
import { ContextoTareas } from './definicionesContextoTareas';
import type { TaskOperationResult } from './definicionesContextoTareas';

export type { TaskOperationResult } from './definicionesContextoTareas';

const EXTERNAL_CHANGE_MESSAGE = 'La lista cambió en otra pestaña. Se cargaron los datos más recientes; revisá la operación y volvé a intentarlo.';
const PERSISTENCE_ERROR_MESSAGE = 'No se pudieron guardar los cambios en este navegador.';
const MISSING_TASK = 'La tarea ya no existe; probablemente fue eliminada en otra pestaña.';

function hasSameTaskVersion(current: Task, expected: Partial<Task>): boolean {
  const keys: (keyof Task)[] = ['id', 'title', 'description', 'createdAt', 'updatedAt', 'completed', 'completedAt'];
  return keys.every((key) => current[key] === expected[key]);
}

function failure(message: string, storageVersion?: string | null): TaskOperationResult {
  return { success: false, message, storageVersion };
}

export function TaskProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(() => loadTasks(initialTasks));
  const [loadedTheme] = useState(loadTheme);
  const [tareas, setTasks] = useState(loaded.tareas);
  const [theme, setTheme] = useState(loadedTheme.theme);
  const appliedTheme = useRef(theme);
  const [taskPersistenceError, setTaskPersistenceError] = useState(loaded.warning);
  const [themePersistenceError, setThemePersistenceError] = useState(loadedTheme.warning);
  const [storageVersion, setStorageVersion] = useState(loaded.stored ?? null);
  const lastKnownStorageValue = useRef(storageVersion);

  const publishTasks = useCallback((next: Task[], version: string | null, warning = '') => {
    lastKnownStorageValue.current = version;
    setStorageVersion(version);
    setTasks(next);
    setTaskPersistenceError(warning);
  }, []);

  const commitTasks = useCallback((next: Task[], task?: Task): TaskOperationResult => {
    if (!saveTasks(next)) {
      setTaskPersistenceError(PERSISTENCE_ERROR_MESSAGE);
      return failure(PERSISTENCE_ERROR_MESSAGE);
    }
    publishTasks(next, JSON.stringify(next));
    return { success: true, task };
  }, [publishTasks]);

  const operate = useCallback(async (
    apply: (current: Task[], version: string | null) => TaskOperationResult,
    targetId?: string,
  ): Promise<TaskOperationResult> => {
    if (!navigator.locks) return failure('El navegador no permite coordinar el guardado entre pestañas. Los datos se conservaron.');
    try {
      return await navigator.locks.request(TASKS_STORAGE_KEY, () => {
        const current = loadTasks(initialTasks);
        const version = current.stored ?? null;
        if (current.blocked || version !== lastKnownStorageValue.current) {
          const message = current.warning || EXTERNAL_CHANGE_MESSAGE;
          publishTasks(current.tareas, version, message);
          if (current.blocked) return failure(message);
          return failure(targetId && !current.tareas.some(({ id }) => id === targetId) ? MISSING_TASK : message, version);
        }
        return apply(current.tareas, version);
      });
    } catch {
      setTaskPersistenceError(PERSISTENCE_ERROR_MESSAGE);
      return failure(PERSISTENCE_ERROR_MESSAGE);
    }
  }, [publishTasks]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== TASKS_STORAGE_KEY && event.key !== null) return;
      const current = loadTasks(initialTasks);
      const version = current.stored ?? null;
      if (!current.blocked && version === lastKnownStorageValue.current) return;
      publishTasks(current.tareas, version, current.warning || EXTERNAL_CHANGE_MESSAGE);
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [publishTasks]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (appliedTheme.current === theme) return;
    appliedTheme.current = theme;
    if (saveTheme(theme)) setThemePersistenceError('');
    else setThemePersistenceError('No se pudo guardar el tema en este navegador.');
  }, [theme]);

  const createTask = useCallback((draft: TaskDraft, expectedVersion?: string | null) => operate((current, version) => {
    if (expectedVersion !== undefined && version !== expectedVersion) return failure(EXTERNAL_CHANGE_MESSAGE, version);
    if (!draft.completed && hasPendingDuplicate(current, draft.title)) {
      return failure('Ya existe una tarea incompleta con ese título.');
    }
    const createdAt = new Date().toISOString();
    const task: Task = {
      id: generateUniqueTaskId(current), title: draft.title, description: draft.description,
      completed: draft.completed, createdAt, completedAt: draft.completed ? createdAt : undefined,
    };
    return commitTasks([...current, task], task);
  }), [commitTasks, operate]);

  const saveEdit = useCallback((current: Task[], task: Task, draft: TaskDraft): TaskOperationResult => {
    if (!draft.completed && hasPendingDuplicate(current, draft.title, task.id)) {
      return failure('Otra tarea incompleta ya utiliza ese título.');
    }
    if (task.title === draft.title && task.description === draft.description && task.completed === draft.completed) {
      return { success: true, task };
    }
    const updatedAt = new Date().toISOString();
    const completedAt = draft.completed ? task.completedAt ?? (!task.completed ? updatedAt : undefined) : undefined;
    const nextTask = { ...task, ...draft, updatedAt, completedAt };
    return commitTasks(current.map((item) => item.id === task.id ? nextTask : item), nextTask);
  }, [commitTasks]);

  const updateTask = useCallback((id: string, draft: TaskDraft, expected?: Partial<Task>, expectedVersion?: string | null) =>
    operate((current, version) => {
      const task = current.find((item) => item.id === id);
      if (!task) return failure(MISSING_TASK);
      if (expectedVersion !== undefined && version !== expectedVersion) return failure(EXTERNAL_CHANGE_MESSAGE, version);
      if (expected && !hasSameTaskVersion(task, expected)) {
        return failure('La tarea cambió en otra pestaña. Revisá la versión actual antes de guardar.');
      }
      return saveEdit(current, task, draft);
    }, id), [operate, saveEdit]);

  const deleteTask = useCallback((id: string, expected?: Task) => operate((current) => {
    const task = current.find((item) => item.id === id);
    if (!task) return failure(MISSING_TASK);
    if (expected && !hasSameTaskVersion(task, expected)) return failure(EXTERNAL_CHANGE_MESSAGE);
    return commitTasks(current.filter((item) => item.id !== id));
  }, id), [commitTasks, operate]);

  const toggleTask = useCallback((id: string, expected?: Task) => operate((current) => {
    const task = current.find((item) => item.id === id);
    if (!task) return failure(MISSING_TASK);
    if (expected && !hasSameTaskVersion(task, expected)) return failure(EXTERNAL_CHANGE_MESSAGE);
    return saveEdit(current, task, { title: task.title, description: task.description, completed: !task.completed });
  }, id), [operate, saveEdit]);

  const getTask = useCallback((id: string) => tareas.find((task) => task.id === id), [tareas]);
  const toggleTheme = useCallback(() => setTheme((current) => current === 'light' ? 'dark' : 'light'), []);
  const downloadCurrentTasks = useCallback(() => downloadTasksAsJson(tareas), [tareas]);
  const clearPersistedTasks = useCallback(() => operate(() => commitTasks([])), [commitTasks, operate]);
  const persistenceError = taskPersistenceError || themePersistenceError;

  const value = useMemo(() => ({
    tareas, storageVersion, theme, persistenceError, createTask, updateTask, deleteTask, toggleTask, getTask,
    toggleTheme, downloadTasks: downloadCurrentTasks, clearPersistedTasks,
  }), [tareas, storageVersion, theme, persistenceError, createTask, updateTask, deleteTask, toggleTask, getTask, toggleTheme, downloadCurrentTasks, clearPersistedTasks]);

  return <ContextoTareas.Provider value={value}>{children}</ContextoTareas.Provider>;
}


