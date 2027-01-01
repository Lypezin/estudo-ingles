import { test, expect, type Page } from '@playwright/test';

test('dois dispositivos preservam capturas offline após reconectar e recarregar', async ({ browser, baseURL }) => {
  let rev = 0;
  let payload: { quickInbox?: { text: string }[] } | null = null;
  const devices = await Promise.all(['Asia/Tokyo', 'America/Sao_Paulo'].map(async timezoneId => {
    const context = await browser.newContext({ timezoneId, baseURL, serviceWorkers: 'block' });
    await context.route('**/api/sync', async route => {
      const body = route.request().postDataJSON();
      if (body.action === 'pull') return route.fulfill({ json: { payload, rev } });
      if (body.action === 'push') {
        if (body.expectedRev !== rev) return route.fulfill({ json: { ok: false, conflict: true, payload, rev } });
        payload = body.state;
        return route.fulfill({ json: { ok: true, rev: ++rev } });
      }
      return route.fulfill({ json: { connected: true } });
    });
    const page = await context.newPage();
    await page.goto('/#sync=fixture');
    await expect.poll(() => new URL(page.url()).hash).toBe('');
    const start = page.getByRole('button', { name: /Começar sem diagnóstico|Dispensar|Ir direto para a Sessão/i }).first();
    if (await start.isVisible()) await start.click();
    return page;
  }));
  const capture = async (page: Page, text: string) => {
    await page.getByRole('button', { name: /Capturar/i }).click();
    await page.locator('[role="dialog"] textarea').first().fill(text);
    await page.getByRole('button', { name: /Salvar na caixa/i }).click();
  };
  const texts = (page: Page) => page.evaluate(() =>
    JSON.parse(localStorage.getItem('lexis2027_cloud_state_v1')!).quickInbox.map((item: { text: string }) => item.text).sort());
  try {
    await expect.poll(() => rev).toBeGreaterThan(0);
    // Load this lazy module before disconnecting the dev server (no service worker).
    await devices[0].getByRole('button', { name: /Capturar/i }).click();
    await devices[0].getByRole('button', { name: /Fechar captura rápida/i }).click();
    await devices[0].context().setOffline(true);
    await capture(devices[0], 'offline');
    await capture(devices[1], 'online');
    await expect.poll(() => payload?.quickInbox?.map(item => item.text)).toEqual(['online']);
    await devices[0].context().setOffline(false);
    await expect.poll(() => payload?.quickInbox?.length).toBe(2);
    for (const page of devices) {
      await page.reload();
      await expect.poll(() => texts(page)).toEqual(['offline', 'online']);
    }
  } finally {
    await Promise.all(devices.map(page => page.context().close()));
  }
});
