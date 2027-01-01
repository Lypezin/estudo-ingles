import { expect, test } from '@playwright/test';

test('check-up automático mantém apenas observações editáveis e persiste após recarga', async ({ page }) => {
  await page.goto('/');
  const start = page.getByRole('button', { name: /Começar sem diagnóstico|Dispensar|Ir direto para a Sessão/i }).first();
  if (await start.isVisible()) await start.click();
  const open = async () => {
    await page.locator('nav.nav-pills').getByRole('button', { name: /Evolução/i }).click();
    await expect(page.getByLabel('Observações pessoais (opcional)')).toHaveCount(12);
  };
  await open();
  const card = page.locator('.card').filter({ has: page.getByRole('button', { name: 'Prova Mês 1', exact: true }) }).last();
  await expect(card.locator('input')).toHaveCount(0);
  await expect(card.getByText('Próximo foco sugerido')).toBeVisible();
  await card.locator('textarea').fill('Rever os diálogos');
  await expect.poll(() => page.evaluate(() =>
    JSON.parse(localStorage.getItem('lexis2027_cloud_state_v1') || '{}').evals?.[1]?.note
  )).toBe('Rever os diálogos');
  await page.reload();
  await open();
  await expect(card.locator('textarea')).toHaveValue('Rever os diálogos');
});
