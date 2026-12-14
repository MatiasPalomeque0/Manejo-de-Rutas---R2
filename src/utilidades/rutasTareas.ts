/**
 * Archivo: rutasTareas.ts.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
const SAFE_SEGMENT = /^(?!\.{1,2}$)[\w.-]+$/;
const LEGACY_SEGMENT = /^~(?:[0-9a-f]{4})+$/;

export function taskPath(id: string): string {
  // Los IDs con separadores, porcentajes o segmentos especiales quedan en un
  // espacio distinto al de las rutas existentes. El original no se modifica.
  const segment = SAFE_SEGMENT.test(id) ? id
    : '~' + id.split('').map((character) => character.charCodeAt(0).toString(16).padStart(4, '0')).join('');
  return '/tareas/' + segment;
}

export function taskIdFromSegment(segment: string | undefined): string | undefined {
  if (!segment || !segment.startsWith('~')) return segment;
  if (!LEGACY_SEGMENT.test(segment)) return undefined;
  const id = segment.slice(1).replace(/.{4}/g, (unit) => String.fromCharCode(parseInt(unit, 16)));
  return SAFE_SEGMENT.test(id) ? undefined : id;
}


