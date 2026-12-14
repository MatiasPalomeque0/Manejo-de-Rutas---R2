/**
 * Archivo: ContextoTareas.test.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ReactNode } from 'react';
import { TaskProvider } from './ContextoTareas';
import { useTareas } from './useTareas';
import { TASKS_STORAGE_KEY } from '../utilidades/utilidadesTareas';

function wrapper({ children }: { children: ReactNode }) {
  return <TaskProvider>{children}</TaskProvider>;
}

describe('ContextoTareas', () => {
  it('conserva intacto el JSON al abrir o guardar una edición sin cambios', async () => {
    const legacy = {
      id: 'vieja-1',
      title: 'Tarea guardada',
      description: '',
      createdAt: '2026-01-02T10:00:00.000Z',
      completed: false,
      priority: 'baja',
      dueDate: '2026-01-05',
    };
    const raw = JSON.stringify([legacy], null, 2);
    localStorage.setItem(TASKS_STORAGE_KEY, raw);
    const { result } = renderHook(() => useTareas(), { wrapper: TaskProvider });

    expect(localStorage.getItem(TASKS_STORAGE_KEY)).toBe(raw);
    await act(async () => {
      expect((await result.current.updateTask(legacy.id, { title: legacy.title, description: '', completed: false })).success).toBe(true);
    });
    expect(localStorage.getItem(TASKS_STORAGE_KEY)).toBe(raw);

    await act(async () => {
      expect((await result.current.updateTask(legacy.id, { title: 'Título editado', description: '', completed: true })).success).toBe(true);
    });
    expect(JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) ?? '[]')).toEqual([
      expect.objectContaining({ ...legacy, title: 'Título editado', completed: true, updatedAt: expect.any(String) }),
    ]);
  });

  it('crea, rechaza duplicados pendientes y permite repetir un título completo', async () => {
    const { result } = renderHook(() => useTareas(), { wrapper });

    let firstId = '';
    await act(async () => {
      const created = await result.current.createTask({ title: 'Comprar pan', description: '', completed: false });
      firstId = created.task?.id ?? '';
    });

    expect(result.current.tareas).toHaveLength(1);
    expect((await result.current.createTask({ title: ' comprar   PAN ', description: '', completed: false })).success).toBe(false);
    expect((await result.current.createTask({ title: 'Comprar pan', description: '', completed: true })).success).toBe(true);

    await act(async () => { await result.current.toggleTask(firstId); });
    expect(result.current.tareas.find((task) => task.id === firstId)?.completed).toBe(true);
  });

  it('edita sin cambiar ID ni fecha de creación y reabre limpiando completedAt', async () => {
    const { result } = renderHook(() => useTareas(), { wrapper });
    let id = '';

    await act(async () => {
      const created = await result.current.createTask({ title: 'Estudiar React', description: 'Hooks', completed: true });
      id = created.task?.id ?? '';
    });

    const original = result.current.tareas[0];
    await act(async () => {
      await result.current.updateTask(id, { ...original, title: 'Estudiar TypeScript', completed: true });
    });

    const edited = result.current.tareas[0];
    expect(edited.id).toBe(id);
    expect(edited.createdAt).toBe(original.createdAt);
    expect(edited.title).toBe('Estudiar TypeScript');
    expect(edited.completedAt).toBeDefined();

    await act(async () => { await result.current.toggleTask(id); });
    expect(result.current.tareas[0].completed).toBe(false);
    expect(result.current.tareas[0].completedAt).toBeUndefined();
  });

  it('conserva una tarea completa histórica sin inventar su fecha faltante', async () => {
    const legacyTask = {
      id: 'legacy-complete',
      title: 'Actividad histórica',
      description: '',
      createdAt: '2026-10-01T12:00:00.000Z',
      completed: true,
    };
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify([legacyTask]));
    const { result } = renderHook(() => useTareas(), { wrapper });

    await act(async () => {
      await result.current.updateTask(legacyTask.id, { ...legacyTask, title: 'Actividad actualizada' });
    });

    expect(result.current.tareas[0].completed).toBe(true);
    expect(result.current.tareas[0].completedAt).toBeUndefined();
  });

  it('elimina exclusivamente la tarea indicada y persiste la lista vacía', async () => {
    const { result } = renderHook(() => useTareas(), { wrapper });
    let firstId = '';
    await act(async () => {
      firstId = (await result.current.createTask({ title: 'Primera', description: '', completed: false })).task?.id ?? '';
      await result.current.createTask({ title: 'Segunda', description: '', completed: false });
    });

    await act(async () => { await result.current.deleteTask(firstId); });
    expect(result.current.tareas).toHaveLength(1);
    await act(async () => { await result.current.clearPersistedTasks(); });
    expect(result.current.tareas).toEqual([]);
  });

  it('repara un conjunto con múltiples IDs repetidos y luego opera por ID único', async () => {
    const base = {
      title: 'Tarea repetida',
      description: '',
      createdAt: '2026-11-01T12:00:00.000Z',
      completed: false,
    } as const;
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify([
      { ...base, id: 'same' },
      { ...base, id: 'same', title: 'Otra repetida' },
      { ...base, id: 'same', title: 'Tercera repetida' },
    ]));

    const { result } = renderHook(() => useTareas(), { wrapper });
    const ids = result.current.tareas.map((task) => task.id);
    expect(result.current.tareas).toHaveLength(3);
    expect(new Set(ids).size).toBe(3);

    await act(async () => { await result.current.deleteTask(ids[0]); });
    expect(result.current.tareas).toHaveLength(2);
    expect(result.current.tareas.map((task) => task.id)).not.toContain(ids[0]);
  });

  it('rechaza crear con una copia obsoleta y carga la lista externa', async () => {
    const { result } = renderHook(() => useTareas(), { wrapper });
    const externalTask = {
      id: 'external-task',
      title: 'Creada en otra pestaña',
      description: '',
      createdAt: '2026-11-03T12:00:00.000Z',
      completed: false,
    };
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify([externalTask]));

    let operation: Awaited<ReturnType<typeof result.current.createTask>>;
    await act(async () => {
      operation = await result.current.createTask({ title: 'Nueva local', description: '', completed: false });
    });

    expect(operation!.success).toBe(false);
    expect(operation!.message).toContain('otra pestaña');
    expect(result.current.tareas).toEqual([externalTask]);
    expect(JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) ?? 'null')).toEqual([externalTask]);
  });

  it('rechaza guardar una edición cuando la versión cambió en otra pestaña', async () => {
    const { result } = renderHook(() => useTareas(), { wrapper });
    let id = '';
    await act(async () => {
      id = (await result.current.createTask({ title: 'Versión original', description: 'A', completed: false })).task?.id ?? '';
    });
    const original = result.current.tareas[0];
    const external = { ...original, description: 'Cambio externo', updatedAt: '2026-11-03T12:01:00.000Z' };
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify([external]));
    await act(async () => {
      window.dispatchEvent(new StorageEvent('storage', { key: TASKS_STORAGE_KEY, newValue: JSON.stringify([external]) }));
    });

    let operation: Awaited<ReturnType<typeof result.current.updateTask>>;
    await act(async () => {
      operation = await result.current.updateTask(id, { ...original, description: 'Cambio antiguo' }, original);
    });

    expect(operation!.success).toBe(false);
    expect(operation!.message).toContain('cambió en otra pestaña');
    expect(result.current.tareas[0].description).toBe('Cambio externo');
  });

  it('no recrea una tarea eliminada externamente al guardar su edición', async () => {
    const { result } = renderHook(() => useTareas(), { wrapper });
    let id = '';
    await act(async () => {
      id = (await result.current.createTask({ title: 'Será eliminada', description: '', completed: false })).task?.id ?? '';
    });
    const original = result.current.tareas[0];
    localStorage.setItem(TASKS_STORAGE_KEY, '[]');
    await act(async () => {
      window.dispatchEvent(new StorageEvent('storage', { key: TASKS_STORAGE_KEY, newValue: '[]' }));
    });

    let operation: Awaited<ReturnType<typeof result.current.updateTask>>;
    await act(async () => {
      operation = await result.current.updateTask(id, { ...original, title: 'No debe reaparecer' }, original);
    });

    expect(operation!.success).toBe(false);
    expect(operation!.message).toContain('ya no existe');
    expect(result.current.tareas).toEqual([]);
    expect(JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) ?? 'null')).toEqual([]);
  });

  it('rechaza reabrir o completar cuando el estado externo todavía no fue revisado', async () => {
    const { result } = renderHook(() => useTareas(), { wrapper });
    let id = '';
    await act(async () => {
      id = (await result.current.createTask({ title: 'Estado compartido', description: '', completed: false })).task?.id ?? '';
    });
    const original = result.current.tareas[0];
    const external = { ...original, completed: true, completedAt: '2026-11-03T12:00:00.000Z', updatedAt: '2026-11-03T12:00:00.000Z' };
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify([external]));

    let operation: Awaited<ReturnType<typeof result.current.toggleTask>>;
    await act(async () => {
      operation = await result.current.toggleTask(id);
    });

    expect(operation!.success).toBe(false);
    expect(operation!.message).toContain('otra pestaña');
    expect(JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) ?? 'null')).toEqual([external]);
  });
});


