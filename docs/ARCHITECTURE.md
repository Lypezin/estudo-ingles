# Arquitetura Técnica — Inglês 2027 (Schema v7)

Documentação fiel da arquitetura da plataforma pessoal de compreensão receptiva em inglês (`01/01/2027` a `31/12/2027`), construída com **React 19 + TypeScript + Vite 8 + Supabase + PWA + Vercel**.

---

## 1. Visão Geral da Estrutura

```text
src/
  App.tsx                         Shell principal, navegação (6 áreas), cronômetro global, virada de dia SP,
                                  alerta de estado corrompido, Busca Global (Ctrl+K) e Captura Rápida (Ctrl+Shift+C)
  types.ts                        Contrato tipado do AppState v7, StudyActivityEvent, LexiconSense, Assessments, etc.
  store/
    useLexisStore.ts              Store central (localStorage + fila offline + endpoint Vercel /api/sync +
                                  reconciliação otimista + pre-restore safety backup)
  lib/
    activityLedger.ts             Livro-razão de eventos de tempo, mergeOverlappingIntervalsSec, deduplicação lexical (6.8)
    adaptive.ts                   Motor adaptativo determinístico (domínio, pré-requisitos, fila 50/30/20, recomendações)
    fsrs.ts                       Motor FSRS (Free Spaced Repetition Scheduler), curva R(t,S) e controlador de carga diária
    i18n.ts                       Progressão opcional de idioma da interface (pt_full → pt_reduced → en_prompts → en_mostly)
    syncMerge.ts                  Reconciliação multi-dispositivo (mergeAppStates), tombstones, validador estrito de backup v7
    timezone.ts                   Calendário oficial America/Sao_Paulo, detecção de atrasos sem acúmulo e gerador .ics
    localDb.ts                    Persistência offline IndexedDB (livros .epub) + métricas de armazenamento + limpeza de cache
    epubParser.ts                 Parser .epub 100% local/offline (ZIP/OPF/HTML sem dependências externas, bloqueio de DRM)
    supabase.ts                   Cliente Supabase (configuração pública e sync pelo endpoint Vercel)
    utils.ts                      Helpers de áudio TTS, normalização lexical, embaralhamento determinístico, SRT/VTT e lookup
  data/
    curriculum.ts                 313 sessões (01/01 a 31/12/2027), 12 meses, 53 semanas e papéis diários Seg→Sáb
    skills.ts                     Árvore de 48 habilidades (A1→C1) com pré-requisitos validados sem ciclos
    lessons.ts                    Registro unificado de 53/53 aulas aprofundadas artesanais (q1DeepLessons + q2q4*)
    grammarComparisons.ts         17 comparações contrastivas para brasileiros (incl. raise/rise e affect/effect)
    sentenceDecoder.ts            12 decomposições semânticas curadas + 6 drills Radar de Jogos + analisador livre local
    techDataTrack.ts              8 módulos de Inglês para Engenharia de Software & Análise de Dados
    lexicalExplorer.ts            8 famílias lexicais, 6 grupos confundíveis e 6 palavras polissêmicas (23 sentidos)
    storyCampaign.ts              Campanha serializada anual "The Shattered Meridian" (12 capítulos A1→C1)
    autonomyChallenges.ts         12 desafios mensais de autonomia (validação objetiva + autoavaliação separada)
    readings.ts                   36 textos graduados A1→C1 com perguntas de compreensão
    readerLibrary.ts              34 cenas bilíngues de legenda (método de 3 passadas)
    gameLab.ts                    25 cenários originais de RPG/jogos A1→C1
    starterDecks.ts               120 cartões iniciais curados
    vocab/expandedPacks.ts        7 coleções progressivas (+152 cartões = 272 cartões únicos no total)
    exercises/
      bank.ts                     357 questões de prática (5+ em todas as 48 habilidades)
      interactiveLab.ts           24 atividades interativas multi-formato reais (6 tipos não-MCQ)
      diagnostic.ts               30 questões balanceadas de diagnóstico + classificação em 3 níveis
      assessmentMonthlyPart1.ts   48 questões reservadas (Meses 1–6)
      assessmentMonthlyPart2.ts   48 questões reservadas (Meses 7–12)
      assessmentBank.ts           32 trimestrais + 12 avaliação final + 16 Forma B = 156 questões 100% reservadas
  components/
    TodayCockpit.tsx              Página Hoje (5 etapas estáveis, cronômetro global, fechamento honesto, foco)
    LearnHub.tsx                  Aulas (53), Árvore (48), Gramática (17), Decodificador, Tech & Dados, Trilha 2027, Ref.
    SentenceDecoderModule.tsx     Blocos semânticos, Radar de Jogos e analisador determinístico de frases livres
    PracticeHub.tsx               Exercícios cumulativos + Multi-Formato + Caderno de Erros conceitual + Jogos + Avaliações
    InteractiveExerciseCard.tsx   Engine para V/F, Seleção Múltipla, Pares, Ordenação (↑/↓), Cloze por Banco e Evidência
    VocabHub.tsx                  Anki Pro + Dicionário Pessoal + Explorador Lexical & Sentidos + Coleções Progressivas
    AnkiModule.tsx                FSRS com controlador automático de carga + Clozemaster + Pares Rápidos (separados do FSRS)
    ImmersionHub.tsx              Leitor Interativo + História Contínua + Legendas + Player Local + Minha Imersão
    ReaderModule.tsx              Leitor assistido (cobertura dupla, retomada de parágrafo, .epub/.txt/.srt)
    StoryCampaignModule.tsx       Leitor serializado dos 12 capítulos de "The Shattered Meridian"
    SubtitleTrainer.tsx           Treinador de legendas em 3 passadas + WPM validado (>=75%)
    MediaPlayerModule.tsx         Player local com fingerprint único, Loop A–B, busca em legendas e atraso EN/PT separado
    ProgressModule.tsx            Painel em 4 grupos (Esforço, Desempenho, Domínio, Autonomia) + Retrospectiva + Histórico Editável
    AnnualReportModal.tsx         Relatório Comparativo 2027 exportável em Markdown (.md)
    QuickCaptureModal.tsx         Captura Rápida (Ctrl+Shift+C), Caixa de Entrada e OCR Local sob demanda
    GlobalSearchModal.tsx         Busca global (Ctrl+K) com deep-link direto para o item exato
    SettingsModal.tsx             Preferências efetivas, Backups v7 (+ EPUBs), Recuperação de backup anterior e Saúde Offline
```

