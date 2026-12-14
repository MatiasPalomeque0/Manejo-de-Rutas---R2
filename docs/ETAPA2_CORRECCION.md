# R2 — Informe de corrección y validación de ETAPA 2

Fecha: 3 de noviembre de 2026.

## Alcance

Se trabajó exclusivamente sobre `Manejo de Rutas - R2`. No se modificaron R1,
R3 ni otros proyectos. No se realizó rediseño visual, preparación del ZIP ni
commit o push.

Antes de modificar el proyecto se creó y verificó este respaldo recuperable:

```text
C:\Users\matia\AppData\Local\Temp\Manejo-de-Rutas-R2-etapa2-backup-20261103.zip
Entradas: 48
SHA-256: D8AA3FF0B5794EA87D6896980E7F3A32C249006B7EF2F3D598A39E27C64CFA00
```

El archivo ZIP fue abierto y leído íntegramente antes de iniciar las
correcciones.

## Matriz de hallazgos

| Hallazgo | Corrección aplicada | Prueba ejecutada | Resultado |
|---|---|---|---|
| H-01 — IDs duplicados | `loadTasks()` detecta IDs repetidos, genera IDs nuevos para los registros posteriores y conserva el JSON original. La creación usa `generateUniqueTaskId()`. | Vitest: recuperación con 1 y múltiples IDs repetidos; eliminación por ID. | CORREGIDO — aprobado en pruebas |
| H-02 — Storage bloqueado | Se protegieron lectura/escritura de tareas y lectura/escritura del tema. La aplicación continúa en memoria y muestra advertencias. | Vitest: `localStorage` bloqueado para tareas y tema. | CORREGIDO — aprobado en pruebas |
| H-03 — Datos corruptos | Se recuperan registros válidos, se descartan solamente los inválidos, se conserva una copia en `manejo-rutas-r2-tasks-recovery` y se evita sobrescribir el original automáticamente. | Vitest: JSON ilegible, elemento inválido, lista vacía y datos mixtos. | CORREGIDO — aprobado en pruebas |
| H-04 — Estados incoherentes | Las pendientes no conservan `completedAt`; las completadas nuevas registran la fecha y las completadas históricas sin fecha se conservan sin inventar una. Completar y reabrir mantienen la coherencia. | Vitest de `isValidTask` y `TaskContext`; E2E de completar y reabrir. | CORREGIDO — aprobado en pruebas |
| H-05 — Confirmación nativa | La navegación interna y el botón Atrás usan `ConfirmDialog` accesible. `beforeunload` conserva la protección nativa necesaria para recarga/cierre. | E2E: cancelar cambios, descartar cambios y diálogo accesible. | CORREGIDO para navegación SPA |
| H-06 — Guard repetido | `guardEntryRef` se restablece al marcar el formulario como limpio. Se verificó una segunda edición después de guardar la primera. | E2E: dos ediciones consecutivas y protección de la segunda. | CORREGIDO — aprobado en prueba |
| H-07 — Búsqueda | La búsqueda usa la misma normalización de espacios, mayúsculas y Unicode NFC que la regla de duplicados, sin modificar el título guardado. | Vitest y E2E con `Comprar pan`, mayúsculas y espacios repetidos. | CORREGIDO — aprobado en pruebas |
| H-08 — Verificación de navegador | Se reincorporó Playwright con Chromium y servidor Vite aislado en el puerto 4175. | 11 pruebas E2E reales, incluyendo rutas, CRUD, persistencia, vencimientos, descarga, tema y responsive. | VERIFICADO para los escenarios cubiertos; no equivale a una auditoría completa de 30 escenarios |

## Pruebas ejecutadas

### Vitest y React Testing Library

```text
3 archivos — 19 pruebas aprobadas — 0 fallidas
```

Se cubrieron utilidades, fechas, vencimientos, normalización, IDs duplicados,
recuperación, storage bloqueado, tema, operaciones CRUD, coherencia de estados,
validación de formularios y doble envío.

### Playwright con Chromium

```text
11 pruebas aprobadas — 0 fallidas
```

Se verificaron:

- Alta y consulta de tareas.
- Duplicados incompletos y repetición de tareas completas.
- Edición, completar, reabrir y eliminación.
- Protección de cambios sin guardar.
- Ediciones consecutivas.
- Recarga y ruta inexistente.
- Búsqueda, filtro, orden y tema oscuro.
- Tareas vencidas.
- Descarga real de `tareas.json` con Unicode.
- Ausencia de overflow en 320, 375, 768, 1024 y 1920 píxeles.

## Verificaciones técnicas

| Comando | Resultado |
|---|---|
| `npm run typecheck` | Correcto |
| `npm run lint` | Correcto, Oxlint sin errores |
| `npm run test` | 19/19 aprobadas |
| `npm run test:e2e` | 11/11 aprobadas en Chromium |
| `npm run build` | Correcto, TypeScript y Vite compilan |
| `npm audit` | 0 vulnerabilidades |
| `npm audit --omit=dev` | 0 vulnerabilidades de producción |
| `git diff --check` | Correcto; solo avisos de conversión LF/CRLF de Git |
| `npm ci --dry-run --ignore-scripts` | Lockfile sincronizado |

La auditoría inicial detectó una vulnerabilidad alta en Vite de desarrollo. Se
actualizó mediante `npm audit fix --ignore-scripts`, sin utilizar `--force`, y
ambas auditorías quedaron en cero.

## Archivos modificados

- `package.json` y `package-lock.json`.
- `src/context/TaskContext.tsx`.
- `src/utils/taskUtils.ts`.
- `src/pages/HomePage.tsx`.
- `src/components/NavigationGuard.tsx`.
- `src/components/TaskForm.tsx`.

## Archivos nuevos

- `vitest.config.ts`.
- `playwright.config.ts`.
- `src/test/setup.ts`.
- `src/utils/taskUtils.test.ts`.
- `src/context/TaskContext.test.tsx`.
- `src/components/TaskForm.test.tsx`.
- `pruebas/e2e/tareas.spec.ts`.
- `pruebas/e2e/overdue.spec.ts`.
- `pruebas/e2e/descarga.spec.ts`.
- Este informe.

## Dependencias agregadas o actualizadas

Se reincorporaron para esta etapa:

- Vitest.
- React Testing Library.
- `@testing-library/jest-dom`.
- jsdom.
- Playwright y `@playwright/test`.

Vite se actualizó a una versión compatible mediante la auditoría normal, sin
`--force`.

## Limitaciones pendientes

- No se verificó sincronización entre dos pestañas abiertas.
- La protección de cierre/recarga usa el mecanismo nativo del navegador y no se
  puede inspeccionar como un diálogo React común.
- No se ejecutó todavía una auditoría completa de 30 escenarios ni una revisión
  exhaustiva de contraste WCAG con herramientas especializadas.
- README, CHANGELOG y la documentación final de entrega quedan para una etapa
  posterior, tal como indicaba la instrucción de no avanzar todavía a esa fase.

## Estado de la etapa

Las correcciones H-01 a H-07 fueron implementadas y respaldadas por pruebas.
H-08 dejó de estar bloqueado para los escenarios cubiertos porque ahora existe
una suite real de Chromium. La etapa queda lista para revisión del usuario, sin
declarar una aprobación total de aspectos que aún no fueron comprobados.


