# Segunda auditoría — Manejo de Rutas R2

Fecha de auditoría: 20 de octubre de 2026.

> **Antecedente histórico:** este documento describe verificaciones realizadas
> antes de retirar Vitest, Testing Library y Playwright. Las suites mencionadas
> aquí ya no forman parte de la versión final.

Este informe distingue los requisitos originales del profesor de las ampliaciones implementadas. Los resultados se basan en comandos ejecutados y pruebas reales; no se consideran aprobados comportamientos que no hayan sido comprobados.

## Requisitos originales del profesor

| Requisito | Evidencia | Resultado |
|---|---|---|
| Inicio con lista de tareas y enlace para crear | E2E CRUD y rutas | OK |
| Detalle de cada tarea | E2E creación, acceso directo y parámetros dinámicos | OK |
| Formulario de creación | RTL `TaskForm` y E2E CRUD | OK |
| React Router para navegación SPA | E2E rutas, navegación atrás y 404 | OK |
| Estado React para tareas | `TaskContext`/`useState` y pruebas de contexto | OK |
| Fecha de creación y estado | E2E detalle y cambio de estado | OK |
| Diseño responsive usando framework | E2E en 320, 375, 768, 1024 y 1920 px | OK |
| Descarga de la lista como archivo | E2E descarga real + RTL de serialización | OK |

## Ampliaciones implementadas

- Edición, eliminación, completar y reabrir tareas.
- Persistencia robusta en `localStorage`, incluida la lista vacía intencional.
- Regla de títulos: no se permiten dos pendientes con el mismo título normalizado; sí se permite repetirlo si la nueva tarea está completa o la anterior ya está completa.
- Validaciones de título, descripción, prioridad, fecha de calendario y datos almacenados.
- Búsqueda, filtros, orden, estadísticas, tema claro/oscuro y confirmación al eliminar.
- Ruta `/tareas/:id/editar` y ruta comodín `*` para 404.
- Pruebas Vitest/Testing Library y Playwright (históricas, retiradas de la entrega).

## Pruebas ejecutadas antes de la limpieza final

| Comando o escenario | Resultado |
|---|---|
| `npm run lint` | OK, Oxlint sin errores |
| `npm run build` | OK, TypeScript y Vite compilan |
| `npm run test` | OK, 3 archivos y 19 pruebas |
| `npm run test:e2e` | OK, 48 pruebas Chromium |
| `npm audit` | OK, 0 vulnerabilidades |
| `npm audit --omit=dev` | OK, 0 vulnerabilidades de producción |
| Responsive 320/375/768/1024/1920 | OK, sin overflow horizontal |
| Tema claro/oscuro | OK, atributo y controles verificados |
| Cambios sin guardar | OK, enlaces internos, Cancelar y Atrás verificadas |
| Accesibilidad básica | OK, labels, `aria-invalid`, `aria-describedby`, foco y Escape |

## Casos verificados

### Descarga JSON

Se descargó realmente `tareas.json` desde Playwright. El contenido fue leído y parseado; se verificó título, descripción, estado, prioridad, fecha límite y que la lista contenga todas las tareas. La descarga se realiza en el navegador con `Blob`; no se guarda automáticamente en una carpeta del servidor.

### Router

Se verificaron `/`, `/crear`, `/tareas/:id`, `/tareas/:id/editar`, acceso directo a un ID, ruta inexistente, redirección 404, navegación con enlaces y `page.goBack()`. La navegación no recarga el documento completo.

### CRUD y duplicados

Se comprobó crear, editar, eliminar, cancelar eliminación, completar, reabrir, cancelar formulario y que una edición solo modifique la tarea seleccionada. También se comprobó el doble envío: no crea una segunda pendiente.

### Persistencia y datos corruptos

Se verificó persistencia después de recargar, persistencia de `[]` después de eliminar la última tarea y recuperación frente a JSON inválido en `localStorage`. Una fecha imposible como `2026-02-30` también se rechaza.

### UX/UI y responsive

Se redujo el encabezado sin cambiar la paleta ni las tarjetas. El resumen duplicado fue retirado; las cuatro estadísticas solo aparecen cuando existen tareas y los filtros se ocultan en el estado vacío. Se comprobó ausencia de overflow horizontal en 320, 375, 768, 1024 y 1920 píxeles, además de tema claro y oscuro.

### Cambios sin guardar y accesibilidad

Se comprobó que Cancelar y los enlaces internos solicitan confirmación cuando el formulario está modificado. También se verificó Atrás mediante `history.back()`, recarga/cierre mediante `beforeunload`, Escape en diálogos de confirmación, foco inicial y ciclo de foco entre sus botones.

## Incidencias encontradas y corregidas

1. La regla de duplicados bloqueaba incorrectamente una tarea nueva ya completa. Se modificó la validación para aplicarla únicamente cuando el borrador queda incompleto.
2. La validación de fechas aceptaba días imposibles por la normalización automática de `Date`. Se agregó validación estricta de calendario.
3. La primera versión de la prueba responsive tenía un selector ambiguo para el menú móvil. Se acotó al `#mainNavigation`; la aplicación no requería modificación.
4. `source-map-js@1.2.1` aparecía como vulnerabilidad alta en el árbol de desarrollo. Se actualizó a `1.2.2`; las auditorías completa y de producción quedaron en cero.
5. La primera corrida E2E de esta mejora reutilizó un servidor Vite viejo en `4173`; se aisló Playwright en `4175` y se repitieron los escenarios contra el código actual.
6. La primera protección de Atrás no retenía siempre la ruta después de cancelar. Se corrigió agregando una entrada histórica de protección mientras el formulario está sucio.

## Alcance y limitaciones

- R2 no utiliza SQL, MySQL ni API: el requisito original es una SPA con estado React y archivo descargable.
- La descarga no escribe en el servidor. Para eso haría falta un backend con autenticación y permisos de almacenamiento.
- La auditoría responsive verifica dimensiones y overflow con Chromium; no sustituye una prueba visual manual en cada dispositivo físico.
- No se implementó resolución de conflictos entre varias pestañas o usuarios: R2 no tiene backend ni versionado remoto para detectar esos conflictos.


