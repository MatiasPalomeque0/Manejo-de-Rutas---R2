/**
 * Archivo: utilidadesTareas.test.ts.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Task } from '../tipos/tarea';
import {
  countGraphemes,
  hasVisibleTitleContent,
  isValidTask,
  loadTasks,
  loadTheme,
  normalizeTaskTitle,
  saveTasks,
  saveTheme,
  TASKS_RECOVERY_STORAGE_KEY,
  TASKS_STORAGE_KEY,
} from './utilidadesTareas';

const incompleteTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'task-1',
  title: 'Comprar pan',
  description: 'Ir a la panadería',
  createdAt: '2026-11-01T12:00:00.000Z',
  completed: false,
  ...overrides,
});

describe('utilidadesTareas', () => {
  beforeEach(() => localStorage.clear());

  it('normaliza mayúsculas y espacios para búsquedas y duplicados', () => {
    expect(normalizeTaskTitle('  COMPRAR   pan  ')).toBe('comprar pan');
    expect(normalizeTaskTitle('comprar pan')).toBe(normalizeTaskTitle('Comprar pan'));
    expect(normalizeTaskTitle('cafe\u0301')).toBe(normalizeTaskTitle('café'));
  });

  it('cuenta grafemas visibles sin romper emojis ni acentos combinados', () => {
    expect(countGraphemes('😀')).toBe(1);
    expect(countGraphemes('👨‍👩‍👧‍👦')).toBe(1);
    expect(countGraphemes('e\u0301')).toBe(1);
    expect(countGraphemes('a'.repeat(100))).toBe(100);
    expect(countGraphemes('a'.repeat(101))).toBe(101);
  });

  it('distingue títulos visibles de espacios y formatos aislados', () => {
    expect(hasVisibleTitleContent(' \t\n')).toBe(false);
    expect(hasVisibleTitleContent('\u200B\u200B\uFEFF')).toBe(false);
    expect(hasVisibleTitleContent('ñ')).toBe(true);
    expect(hasVisibleTitleContent('👨‍👩‍👧‍👦')).toBe(true);
  });

  it('lee tareas de respaldos anteriores sin exigir ni regrabar sus campos retirados', () => {
    const legacy = { ...incompleteTask(), priority: 'alta', dueDate: '2026-04-06' };
    const raw = JSON.stringify([legacy], null, 2);
    localStorage.setItem(TASKS_STORAGE_KEY, raw);

    expect(loadTasks([])).toMatchObject({ tareas: [legacy], warning: '' });
    expect(localStorage.getItem(TASKS_STORAGE_KEY)).toBe(raw);
    expect(localStorage.getItem(TASKS_RECOVERY_STORAGE_KEY)).toBeNull();
  });

  it('exige coherencia entre completed y completedAt', () => {
    expect(isValidTask(incompleteTask())).toBe(true);
    expect(isValidTask(incompleteTask({ completed: false, completedAt: '2026-11-02T10:00:00.000Z' }))).toBe(false);
    expect(isValidTask(incompleteTask({ completed: true }))).toBe(true);
    expect(isValidTask(incompleteTask({ completed: true, completedAt: '2026-11-02T10:00:00.000Z' }))).toBe(true);
  });

  it('recupera registros válidos, repara IDs duplicados y preserva el original', () => {
    const duplicate = incompleteTask({ id: 'same-id', title: 'Segunda' });
    const stored = JSON.stringify([incompleteTask({ id: 'same-id' }), duplicate, { broken: true }]);
    localStorage.setItem(TASKS_STORAGE_KEY, stored);

    const result = loadTasks([]);

    expect(result.tareas).toHaveLength(2);
    expect(new Set(result.tareas.map((task) => task.id)).size).toBe(2);
    expect(result.warning).toContain('2 tarea(s)');
    expect(localStorage.getItem(TASKS_RECOVERY_STORAGE_KEY)).toBe(stored);
  });

  it('no sobrescribe JSON ilegible y deja una lista segura en memoria', () => {
    const corrupted = '{no es json';
    localStorage.setItem(TASKS_STORAGE_KEY, corrupted);

    const result = loadTasks([]);

    expect(result.tareas).toEqual([]);
    expect(localStorage.getItem(TASKS_STORAGE_KEY)).toBe(corrupted);
    expect(localStorage.getItem(TASKS_RECOVERY_STORAGE_KEY)).toBe(corrupted);
  });

  it('continúa en memoria si localStorage está bloqueado', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    const result = loadTasks([]);

    expect(result.tareas).toEqual([]);
    expect(result.warning).toContain('almacenamiento local');
    expect(getItem).toHaveBeenCalled();
  });

  it('continúa en modo claro si la lectura del tema está bloqueada', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    expect(loadTheme()).toEqual({
      theme: 'light',
      warning: expect.stringContaining('preferencia de tema'),
    });
  });

  it('comunica cuando la escritura del tema no está disponible', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    expect(saveTheme('dark')).toBe(false);
  });

  it('guarda tareas válidas y comunica éxito', () => {
    expect(saveTasks([incompleteTask()])).toBe(true);
    expect(JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) ?? 'null')).toHaveLength(1);
  });
});


