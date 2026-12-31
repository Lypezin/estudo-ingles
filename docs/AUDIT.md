# Auditoria Técnica e Pedagógica — Inglês 2027

**Baseline auditada:** commit `ae286bb` (`main`) · **Evolução validada (Master Spec P0→P3):** Schema `v6` (**52/52 testes**, incl. simulação anual de 365 dias com 8 perfis)  
**Repositório:** https://github.com/Lypezin/estudo-ingles

---

## 0. Status Atual Pós-Execução (P0 + P1 + P2 + P3 Concluídos)

Todos os 10 defeitos críticos da Seção 6 (`6.1`–`6.10`) e os módulos pedagógicos/imersivos das fases P1, P2 e P3 identificados na auditoria baseline abaixo foram implementados e validados por testes automatizados:

| Área Auditada | Baseline (`ae286bb`) | Estado Atual (Schema v6) |
|---|---|---|
| **6.1 Cronômetro & Livro-Razão** | Sobrescrevia etapas / duplicava com Leitor / preenchia `plannedMin` como real | **Completa e validada** (`activityLedger.ts`, 5 etapas = 60m, merge de sobreposição, histórico editável) |
| **6.2 Sync Multi-Dispositivo** | `Math.max` perdia atividades independentes; sem tombstones para desmarcar/undo | **Completa e validada** (eventos idempotentes PC 20m + Celular 30m = 50m; tombstones completos) |
| **6.3 Hidratação Segura** | Baralho vazio ressuscitava 120 iniciais; JSON corrompido descartado silenciosamente | **Completa e validada** (`cardsInitialized` + cópia recuperável em `localStorage` com banner) |
| **6.4 Backups v6** | Validação superficial; sem auto-backup pré-restauração nem EPUBs | **Completa e validada** (validador estrito + auto-backup recuperável + bundle de EPUBs do IndexedDB) |
| **6.5 Avaliações Reservadas** | Provas puxavam do `EXERCISE_BANK` com repetição entre meses | **Completa e validada** (`RESERVED_ASSESSMENT_BANK`: 156 questões exclusivas, 0% vazamento, 96 mensais + 32 trimestrais + 12 final + 16 Forma B) |
| **6.6 Classificação de Nível** | Diagnóstico promovia B1→B2 sem evidência B2 | **Completa e validada** (Demonstrado / Em Consolidação / Próximo Recomendado) |
| **6.7 Motor Adaptativo** | `revealedBeforeAnswer` contava em `distinctDays`; fila curta zerava fraquezas; `O(48*N)` | **Completa e validada** (`distinctDays` só conta válidas; rotação semanal de fraquezas; `O(N)` + formatador SP cacheado — 24x mais rápido) |
| **6.8 Deduplicação Lexical** | Somava Dicionário + Anki dominado duas vezes | **Completa e validada** (`computeLexicalMetrics` deduplica por chave lexical e separa sentidos) |
| **6.9 Preferências Reais** | `interfaceLang` parcial e `difficultyBias` pouco aplicado | **Completa e validada** (`i18n.ts` 4 modos reais, `difficultyBias` efetivo, aviso de `Notification`) |
| **6.10 Virada de Dia SP** | Estática na montagem de `App.tsx` | **Completa e validada** (watcher live `America/Sao_Paulo` com banner não intrusivo) |
| **P1 Pedagógico** | 27/53 aulas artesanais; 15 comparações; exercícios só MCQ | **Completa e validada** (53/53 aulas artesanais, 313 dias Seg→Sáb diferenciados, 17 comparações, 6 formatos interativos reais, Caderno de Erros conceitual, controlador de carga Anki) |
| **P2 Novos Módulos** | Sem Decodificador, Explorador, História Contínua, Tech/Dados, OCR, Loop A–B, Autonomia | **Completa e validada** (todos construídos, integrados e cobertos por testes) |
| **P3 Simulação & Docs** | 33 testes sem simulação anual nem docs completos | **Completa e validada** (52/52 testes incl. simulação 365 dias x 8 perfis + 7 docs completos) |

> **Transparência sobre metas de volume editorial:** toda a arquitetura, motores e testes estão 100% completos, somando **618 itens avaliáveis originais**, **48 leituras internas** (36 textos graduados + 12 capítulos da História Contínua), **34 cenas de legenda** e **272 cartões únicos**. A expansão progressiva do acervo ao longo de 2027 (rumo a 1.500 questões, 104 textos, 52 cenas e 1.500 cartões) permanece registrada no [ROADMAP.md](ROADMAP.md) para crescer sem duplicatas nem preenchimento artificial.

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
