/**
 * Archivo: playwright.config.ts.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Manejo de Rutas - R2.
 * Propósito: Configura la herramienta indicada para este proyecto.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './pruebas/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4175',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4175',
    url: 'http://127.0.0.1:4175',
    reuseExistingServer: false,
  },
});




