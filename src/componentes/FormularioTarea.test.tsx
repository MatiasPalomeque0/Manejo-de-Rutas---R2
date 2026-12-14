/**
 * Archivo: FormularioTarea.test.tsx.
 * Proyecto: Manejo de Rutas - R2.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { GuardiaNavegacionProvider } from './GuardiaNavegacion';
import { FormularioTarea } from './FormularioTarea';

function renderForm(onSubmit = vi.fn(() => ({ success: true }))) {
  const router = createMemoryRouter([{ path: '/', element:
    <GuardiaNavegacionProvider><FormularioTarea submitLabel="Guardar tarea" onSubmit={onSubmit} /></GuardiaNavegacionProvider>,
  }]);
  return render(<RouterProvider router={router} />);
}

describe('FormularioTarea', () => {
  it('muestra error para título vacío o compuesto solamente por espacios', () => {
    renderForm();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar tarea' }));
    expect(screen.getByText('El título es obligatorio.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Título/), { target: { value: '     ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar tarea' }));
    expect(screen.getByText('El título no puede contener solamente espacios o caracteres invisibles.')).toBeInTheDocument();
  });

  it('normaliza el título y descripción antes de entregar el borrador', async () => {
    const onSubmit = vi.fn(() => ({ success: true }));
    renderForm(onSubmit);
    fireEvent.change(screen.getByLabelText(/Título/), { target: { value: '  Comprar   pan  ' } });
    fireEvent.change(screen.getByLabelText(/Descripción/), { target: { value: '  Ir hoy  ' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Guardar tarea' })); });

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ title: 'Comprar pan', description: 'Ir hoy' }), undefined, undefined);
  });

  it('evita un segundo envío mientras la operación está bloqueada', async () => {
    const onSubmit = vi.fn(() => ({ success: true }));
    renderForm(onSubmit);
    fireEvent.change(screen.getByLabelText(/Título/), { target: { value: 'Una tarea' } });
    const button = screen.getByRole('button', { name: 'Guardar tarea' });
    await act(async () => { fireEvent.click(button); fireEvent.click(button); });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});


