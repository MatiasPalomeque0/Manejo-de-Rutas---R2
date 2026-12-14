/**
 * Archivo: utilidadesTareas.ts.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import type { Task, Theme } from '../tipos/tarea';

/**
 * Archivo: utilidadesTareas.ts
 * Proyecto: R2 - Manejo de rutas.
 * Propósito: normalización, validación, serialización y almacenamiento seguro.
 * No renderiza componentes ni realiza navegación.
 */
// Estas claves son parte del contrato de persistencia local de R2. Cambiarlas
// rompería la recuperación de las tareas existentes en el navegador.
// Estas claves no se traducen: forman parte del contrato histórico de
// persistencia y deben seguir leyendo los datos ya guardados por R2.
export const TASKS_STORAGE_KEY = 'manejo-rutas-r2-tasks';
export const TASKS_RECOVERY_STORAGE_KEY = 'manejo-rutas-r2-tasks-recovery';
export const THEME_STORAGE_KEY = 'manejo-rutas-r2-theme';

const INVISIBLE_TITLE_CHARACTERS = /[\p{White_Space}\p{Cf}\p{M}]/gu;

/** Quita espacios exteriores y unifica grupos internos para mostrar títulos consistentes. */
export function cleanTitle(title: string): string {
  return title.normalize('NFC').trim().replace(/\s+/g, ' ');
}

/**
 * Comprueba que el título tenga contenido visible sin eliminar caracteres del
 * texto original. Los formatos Unicode y las marcas combinantes se ignoran
 * solamente para esta comprobación, porque pueden existir aislados sin que el
 * usuario vea un título real; no se eliminan de títulos que sí tienen letras o
 * emojis visibles.
 */
export function hasVisibleTitleContent(title: string): boolean {
  return title.normalize('NFC').replace(INVISIBLE_TITLE_CHARACTERS, '').length > 0;
}

/** Cuenta caracteres percibidos por el usuario, no unidades UTF-16 de JS. */
export function countGraphemes(value: string): number {
  const normalized = value.normalize('NFC');
  if (typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(normalized)).length;
  }
  return Array.from(normalized).length;
}

/** Produce la clave usada para comparar títulos sin distinguir mayúsculas. */
export function normalizeTaskTitle(title: string): string {
  // Se comparan títulos sin distinguir mayúsculas, pero se conserva el texto
  // normalizado para que la interfaz siga siendo legible. NFC hace equivalentes
  // las variantes Unicode compuestas y descompuestas sin eliminar las tildes.
  return cleanTitle(title).normalize('NFC').toLocaleLowerCase('es-AR');
}

/**
 * Aplica la política de duplicados: solo bloquea otra tarea incompleta con el
 * mismo título normalizado. `excludeId` permite editar la propia tarea.
 */
export function hasPendingDuplicate(tareas: Task[], title: string, excludeId?: string): boolean {
  const normalizedTitle = normalizeTaskTitle(title);
  return tareas.some(
    (task) => task.id !== excludeId && !task.completed && normalizeTaskTitle(task.title) === normalizedTitle,
  );
}

/** Genera un ID estable para la tarea, con fallback para navegadores sin randomUUID. */
export function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Genera un ID que no coincide con ninguno de los registros activos. */
export function generateUniqueTaskId(tareas: Pick<Task, 'id'>[]): string {
  let id = generateTaskId();
  while (tareas.some((task) => task.id === id)) id = generateTaskId();
  return id;
}

/** Acorta descripciones largas sin cortar una palabra a la mitad cuando es posible. */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

/** Formatea fechas ISO de creación en español sin desplazar el día por UTC. */
export function formatTaskDate(date: string): string {
  return new Intl.DateTimeFormat('es-AR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
}

/** Comprueba la forma mínima de una tarea antes de aceptar datos del navegador. */
function isValidIsoDate(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(new Date(value).getTime());
}

/** Valida los campos vigentes. Los campos de respaldos anteriores se conservan al leer. */
export function isValidTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false;
  const task = value as Partial<Task>;
  const optionalDatesAreValid = [task.updatedAt, task.completedAt].every((date) => date === undefined || isValidIsoDate(date));
  // Una tarea completa antigua puede no tener fecha de finalización. Se
  // conserva sin inventar una fecha; si la fecha existe, sí debe ser válida.
  const completionDataIsCoherent = task.completed
    ? task.completedAt === undefined || isValidIsoDate(task.completedAt)
    : task.completedAt === undefined;
  return typeof task.id === 'string' && task.id.length > 0
    && typeof task.title === 'string'
    && task.title.trim().length > 0
    && typeof task.description === 'string'
    && isValidIsoDate(task.createdAt)
    && typeof task.completed === 'boolean'
    && optionalDatesAreValid
    && completionDataIsCoherent;
}

