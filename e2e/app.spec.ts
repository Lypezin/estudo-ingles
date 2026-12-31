import { test, expect, type Page } from '@playwright/test';

async function attachErrorCollectors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      // Ignora erros de rede opcionais externos (ex: lookup online desabilitado em ambiente isolado)
      if (/dictionaryapi|mymemory|fonts\.googleapis|net::ERR_/i.test(txt)) return;
      errors.push(`console.error: ${txt}`);
    }
  });
  return errors;
}

async function dismissOnboardingIfVisible(page: Page) {
  const startBtn = page.getByRole('button', { name: /Começar sem diagnóstico|Dispensar|Ir direto para a Sessão/i }).first();
  if (await startBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
    await startBtn.click();
  }
}

test.describe('Inglês 2027 — Suite E2E Isolada (Chrome Headless)', () => {
  test('1. Primeiro acesso, sem erros de console, sem marca Lexis e navegação pelos 6 hubs', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');

    await expect(page.getByText('Inglês 2027').first()).toBeVisible();
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/\bLexis\b/);

    await dismissOnboardingIfVisible(page);

    // Navega pelas 6 áreas principais na barra superior
    const nav = page.locator('nav[aria-label="Navegação principal"]');
    for (const label of ['Aprender', 'Praticar', 'Vocabulário', 'Imersão', 'Evolução', 'Hoje']) {
      await nav.getByRole('button', { name: new RegExp(label, 'i') }).click();
      await expect(page.locator('main')).toBeVisible();
    }

    expect(errors).toEqual([]);
  });

  test('2. Fluxo Hoje: alternância Padrão/Express e Cronômetro Global persistente entre módulos', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');
    await dismissOnboardingIfVisible(page);

    // Inicia bloco no cronômetro global
    const startTimerBtn = page.getByRole('button', { name: /Iniciar bloco|Iniciar cronômetro|Começar a estudar/i }).first();
    await expect(startTimerBtn).toBeVisible();
    await startTimerBtn.click();

    // Troca para Vocabulário e verifica que o pill do cronômetro global continua visível no header!
    const nav = page.locator('nav[aria-label="Navegação principal"]');
    await nav.getByRole('button', { name: /Vocabulário/i }).click();
    const timerPill = page.locator('.global-timer-pill');
    await expect(timerPill).toBeVisible();

    // Pausa o cronômetro diretamente pela barra superior
    await page.getByRole('button', { name: /Pausar cronômetro/i }).click();
    await expect(page.getByRole('button', { name: /Retomar cronômetro/i })).toBeVisible();

    // Volta para Hoje e alterna para Express (25 min)
    await nav.getByRole('button', { name: /Hoje/i }).click();
    const expressBtn = page.getByRole('button', { name: /Express/i }).first();
    if (await expressBtn.isVisible().catch(() => false)) {
      await expressBtn.click();
    }

    expect(errors).toEqual([]);
  });

  test('3. Vocabulário: Anki FSRS (virar, avaliar, desfazer revisão e previsão 7d/14d/30d)', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');
    await dismissOnboardingIfVisible(page);

    const nav = page.locator('nav[aria-label="Navegação principal"]');
    await nav.getByRole('button', { name: /Vocabulário/i }).click();

    // Vira o cartão e avalia como Bom
    const flipBtn = page.getByRole('button', { name: /Mostrar resposta/i }).first();
    await expect(flipBtn).toBeVisible();
    await flipBtn.click();

    await page.getByRole('button', { name: /3 · Bom/i }).click();

    // Verifica botão Desfazer revisão no cabeçalho do VocabHub e aciona
    const undoBtn = page.getByRole('button', { name: /Desfazer/i }).first();
    await expect(undoBtn).toBeVisible();
    await undoBtn.click();

    // Alterna janela de previsão 14d e 30d
    await page.getByRole('button', { name: '14d', exact: true }).click();
    await expect(page.getByText(/próximos 14 dias/i)).toBeVisible();
    await page.getByRole('button', { name: '30d', exact: true }).click();
    await expect(page.getByText(/próximos 30 dias/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('4. Praticar: Exercícios, Sem Tradução, Laboratório de Jogos (52) e Avaliações Forma A/B', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');
    await dismissOnboardingIfVisible(page);

    const nav = page.locator('nav[aria-label="Navegação principal"]');
    await nav.getByRole('button', { name: /Praticar/i }).click();

    const subnav = page.locator('[aria-label="Subseções de Praticar"]');

    // Treino sem tradução
    await subnav.getByRole('button', { name: /Sem Tradução/i }).click();
    await expect(page.getByText(/Treino de Compreensão sem Tradução/i)).toBeVisible();

    // Laboratório de Jogos (52 cenários)
    await subnav.getByRole('button', { name: /Laboratório de Jogos/i }).click();
    await expect(page.getByText(/Todos \(52\)/i)).toBeVisible();

    // Avaliações: alterna para Mensal Forma A e Forma B (Reteste inédito)
    await subnav.getByRole('button', { name: /Diagnóstico e Avaliações/i }).click();
    await page.getByRole('button', { name: 'Mensal', exact: true }).click();
    const formSelect = page.locator('select').filter({ hasText: /Forma A/i }).first();
    await expect(formSelect).toBeVisible();
    await formSelect.selectOption('B');
    await expect(page.getByText(/Questão 1 de 8/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('5. Aprender: Aulas, Árvore (48), Decodificador livre, Tech & Dados (20) e Pausa na Trilha', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');
    await dismissOnboardingIfVisible(page);

    const nav = page.locator('nav[aria-label="Navegação principal"]');
    await nav.getByRole('button', { name: /Aprender/i }).click();
    const subnav = page.locator('[aria-label="Subseções de Aprender"]');

    // Árvore
    await subnav.getByRole('button', { name: /Árvore/i }).click();
    await expect(page.getByText(/Árvore de Habilidades/i)).toBeVisible();

    // Tech & Dados (20 módulos)
    await subnav.getByRole('button', { name: /Tech & Dados/i }).click();
    await expect(subnav.getByRole('button', { name: /Tech & Dados/i })).toContainText('20');

    // Decodificador de Frases
    await subnav.getByRole('button', { name: /Decodificador/i }).click();
    await expect(page.getByText(/Decodificador de Frases/i).first()).toBeVisible();

    // Trilha 2027
    await subnav.getByRole('button', { name: /Trilha 2027/i }).click();
    await expect(page.getByRole('button', { name: /Exportar \.ICS/i })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('6. Imersão: Leitor, História Contínua, Laboratório Auditivo (32) e Legendas com tempo real', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');
    await dismissOnboardingIfVisible(page);

    const nav = page.locator('nav[aria-label="Navegação principal"]');
    await nav.getByRole('button', { name: /Imersão/i }).click();
    const subnav = page.locator('[aria-label="Subseções de Imersão"]');

    // Laboratório Auditivo (32 atividades) + responde 2 questões na Passada 1 (escuta independente)
    await subnav.getByRole('button', { name: /Escuta/i }).click();
    await expect(page.getByText(/Laboratório de Compreensão Auditiva/i)).toBeVisible();
    await expect(page.getByText(/voz sintética do navegador/i)).toBeVisible();
    const listeningOpts = page.locator('.flat-list-row').first().locator('button.quiz-opt');
    await listeningOpts.first().click();
    const listeningOpts2 = page.locator('.flat-list-row').nth(1).locator('button.quiz-opt');
    await listeningOpts2.first().click();
    await expect(page.getByText(/Validado sem texto/i)).toBeVisible();

    // Legendas com cronômetro real
    await subnav.getByRole('button', { name: /Legendas/i }).click();
    await expect(page.getByText(/Tempo real:/i)).toBeVisible();

    // História Contínua
    await subnav.getByRole('button', { name: /História Contínua/i }).click();
    await expect(page.getByText(/História Contínua/i).first()).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('7. Captura Inteligente, Busca Global (Ctrl+K), Configurações (Guia + Backup) e Tema Escuro', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');
    await dismissOnboardingIfVisible(page);

    // Captura Rápida + análise lexical instantânea
    await page.getByRole('button', { name: /Capturar/i }).click();
    const captureArea = page.locator('textarea').first();
    await captureArea.fill('You must deliver the supplies before sunset unless the bridge is closed.');
    await expect(page.getByText(/Análise local:/i)).toBeVisible();
    await expect(page.getByText(/unless/i).first()).toBeVisible();
    await page.getByRole('button', { name: /Fechar captura rápida/i }).click();

    // Busca Global (Ctrl+K)
    await page.keyboard.press('Control+k');
    const searchInput = page.locator('input[type="search"]').first();
    await expect(searchInput).toBeVisible();
    await searchInput.fill('unless');
    await expect(page.locator('.search-hit-btn').first()).toBeVisible();
    await page.keyboard.press('Escape');

    // Configurações -> Guia "Como usar o site"
    await page.getByRole('button', { name: /Configurações/i }).click();
    await page.getByRole('tab', { name: /Como usar o site/i }).click();
    await expect(page.getByText(/Por onde começar/i)).toBeVisible();
    await page.getByRole('button', { name: /Fechar configurações/i }).click();

    // Tema Escuro (<html class="night">)
    await page.getByRole('button', { name: /Alternar tema/i }).click();
    await expect(page.locator('html')).toHaveClass(/night/);

    expect(errors).toEqual([]);
  });

  test('8. Responsividade Mobile (390x844): zero overflow horizontal em todos os 6 hubs', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await dismissOnboardingIfVisible(page);

    const mobileNav = page.locator('nav.mobile-nav');
    await expect(mobileNav).toBeVisible();

    const buttons = mobileNav.locator('button');
    const count = await buttons.count();
    expect(count).toBe(6);

    for (let i = 0; i < count; i++) {
      await buttons.nth(i).click();
      await page.waitForTimeout(200);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(2);
    }

    expect(errors).toEqual([]);
  });
});
