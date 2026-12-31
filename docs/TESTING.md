# Estratégia de Testes e Qualidade — Inglês 2027

Toda regra crítica de negócio, confiabilidade de sincronização, integridade editorial, simulação anual e jornada no navegador é verificada de forma automatizada com **TypeScript**, **Vitest** e **Playwright (Chrome Headless isolado)**.

---

## 1. Comandos Oficiais de Verificação

```bash
# Instalar dependências exatas do lockfile
npm ci

# Checagem estrita de tipos TypeScript (zero erros tolerados)
npm run typecheck

# Suíte completa unitária, regressões da auditoria, Quality Gate, editorial e simulação anual (11 arquivos · 120 testes)
npm test

# Instalar navegador Chromium gerenciado pelo Playwright (apenas na 1ª vez ou em ambientes sem Chrome/Edge local)
npx playwright install chromium

# Suíte E2E comportamental isolada (sem tocar no Supabase de produção — 8 fluxos completos)
# Opcional: PLAYWRIGHT_CHANNEL=chromium | chrome | msedge
npm run test:e2e

# Build de produção (TypeScript + Vite com code-splitting sem avisos de chunk)
npm run build
```

---

## 2. Catálogo da Suíte Vitest (11 Arquivos · 120 Testes)

| Arquivo | Testes | O que valida |
|---|---:|---|
| `src/tests/releaseQualityGate.test.ts` | **18** | **Final Release Quality Gate (Seções 1–7):** concorrência CAS real + replace remoto de backup; 2.501+2.501=5.002 tentativas sem truncamento prévio + arquivamento após confirmação do IndexedDB + idempotência + deltas em lotes concorrentes depois de base compartilhada + segundos exatos e histerese; undo de revisão arquivada sem apagar outras contagens do dia; 2 min ativos em intervalo de 10 min + deduplicação de sobreposição + virada de dia `America/Sao_Paulo`; matriz completa do `ListeningLab`; retenção de habilidades com respostas erradas, evidência arquivada, FSRS inválido, quick inbox, quiz e parsers de tradução/legenda. |
| `src/tests/coreRules.test.ts` | **32** | Calendário 2027 (313 sessões, 52 domingos livres, 12 check-ups, `.ics` determinístico); cronômetro global por timestamps; FSRS-5 (`R(t,S)`, controlador de carga, prioridade de atraso, suspensão); embaralhamento determinístico; motor adaptativo; livro-razão de tempo (5 etapas = 60m, deduplicação de sobreposição); sync multi-dispositivo idempotente; hidratação de baralho vazio; validação estrita de backup JSON v7 (+ EPUBs); diagnóstico 3 níveis; deduplicação lexical; sentidos independentes; Decodificador; 4 modos i18n; pausas planejadas; regressão de exclusão de eventos. |
| `src/tests/p0Reliability.test.ts` | **14** | **Regressão completa da Master Spec Final (7.1–7.8 & Seção 11):** classificação estritamente baseada em evidências (0% em C1 nunca retorna B2; parcial <50%; multinível; irregular; reteste); desfazer revisão Anki consistente após sync multi-dispositivo (`cardRev` + `deletedReviewLogIds`); tombstones e LWW para pausas, caixa de entrada, textos próprios, etapas desmarcadas, notas limpas, quizzes resetados e `paragraphIndex`; `SyncCoordinator` single-flight (edições durante pull/push lentos, offline e `storage_error`); tempo real em Legendas sem fabricar 5m; compactação de histórico com `historicalRollup` + backup v7; motor de retenção espaçada de habilidades (`1→3→7→14→30→60→90d` + `insufficient_evidence`). |
| `src/tests/annualSimulation.test.ts` | **13** | **Simulação Anual de 365 dias com 13 perfis realistas:** (1) Consistente 60m; (2) Express 25m; (3) Dificuldade gramatical (`unless`); (4) Sobrecarga Anki (42 vencidos); (5) Retorno após 10 dias de ausência; (6) Dois dispositivos PC+Celular+Offline; (7) Acelerado B1 + feedback `too_easy`; (8) Sentidos independentes + backup v7 + EPUB; (9) Irregular com pausas + reteste Forma B 100% inédito; (10) Dificuldade auditiva (independente vs. com transcrição); (11) Importador pesado e saturação de histórico via `historicalRollup`; (12) Focado em Jogos (52 cenários) + Sem Tradução (30) + transferência sustentada; (13) Focado em Leitura extensiva sem duplicação de tempo sobreposto. |
| `src/tests/contentIntegrity.test.ts` | **9** | Zero IDs duplicados; zero `skillId` ou pré-requisitos quebrados; gabaritos válidos; Diagnóstico 30q equilibrado; 53/53 aulas artesanais; 17 comparações; 6 formatos interativos; 0% de vazamento das avaliações reservadas para prática; 0 emojis e 0 marca `"Lexis"` no conteúdo pedagógico. |
| `src/tests/epubAndDb.test.ts` | **4** | Parser `.epub` offline (ZIP Store/Deflate, bloqueio DRM, ordenação de capítulos, limpeza HTML e fallback de storage). |
| `src/tests/editorialQuality.test.ts` | **3** | Validador editorial completo: 140 questões exclusivas de Formulário B (96 mensais + 32 trimestrais + 12 final) com 0% de repetição e 0% de vazamento; balanceamento de `correctIndex`; detector de quase-duplicatas (Jaccard ≥ 0,88); integridade dos novos bancos (32 Escuta / 64q, 30 Sem Tradução, 52 Game Lab, 20 Tech & Dados); inventário editorial real. |
| `src/tests/day1Readiness.test.ts` | **3** | Prontidão exata para `01/01/2027` (Semana 0), `02/01`, `03/01` (domingo livre), `04/01` (Semana 1) e primeiras 14 sessões. |
| `src/tests/domainAuditRegressions.test.ts` | **12** | Regressões adaptativas e de tempo: exposição após revelar resposta, datas/limites FSRS, resumos arquivados, duração inválida, segmentos ativos e rolagem diária. |
| `src/tests/storeAuditRegressions.test.ts` | **4** | Regressões do estado local: apagar eventos arquivados, editar imersão arquivada, primeira tentativa de questão já arquivada e saneamento de dados persistidos inválidos. |
| `src/tests/syncAuditRegressions.test.ts` | **8** | Regressões de reconciliação e arquivo: delta mais recente, lotes offline fora de ordem, edições durante compactação, IndexedDB, validação de backup e métricas históricas. |

