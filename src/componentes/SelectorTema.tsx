/**
 * Archivo: SelectorTema.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { useTareas } from '../contextos/useTareas';

/** Cambia el tema persistido en el contexto y expone el estado con un nombre accesible. */
export function SelectorTema() {
  const { theme, toggleTheme } = useTareas();
  const isDark = theme === 'dark';

  const label = isDark ? 'Cambiar al modo claro' : 'Cambiar al modo oscuro';

  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={label} title={label}>
      <span aria-hidden="true">{isDark ? '☼' : '☾'}</span>
    </button>
  );
}


