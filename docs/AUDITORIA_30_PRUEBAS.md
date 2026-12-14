# Auditoría funcional de R2 — 30 pruebas obligatorias

Fecha: 20 de octubre de 2026  
Proyecto: Manejo de Rutas - R2

> **Antecedente histórico:** este informe corresponde a la versión anterior a
> la limpieza final. Los archivos y dependencias de testing fueron retirados de
> la entrega actual; los resultados no representan una suite disponible hoy.

## Alcance

Esta auditoría verificó individualmente los 30 escenarios solicitados. En ese
momento se utilizaron contextos aislados de Chromium, datos sembrados
exclusivamente para cada prueba y Playwright para las interacciones de usuario.
Las reglas de negocio también contaban con cobertura Vitest/Testing Library.

Los requisitos originales del profesor son: inicio con tareas, detalle, creación, React Router, estado React, fecha/estado, diseño responsive y descarga. Las funciones de edición, eliminación, filtros, búsqueda, estadísticas, tema, validaciones estrictas, vencimientos y protección de cambios sin guardar son ampliaciones del proyecto R2.

## Matriz de resultados

| ID | Prueba | Resultado esperado | Resultado real | Estado |
|---:|---|---|---|---|
| 01 | Crear tarea válida | Se crea, aparece en Inicio y abre su detalle | Se creó “Comprar pan”, se mostró en `/tareas/:id` y volvió al listado | APROBADA |
| 02 | Título vacío | Se rechaza con error | Permaneció en `/crear` y mostró “El título es obligatorio” | APROBADA |
| 03 | Solamente espacios | Se rechaza con error | Rechazó cinco espacios y mostró el mensaje específico | APROBADA |
| 04 | Duplicado incompleto | Se rechaza | Bloqueó la segunda tarea pendiente con el mismo título | APROBADA |
| 05 | Duplicado con mayúsculas | Se detecta el duplicado | “COMPRAR PAN” fue comparado sin distinguir mayúsculas | APROBADA |
| 06 | Duplicado con espacios | Se normaliza y rechaza | “  Comprar   pan  ” fue detectado como el mismo título | APROBADA |
| 07 | Duplicado completo | Se permite | La segunda tarea “Comprar pan” completa fue creada | APROBADA |
| 08 | Fecha imposible y fecha pasada | Se rechazan fechas inexistentes en incompletas y se aceptan históricas en completas | Chromium no aceptó `2026-02-30`; una incompleta rechazó `2020-01-01` y una completa histórica fue aceptada | APROBADA |
| 09 | Doble envío | Una sola creación | Dos clics rápidos no generaron una segunda tarea | APROBADA |
| 10 | Editar tarea | Guarda cambios sin duplicar ni cambiar ID | Se conservaron el ID y la cantidad de tareas; título y descripción cambiaron | APROBADA |
| 11 | Duplicado mediante edición | Se rechaza | No permitió renombrar una pendiente con un título pendiente existente | APROBADA |
| 12 | Completar tarea | Estado, fecha y estadísticas correctas | Apareció fecha de finalización, estado completo y progreso 100 % | APROBADA |
| 13 | Repetir tarea completada | Se permite una nueva pendiente | Se creó otra pendiente con el título de la tarea completa | APROBADA |
| 14 | Reabrir con duplicado | Se rechaza | La reapertura fue bloqueada por la pendiente existente | APROBADA |
| 15 | Reabrir sin conflicto | Se permite y queda una sola pendiente | Al completar la otra, la reapertura funcionó y el filtro mostró una pendiente | APROBADA |
| 16 | Cancelar edición | No guarda cambios | La confirmación permitió descartar y conservó los datos originales | APROBADA |
| 17 | Cancelar eliminación | La tarea permanece | Cancelar el diálogo mantuvo la tarea visible | APROBADA |
| 18 | Eliminar tarea | Solo desaparece la elegida | Se eliminó la seleccionada y se conservó la otra | APROBADA |
| 19 | Eliminar con filtro | Solo afecta a la visible | El filtro de completas eliminó únicamente la tarea completa | APROBADA |
| 20 | Búsqueda sin mayúsculas | Encuentra la tarea | Buscar `COMPRAR` encontró “Comprar pan” | APROBADA |
| 21 | Filtrar incompletas | Solo muestra pendientes | El filtro mostró una única tarea incompleta | APROBADA |
| 22 | Estadísticas | Valores correctos y sin `NaN` | Se verificaron total, pendientes, completas, 50 %, 100 %, reapertura y 0 % tras eliminar | APROBADA |
| 23 | Página de detalle | URL dinámica y datos completos | `/tareas/detail` mostró título, descripción, creación y estado | APROBADA |
| 24 | Recarga de detalle | Conserva ruta y tarea | F5 mantuvo `/tareas/reload` y la información | APROBADA |
| 25 | ID inexistente | Mensaje comprensible y enlace a Inicio | Mostró “Tarea no encontrada” y “Volver al inicio” | APROBADA |
| 26 | Historial del navegador | Atrás y Adelante conservan navegación | Se verificó navegación SPA y retorno entre Inicio y Crear | APROBADA |
| 27 | Persistencia | Mantiene datos tras recargar | Creación, edición, estado y campos persistieron exactamente | APROBADA |
| 28 | Lista vacía persistente | `[]` sigue vacío tras F5 | El estado vacío permaneció y no reaparecieron tareas iniciales | APROBADA |
| 29 | Descarga JSON | Archivo válido con tareas actuales y propiedades | Se leyó el archivo real `tareas.json`; incluyó Unicode, ID, fechas, estado y excluyó la tarea eliminada | APROBADA |
| 30 | Modo claro y oscuro | Tema visible y persistente al navegar | Se verificó cambio a oscuro, navegación Crear/Detalle y persistencia tras recarga | APROBADA |