---

## 2. Livro-Razão de Tempo e Prevenção de Dupla Contagem (`activityLedger.ts`)

- Toda atividade cronometrada, leitura, legenda, registro manual ou imersão gera um `StudyActivityEvent` com `id` único, `kind`, `date` (`America/Sao_Paulo`), `startedAt`, `endedAt`, `durationSec`, `durationMin`, `version` e `deleted?`.
- `mergeOverlappingIntervalsSec` funde intervalos temporais sobrepostos antes de somar os minutos do dia. Se o cronômetro global estiver rodando durante a Etapa 04 (Compreensão) enquanto o Leitor Interativo registra uma leitura na mesma janela, **os minutos nunca são duplicados**.
- O fechamento de sessão em `TodayCockpit` diferencia explicitamente:
  - `timedMin` (cronometrado real);
  - `manualMin` (informado explicitamente pelo estudante);
  - `independentMin` (estudo fora da sessão guiada);
  - `immersionMin` (imersão externa em jogos/séries/livros);
  - `plannedMin` (meta prevista do dia — **nunca** copiada silenciosamente como tempo real).

---

## 3. Sincronização Multi-Dispositivo, Tombstones e Hidratação Segura

- **Acesso por link privado:** `https://dominio/#sync=TOKEN` valida um token aleatório de 64 caracteres hexadecimais (32 bytes). O token é trocado por cookie `HttpOnly`, `Secure`, `SameSite=Lax` com validade de 365 dias; a aplicação oferece desconexão em Configurações. Não há login por email.
- **Segredos separados:** `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` são configuração pública do cliente. `SYNC_LINK_TOKEN` e `SYNC_SECRET` existem somente no ambiente servidor da Vercel. O browser chama `api/sync.js`; somente esse endpoint usa `SYNC_SECRET` para as RPCs `lexis_pull` / `lexis_push`.
- **Configuração e migração:** aplique `supabase/migrations/003_atomic_cas_sync.sql` no projeto Supabase. Ela mantém tabela, payload e autenticação por hash da migration 002 e adiciona `rev` e push CAS com `p_expected_rev`.
- **Reconciliação baseada em eventos (`mergeAppStates`):**
  - Eventos distintos de dispositivos diferentes (ex.: 20 min no PC + 30 min no celular no mesmo dia) são **unidos por `id` e somados = 50 min**. Re-sincronizar o mesmo evento múltiplas vezes é **100% idempotente**.
  - **Tombstones** impedem ressurreição de ações desfeitas: `deletedCardIds`, `deletedLexiconWords`, `deletedImmersionIds`, `sessionDoneTombstones` (sessão desmarcada) e `deletedReviewLogIds` (revisão Anki desfeita).
  - **Conflito otimista:** antes de enviar o push pela API, a store verifica se o estado remoto mudou (`updatedAt` mais novo) e executa `mergeAppStates`; a RPC aplica compare-and-swap pela revisão esperada.
- **Hidratação segura (`hydrateState` + `loadLocalStateWithRecovery`):**
  - `cardsInitialized: true` distingue um baralho intencionalmente vazio (`cards: []`) de um estado novo sem inicialização.
  - Se o JSON local estiver corrompido, a cópia bruta é preservada em `ingles2027_corrupted_state_backup_v1` e um banner no topo permite baixá-la antes de dispensar.

### Rotação de credencial de sync

Para invalidar um link exposto, substitua `SYNC_LINK_TOKEN` na Vercel por um valor aleatório de 64 caracteres hexadecimais e faça deploy; distribua o link novo em canal privado. Para rotacionar `SYNC_SECRET`, substitua o valor no ambiente servidor e atualize somente `secret_hash` em `public.lexis_personal_sync` para o SHA-256 do novo segredo, na linha `workspace_id = 'luiz-2027'`. Não altere `payload` nem `rev`, e não recrie a linha: isso preserva o histórico sincronizado e o contador CAS. A migration 003 não troca nem apaga dados.

---

## 4. Armazenamento Local, Backups v7 e PWA

- **localStorage:** estado principal (`lexis2027_cloud_state_v1`), fila de sync pendente, cache de traduções/dicionário e snapshot automático de segurança salvo antes de qualquer restauração (`ingles2027_pre_restore_safety_v1`).
- **IndexedDB (`ingles2027_idb_v1`):** livros `.epub` importados offline, com exportação e restauração integradas no formato de backup `ingles27_v7`.
- **Service Worker (`public/sw.js`, cache `ingles-2027-v12`):** estratégia *network-first* para HTML de navegação e *cache-first* para assets versionados por hash do Vite (`/assets/*`), evitando conflito entre versões antigas e novas após deploy na Vercel.
- **Code Splitting:** todos os hubs secundários e modais (`LearnHub`, `PracticeHub`, `VocabHub`, `ImmersionHub`, `ProgressModule`, `GlobalSearchModal`, `SettingsModal`, `QuickCaptureModal`) carregam sob demanda via `React.lazy`; o chunk de entrada atual tem cerca de 53,8 kB gzip.
