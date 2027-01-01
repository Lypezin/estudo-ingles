# Auditoria Técnica e Pedagógica — Inglês 2027

**Baseline original:** commit `ae286bb` · **Auditoria forense externa:** `d2ba2d5` · **Entrega Final Validada (Master Spec Final):** Schema `v7` · **Revisão de bugs cross-cutting:** 120/120 Vitest + 8/8 Playwright E2E · **PWA atual:** v12
**Repositório:** https://github.com/Lypezin/estudo-ingles · **Matriz forense detalhada:** [FORENSIC_AUDIT_FINAL.md](FORENSIC_AUDIT_FINAL.md)

**Acesso atual à sincronização:** link privado por token, com cookie `HttpOnly` servido por `api/sync.js`; não usa login nem email. `SYNC_LINK_TOKEN` e `SYNC_SECRET` ficam somente na Vercel, e a migration 003 protege gravações concorrentes com CAS.

---

## 0. Status Atual Pós-Execução (Master Spec Final — P0 + P1 + P2 + P3 Concluídos)

Todos os defeitos da auditoria original (`ae286bb`) e todos os 7 pontos críticos P0 da auditoria forense externa (`d2ba2d5`: classificação 0% C1→B2, Anki undo pós-sync, ressurreição de pausas/capturas/passos/notas, concorrência single-flight + `QuotaExceededError`, 5 min fixos em Legendas, Formulário B repetido e descarte silencioso de histórico) foram corrigidos e validados por testes unitários, simulação anual de 13 perfis e suíte Playwright E2E em navegador real:

| Área Auditada | Baseline (`d2ba2d5`) | Estado Atual (Schema v7 · PWA v12) |
|---|---|---|
| **7.1 Classificação por Evidência** | 0% em C1 retornava `demonstratedLevel: 'B2'` | **Completa e validada** (`CefrLevel \| null`, `evidenceStatus`, parcial <50%, perfil irregular, sem promoção artificial) |
| **7.2 Anki Undo + Sync** | Undo ressuscitava agendamento por `rc.reps > lc.reps` | **Completa e validada** (`cardRev` monotônico + `lastLogId` contra `deletedReviewLogIds` + reconciliação de revisões diárias) |
| **7.3 Tombstones & LWW** | Pausas/inbox/textos/etapas/notas/quizzes ressuscitavam | **Completa e validada** (tombstones e timestamps LWW por chave + preservação de `paragraphIndex` em favoritos) |
| **7.4 & 7.8 Sync Concorrente & Storage** | Edições durante `pull`/`push` podiam ser perdidas; `QuotaExceededError` silencioso | **Completa e validada** (`SyncCoordinator` single-flight + alerta explícito de storage + bloqueio de falso `synced`) |
| **7.5 Tempo Real em Legendas** | `recordSubtitleSession` gravava 5 min fixos | **Completa e validada** (cronômetro real ativo + `independent_subtitle` + deduplicação com cronômetro global + flush `pagehide`) |
| **7.6 Formulário B Inédito** | Apenas 16 questões (Mês 1 e Mês 2 Form B idênticos) | **Completa e validada** (**140 questões exclusivas Form B** — 96 mensais + 32 trimestrais + 12 final — **280 reservadas totais**, 0% vazamento) |
| **7.7 Arquivamento Histórico** | Slices descartavam histórico antigo silenciosamente | **Completa e validada** (IndexedDB v2 `archive_records` + `historicalRollup` + Backup v7 completo) |
| **P1 Retenção, Erros & Anki** | Sem escada de retenção de habilidades; causa de erro fixa; previsão 7d | **Completa e validada** (escada `1→3→7→14→30→60→90d` + `insufficient_evidence`, reclassificação manual de 16 causas, previsão Anki `7d/14d/30d`) |
| **P2 Escuta, Sem Tradução, Jogos & Tech** | Sem Laboratório Auditivo/Sem Tradução; 25 jogos; 8 Tech | **Completa e validada** (32 Escuta/64q, 30 Sem Tradução, **52 Game Lab**, **20 Tech & Dados**, Captura Inteligente, filtros Hoje/Personalizado) |
| **P3 Editorial QA, 13 Perfis & E2E** | 56 testes, 8 perfis, sem suíte Playwright versionada | **Completa e revisada** (**120/120 Vitest** incluindo regressões cross-cutting + **8/8 Playwright E2E** em Chrome Headless isolado) |