## Cómo respondió el sistema en cada validación

Esta sección describe la respuesta observable durante la interacción. Cuando una validación no utiliza un mensaje de error, se indica el cambio visible o el estado que confirmó el resultado.

### 1. Creación y validaciones

1. **Crear tarea válida:** al presionar “Guardar tarea”, la aplicación creó la tarea y navegó automáticamente al detalle. Allí se mostraron el título, la descripción, el estado “Incompleta” y los datos de la tarea. Al volver al listado, la tarjeta apareció con el enlace “Ver detalle”.
2. **Título vacío:** al enviar el formulario sin título, no se creó ninguna tarea. El formulario quedó en `/crear` y mostró el error **“El título es obligatorio.”** junto al campo.
3. **Título compuesto por espacios:** al escribir cinco espacios, el sistema no lo trató como un título válido. Mostró **“El título no puede contener solamente espacios.”** y marcó el campo con `aria-invalid="true"`.
4. **Duplicado incompleto:** al intentar crear otra tarea pendiente con el mismo título, el envío fue rechazado y apareció **“Ya existe una tarea incompleta con ese título.”**. El usuario permaneció en el formulario.
5. **Duplicado con mayúsculas:** “COMPRAR PAN” recibió la misma respuesta que “Comprar pan”. La comparación ignoró mayúsculas y mostró el mismo mensaje de duplicado.
6. **Duplicado con espacios:** “  Comprar   pan  ” fue normalizado a “Comprar pan”. El sistema rechazó la operación con el mensaje de duplicado pendiente.
7. **Duplicado completo:** al seleccionar “Completa”, el mismo título sí fue aceptado. La nueva tarea se creó y el detalle mostró el estado “Completa”.
8. **Fecha imposible y fecha pasada:** Chromium no permitió conservar `2026-02-30` en el selector de fecha. Además, la función interna `isValidDateInput` devolvió `false`. Al intentar ingresar una fecha anterior a hoy en una incompleta, el formulario mostró **“No podés crear una tarea incompleta con una fecha límite anterior a hoy.”**. Al cambiarla a “Completa”, esa fecha histórica sí se guardó y no se mostró como vencida.
9. **Doble envío:** al hacer doble clic rápidamente en “Guardar tarea”, solo se procesó una intención. No apareció una segunda tarjeta ni se generó un segundo registro.

### 2. Edición y estados

10. **Editar tarea:** después de modificar título y descripción, se volvió al mismo detalle. El identificador no cambió y no apareció una tarjeta adicional.
11. **Duplicado mediante edición:** al cambiar una tarea pendiente al título de otra pendiente, el guardado fue rechazado con **“Otra tarea incompleta ya utiliza ese título.”**. La edición permaneció abierta.
12. **Completar tarea:** al presionar “Completar tarea”, el botón pasó a “Reabrir tarea”, apareció “Fecha de finalización” y las estadísticas cambiaron a una tarea completada y 100 % de progreso.
13. **Repetir tarea completada:** como la tarea anterior estaba completa, crear otra pendiente con el mismo título fue permitido. La nueva tarea apareció con estado “Incompleta”.
14. **Reabrir con duplicado:** al intentar reabrir una tarea completa mientras existía otra pendiente con el mismo título, la operación fue rechazada con **“Otra tarea incompleta ya utiliza ese título.”**. El botón continuó diciendo “Reabrir tarea”.
15. **Reabrir sin conflicto:** después de completar la otra tarea, la reapertura se permitió. El botón cambió a “Completar tarea” y el filtro de incompletas mostró una sola tarea con ese título.
16. **Cancelar edición:** al modificar un campo y elegir “Cancelar”, apareció la confirmación nativa **“Tenés cambios sin guardar. ¿Querés salir sin guardarlos?”**. Al aceptar, se descartó el cambio y se conservó el valor original.

