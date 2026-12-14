/**
 * Archivo: Aplicacion.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router-dom';
import { EstructuraAplicacion } from './componentes/EstructuraAplicacion';
import { GuardiaNavegacionProvider } from './componentes/GuardiaNavegacion';
import { TaskProvider } from './contextos/ContextoTareas';
import { PaginaEditarTarea } from './paginas/PaginaEditarTarea';
import { PaginaInicio } from './paginas/PaginaInicio';
import { PaginaNuevaTarea } from './paginas/PaginaNuevaTarea';
import { PaginaNoEncontrada } from './paginas/PaginaNoEncontrada';
import { PaginaDetalleTarea } from './paginas/PaginaDetalleTarea';

const router = createBrowserRouter([{
  element: <GuardiaNavegacionProvider><TaskProvider><EstructuraAplicacion><Outlet /></EstructuraAplicacion></TaskProvider></GuardiaNavegacionProvider>,
  children: [
    { path: '/', element: <PaginaInicio /> },
    { path: '/crear', element: <PaginaNuevaTarea /> },
    { path: '/tareas/nueva', element: <Navigate to="/crear" replace /> },
    { path: '/tareas/:id', element: <PaginaDetalleTarea /> },
    { path: '/tareas/:id/editar', element: <PaginaEditarTarea /> },
    { path: '*', element: <PaginaNoEncontrada /> },
  ],
}]);

if (import.meta.hot) import.meta.hot.dispose(() => router.dispose());

export default function App() {
  return <RouterProvider router={router} />;
}


