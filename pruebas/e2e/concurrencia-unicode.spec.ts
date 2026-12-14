/**
 * Archivo: concurrencia-unicode.spec.ts.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Manejo de Rutas - R2.
 * Propósito: Verifica el comportamiento del módulo mediante pruebas automatizadas.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
import { expect, test } from '@playwright/test';

const storageKey = 'manejo-rutas-r2-tasks';
const testBaseURL = 'http://127.0.0.1:4175';

type SeedTask = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  completed: boolean;
  updatedAt?: string;
  completedAt?: string;
};

const seedTask = (id: string, title: string, description = ''): SeedTask => ({
  id,
  title,
  description,
  createdAt: '2026-11-01T12:00:00.000Z',
  completed: false,
});

async function startEmpty(page: Parameters<typeof test>[0]['page']) {
  await page.goto('/');
  await page.evaluate((key) => {
    localStorage.clear();
    localStorage.setItem(key, '[]');
  }, storageKey);
  await page.reload();
}

async function seed(page: Parameters<typeof test>[0]['page'], tasks: SeedTask[]) {
  await page.goto('/');
  await page.evaluate(({ key, value }) => {
    localStorage.clear();
    localStorage.setItem(key, JSON.stringify(value));
  }, { key: storageKey, value: tasks });
  await page.reload();
}

async function openCreate(page: Parameters<typeof test>[0]['page'], title: string) {
  await page.getByRole('link', { name: 'Crear tarea' }).first().click();
  await page.getByLabel(/Título/).fill(title);
}

async function openEdit(page: Parameters<typeof test>[0]['page'], title: string) {
  await page.locator('.task-card').filter({ hasText: title }).getByRole('link', { name: 'Ver detalle' }).click();
  await page.getByRole('link', { name: 'Editar' }).first().click();
}

test.describe('concurrencia entre pestañas', () => {
  test('A y B crean tareas sin sobrescribirse y B puede reintentar', async ({ browser }) => {
    const context = await browser.newContext({ baseURL: testBaseURL });
    const pageA = await context.newPage();
    const pageB = await context.newPage();
    await startEmpty(pageA);
    await pageB.goto('/crear');
    await pageB.getByLabel(/Título/).fill('Tarea B');
    await openCreate(pageA, 'Tarea A');
    await pageA.getByRole('button', { name: 'Guardar tarea' }).click();
    await pageB.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pageB.locator('#task-form-error')).toContainText('otra pestaña');
    await pageB.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pageB.getByRole('heading', { name: 'Tarea B', level: 1 })).toBeVisible();
    const stored = await pageB.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '[]') as SeedTask[], storageKey);
    expect(stored.map((task) => task.title)).toEqual(expect.arrayContaining(['Tarea A', 'Tarea B']));
    await context.close();
  });

  test('A y B editan tareas diferentes sin perder la primera modificación', async ({ browser }) => {
    const context = await browser.newContext({ baseURL: testBaseURL });
    const pageA = await context.newPage();
    const pageB = await context.newPage();
    const tasks = [seedTask('a', 'Tarea A'), seedTask('b', 'Tarea B')];
    await seed(pageA, tasks);
    await pageB.goto('/');
    await openEdit(pageA, 'Tarea A');
    await pageA.getByLabel(/Título/).fill('Tarea A editada');
    await openEdit(pageB, 'Tarea B');
    await pageB.getByLabel(/Descripción/).fill('Cambio B');
    await pageA.getByRole('button', { name: 'Guardar cambios' }).click();
    await pageB.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(pageB.locator('#task-form-error')).toContainText('cambió en otra pestaña');
    const stored = await pageB.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '[]') as SeedTask[], storageKey);
    expect(stored.find((task) => task.id === 'a')?.title).toBe('Tarea A editada');
    expect(stored.find((task) => task.id === 'b')?.description).toBe('');
    await context.close();
  });

  test('A y B editan la misma tarea y se rechaza la versión antigua', async ({ browser }) => {
    const context = await browser.newContext({ baseURL: testBaseURL });
    const pageA = await context.newPage();
    const pageB = await context.newPage();
    await seed(pageA, [seedTask('same', 'Tarea compartida', 'Original')]);
    await pageB.goto('/');
    await openEdit(pageA, 'Tarea compartida');
    await pageA.getByLabel(/Descripción/).fill('Cambio A');
    await openEdit(pageB, 'Tarea compartida');
    await pageB.getByLabel(/Descripción/).fill('Cambio obsoleto');
    await pageA.getByRole('button', { name: 'Guardar cambios' }).click();
    await pageB.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(pageB.locator('#task-form-error')).toContainText('cambió en otra pestaña');
    const stored = await pageB.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '[]') as SeedTask[], storageKey);
    expect(stored[0].description).toBe('Cambio A');
    await context.close();
  });

  test('una eliminación externa no permite recrear la tarea desde un formulario antiguo', async ({ browser }) => {
    const context = await browser.newContext({ baseURL: testBaseURL });
    const pageA = await context.newPage();
    const pageB = await context.newPage();
    await seed(pageA, [seedTask('deleted', 'Tarea eliminable')]);
    await pageB.goto('/');
    await openEdit(pageA, 'Tarea eliminable');
    await pageA.getByLabel(/Descripción/).fill('Edición antigua');
    await pageB.getByRole('link', { name: 'Ver detalle' }).click();
    await pageB.getByRole('button', { name: 'Eliminar' }).click();
    await pageB.getByRole('dialog').getByRole('button', { name: 'Eliminar' }).click();
    await pageA.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(pageA.locator('#task-form-error')).toContainText('ya no existe');
    expect(await pageA.evaluate((key) => localStorage.getItem(key), storageKey)).toBe('[]');
    await context.close();
  });

  test('una tarea completada en A no se reabre por una escritura obsoleta en B', async ({ browser }) => {
    const context = await browser.newContext({ baseURL: testBaseURL });
    const pageA = await context.newPage();
    const pageB = await context.newPage();
    await seed(pageA, [seedTask('toggle', 'Tarea de estado')]);
    await pageB.goto('/');
    await pageA.getByRole('link', { name: 'Ver detalle' }).click();
    await pageB.getByRole('link', { name: 'Ver detalle' }).click();
    await pageA.getByRole('button', { name: 'Completar tarea' }).click();
    await pageB.reload();
    await expect(pageB.getByRole('button', { name: 'Reabrir tarea' })).toBeVisible();
    const stored = await pageB.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '[]') as SeedTask[], storageKey);
    expect(stored[0].completed).toBe(true);
    await context.close();
  });

  test('dos pestañas no crean un segundo pendiente equivalente', async ({ browser }) => {
    const context = await browser.newContext({ baseURL: testBaseURL });
    const pageA = await context.newPage();
    const pageB = await context.newPage();
    await startEmpty(pageA);
    await pageB.goto('/crear');
    await pageB.getByLabel(/Título/).fill('Comprar pan');
    await openCreate(pageA, 'Comprar pan');
    await pageA.getByRole('button', { name: 'Guardar tarea' }).click();
    await pageB.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pageB.locator('#task-form-error')).toContainText('otra pestaña');
    await pageB.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pageB.locator('#task-form-error')).toContainText('Ya existe una tarea incompleta');
    const stored = await pageB.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '[]') as SeedTask[], storageKey);
    expect(stored.filter((task) => task.title === 'Comprar pan' && !task.completed)).toHaveLength(1);
    await context.close();
  });

  test('tres pestañas realizan operaciones consecutivas sin sobrescribir la lista', async ({ browser }) => {
    const context = await browser.newContext({ baseURL: testBaseURL });
    const pages = await Promise.all([context.newPage(), context.newPage(), context.newPage()]);
    await startEmpty(pages[0]);
    await pages[1].goto('/crear');
    await pages[1].getByLabel(/Título/).fill('Tarea dos');
    await pages[2].goto('/crear');
    await pages[2].getByLabel(/Título/).fill('Tarea tres');
    await openCreate(pages[0], 'Tarea uno');
    await pages[0].getByRole('button', { name: 'Guardar tarea' }).click();
    await pages[1].getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pages[1].locator('#task-form-error')).toContainText('otra pestaña');
    await pages[1].getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pages[1].getByRole('heading', { name: 'Tarea dos', level: 1 })).toBeVisible();
    await pages[2].getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pages[2].locator('#task-form-error')).toContainText('otra pestaña');
    await pages[2].getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pages[2].getByRole('heading', { name: 'Tarea tres', level: 1 })).toBeVisible();
    const stored = await pages[2].evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '[]') as SeedTask[], storageKey);
    expect(stored.map((task) => task.title)).toEqual(expect.arrayContaining(['Tarea uno', 'Tarea dos', 'Tarea tres']));
    await context.close();
  });

  test('una pestaña recibe el cambio mientras conserva un formulario abierto', async ({ browser }) => {
    const context = await browser.newContext({ baseURL: testBaseURL });
    const pageA = await context.newPage();
    const pageB = await context.newPage();
    await startEmpty(pageA);
    await pageB.goto('/crear');
    await pageB.getByLabel(/Título/).fill('Borrador B');
    await openCreate(pageA, 'Tarea A');
    await pageA.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pageB.getByLabel(/Título/)).toHaveValue('Borrador B');
    await pageB.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pageB.locator('#task-form-error')).toContainText('otra pestaña');
    await context.close();
  });

  test('cerrar una pestaña durante una operación no elimina la información confirmada', async ({ browser }) => {
    const context = await browser.newContext({ baseURL: testBaseURL });
    const pageA = await context.newPage();
    const pageB = await context.newPage();
    await startEmpty(pageA);
    await pageB.goto('/crear');
    await pageB.getByLabel(/Título/).fill('Tarea que conserva B');
    await openCreate(pageA, 'Tarea confirmada A');
    await pageA.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pageA.getByRole('heading', { name: 'Tarea confirmada A', level: 1 })).toBeVisible();
    await pageA.close();
    await pageB.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(pageB.locator('#task-form-error')).toContainText('otra pestaña');
    const stored = await pageB.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '[]') as SeedTask[], storageKey);
    expect(stored.map((task) => task.title)).toContain('Tarea confirmada A');
    await context.close();
  });
});

test.describe('validación Unicode de títulos', () => {
  test('rechaza espacios, formatos invisibles y títulos visualmente vacíos', async ({ page }) => {
    await startEmpty(page);
    await openCreate(page, ' \t\n\u200B\uFEFF');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(page.getByRole('alert')).toContainText('caracteres invisibles');
    await expect(page).toHaveURL('/crear');
  });

  test('rechaza un emoji individual y acepta caracteres especiales legítimos', async ({ page }) => {
    await startEmpty(page);
    await openCreate(page, '😀');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(page.getByRole('alert')).toContainText('2 caracteres visibles');
    await page.getByLabel(/Título/).fill('C++ #1');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(page).toHaveURL(/\/tareas\//);
  });

  test('rechaza un emoji compuesto y un acento combinado de un solo grafema', async ({ page }) => {
    await startEmpty(page);
    await openCreate(page, '👨‍👩‍👧‍👦');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(page.getByRole('alert')).toContainText('2 caracteres visibles');
    await page.getByLabel(/Título/).fill('e\u0301');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(page.getByRole('alert')).toContainText('2 caracteres visibles');
  });

  test('trata las formas Unicode equivalentes como el mismo título', async ({ page }) => {
    await startEmpty(page);
    await openCreate(page, 'café');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await page.getByRole('link', { name: 'Volver al listado' }).click();
    await openCreate(page, 'cafe\u0301');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(page.getByRole('alert')).toContainText('Ya existe una tarea incompleta');
  });

  test('acepta 100 grafemas visibles y rechaza 101', async ({ page }) => {
    await startEmpty(page);
    await openCreate(page, 'a'.repeat(100));
    await expect(page.locator('#title-help')).toContainText('100/100');
    await page.getByRole('button', { name: 'Guardar tarea' }).click();
    await expect(page).toHaveURL(/\/tareas\//);
    await page.getByRole('link', { name: 'Editar' }).click();
    await page.getByLabel(/Título/).fill('b'.repeat(101));
    await expect(page.locator('#title-help')).toContainText('101/100');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(page.getByRole('alert')).toContainText('100 caracteres visibles');
  });
});



