/**
 * Archivo: descarga.spec.ts.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Manejo de Rutas - R2.
 * Propósito: Verifica el comportamiento del módulo mediante pruebas automatizadas.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('descarga todas las tareas actuales como JSON válido', async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/');
  await page.getByRole('link', { name: 'Crear tarea' }).first().click();
  await page.getByLabel(/Título/).fill('Unicode ñá');
  await page.getByRole('button', { name: 'Guardar tarea' }).click();
  await page.getByRole('link', { name: 'Volver al listado' }).click();

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar tareas' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('tareas.json');
  const downloadedPath = await download.path();
  const content = await readFile(downloadedPath!, 'utf8');
  const tasks = JSON.parse(content) as Array<{ title: string }>;
  expect(tasks).toHaveLength(1);
  expect(tasks[0].title).toBe('Unicode ñá');
});



