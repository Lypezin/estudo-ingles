import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

/**
 * Resolve navegador de forma reproduzível (Seção 8):
 * 1. Respeita `PLAYWRIGHT_CHANNEL` explícito (ex.: `chrome`, `msedge`, ou `chromium` para usar o binário gerenciado pelo Playwright).
 * 2. Quando não definido, detecta Chrome/Edge local instalado para evitar download desnecessário;
 *    caso nenhum esteja presente (ex.: CI Linux/macOS ou máquina limpa), usa o Chromium gerenciado pelo Playwright (`npx playwright install chromium`).
 */
function resolveBrowserChannel(): 'chrome' | 'msedge' | undefined {
  const explicit = (process.env.PLAYWRIGHT_CHANNEL || '').trim().toLowerCase();
  if (explicit === 'chromium' || explicit === 'bundled') return undefined;
  if (explicit === 'chrome' || explicit === 'msedge') return explicit;

  const chromePaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable'
  ];
  if (chromePaths.some((p) => fs.existsSync(p))) return 'chrome';

  const edgePaths = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
  ];
  if (edgePaths.some((p) => fs.existsSync(p))) return 'msedge';

  return undefined;
}

const resolvedChannel = resolveBrowserChannel();

/**
 * Configuração E2E isolada (Seção 8):
 * - Sobe o Vite em porta dedicada (4179) com variáveis VITE_SUPABASE_* zeradas
 *   para GARANTIR que nenhum teste grave ou leia na nuvem pessoal do Luiz.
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
    ...(resolvedChannel ? { channel: resolvedChannel } : {}),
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
