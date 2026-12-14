# Manejo de Rutas - R2

SPA académica de gestión de tareas con React, TypeScript, Vite, React Router y Bootstrap 5.

## Consigna

El ejercicio muestra un listado con acceso a la creación, el detalle por identificador, la fecha de creación, el estado y la descarga de tareas. React Router resuelve la navegación y React mantiene el estado de las tareas. Los requisitos originales disponibles se resumen en [la verificación de la entrega](docs/VERIFICACION_FINAL.md).

## Uso

- Crear, consultar, editar, eliminar, completar y reabrir tareas.
- Ver en tiempo real el título, la descripción y el estado al crear o editar. La vista previa reutiliza la tarjeta del listado y sus controles son demostrativos.
- Filtrar por estado, buscar por título, ordenar por título o fecha de creación y consultar las estadísticas.
- Conservar las tareas y el tema claro u oscuro en el navegador.
- Descargar la lista completa como `tareas.json`.

El título es obligatorio y admite de 2 a 100 caracteres visibles. La descripción es opcional y admite hasta 2000 caracteres. Dos tareas incompletas no pueden tener el mismo título normalizado. La misma regla se aplica al reabrir o editar una tarea.

Las tareas y los respaldos de la versión anterior conservan su formato de lista y siguen siendo compatibles al leerse desde la clave de almacenamiento original. Al abrir la aplicación se conserva el JSON almacenado. La prioridad y la fecha límite anteriores quedan fuera de la interfaz y de las nuevas descargas. El JSON descargado incluye el identificador, los datos editables y las fechas internas disponibles. La descarga ya existente trabaja de forma local y la aplicación sigue siendo una SPA sin backend.

## Rutas

| Ruta | Vista |
| --- | --- |
| `/` | Inicio y listado |
| `/crear` | Crear tarea y ver la tarjeta |
| `/tareas/:id` | Detalle y acciones |
| `/tareas/:id/editar` | Editar tarea y ver la tarjeta |
| `/tareas/nueva` | Redirección histórica a `/crear` |
| `*` | Página 404 |

## Ejecutar y verificar

Con las dependencias instaladas, desde esta carpeta:

```powershell
npm.cmd run dev -- --host localhost --port 5206 --strictPort
```

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npm.cmd run test
npm.cmd run test:e2e -- --workers=2
```

Vitest cubre el formulario, la validación y el contexto. Playwright usa perfiles aislados y un servidor temporal en el puerto 4175. Los informes de `docs/` documentan etapas anteriores de la entrega.


