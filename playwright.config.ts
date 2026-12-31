import { defineConfig } from '@playwright/test';

/**
 * Configuração E2E isolada (Seção 39):
 * - Sobe o Vite em porta dedicada (4179) com variáveis VITE_SUPABASE_* zeradas
 *   para GARANTIR que nenhum teste grave ou leia na nuvem pessoal do Luiz.
 * - Usa Chrome/Edge local já instalado no Windows quando disponível.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4179',
    trace: 'off',
    screenshot: 'only-on-failure',
    channel: 'chrome',
    headless: true,
    viewport: { width: 1366, height: 900 }
  },
  webServer: {
    command: 'npx vite --host 127.0.0.1 --port 4179 --strictPort',
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      ...process.env,
      VITE_SUPABASE_URL: ' ',
      VITE_SUPABASE_ANON_KEY: ' ',
      VITE_SYNC_SECRET: ' '
    }
  }
});