> **Transparência sobre metas editoriais progressivas:** toda a arquitetura, confiabilidade P0, motores adaptativos/retenção e testes estão 100% completos, totalizando **850 itens avaliáveis originais únicos** (384 prática + 280 avaliações reservadas A/B + 64 auditivas + 30 sem tradução + 30 diagnóstico + 24 multi-formato + 20 Tech/Dados + 12 autonomia + 6 radar), **48 leituras internas** (36 textos graduados + 12 capítulos da História Contínua), **34 cenas de legenda**, **32 atividades auditivas**, **52 cenários de jogos**, **20 módulos Tech & Dados** e **272 cartões curados únicos**. A expansão de longo prazo do volume de textos graduados (36→104), cenas (34→104), prática (384→1.500) e cartões curados (272→1.500) segue como meta editorial progressiva ao longo de 2027 sem preenchimento artificial.

---

## 1. Inventário Real do Acervo (Baseline `ae286bb` Antes do Plano Master)

| Artefato | Meta Master | Real em `ae286bb` | Lacuna |
|---|---:|---:|---:|
| Unidades semanais aprofundadas (artesanais) | 53 | 27 artesanais + 26 fallback | 26 unidades artesanais |
| Sessões diárias contextualizadas (313 dias) | 313 | 313 datas (objetivos ainda repetidos dentro da mesma semana) | Diferenciação Seg→Sáb |
| Questões de prática (banco separado de provas) | 1.500 | 355 (misturadas com avaliações) | Separação + expansão |
| Banco reservado de avaliações (12 mensais + 4 trimestrais + Form A/B) | Exclusivo e inédito | 0 reservadas (96 slots mensais reutilizando ~45 do banco de prática) | Crítico (P0) |
| Flashcards curados (sem duplicatas) | 1.500 | 272 (120 iniciais + 152 em 7 pacotes, 0 duplicatas) | Expansão progressiva |
| Textos graduados | 104 | 36 | 68 textos |
| Cenas didáticas de legenda | 52 | 34 | 18 cenas |
| Cenários de jogos | 50 | 25 | 25 cenários |
| Comparações gramaticais | 16+ | 15 | Expandir (`raise/rise`, `affect/effect`) |
| Habilidades na árvore | 48+ | 48 (A1→C1) | Revisão de cobertura e DAG |
| Testes automatizados (Vitest) | Ampliado + E2E + Simulação | 33 unitários / integridade (0 E2E Playwright, 0 simulação anual) | Expandir (P0–P3) |

---

## 2. Classificação Honesta por Funcionalidade

Legenda:
- **Completa e validada** — implementada, integrada, testada e útil sem defeitos estruturais.
- **Implementada parcialmente** — funciona no básico, mas faltam partes relevantes da especificação.
- **Implementada, mas com problemas** — existe na UI/lógica, porém apresenta bug real ou distorção de dados.
- **Ainda não implementada** — não existe ainda na base de código.
- **Não aplicável** — fora de escopo por restrição explícita (ex.: login/fala obrigatória).

### 2.1. Núcleo P0 (Crítico para 01/01/2027)

