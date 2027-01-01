import { expect, test } from '@playwright/test';

async function startApp(page: import('@playwright/test').Page) {
  await page.goto('/');
  const start = page.getByRole('button', { name: /Começar sem diagnóstico|Dispensar|Ir direto para a Sessão/i }).first();
  if (await start.isVisible({ timeout: 1500 }).catch(() => false)) await start.click();
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('button', { name: /Imersão/i }).click();
}

test('atalhos do treinador de legendas não interceptam botões focados', async ({ page }) => {
  await startApp(page);
  await page.getByRole('tablist', { name: 'Subseções de Imersão' }).getByRole('button', { name: /Legendas/i }).click();

  const passButton = page.getByRole('button', { name: /1ª Passada · Geral/i });
  await passButton.focus();
  await page.keyboard.press('Space');

  await expect(page.getByRole('button', { name: /Iniciar cena/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Pausar$/i })).toHaveCount(0);
});

test('Imersão mantém as cinco guias de estudo sem o Player Local', async ({ page }) => {
  await startApp(page);
  const tabs = page.getByRole('tablist', { name: 'Subseções de Imersão' });
  await expect(tabs.getByRole('button')).toHaveText([/Leitor Interativo/, /História Contínua/, /Escuta/, /Legendas/, /Minha Imersão/]);
});