### 3. Eliminación, filtros y búsqueda

17. **Cancelar eliminación:** el sistema abrió un diálogo con el nombre de la tarea y el mensaje **“¿Querés eliminar “Conservar”? Esta acción no se puede deshacer.”**. Al elegir “Cancelar”, la tarjeta siguió visible.
18. **Eliminar tarea:** al confirmar el diálogo, desapareció únicamente la tarjeta seleccionada. La otra tarea permaneció en el listado.
19. **Eliminar con filtro activo:** con el filtro “Completas” seleccionado, solo se mostró y eliminó la tarea completa. Al volver a “Todas”, la pendiente continuó visible.
20. **Búsqueda sin mayúsculas:** al ingresar “COMPRAR” en el buscador, se mostró la tarea titulada “Comprar pan”, demostrando una búsqueda sin distinción de mayúsculas.
21. **Filtro de incompletas:** al seleccionar “Incompletas”, la lista mostró solo tarjetas pendientes y ocultó las completas.
22. **Estadísticas:** los valores respondieron a cada operación: 2 total, 1 pendiente, 1 completa y 50 %; después 100 % al completar; luego volvió a 1 pendiente al reabrir y terminó en 1 total, 1 pendiente, 0 completas y 0 % al eliminar. Nunca apareció `NaN` ni un valor negativo.

### 4. Rutas, persistencia y descarga

23. **Página de detalle:** al seleccionar “Ver detalle”, React Router cambió la URL a `/tareas/detail` sin recargar el documento. Se mostraron título, descripción, fecha de creación y estado.
24. **Recarga de detalle:** al presionar F5 estando en `/tareas/reload`, la URL se mantuvo y el mismo detalle volvió a mostrarse.
25. **ID inexistente:** al abrir `/tareas/no-existe`, se mostró la pantalla **“Tarea no encontrada”**, una explicación y el botón “Volver al inicio”.
26. **Historial:** los enlaces cambiaron entre Inicio, Crear y Detalle sin recarga completa. “Atrás” y “Adelante” devolvieron las pantallas esperadas y conservaron el estado.
27. **Persistencia:** después de crear, editar y cambiar el estado, la recarga volvió a mostrar exactamente el título, descripción, prioridad, fecha límite y estado guardados.
28. **Lista vacía:** después de eliminar la última tarea, apareció **“Todavía no hay tareas”**. Tras recargar, el mismo mensaje continuó visible y no reaparecieron datos iniciales.
29. **Descarga JSON:** el navegador descargó un archivo llamado **`tareas.json`**. El archivo pudo abrirse y parsearse como JSON; contenía las tareas actuales con ID, título, descripción, fechas, prioridad y estado, conservó caracteres como `ñ` y `🚀`, y no incluyó la tarea eliminada.
30. **Modo claro y oscuro:** el botón cambió el atributo visual a `data-theme="dark"`. El tema se mantuvo al ir a Crear, Detalle y después de F5; los controles siguieron visibles y utilizables.

## Resumen

- Pruebas obligatorias ejecutadas: **30**.
- Aprobadas: **30**.
- Fallidas: **0**.
- Bloqueadas: **0**.
- No ejecutadas: **0**.
- Evidencia principal: `npx playwright test pruebas/e2e/audit-30.spec.ts` — **30 passed**.

## Actualización: fechas límite y vencimientos

La auditoría de fechas se ejecutó con un reloj controlado en `2026-10-20`, por lo que no depende del día real de ejecución.