| # | Funcionalidade | Status Atual | Evidência / Diagnóstico Real |
|---|---|---|---|
| 6.1 | Cronômetro e contabilização de tempo | **Implementada, mas com problemas** | `TodayCockpit`/`useLexisStore.ts` acumulam `sessionTrackedSec`, porém `toggleSessionDone` ainda grava `plannedMin` como `actualMin` quando o timer não foi usado; `recordReadingSession` soma minutos em `studyMin` paralelamente ao timer global (risco de duplicação em intervalos sobrepostos); inexiste histórico editável de eventos de estudo. |
| 6.2 | Sincronização multi-dispositivo | **Implementada, mas com problemas** | `syncMerge.ts` reconcilia `activity` com `Math.max(local, remote)` por dia — 20 min no PC + 30 min no celular viram 30 min em vez de 50 min. `done` faz união simples (desmarcar sessão pode ressuscitar), `reviewLogs` faz união simples (desfazer revisão pode ressuscitar) e não há controle de revisão otimista (`rev`) nem modelo idempotente de eventos. |
| 6.3 | Hidratação de dados | **Implementada, mas com problemas** | `hydrateState` (`useLexisStore.ts:132`) checa `parsed.cards.length > 0`: um baralho intencionalmente esvaziado ressuscita os 120 cartões iniciais. `loadLocalState()` descarta JSON corrompido silenciosamente sem salvar cópia recuperável nem avisar o usuário. |
| 6.4 | Backups completos e validação | **Implementada, mas com problemas** | `parseAndPreviewBackup` valida apenas formato/chaves de topo sem checar tipos de campos, datas ISO, números finitos ou cartões malformados; não cria backup automático pré-restauração nem exporta livros `.epub` salvos em `IndexedDB`. |
| 6.5 | Avaliações mensais/trimestrais inéditas | **Implementada, mas com problemas** | `buildStructuredAssessment` (`bank.ts:909`) sorteia de `EXERCISE_BANK`: questões vazam da prática comum e as 12 avaliações mensais repetem questões entre si (sem banco reservado nem formulários alternativos Form A/B). |
| 6.6 | Classificação de nível (Diagnóstico & Evolução) | **Implementada, mas com problemas** | `evaluateDiagnostic` (`diagnostic.ts:555`) promove para `B2` quem atingiu `>= 65%` em `B1` mesmo com `0%` em questões `B2` (erro off-by-one). Falta separar **nível demonstrado**, **nível em consolidação** e **próximo nível recomendado**. |
| 6.7 | Motor adaptativo e fila semanal | **Implementada, mas com problemas** | `evaluateSkillProgress` (`adaptive.ts:64`) conta `distinctDays` sobre `rel` em vez de tentativas válidas sem resposta revelada; em sessões diárias de 2–3 questões, `Math.round(count * 0.2)` arredonda para `0`, zerando o slot de dificuldades; feedbacks `too_easy` / `too_hard` não ajustam recomendações futuras. |
| 6.8 | Métricas de vocabulário sem duplicação | **Implementada, mas com problemas** | `ProgressModule.tsx:148` e `AnnualReportModal.tsx` calculam `consolidatedVocab = Math.max(lexicon, knownWords) + masteredCards`, somando duas vezes palavras presentes tanto no dicionário pessoal quanto em cartões dominados do Anki. |
| 6.9 | Preferências efetivas | **Implementada parcialmente** | `interfaceLang` traduz apenas os 6 botões da barra superior; `difficultyBias` atua apenas parcialmente em leituras; falta feedback claro quando `Notification` não é suportada e aplicação consistente de `interfaceLang` nos módulos. |
| 6.10 | Atualização automática na virada do dia (SP) | **Implementada, mas com problemas** | `App.tsx` não observa a virada de 00:00 em `America/Sao_Paulo` com a aba aberta; só recalcula quando o estado muda ou recarrega a página. |

### 2.2. Consolidação Pedagógica e Módulos (P1–P3)

