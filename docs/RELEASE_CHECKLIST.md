# Release Checklist — Prontidão para 01/01/2027 (Inglês 2027 · Schema v7)

Checklist objetivo de verificação final antes do início oficial dos estudos em **01/01/2027**.

---

## 1. Integridade Técnica, Build e E2E

- [x] `npm run typecheck` passa com **0 erros TypeScript**.
- [x] `npm test` passa com **120/120 testes verdes** em 11 arquivos (incluindo Final Release Quality Gate, regressão P0 completa, auditoria de domínio/estado/sync, validador editorial e simulação anual de 365 dias com 13 perfis).
- [x] `npm run test:e2e` passa com **8/8 fluxos comportamentais verdes** em navegador headless isolado (zero `console.error`, zero `pageerror`, zero overflow horizontal em Mobile `390×844`, zero acesso ao Supabase de produção).
- [x] `npm run build` concluiu sem avisos de arquivos acima de 500 kB. O pacote principal compactado com gzip ficou em 57,51 kB.
- [x] `package.json` e `package-lock.json` sincronizados (`npm ci` limpo, `0` vulnerabilidades).
- [x] Service Worker atualizado para `ingles-2027-v12` (`public/sw.js`) invalidando caches antigos automaticamente.
- [x] Zero credenciais, chaves privadas ou strings de conexão expostas no repositório (`git grep --cached` limpo).

---

## 2. Confiabilidade P0 (Seções 7.1–7.8)

- [x] **7.1 Classificação por evidência:** avaliação C1 com 0% retorna `Evidência insuficiente` (`null`), nunca B2; detecta provas parciais (<50%) e perfis irregulares por competência; preserva histórico sem promoção artificial.
- [x] **7.2 Anki Undo + Sync:** `cardRev` monotônico e `lastLogId` validado contra `deletedReviewLogIds` impedem ressurreição do agendamento e da contagem diária de revisões.
- [x] **7.3 Tombstones & LWW completos:** pausas planejadas, caixa de entrada, textos próprios, etapas desmarcadas, notas limpas, quizzes resetados e `paragraphIndex` de favoritos reconciliam sem ressurreição.
- [x] **7.4 Concorrência single-flight:** `SyncCoordinator` evita sobreposição de requisições e preserva edições feitas durante `pull`/`push` lentos.
- [x] **7.5 Tempo real em Legendas:** cronômetro real ativo em `SubtitleTrainer` (pausa em aba oculta) substituindo os 5 minutos fixos artificiais + deduplicação com o cronômetro global + flush no `pagehide`.
- [x] **7.6 Formulário B 100% inédito:** 140 questões exclusivas de reteste (96 mensais + 32 trimestrais + 12 final), 0% repetição entre meses/trimestres e 0% vazamento da Forma A ou da prática.
- [x] **7.7 Arquivamento histórico sem perda silenciosa:** IndexedDB v2 (`archive_records`) + `historicalRollup` preservam totais acumulados em Evolução, Relatório 2027 e Backup v7.
- [x] **7.8 Persistência & QuotaExceededError:** erros de escrita local exibem alerta explícito com atalho para backups/limpeza de cache e bloqueiam falso status `Sincronizado`.

---

## 3. Pedagógico (P1) e Experiência Avançada (P2)

- [x] **Motor de Retenção Espaçada de Habilidades (`1→3→7→14→30→60→90d`):** estágios `immediate → recognition → retention → transfer → sustained`, status `insufficient_evidence` e priorização de questões inéditas de transferência.
- [x] **Caderno de Erros com 16 causas + reclassificação manual** por entrada.
- [x] **Anki com previsão de carga 7d / 14d / 30d** e controlador automático de novos cartões.
- [x] **Laboratório Auditivo (32 atividades / 64q):** 3 passadas, aviso transparente de voz sintética, suporte a áudio local e flag `independentListening`.
- [x] **Treino Sem Tradução (30 drills em 5 modalidades):** métricas separadas com vs. sem apoio PT.
- [x] **Trilha Tech & Dados expandida (8 → 20 módulos)** e **Laboratório de Jogos expandido (25 → 52 cenários)**.
- [x] **Captura Inteligente (`Ctrl+Shift+C`):** cobertura lexical, palavras candidatas e sinais gramaticais instantâneos + OCR local sob demanda.
- [x] **Final Release Quality Gate (pós-auditoria `91f7080`):** concorrência CAS atômica (`expectedRev` + retry loop + `003_atomic_cas_sync.sql`), arquivamento somente após confirmação do IndexedDB (zero `.slice()` prévio, zero dupla contagem), tempo ativo por segmentos reais com divisão na meia-noite `America/Sao_Paulo`, evidência auditiva condicionada à reprodução real do áudio, retenção sem promoção por resposta revelada e harmonizada a 30/60/90d, apoio PT sticky em Sem Tradução / Leitor / Legendas e métricas filtradas por período real.

---

## 4. Deploy & Operação na Vercel

- [x] Push realizado em `https://github.com/Lypezin/estudo-ingles` (`main`).
- [x] Vercel publica `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`; mantém `SYNC_LINK_TOKEN` e `SYNC_SECRET` somente no servidor. O endpoint `api/sync.js` autoriza o link privado e guarda o segredo das RPCs fora do bundle do browser.
- [x] Link `https://dominio/#sync=TOKEN` usa token aleatório de 64 caracteres hexadecimais, trocado por cookie `HttpOnly`, `Secure`, `SameSite=Lax` por 365 dias; **Configurações → Desconectar sincronização** remove a autorização local. Não há login por email.
- [x] `supabase/migrations/003_atomic_cas_sync.sql` aplicada; ela acrescenta `rev` e compare-and-swap preservando payload e hash de segredo existentes.
- [x] Rotação: revogar link exposto trocando `SYNC_LINK_TOKEN`; para `SYNC_SECRET`, atualizar a variável Vercel e somente `secret_hash` da linha existente no Supabase, mantendo `payload` e `rev`.
- [x] Compatibilidade retroativa garantida: backups e estados `v1`–`v6` migram automaticamente para `v7` preservando 100% do progresso existente.
