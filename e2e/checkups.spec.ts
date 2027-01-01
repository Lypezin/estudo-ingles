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
  await expect(card.getByText('Vocabulário', { exact: true })).toBeVisible();
  await expect(card.getByText('Legendas', { exact: true })).toHaveCount(0);
  await expect(card.getByText('Sem resultado')).toHaveCount(4);
  await expect(card.locator('input')).toHaveCount(0);
  await expect(card.getByText('Próximo foco sugerido')).toBeVisible();
  await card.locator('textarea').fill('Rever os diálogos');
  await expect.poll(() => page.evaluate(() =>
    JSON.parse(localStorage.getItem('lexis2027_cloud_state_v1') || '{}').evals?.[1]?.note
  )).toBe('Rever os diálogos');
  await page.addInitScript(() => {
    const key = 'lexis2027_cloud_state_v1';
    const state = JSON.parse(localStorage.getItem(key)!);
    state.assessments = [{
      id: 'monthly-test', kind: 'monthly', periodKey: 'monthly-1', at: '2027-02-02T15:00:00Z',
      total: 10, answeredCount: 10, score: 6, pct: 60, weakSkills: [], strongSkills: [],
      byCategory: {
        'Leitura e interpretação': { correct: 3, total: 4 },
        'Jogos e diálogos': { correct: 2, total: 3 },
        'Vocabulário': { correct: 0, total: 1 },
        'Gramática receptiva': { correct: 1, total: 2 }
      }
    }];
    localStorage.setItem(key, JSON.stringify(state));
  });
  await page.reload();
  await open();
  await expect(card.locator('strong')).toHaveText(['75%', '67%', '0%', '50%']);
  await expect(card.getByText('Prova · 0/1')).toBeVisible();
  await expect(card.locator('textarea')).toHaveValue('Rever os diálogos');
});
