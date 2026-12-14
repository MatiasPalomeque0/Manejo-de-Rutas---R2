/**
 * Archivo: rutasTareas.test.ts.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { describe, expect, it } from 'vitest';
import { taskIdFromSegment, taskPath } from './rutasTareas';

describe('Identidad de rutas heredadas', () => {
  it('conserva las URL existentes de IDs convencionales', () => {
    expect(taskPath('tarea-01')).toBe('/tareas/tarea-01');
    expect(taskIdFromSegment('tarea-01')).toBe('tarea-01');
  });

  it('distingue IDs con barras, escapes literales y segmentos especiales', () => {
    const ids = ['legado/a', 'legado%2Fa', '.', '..', '~0061', '東京 #ñ', 'a', 'a.', 'uno?dos'];
    const segmentos = ids.map((id) => taskPath(id).slice('/tareas/'.length));
    expect(new Set(segmentos).size).toBe(ids.length);
    expect(segmentos.map(taskIdFromSegment)).toEqual(ids);
    expect(taskIdFromSegment('~0061')).toBeUndefined();
    expect(taskIdFromSegment('~invalid')).toBeUndefined();
  });
});