---

## 3. Suíte E2E Comportamental Isolada em Navegador Real (`e2e/app.spec.ts` · 8 Fluxos)

Executada contra servidor local isolado (`http://127.0.0.1:4179`) sem URL/chave pública Supabase nem segredo pessoal local — **nunca grava nem altera o estado pessoal em nuvem**. A configuração (`playwright.config.ts`) detecta automaticamente Chrome/Edge local quando instalado e faz fallback para o Chromium gerenciado pelo Playwright (`npx playwright install chromium` ou `PLAYWRIGHT_CHANNEL=chromium`):

1. Primeiro acesso, zero `console.error`/`pageerror`, zero marca `"Lexis"` e navegação pelos 6 hubs.
2. Fluxo Hoje: cronômetro global sobrevive à troca de módulos, pausa e recarregamento completo da página (`localStorage`).
3. Vocabulário: Anki FSRS (virar, avaliar, desfazer revisão, validar `reviewLogs=0` e `deletedReviewLogIds>=1` pós-reload, e alternar previsão `14d/30d`).
4. Praticar: Treino Sem Tradução valida persistência sticky do apoio PT (abrir e ocultar PT mantém `Com PT: .../1`, `Sem PT: 0/0` e `usedTranslation: true`), Laboratório de Jogos (52) e Avaliações Forma B.
5. Aprender: Árvore (48), Tech & Dados (20), Decodificador de Frases e criação/exclusão permanente de Pausa na Trilha (tombstone sobrevive ao reload).
6. Imersão: Laboratório Auditivo testa caso negativo (responder sem áudio → `Sem áudio reproduzido`, `Independentes: 0`, `elapsedSec: 0`) e caso positivo (upload de arquivo WAV real + reprodução até `ended` → `Escuta independente validada`, `Independentes: 1`), Leitor conclui sem fabricar tempo (`elapsedSec: 0`) e Legendas exibe `Tempo real:`.
7. Captura Inteligente (`unless`), Busca Global (`Ctrl+K`), Evolução (filtros `Hoje` / `Mês (30d)` e métricas auditivas), Configurações (`Como usar o site`) e Tema Escuro (`html.night`).
8. Responsividade Mobile (`390×844`): **zero overflow horizontal** (`scrollWidth <= innerWidth + 2`) em todos os 6 hubs.