export interface TaskLoadResult {
  tareas: Task[];
  warning: string;
  blocked?: boolean;
  stored?: string | null;
}

function preserveRecoveryCopy(raw: string): string | null {
  try {
    const previous = localStorage.getItem(TASKS_RECOVERY_STORAGE_KEY);
    if (previous !== null) return previous;
    localStorage.setItem(TASKS_RECOVERY_STORAGE_KEY, raw);
    return raw;
  } catch {
    return null;
  }
}

function readRecoverableBackup(raw: string | null): Task[] | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isValidTask)) return null;
    return new Set(parsed.map(({ id }) => id)).size === parsed.length ? parsed : null;
  } catch {
    return null;
  }
}

/** Los datos ilegibles quedan intactos y los respaldos solo se muestran después de validarlos. */
export function loadTasks(initialTasks: Task[]): TaskLoadResult {
  let stored: string | null;
  try {
    stored = localStorage.getItem(TASKS_STORAGE_KEY);
  } catch {
    return {
      tareas: initialTasks,
      blocked: true,
      warning: 'No se pudo leer el almacenamiento local. La aplicación continuará en memoria.',
    };
  }

  if (stored === null) return { tareas: initialTasks, warning: '', stored };
  let parsed: unknown;
  let problem = '';
  try {
    parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) problem = 'El almacenamiento tiene datos incompatibles.';
  } catch {
    problem = 'El almacenamiento contiene datos corruptos.';
  }

  if (!Array.isArray(parsed)) {
    const backup = readRecoverableBackup(preserveRecoveryCopy(stored));
    return {
      tareas: backup ?? initialTasks, blocked: true, stored,
      warning: problem + (backup ? ' Se muestra una copia de recuperación validada.'
        : ' Se conservó el contenido original.') + ' El guardado está suspendido.',
    };
  }

  const valid = parsed.filter(isValidTask);
  const reservedIds = new Set(valid.map(({ id }) => id));
  const usedIds = new Set<string>();
  const recovered = valid.map((task) => {
    if (!usedIds.has(task.id)) {
      usedIds.add(task.id);
      return task;
    }
    let number = 1;
    let id = task.id + ':recuperada:' + number;
    while (reservedIds.has(id) || usedIds.has(id)) id = task.id + ':recuperada:' + ++number;
    usedIds.add(id);
    return { ...task, id };
  });

  if (valid.length === parsed.length && reservedIds.size === valid.length) {
    return { tareas: recovered, warning: '', stored };
  }

  const copied = preserveRecoveryCopy(stored) === stored;
  const blocked = valid.length !== parsed.length || !copied;
  return {
    tareas: recovered, blocked, stored,
    warning: `Se recuperaron ${recovered.length} tarea(s) de datos incompatibles.` + (blocked
      ? ' Se conservó el original y el guardado está suspendido.'
      : ' El original quedó en una copia. Los identificadores recuperados se guardarán con la próxima operación explícita.'),
  };
}

/** Lee el tema sin permitir que un bloqueo de storage impida iniciar la SPA. */
export function loadTheme(): { theme: Theme; warning: string } {
  try {
    return {
      theme: localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light',
      warning: '',
    };
  } catch {
    return {
      theme: 'light',
      warning: 'No se pudo leer la preferencia de tema. Se utilizará el modo claro en memoria.',
    };
  }
}

/** Persiste el arreglo completo y comunica si el navegador rechazó la escritura. */
export function saveTasks(tareas: Task[]): boolean {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tareas));
    return true;
  } catch {
    return false;
  }
}

/** Persiste el tema y devuelve false si el navegador bloquea la escritura. */
export function saveTheme(theme: Theme): boolean {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}

/**
 * Serializa el estado actual y dispara una descarga local. No sube datos a un
 * servidor ni cambia el arreglo persistido.
 */
export function downloadTasksAsJson(tareas: Task[]): void {
  // La exportación es deliberadamente local: descarga el estado actual sin modificarlo ni persistirlo en un servidor.
  const exportedTasks = tareas.map(({ id, title, description, completed, createdAt, updatedAt, completedAt }) => ({
    id, title, description, completed, createdAt, updatedAt, completedAt,
  }));
  const file = new Blob([JSON.stringify(exportedTasks, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'tareas.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 100);
}


