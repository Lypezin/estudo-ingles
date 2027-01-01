import { expect, test } from '@playwright/test';
import { preview } from 'vite';
import { existsSync } from 'node:fs';

test('build instalado abre a captura pela primeira vez e recarrega sem rede', async ({ page, context }) => {
  test.skip(!existsSync('dist/index.html'), 'Execute npm run build para validar a PWA.');
  const server = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 4197 } });
  try {
    await page.goto(server.resolvedUrls!.local[0]);
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.reload();
    await expect(page.locator('nav.nav-pills')).toBeVisible();
    const start = page.getByRole('button', { name: /Começar sem diagnóstico|Dispensar|Ir direto para a Sessão/i }).first();
    if (await start.isVisible()) await start.click();
    await context.setOffline(true);
    await page.getByRole('button', { name: /Capturar/i }).click();
    await expect(page.locator('[role="dialog"] textarea').first()).toBeVisible();
    await page.reload();
    await expect(page.locator('nav.nav-pills')).toBeVisible();
  } finally {
    await context.setOffline(false);
    await server.close();
  }
});
