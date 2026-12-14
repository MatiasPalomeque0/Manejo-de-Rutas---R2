/**
 * Archivo: configuracionPruebas.ts.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom no ofrece Web Locks. Se modela una cola exclusiva para probar el flujo local.
const colas = new Map<string, Promise<unknown>>();
Object.defineProperty(navigator, "locks", { configurable: true, value: {
  request<T>(nombre: string, aplicar: () => T): Promise<T> {
    const actual = (colas.get(nombre) ?? Promise.resolve()).then(aplicar);
    colas.set(nombre, actual.then(() => undefined, () => undefined));
    return actual;
  },
} });

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});


