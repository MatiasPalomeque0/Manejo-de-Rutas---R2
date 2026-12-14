# Changelog

## [2.6.0] - 2026-10-20

- Se documentó el código fuente en español, incluyendo componentes, contexto, páginas, hooks, utilidades, persistencia, rutas y estilos.
- Se retiraron de la entrega las suites, configuraciones, fixtures y dependencias exclusivas de Vitest, Testing Library y Playwright.
- Se eliminaron los scripts de testing y se actualizaron README, documentación histórica y `docs/REVISION_ENTREGA.md`.
- Se conservaron las verificaciones históricas como referencia, identificándolas como anteriores a esta limpieza.

## [2.5.0] - 2026-10-20

- Se atomizaron el toolbar y listado de Inicio, además de los campos de fecha y estado del formulario.
- Se eliminaron dependencias directas sin uso y estilos CSS sin referencias.
- Se profesionalizó el README y se agregó `docs/REVISION_ENTREGA.md`.
- Se reforzó `.gitignore` para excluir artefactos de compilación, pruebas, logs, cachés y archivos de entorno.

## [2.4.0] - 2026-10-20

- Se agregó el cálculo derivado de vencimientos para tareas incompletas con fecha límite pasada.
- Se incorporaron filtro “Vencidas”, estadística específica y etiquetas visibles en tarjetas y detalles.
- Las tareas completas pueden conservar fechas históricas; una tarea vencida puede conservar su fecha original al editarse o reabrirse.
- Se agregó actualización automática de la clasificación al cambiar el día o regresar a la pestaña.
- Se agregaron 11 escenarios E2E con reloj controlado para fechas, vencimientos, reprogramación, descarga y modo sin conexión.

## [2.3.0] - 2026-10-20

- Las fechas límite ahora exigen una fecha real igual o posterior al día actual.
- Se agregó `min` al selector de fecha y el mensaje “La fecha límite no puede ser anterior a hoy.”.
- Se incorporaron pruebas unitarias y E2E para fechas pasadas.

## [2.2.0] - 2026-10-20

- Se incorporó la auditoría funcional reproducible de 30 escenarios Playwright en Chromium aislado.
- Se documentaron resultados individuales, evidencias, correcciones y limitaciones en `docs/AUDITORIA_30_PRUEBAS.md`.
- Se ajustó el sembrado de datos de las pruebas para conservar correctamente una lista vacía después de recargar.
- Se corrigieron selectores E2E ambiguos sin modificar reglas de negocio.
- La suite completa quedó en 37 pruebas E2E aprobadas.

## [2.1.0] - 2026-10-20

- Se redujo la altura del encabezado y se eliminó el resumen redundante de inicio.
- Se ocultaron estadísticas y filtros cuando la lista está vacía.
- Se agregaron indicación de título obligatorio, regla de duplicados y advertencia de fechas vencidas.
- Se agregó protección de cambios sin guardar para enlaces, Atrás, recarga y cierre.
- Se mejoró la accesibilidad de formularios y diálogos, incluyendo foco, Escape y `aria-describedby`.
- Se robusteció el bloqueo de envíos repetidos.
- Se ampliaron las verificaciones a 16 pruebas Vitest/Testing Library y 7 pruebas Playwright.

## [2.0.1] - 2026-10-20

- Se corrigió la regla de duplicados para permitir títulos repetidos cuando la nueva tarea está completa.
- Se rechazaron fechas de calendario imposibles y registros inválidos en `localStorage`.
- Se amplió la cobertura a 14 pruebas Vitest/Testing Library y 6 escenarios Playwright.
- Se actualizó `source-map-js` a `1.2.2` y la auditoría completa quedó sin vulnerabilidades.

## [2.0.0] - 2026-10-20

- Se centralizó el estado de tareas en `TaskContext` y `useTasks`.
- Se agregaron las operaciones de crear, consultar, editar, eliminar, completar y reabrir.
- Se agregaron rutas `/crear`, `/tareas/:id/editar` y `*` para 404.
- Se incorporaron búsqueda, filtros, orden, estadísticas y confirmación de eliminación.
- Se agregó persistencia robusta en `localStorage` y descarga de JSON.
- Se agregaron validaciones de formulario y regla de títulos pendientes duplicados.
- Se agregaron pruebas unitarias, de componentes y una prueba E2E.
- Se actualizó la documentación del proyecto.


