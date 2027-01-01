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

/**
 * Gera um buffer WAV PCM real (~180 ms de silêncio, 8000 Hz, 8-bit mono)
 * para testar reprodução real de áudio local (<audio>) em headless Chromium.
 */
function buildTinySilentWavBuffer(durationMs = 180): Buffer {
  const sampleRate = 8000;
  const numSamples = Math.max(160, Math.round((sampleRate * durationMs) / 1000));
  const buf = Buffer.alloc(44 + numSamples);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + numSamples, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate, 28); // byte rate
  buf.writeUInt16LE(1, 32); // block align
  buf.writeUInt16LE(8, 34); // bits per sample
  buf.write('data', 36);
  buf.writeUInt32LE(numSamples, 40);
  buf.fill(128, 44); // 8-bit unsigned silence midpoint
  return buf;
}

test.describe('Inglês 2027 — Suite E2E Comportamental Isolada (Quality Gate)', () => {
  test('1. Primeiro acesso, zero erros, sem marca Lexis e navegação completa pelos 6 hubs', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');

    await expect(page.getByText('Inglês 2027').first()).toBeVisible();
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/\bLexis\b/);

    await dismissOnboardingIfVisible(page);

    const nav = page.locator('nav[aria-label="Navegação principal"]');
    for (const label of ['Aprender', 'Praticar', 'Vocabulário', 'Imersão', 'Evolução', 'Hoje']) {
      await nav.getByRole('button', { name: new RegExp(label, 'i') }).click();
      await expect(page.locator('main')).toBeVisible();
    }

    expect(errors).toEqual([]);
  });

  test('2. Hoje: cronômetro global sobrevive à troca de módulos, pausa e recarregamento da página', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');
    await dismissOnboardingIfVisible(page);

    // Inicia bloco no cronômetro global
    const startTimerBtn = page.getByRole('button', { name: /Iniciar bloco|Iniciar cronômetro|Começar a estudar/i }).first();
    await expect(startTimerBtn).toBeVisible();
    await startTimerBtn.click();

    // Aguarda 1.5s e navega para Vocabulário — o cronômetro global continua ativo
    await page.waitForTimeout(1500);
    const nav = page.locator('nav[aria-label="Navegação principal"]');
    await nav.getByRole('button', { name: /Vocabulário/i }).click();
    const timerPill = page.locator('.global-timer-pill');
    await expect(timerPill).toBeVisible();

    // Pausa o cronômetro pela barra global
    await page.getByRole('button', { name: /Pausar cronômetro/i }).click();
    await expect(page.getByRole('button', { name: /Retomar cronômetro/i })).toBeVisible();

    // Recarrega a página e valida persistência real do estado no localStorage
    await page.reload();
    await expect(page.locator('.global-timer-pill')).toBeVisible();
    await expect(page.getByRole('button', { name: /Retomar cronômetro/i })).toBeVisible();

    // Volta para Hoje e alterna para Express (25 min)
    await page.locator('nav[aria-label="Navegação principal"]').getByRole('button', { name: /Hoje/i }).click();
    const expressBtn = page.getByRole('button', { name: /Express/i }).first();
    if (await expressBtn.isVisible().catch(() => false)) {
      await expressBtn.click();
    }

    expect(errors).toEqual([]);
  });

  test('3. Vocabulário: revisão Anki FSRS + Desfazer persiste intacto após reload + previsão 14d/30d', async ({ page }) => {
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

    // Confirma que a revisão foi registrada e depois desfeita
    const undoBtn = page.getByRole('button', { name: /Desfazer/i }).first();
    await expect(undoBtn).toBeVisible();
    await undoBtn.click();

    // Verifica no localStorage que deletedReviewLogIds registrou o undo e reviewLogs voltou a 0
    const afterUndo = await page.evaluate(() => {
      const raw = localStorage.getItem('lexis2027_cloud_state_v1');
      if (!raw) return null;
      const st = JSON.parse(raw);
      return {
        reviewLogsCount: (st.reviewLogs || []).length,
        deletedCount: (st.deletedReviewLogIds || []).length
      };
    });
    expect(afterUndo?.reviewLogsCount).toBe(0);
    expect(afterUndo?.deletedCount).toBeGreaterThanOrEqual(1);

    // Recarrega e garante que a revisão desfeita NÃO ressuscitou
    await page.reload();
    const afterReload = await page.evaluate(() => {
      const raw = localStorage.getItem('lexis2027_cloud_state_v1');
      if (!raw) return null;
      const st = JSON.parse(raw);
      return { reviewLogsCount: (st.reviewLogs || []).length };
    });
    expect(afterReload?.reviewLogsCount).toBe(0);

    // Alterna janela de previsão 14d e 30d
    await page.locator('nav[aria-label="Navegação principal"]').getByRole('button', { name: /Vocabulário/i }).click();
    await page.getByRole('button', { name: '14d', exact: true }).click();
    await expect(page.getByText(/próximos 14 dias/i)).toBeVisible();
    await page.getByRole('button', { name: '30d', exact: true }).click();
    await expect(page.getByText(/próximos 30 dias/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('4. Praticar: Sem Tradução mantém apoio PT sticky mesmo após ocultar + Jogos (52) + Forma B', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');
    await dismissOnboardingIfVisible(page);

    const nav = page.locator('nav[aria-label="Navegação principal"]');
    await nav.getByRole('button', { name: /Praticar/i }).click();
    const subnav = page.locator('[aria-label="Subseções de Praticar"]');

    // Treino sem tradução — TESTA REGRESSÃO SEÇÃO 6 (ocultar PT não limpa apoio já aberto!)
    await subnav.getByRole('button', { name: /Sem Tradução/i }).click();
    await expect(page.getByText(/Treino de Compreensão sem Tradução/i)).toBeVisible();

    // 1. Abre apoio PT
    await page.getByRole('button', { name: /Apoio PT \(opcional\)/i }).click();
    await expect(page.getByText(/Apoio PT:/i)).toBeVisible();

    // 2. Oculta apoio PT novamente antes de responder
    await page.getByRole('button', { name: /Ocultar apoio PT/i }).click();
    await expect(page.getByText(/Apoio PT consultado nesta questão/i)).toBeVisible();

    // 3. Responde a questão e valida que foi contabilizada em "Com PT" e NUNCA em "Sem PT"
    await page.locator('button.quiz-opt').first().click();
    await expect(page.getByText(/Sem PT: 0\/0/i)).toBeVisible();
    await expect(page.getByText(/Com PT: [01]\/1/i)).toBeVisible();

    // Confirma no estado persistido que usedTranslation ficou true
    const lastAttempt = await page.evaluate(() => {
      const raw = localStorage.getItem('lexis2027_cloud_state_v1');
      if (!raw) return null;
      const st = JSON.parse(raw);
      return st.exerciseAttempts?.[0] || null;
    });
    expect(lastAttempt?.usedTranslation).toBe(true);

    // Laboratório de Jogos (52 cenários)
    await subnav.getByRole('button', { name: /Laboratório de Jogos/i }).click();
    await expect(page.getByText(/Todos \(52\)/i)).toBeVisible();

    // Avaliações: alterna para Mensal Forma B (Reteste inédito)
    await subnav.getByRole('button', { name: /Diagnóstico e Avaliações/i }).click();
    await page.getByRole('button', { name: 'Mensal', exact: true }).click();
    const formSelect = page.locator('select').filter({ hasText: /Forma A/i }).first();
    await expect(formSelect).toBeVisible();
    await formSelect.selectOption('B');
    await expect(page.getByText(/Questão 1 de 8/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('5. Aprender: Árvore (48), Tech & Dados (20), Decodificador e exclusão permanente de Pausa na Trilha', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');
    await dismissOnboardingIfVisible(page);

    const nav = page.locator('nav[aria-label="Navegação principal"]');
    await nav.getByRole('button', { name: /Aprender/i }).click();
    const subnav = page.locator('[aria-label="Subseções de Aprender"]');

    await subnav.getByRole('button', { name: /Árvore/i }).click();
    await expect(page.getByText(/Árvore de Habilidades/i)).toBeVisible();

    await subnav.getByRole('button', { name: /Tech & Dados/i }).click();
    await expect(subnav.getByRole('button', { name: /Tech & Dados/i })).toContainText('20');

    // Decodificador de Frases com análise customizada
    await subnav.getByRole('button', { name: /Decodificador/i }).click();
    await expect(page.getByText(/Decodificador de Frases/i).first()).toBeVisible();

    // Trilha 2027: cria uma pausa planejada, exclui e verifica que tombstone sobrevive ao reload
    await subnav.getByRole('button', { name: /Trilha 2027/i }).click();
    await expect(page.getByRole('button', { name: /Exportar \.ICS/i })).toBeVisible();

    const addPauseBtn = page.getByRole('button', { name: /Adicionar pausa|Registrar pausa/i }).first();
    if (await addPauseBtn.isVisible().catch(() => false)) {
      await addPauseBtn.click();
      const removePauseBtn = page.getByRole('button', { name: /Remover|Excluir/i }).first();
      if (await removePauseBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await removePauseBtn.click();
        await page.reload();
        const pauseState = await page.evaluate(() => {
          const raw = localStorage.getItem('lexis2027_cloud_state_v1');
          if (!raw) return null;
          const st = JSON.parse(raw);
          return { pauses: (st.pausePeriods || []).length, deleted: (st.deletedPauseIds || []).length };
        });
        expect(pauseState?.pauses).toBe(0);
        expect(pauseState?.deleted).toBeGreaterThanOrEqual(1);
      }
    }

    expect(errors).toEqual([]);
  });

  test('6. Imersão: ListeningLab exige áudio concluído para evidência independente + Leitor não fabrica tempo', async ({ page }) => {
    const errors = await attachErrorCollectors(page);
    await page.goto('/');
    await dismissOnboardingIfVisible(page);

    const nav = page.locator('nav[aria-label="Navegação principal"]');
    await nav.getByRole('button', { name: /Imersão/i }).click();
    const subnav = page.locator('[aria-label="Subseções de Imersão"]');

    // A) Laboratório Auditivo — TESTE NEGATIVO (Seção 4): responder SEM reproduzir áudio NUNCA conta como independente!
    await subnav.getByRole('button', { name: /Escuta/i }).click();
    await expect(page.getByText(/Laboratório de Compreensão Auditiva/i)).toBeVisible();
    await expect(page.getByText(/Áudio não iniciado/i)).toBeVisible();

    await page.locator('.flat-list-row').first().locator('button.quiz-opt').first().click();
    await page.locator('.flat-list-row').nth(1).locator('button.quiz-opt').first().click();

    await expect(page.locator('main').getByText(/Sem áudio reproduzido/i)).toBeVisible();
    await expect(page.getByText(/Independentes: 0\b/i)).toBeVisible();
    await expect(page.getByText(/Sem áudio: 1\b/i)).toBeVisible();

    // B) Laboratório Auditivo — TESTE POSITIVO (Seção 4): avança para atividade #2, carrega WAV real, reproduz até o fim e valida independente!
    await page.getByRole('button', { name: /Próxima/i }).click();
    await expect(page.getByText(/Áudio não iniciado/i)).toBeVisible();

    const fileInput = page.locator('input[type="file"][accept="audio/*"]');
    await fileInput.setInputFiles({
      name: 'sample-check.wav',
      mimeType: 'audio/wav',
      buffer: buildTinySilentWavBuffer(180)
    });

    const audioEl = page.locator('audio').first();
    await expect(audioEl).toBeVisible();
    await audioEl.evaluate(async (el: HTMLAudioElement) => {
      await el.play();
    });
    await expect(page.getByText(/Áudio concluído/i)).toBeVisible({ timeout: 5000 });

    await page.locator('.flat-list-row').first().locator('button.quiz-opt').first().click();
    await page.locator('.flat-list-row').nth(1).locator('button.quiz-opt').first().click();

    await expect(page.locator('main').getByText(/Escuta independente validada/i)).toBeVisible();
    await expect(page.getByText(/Independentes: 1\b/i)).toBeVisible();

    // Confirma no estado salvo que a 1ª entrada teve independentListening=false/no_audio e a 2ª teve true/independent!
    const listeningCheck = await page.evaluate(() => {
      const raw = localStorage.getItem('lexis2027_cloud_state_v1');
      if (!raw) return null;
      const st = JSON.parse(raw);
      return (st.listeningHistory || []).map((h: { evidenceClassification?: string; independentListening?: boolean; elapsedSec?: number }) => ({
        cls: h.evidenceClassification,
        indep: h.independentListening,
        sec: h.elapsedSec
      }));
    });
    expect(listeningCheck?.[0]?.cls).toBe('independent');
    expect(listeningCheck?.[0]?.indep).toBe(true);
    expect(listeningCheck?.[1]?.cls).toBe('no_audio');
    expect(listeningCheck?.[1]?.indep).toBe(false);
    expect(listeningCheck?.[1]?.sec).toBe(0); // zero duração artificial!

    // C) Leitor: concluir texto sem iniciar cronômetro registra elapsedSec=0 (NÃO fabrica minutos falsos!)
    await subnav.getByRole('button', { name: /Leitor/i }).click();
    const finishReadBtn = page.getByRole('button', { name: /Concluir leitura|Registrar leitura/i }).first();
    if (await finishReadBtn.isVisible().catch(() => false)) {
      await finishReadBtn.click();
      const readSec = await page.evaluate(() => {
        const raw = localStorage.getItem('lexis2027_cloud_state_v1');
        if (!raw) return -1;
        const st = JSON.parse(raw);
        return st.readingHistory?.[0]?.elapsedSec ?? -1;
      });
      expect(readSec).toBe(0);
    }

    // D) Legendas com cronômetro real
    await subnav.getByRole('button', { name: /Legendas/i }).click();
    await expect(page.getByText(/Tempo real:/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('7. Captura Inteligente, Busca Global (Ctrl+K), Configurações (Guia), Evolução (Filtros) e Tema Escuro', async ({ page }) => {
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

    // Evolução: filtros de período (Hoje vs Mês 30d vs Ano) e painel auditivo/sem tradução
    const nav = page.locator('nav[aria-label="Navegação principal"]');
    await nav.getByRole('button', { name: /Evolução/i }).click();
    await expect(page.getByText(/Escuta independente/i)).toBeVisible();
    await page.locator('main').getByRole('button', { name: 'Hoje', exact: true }).click();
    await page.locator('main').getByRole('button', { name: 'Mês (30d)', exact: true }).click();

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
      await expect(page.getByText('Carregando módulo…')).toBeHidden();
      if (i === 5) await expect(page.getByText('Desafio Mensal de Autonomia', { exact: true }).first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(2);
    }

    expect(errors).toEqual([]);
  });
});
