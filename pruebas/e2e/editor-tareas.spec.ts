/**
 * Archivo: editor-tareas.spec.ts.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Manejo de Rutas - R2.
 * Propósito: Verifica el comportamiento del módulo mediante pruebas automatizadas.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const storageKey = 'manejo-rutas-r2-tasks';
const title = (page: Page) => page.getByRole('textbox', { name: 'Título obligatorio', exact: true });
const description = (page: Page) => page.getByRole('textbox', { name: 'Descripción (opcional)', exact: true });
const preview = (page: Page) => page.locator('aside .task-card');
const save = (page: Page) => page.getByRole('button', { name: 'Guardar tarea', exact: true });

async function storedTasks(page: Page) {
  return page.evaluate((key) => localStorage.getItem(key), storageKey);
}

async function renderedCard(card: Locator) {
  return card.evaluate((element) => {
    const properties = ['color', 'backgroundColor', 'fontSize', 'fontWeight', 'borderRadius', 'borderTopColor', 'boxShadow'] as const;
    const blocks = [element, ...element.querySelectorAll('.card-title, .task-date, .task-description, .badge, .btn')];
    return blocks.map((block) => {
      const style = getComputedStyle(block);
      return { text: block.textContent?.trim(), style: properties.map((key) => style[key]) };
    });
  });
}

test('la vista previa refleja el borrador vacío, el contenido y el estado sin guardar ni navegar', async ({ page }) => {
  await page.addInitScript(() => {
    const writes: string[] = [];
    Reflect.set(window, 'previewStorageWrites', writes);
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      writes.push(key);
      return setItem.call(this, key, value);
    };
  });
  await page.goto('/crear');
  const card = preview(page);
  const actions = card.locator('[inert]');
  const stored = await storedTasks(page);

  await expect(page.getByRole('heading', { name: 'Crear tarea', exact: true })).toBeVisible();
  await expect(page.getByLabel(/Prioridad|Fecha límite/)).toHaveCount(0);
  await expect(card.getByRole('heading', { name: 'Título de la tarea' })).toBeVisible();
  await expect(card.getByText('Sin descripción', { exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Incompleta', exact: true })).toBeChecked();
  await expect(card.locator('a[href]')).toHaveCount(0);
  await expect(actions.locator('.btn')).toHaveCount(4);

  await title(page).fill('  Probar   la vista ');
  await description(page).fill('Descripción en borrador');
  await expect(card.getByRole('heading', { name: 'Probar la vista' })).toBeVisible();
  await expect(card.getByText('Descripción en borrador')).toBeVisible();
  await description(page).clear();
  await expect(card.getByText('Sin descripción', { exact: true })).toBeVisible();
  await page.getByRole('radio', { name: 'Completa', exact: true }).check();
  await expect(card.locator('.badge')).toHaveText('Completa');

  const eliminar = await actions.getByText('Eliminar').boundingBox();
  expect(eliminar).not.toBeNull();
  await page.mouse.click(eliminar!.x + eliminar!.width / 2, eliminar!.y + eliminar!.height / 2);
  await expect(page).toHaveURL('/crear');
  expect(await storedTasks(page)).toBe(stored);
  expect(await page.evaluate(() => Reflect.get(window, 'previewStorageWrites'))).toEqual([]);
});

for (const theme of ['light', 'dark'] as const) {
  test(`la vista previa y la tarjeta guardada comparten contenido y estilos en modo ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.setFixedTime(new Date('2026-12-09T14:00:00.000Z'));
    await page.goto('/crear');
    await title(page).fill('Tarea de muestra');
    await description(page).fill('Una descripción');
    await page.getByRole('radio', { name: 'Completa', exact: true }).check();
    if (theme === 'dark') await page.getByRole('button', { name: 'Cambiar al modo oscuro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(title(page)).toHaveValue('Tarea de muestra');
    const status = preview(page).locator('.badge');
    await expect(status).toHaveText('Completa');
    await expect(status).toHaveCSS('background-color', theme === 'dark' ? 'rgb(43, 77, 55)' : 'rgb(227, 240, 229)');
    const original = await renderedCard(preview(page));

    await save(page).click();
    await expect(page).toHaveURL(/\/tareas\/[^/]+$/);
    await expect(page.getByText('Fecha de creación', { exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'Volver al listado' }).click();
    const card = page.locator('.task-card');
    await expect(card).toHaveCount(1);
    expect(await renderedCard(card)).toEqual(original);
    expect(JSON.parse((await storedTasks(page)) ?? '[]')[0]).toMatchObject({ title: 'Tarea de muestra', completed: true });
    expect(await storedTasks(page)).not.toMatch(/priority|dueDate/);
  });
}

const legacy = {
  id: 'tarea-anterior',
  title: 'Tarea de un respaldo',
  description: 'Descripción anterior',
  createdAt: '2025-09-25T10:00:00.000Z',
  updatedAt: '2025-11-03T12:00:00.000Z',
  completed: false,
  priority: 'alta',
  dueDate: '2025-09-26',
};

async function seedLegacy(page: Page) {
  await page.goto('/');
  const raw = JSON.stringify([legacy], null, 2);
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), { key: storageKey, raw });
  await page.reload();
  return raw;
}

test('editar precarga la tarjeta y cancelar conserva los bytes del respaldo anterior', async ({ page }) => {
  const raw = await seedLegacy(page);
  expect(await storedTasks(page)).toBe(raw);
  await page.locator('.task-card').getByRole('link', { name: 'Editar' }).click();
  const card = preview(page);
  await expect(page.getByRole('heading', { name: 'Editar tarea', exact: true })).toBeVisible();
  await expect(card.getByRole('heading', { name: legacy.title })).toBeVisible();
  await expect(card.getByText(legacy.description)).toBeVisible();
  await expect(page.getByLabel(/Prioridad|Fecha límite/)).toHaveCount(0);

  await title(page).fill('Cambios para descartar');
  await description(page).clear();
  await page.getByRole('radio', { name: 'Completa', exact: true }).check();
  await expect(card.getByRole('heading', { name: 'Cambios para descartar' })).toBeVisible();
  await expect(card.getByText('Sin descripción', { exact: true })).toBeVisible();
  await expect(card.locator('.badge')).toHaveText('Completa');
  expect(await storedTasks(page)).toBe(raw);
  await page.getByRole('link', { name: 'Cancelar', exact: true }).click();
  await page.getByRole('button', { name: 'Descartar cambios', exact: true }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: legacy.title })).toBeVisible();
  expect(await storedTasks(page)).toBe(raw);
});

test('el legado sigue disponible y la exportación conserva las fechas internas y omite los campos retirados', async ({ page }) => {
  await seedLegacy(page);
  await expect(page.getByText(/Vencidas|Prioridad|Fecha límite/)).toHaveCount(0);
  await expect(page.locator('#task-sort option')).toHaveCount(4);
  await expect(page.locator('#status-filter option')).toHaveCount(3);

  await page.locator('.task-card').getByRole('link', { name: 'Editar' }).click();
  await description(page).fill('Descripción actual');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page).toHaveURL('/tareas/tarea-anterior');
  await expect(page.getByText('Fecha de creación', { exact: true })).toBeVisible();
  await expect(page.getByText('Última modificación', { exact: true })).toBeVisible();
  await expect(page.getByText(/Prioridad|Fecha límite/)).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('Descripción actual', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Volver al listado' }).click();

  const antes = await storedTasks(page);
  const descarga = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar tareas' }).click();
  const archivo = await descarga;
  expect(archivo.suggestedFilename()).toBe('tareas.json');
  const tareas = JSON.parse(await readFile((await archivo.path())!, 'utf8'));
  expect(tareas).toEqual([{
    id: legacy.id, title: legacy.title, description: 'Descripción actual', completed: false,
    createdAt: legacy.createdAt, updatedAt: expect.any(String),
  }]);
  expect(await storedTasks(page)).toBe(antes);
});

test('reabrir desde detalle rechaza un duplicado incompleto y los IDs inexistentes muestran el error', async ({ page }) => {
  await seedLegacy(page);
  await page.evaluate(({ key, task }) => {
    const duplicate = { ...task, id: 'terminada', title: task.title.toUpperCase(), completed: true };
    localStorage.setItem(key, JSON.stringify([task, duplicate]));
  }, { key: storageKey, task: legacy });
  await page.goto('/tareas/terminada');
  await page.getByRole('button', { name: 'Reabrir tarea' }).click();
  await expect(page.getByRole('alert')).toContainText('Otra tarea incompleta');
  await expect(page.getByRole('button', { name: 'Reabrir tarea' })).toBeVisible();

  await page.goto('/tareas/inexistente/editar');
  await expect(page.getByRole('heading', { name: 'Tarea no encontrada' })).toBeVisible();
  await page.goto('/ruta-que-no-existe');
  await expect(page.getByRole('heading', { name: 'Esta ruta no existe' })).toBeVisible();
});

test('la edición rechaza el título de otra incompleta y conserva el borrador', async ({ page }) => {
  await seedLegacy(page);
  const otra = { ...legacy, id: 'otra', title: 'Otra tarea' };
  const raw = JSON.stringify([legacy, otra], null, 2);
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), { key: storageKey, raw });
  await page.goto('/tareas/otra/editar');
  const borrador = legacy.title.toUpperCase();
  await title(page).fill(borrador);
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page.getByRole('alert')).toContainText('Otra tarea incompleta');
  await expect(title(page)).toHaveValue(borrador);
  await expect(preview(page).locator('.card-title')).toHaveText(borrador);
  expect(await storedTasks(page)).toBe(raw);
});

test('las dos columnas se adaptan y contienen textos largos en ambos temas sin errores', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) errors.push(message.text());
  });
  await page.goto('/crear');
  await save(page).click();
  await expect(page.getByRole('alert')).toContainText('El título es obligatorio.');
  await title(page).fill('á'.repeat(101));
  await save(page).click();
  await expect(page.getByRole('alert')).toContainText('100 caracteres visibles');
  await title(page).fill('á'.repeat(100));
  await description(page).fill('W'.repeat(2000));
  await expect(page.getByText('2000/2000 caracteres')).toBeVisible();
  await expect(preview(page).locator('.card-title')).toHaveText('á'.repeat(100));
  await expect(preview(page).locator('.task-description')).toHaveText('W'.repeat(118) + '…');

  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.getByRole('button', { name: 'Cambiar al modo oscuro' }).click();
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const sizes = await page.evaluate(() => {
        const form = document.querySelector('.form-panel')!.getBoundingClientRect();
        const aside = document.querySelector('aside')!.getBoundingClientRect();
        const heading = document.querySelector('.card-title')!;
        return {
          aligned: Math.abs(form.top - aside.top) < 1,
          sideBySide: form.right < aside.left,
          stacked: form.bottom < aside.top,
          proportion: form.width / (form.width + aside.width),
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth || heading.scrollWidth > heading.clientWidth,
        };
      });
      expect(sizes.overflow, `${theme} en ${width} px`).toBe(false);
      if (width < 768) expect(sizes.stacked).toBe(true);
      else {
        expect(sizes.aligned && sizes.sideBySide).toBe(true);
        expect(sizes.proportion).toBeCloseTo(0.6, 1);
      }
    }
  }
  await save(page).click();
  await expect(page).toHaveURL(/\/tareas\/[^/]+$/);
  await expect(page.locator('.detail-description p')).toHaveText('W'.repeat(2000));
  expect(errors).toEqual([]);
});



