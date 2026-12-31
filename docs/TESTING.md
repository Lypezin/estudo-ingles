# Estratégia de Testes e Qualidade — Inglês 2027

Toda regra crítica de negócio, confiabilidade de sincronização, integridade editorial, simulação anual e jornada no navegador é verificada de forma automatizada com **TypeScript**, **Vitest** e **Playwright (Chrome Headless isolado)**.

---

## 1. Comandos Oficiais de Verificação

```bash
# Instalar dependências exatas do lockfile
npm ci

# Checagem estrita de tipos TypeScript (zero erros tolerados)
npm run typecheck

# Suíte completa unitária, P0, editorial e simulação anual (7 arquivos · 78 testes)
npm test

# Suíte E2E isolada em Chrome Headless (sem tocar no Supabase de produção — 8 fluxos completos)
npm run test:e2e

# Build de produção (TypeScript + Vite com code-splitting sem avisos de chunk)
npm run build
```

---

## 2. Catálogo da Suíte Vitest (7 Arquivos · 78 Testes)

| Arquivo | Testes | O que valida |
|---|---:|---|
| `src/tests/coreRules.test.ts` | **32** | Calendário 2027 (313 sessões, 52 domingos livres, 12 check-ups, `.ics` determinístico); cronômetro global por timestamps; FSRS-5 (`R(t,S)`, controlador de carga, prioridade de atraso, suspensão); embaralhamento determinístico; motor adaptativo; livro-razão de tempo (5 etapas = 60m, deduplicação de sobreposição); sync multi-dispositivo idempotente; hidratação de baralho vazio; validação estrita de backup JSON v7 (+ EPUBs); diagnóstico 3 níveis; deduplicação lexical; sentidos independentes; Decodificador; 4 modos i18n; pausas planejadas; regressão de exclusão de eventos. |
| `src/tests/p0Reliability.test.ts` | **14** | **Regressão completa da Master Spec Final (7.1–7.8 & Seção 11):** classificação estritamente baseada em evidências (0% em C1 nunca retorna B2; parcial <50%; multinível; irregular; reteste); desfazer revisão Anki consistente após sync multi-dispositivo (`cardRev` + `deletedReviewLogIds`); tombstones e LWW para pausas, caixa de entrada, textos próprios, etapas desmarcadas, notas limpas, quizzes resetados e `paragraphIndex`; `SyncCoordinator` single-flight (edições durante pull/push lentos, offline e `storage_error`); tempo real em Legendas sem fabricar 5m; compactação de histórico com `historicalRollup` + backup v7; motor de retenção espaçada de habilidades (`1→3→7→14→30→60→90d` + `insufficient_evidence`). |
| `src/tests/annualSimulation.test.ts` | **13** | **Simulação Anual de 365 dias com 13 perfis realistas:** (1) Consistente 60m; (2) Express 25m; (3) Dificuldade gramatical (`unless`); (4) Sobrecarga Anki (42 vencidos); (5) Retorno após 10 dias de ausência; (6) Dois dispositivos PC+Celular+Offline; (7) Acelerado B1 + feedback `too_easy`; (8) Sentidos independentes + backup v7 + EPUB; (9) Irregular com pausas + reteste Forma B 100% inédito; (10) Dificuldade auditiva (independente vs. com transcrição); (11) Importador pesado e saturação de histórico via `historicalRollup`; (12) Focado em Jogos (52 cenários) + Sem Tradução (30) + transferência sustentada; (13) Focado em Leitura extensiva sem duplicação de tempo sobreposto. |
| `src/tests/contentIntegrity.test.ts` | **9** | Zero IDs duplicados; zero `skillId` ou pré-requisitos quebrados; gabaritos válidos; Diagnóstico 30q equilibrado; 53/53 aulas artesanais; 17 comparações; 6 formatos interativos; 0% de vazamento das avaliações reservadas para prática; 0 emojis e 0 marca `"Lexis"` no conteúdo pedagógico. |
| `src/tests/epubAndDb.test.ts` | **4** | Parser `.epub` offline (ZIP Store/Deflate, bloqueio DRM, ordenação de capítulos, limpeza HTML e fallback de storage). |
| `src/tests/editorialQuality.test.ts` | **3** | Validador editorial completo: 140 questões exclusivas de Formulário B (96 mensais + 32 trimestrais + 12 final) com 0% de repetição e 0% de vazamento; balanceamento de `correctIndex`; detector de quase-duplicatas (Jaccard ≥ 0,88); integridade dos novos bancos (32 Escuta / 64q, 30 Sem Tradução, 52 Game Lab, 20 Tech & Dados); inventário editorial real. |
| `src/tests/day1Readiness.test.ts` | **3** | Prontidão exata para `01/01/2027` (Semana 0), `02/01`, `03/01` (domingo livre), `04/01` (Semana 1) e primeiras 14 sessões. |

---

## 3. Suíte E2E Isolada em Navegador Real (`e2e/app.spec.ts` · 8 Fluxos)

Executada contra servidor local isolado (`http://127.0.0.1:4179`) com `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e `VITE_SYNC_SECRET` zerados — **nunca grava nem altera o estado pessoal em nuvem**:

1. Primeiro acesso, zero `console.error`/`pageerror`, zero marca `"Lexis"` e navegação pelos 6 hubs.
2. Fluxo Hoje: alternância Padrão/Express e Cronômetro Global persistente ao navegar entre módulos.
3. Vocabulário: Anki FSRS (virar cartão, avaliar, desfazer revisão e alternar previsão `7d/14d/30d`).
4. Praticar: Treino Sem Tradução, Laboratório de Jogos (52 cenários) e Avaliações Mensais Forma A → Forma B.
5. Aprender: Árvore (48), Tech & Dados (20 módulos), Decodificador de Frases e Trilha 2027 (`.ics`).
6. Imersão: Laboratório Auditivo (32 atividades + aviso de voz sintética + conclusão independente sem texto), Legendas com `Tempo real:` e História Contínua.
7. Captura Inteligente (análise lexical + sinal `unless`), Busca Global (`Ctrl+K`), Configurações (Guia `Como usar o site`) e Tema Escuro (`html.night`).
8. Responsividade Mobile (`390×844`): **zero overflow horizontal** (`scrollWidth <= innerWidth + 2`) em todos os 6 hubs.
