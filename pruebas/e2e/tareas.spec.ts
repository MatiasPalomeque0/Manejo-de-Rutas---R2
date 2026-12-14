/**
 * Archivo: tareas.spec.ts.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Manejo de Rutas - R2.
 * Propósito: Verifica el comportamiento del módulo mediante pruebas automatizadas.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const storageKey = 'manejo-rutas-r2-tasks';

async function startIsolated(page: Page) {
  await page.goto('/');
  await page.evaluate((key) => {
    localStorage.clear();
    localStorage.setItem(key, '[]');
  }, storageKey);
  await page.reload();
}

test.describe('flujo principal de tareas', () => {
  test('crea una tarea, abre su detalle y la encuentra en Inicio', async ({ page }) => {
    await startIsolated(page);
    await page.getByRole('link', { name: 'Crear tarea' }).first().click();
    await page.getByLabel(/Título/).fill('Comprar pan');
    await page.getByLabel(/Descripción/).fill('Ir a la panadería');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();

    await expect(page).toHaveURL(/\/tareas\//);
    await expect(page.getByRole('heading', { name: 'Comprar pan' })).toBeVisible();
    await page.getByRole('link', { name: 'Volver al listado' }).click();
    await expect(page.getByRole('heading', { name: 'Comprar pan' })).toBeVisible();
  });

  test('rechaza un duplicado incompleto ignorando mayúsculas y espacios', async ({ page }) => {
    await startIsolated(page);
    await page.getByRole('link', { name: 'Crear tarea' }).first().click();
    await page.getByLabel(/Título/).fill('Comprar pan');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await page.getByRole('link', { name: 'Crear tarea' }).first().click();
    await page.getByLabel(/Título/).fill('  COMPRAR   PAN  ');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();

    await expect(page.getByRole('alert')).toContainText('Ya existe una tarea incompleta');
    await expect(page).toHaveURL('/crear');
  });

  test('permite repetir el título cuando la nueva tarea está completa', async ({ page }) => {
    await startIsolated(page);
    await page.getByRole('link', { name: 'Crear tarea' }).first().click();
    await page.getByLabel(/Título/).fill('Comprar pan');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await page.getByRole('link', { name: 'Crear tarea' }).first().click();
    await page.getByLabel(/Título/).fill('Comprar pan');
    await page.getByRole('radio', { name: 'Completa', exact: true }).check();
    await page.getByRole('button', { name: 'Guardar tarea' }).click();

    await expect(page).toHaveURL(/\/tareas\//);
    await page.getByRole('link', { name: 'Volver al listado' }).click();
    await expect(page.locator('.task-card')).toHaveCount(2);
  });

  test('edita, completa, reabre y elimina solo la tarea seleccionada', async ({ page }) => {
    await startIsolated(page);
    await page.getByRole('link', { name: 'Crear tarea' }).first().click();
    await page.getByLabel(/Título/).fill('Tarea original');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(page).toHaveURL(/\/tareas\/[^/]+$/);
    const detailUrl = page.url();
    await page.getByRole('link', { name: 'Editar' }).click();
    await page.getByLabel(/Título/).fill('Tarea modificada');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(page).toHaveURL(detailUrl);
    await expect(page.getByRole('heading', { name: 'Tarea modificada' })).toBeVisible();

    await page.getByRole('button', { name: 'Completar tarea' }).click();
    await expect(page.getByText('Completa', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Reabrir tarea' }).click();
    await expect(page.getByText('Incompleta', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Eliminar' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Eliminar' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Todavía no hay tareas')).toBeVisible();
  });

  test('protege cambios sin guardar con un diálogo accesible', async ({ page }) => {
    await startIsolated(page);
    await page.getByRole('link', { name: 'Crear tarea' }).first().click();
    await page.getByLabel(/Título/).fill('Borrador');
    await page.getByRole('link', { name: 'Volver al listado' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog')).toContainText('Cambios sin guardar');
    await page.getByRole('dialog').getByRole('button', { name: 'Continuar editando' }).click();
    await expect(page).toHaveURL('/crear');
  });

  test('restablece el guardia después de guardar y vuelve a proteger la siguiente edición', async ({ page }) => {
    await startIsolated(page);
    await page.getByRole('link', { name: 'Crear tarea' }).first().click();
    await page.getByLabel(/Título/).fill('Primera versión');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await page.getByRole('link', { name: 'Volver al listado' }).click();
    await page.locator('.task-card').getByRole('link', { name: 'Editar' }).click();
    await page.getByLabel(/Título/).fill('Segunda versión');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await page.getByRole('link', { name: 'Volver al listado' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.locator('.task-card').getByRole('link', { name: 'Editar' }).click();
    await page.getByLabel(/Título/).fill('Borrador sin guardar');
    await page.getByRole('link', { name: 'Volver al detalle' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Continuar editando' }).click();
    await expect(page).toHaveURL(/\/editar$/);
  });

  test('mantiene la lista después de recargar y muestra una ruta 404 comprensible', async ({ page }) => {
    await startIsolated(page);
    await page.getByRole('link', { name: 'Crear tarea' }).first().click();
    await page.getByLabel(/Título/).fill('Persistente');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(page).toHaveURL(/\/tareas\/[^/]+$/);
    const detailUrl = page.url();
    await page.reload();
    await expect(page).toHaveURL(detailUrl);
    await expect(page.getByRole('heading', { name: 'Persistente' })).toBeVisible();

    await page.goto('/tareas/no-existe');
    await expect(page.getByRole('heading', { name: 'No pudimos encontrar esa tarea' })).toBeVisible();
  });

  test('aplica búsqueda, filtros, orden y tema oscuro', async ({ page }) => {
    await startIsolated(page);
    for (const title of ['Comprar pan', 'Estudiar React']) {
      await page.getByRole('link', { name: 'Crear tarea' }).first().click();
      await page.getByLabel(/Título/).fill(title);
      await page.getByRole('button', { name: 'Guardar tarea' }).click();
    }
    await page.getByRole('link', { name: 'Volver al listado' }).click();
    await page.getByLabel('Buscar tareas').fill('COMPRAR');
    await expect(page.locator('.task-card')).toHaveCount(1);
    await page.getByLabel('Filtrar estado').selectOption('pending');
    await page.getByLabel('Ordenar').selectOption('az');
    await page.getByRole('button', { name: 'Cambiar al modo oscuro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('mantiene los controles utilizables sin overflow en resoluciones objetivo', async ({ page }) => {
    await startIsolated(page);
    for (const width of [320, 375, 768, 1024, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.reload();
      const layout = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(layout.content, `overflow a ${width}px`).toBeLessThanOrEqual(layout.viewport);
      await expect(page.getByRole('link', { name: 'Crear tarea' }).first()).toBeVisible();
    }
  });
});