- Una tarea incompleta nueva acepta fecha vacía, hoy o una fecha futura; una fecha pasada muestra **“No podés crear una tarea incompleta con una fecha límite anterior a hoy.”**.
- Una tarea completa puede conservar una fecha histórica.
- `Fecha de finalización` representa cuándo el sistema registró la finalización; no afirma necesariamente cuándo se realizó físicamente la actividad.
- “Vencida” no se guarda en `localStorage`: se calcula con `completed`, `dueDate` y la fecha actual mediante `isTaskOverdue(task, today)`.
- Una fecha límite igual a hoy todavía no es vencida.
- Las tareas vencidas siguen en Todas e Incompletas, y aparecen también en el filtro Vencidas.
- Completar una vencida conserva su fecha límite y la quita de Vencidas; reabrirla vuelve a calcular su vencimiento.
- Una tarea vencida puede editarse conservando su fecha original o reprogramarse para hoy/futuro. No se permite cambiarla a otra fecha pasada.
- La clasificación se actualiza cada minuto y al volver a una pestaña que estuvo inactiva.
- Se verificaron fechas cercanas al cambio de día, año bisiesto `2028-02-29`, persistencia, descarga sin campo derivado `overdue` y operación sin conexión después de cargar la aplicación.

## Verificaciones complementarias ejecutadas

| Verificación | Resultado |
|---|---|
| TypeScript + build de producción | `npm run build` — OK |
| Lint disponible en `package.json` | `npm run lint` — Oxlint, OK |
| Vitest + Testing Library | `npm run test` — 3 archivos, 19 pruebas, OK |
| E2E completo | `npm run test:e2e` — 48 pruebas Chromium, OK |
| Responsive | 320, 375, 768, 1024 y 1920 px sin overflow horizontal, OK |
| Tema | Claro/oscuro y controles del menú móvil, OK |
| Seguridad de dependencias | `npm audit` — 0 vulnerabilidades |
| Seguridad de producción | `npm audit --omit=dev` — 0 vulnerabilidades |
| Datos corruptos | JSON inválido en `localStorage` no bloquea la aplicación, OK |

No hay un script ESLint en `package.json`; el proyecto usa Oxlint y se ejecutó el comando real disponible. La auditoría diferencia dependencias de desarrollo y producción; ambas quedaron sin vulnerabilidades.

## Errores detectados durante la primera ejecución y correcciones

La primera corrida de la nueva suite tuvo 23/30 aprobadas. Las siete fallas fueron problemas del arnés de prueba, no fallos de la aplicación:

1. El selector de estado encontraba simultáneamente “Incompleta” y “Completa”. Se reemplazó por el radio accesible exacto.
2. La inicialización de datos se ejecutaba nuevamente en cada recarga, lo que impedía auditar una lista vacía y confundía la prueba de reapertura. El sembrado aislado ahora solo inicializa cuando la clave no existe.
3. Algunas aserciones leían estadísticas antes de que el listado terminara de renderizar. Se agregó una espera explícita de las cuatro tarjetas.
4. Selectores basados en texto parcial confundían botones o la palabra “Incompleta” con “Completa”. Se acotaron a encabezados exactos.

La suite se ejecutó nuevamente completa después de esas correcciones y finalizó con 30/30 aprobadas. No se cambiaron resultados esperados para forzar aprobaciones.

## Archivos relacionados

- `pruebas/e2e/audit-30.spec.ts`: 30 escenarios obligatorios.
- `pruebas/e2e/tareas.spec.ts`: regresión CRUD, Router, persistencia, responsive y datos corruptos.
- `src/utils/taskUtils.test.ts`: normalización, fechas, persistencia y serialización JSON.
- `src/components/TaskForm.test.tsx`: validaciones y cancelación del formulario.
- `src/context/TaskContext.test.tsx`: CRUD y regla de duplicados.
- `src/hooks/useTodayDate.ts`: actualización automática al cambiar el día o volver a una pestaña.
- `src/components/TaskOverdueBadge.tsx`: etiqueta derivada “Vencida”.
- `pruebas/e2e/overdue.spec.ts`: 11 escenarios E2E específicos de fechas y vencimientos.
- `playwright.config.ts`: Chromium aislado en el puerto de auditoría `4175`.

## Limitaciones

- La descarga JSON se realiza en el navegador como `Blob`; no se copia automáticamente a una carpeta del servidor. Eso requeriría backend y permisos de escritura.
- R2 no usa SQL, MySQL ni API: el requisito original es una SPA con estado React, Router y archivo descargable.
- La prueba responsive mide viewport y overflow en Chromium; no reemplaza una prueba física en dispositivos reales.
- No se auditan conflictos entre varias pestañas o usuarios porque no existe backend ni versionado remoto.


