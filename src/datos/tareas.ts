/**
 * Archivo: tareas.ts.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import type { Task } from '../tipos/tarea';

// Separamos los datos iniciales del código visual. La lista comienza vacía
// porque las tareas reales se crean desde la interfaz y luego se persisten
// en localStorage. No se vuelven a insertar ejemplos después de borrar todo.
export const initialTasks: Task[] = [];


