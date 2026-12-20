// Prueba de humo en un navegador real. Por defecto levanta el sitio ya compilado
// (npm run build) en el puerto 3000; con BASE_URL se prueba otra dirección, por ejemplo una
// vista previa de Netlify: BASE_URL=https://algo.netlify.app npm run test:e2e
import { defineConfig, devices } from '@playwright/test';

const base = process.env.BASE_URL ?? 'http://localhost:3000';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: base, trace: 'off' },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    // el iPhone se emula en Chromium (medidas, táctil y agente de usuario del iPhone 15)
    { name: 'celular', use: { ...devices['iPhone 15'], browserName: 'chromium' } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: 'npm run start -- -p 3000', url: 'http://localhost:3000', reuseExistingServer: true, timeout: 120_000 },
});