| Área | Funcionalidade | Status Atual | Evidência / Diagnóstico Real |
|---|---|---|---|
| Currículo | 53 aulas aprofundadas + 313 sessões diferenciadas | **Implementada parcialmente** | 27 semanas artesanais + 26 geradas por template; dias de seg–sáb na mesma semana compartilham o mesmo texto-guia sem progressão diária explícita (Introdução → Reconhecimento → Aplicação → Compreensão → Transferência → Consolidação). |
| Árvore | 48 habilidades A1→C1 + pré-requisitos | **Completa e validada (base)** | 48 nós validados; adicionar validação automatizada de ausência de ciclos (DAG) e cobertura de `learning` já corrigida. |
| Exercícios | Motor multi-formato real (Seção 14) | **Implementada parcialmente** | 18 rótulos de categoria existem no tipo, mas quase todas as questões usam apenas o mesmo componente de múltipla escolha. Faltam interações reais (seleção múltipla, verdadeiro/falso, associação de pares, ordenação cronológica/de blocos, seleção de evidência em texto). |
| Caderno de Erros | Recuperação conceitual em etapas (Seção 16) | **Implementada parcialmente** | Registra erros com causa provável e marca resolvido após 1 acerto na mesma questão — precisa agrupar por conceito/habilidade e exigir transferência em questão equivalente inédita antes de dar como recuperado. |
| Anki FSRS | Algoritmo FSRS-5 + controlador de carga + separação de modos | **Implementada parcialmente** | Agendamento FSRS funciona e tem undo/suspensão/lote/duplicatas; falta controlador automático de carga diária (reduzir novos quando houver muitos atrasados) e testes contra vetores de referência FSRS. |
| Leitor Interativo | Leitor + EPUB + retomada de parágrafo | **Implementada parcialmente** | 36 textos graduados + EPUB/IndexedDB + cobertura dupla + quiz validado; falta persistir e restaurar a posição exata de parágrafo/scroll ao reabrir. |
| Imersão & Legendas | Treinador 3 passadas + Player Local | **Implementada parcialmente** | 34 cenas + 3 passadas + player local `.srt`/`.vtt`; no player local, chave de posição usa apenas `file.name` (colide se arquivos diferentes tiverem mesmo nome), falta Loop A–B, busca nas legendas e ajuste independente de atraso EN/PT. |
| Novos Módulos P2 | Decodificador de Frases + Radar de Jogos (Seções 12 e 25) | **Ainda não implementada** | Apenas destaque estático nas aulas; falta módulo interativo com blocos semânticos e identificação ativa. |
| Novos Módulos P2 | Explorador Lexical + Dicionário por Sentidos (Seções 19 e 20) | **Ainda não implementada** | Dicionário atual tem 1 significado por palavra, sem múltiplos sentidos independentes, famílias lexicais ou grupo de palavras confundíveis (`though/thought/through/tough`). |
| Novos Módulos P2 | História Contínua do Ano (Seção 23) | **Ainda não implementada** | Não existe campanha narrativa serializada A1→C1. |
| Novos Módulos P2 | Captura Rápida + Inbox + OCR sob demanda (Seções 26 e 27) | **Ainda não implementada** | Não existe fluxo global `Capturar`, caixa de entrada pendente ou OCR sob demanda. |
| Novos Módulos P2 | Trilha Inglês para Tecnologia & Dados + Desafios de Autonomia (Seções 30 e 32) | **Implementada parcialmente** | Existem textos e cartões tech, mas não há trilha dedicada de SWE/Dados nem módulo estruturado de Desafios Mensais de Autonomia. |
| Evolução & Relatórios | Retrospectiva semanal + 4 grupos (incl. Autonomia) + Cronograma resiliente/2028 | **Implementada parcialmente** | Painel tem 3 grupos + Relatório Anual `.md`; faltam grupo Autonomia, retrospectiva semanal automática, pausas/férias/modo retorno e suporte pós-2027. |
| Autenticação / Fala | Login, conversação oral, gravação de voz, redações | **Não aplicável** | Explicitamente excluídos pelo perfil do usuário (app pessoal 100% receptivo). |

---

## 3. Divergências Detectadas no `README.md`

1. `README.md` informava **27 testes automatizados** (valor real: **33 testes** antes da expansão P0).
2. `README.md` informava **PWA v4** (valor real: **v6**).
3. `README.md` informava **30 obras** no catálogo de mídia (valor real: **31 obras** após inclusão A1 YouTube & Leitura).
4. `README.md` descrevia as avaliações mensais/trimestrais como avaliações estruturadas completas sem deixar explícito que ainda compartilhavam questões com `EXERCISE_BANK` (será corrigido agora em P0).
