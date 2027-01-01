# Inglês 2027 — Plataforma Pessoal de Compreensão Receptiva (A1 → C1)

Plataforma web (PWA) pessoal 100% voltada à **compreensão receptiva em inglês** — jogos (RPGs, menus, itens, missões, patch notes), filmes e séries com legendas em inglês, compreensão auditiva, livros/artigos e documentação técnica de Engenharia de Software & Análise de Dados — sem exigência de conversação, gravação de voz ou redação, com sincronização multi-dispositivo protegida por link privado e funcionamento offline-first.

- **Cronograma:** `01/01/2027` a `31/12/2027` (313 sessões de segunda a sábado · 52 domingos livres · 12 avaliações mensais + 4 trimestrais + Avaliação Final, com Formulário A e Formulário B 100% inéditos)
- **Aplicação:** https://estudo-ingles-five.vercel.app/
- **Repositório:** https://github.com/Lypezin/estudo-ingles
- **Documentação Técnica & Pedagógica:** [Arquitetura](docs/ARCHITECTURE.md) · [Currículo](docs/CURRICULUM.md) · [Auditoria Forense](docs/FORENSIC_AUDIT_FINAL.md) · [Auditoria Geral](docs/AUDIT.md) · [Roadmap](docs/ROADMAP.md) · [Testes](docs/TESTING.md) · [Release Checklist](docs/RELEASE_CHECKLIST.md)

---

## Arquitetura (6 Áreas Integradas · Schema v7 · PWA v12)

1. **Hoje (`TodayCockpit`)** — Fluxo guiado automático em **5 etapas estáveis** (`Vocabulário`, `Conteúdo Novo`, `Exercícios Cumulativos`, `Compreensão Prática`, `Revisão de Erros & Fechamento`) com **papéis diários diferenciados de segunda a sábado**, **cronômetro global persistente** baseado em timestamps e livro-razão de eventos sem dupla contagem, fuso oficial `America/Sao_Paulo` com detecção automática de virada de dia, modos **Padrão (60 min)** e **Express (25 min)**, registro honesto de tempo cronometrado vs. manual vs. previsto, Modo Focado e recomendações adaptativas com motor de retenção espaçada de habilidades (`1→3→7→14→30→60→90d`).
2. **Aprender (`LearnHub`)** — **53/53 aulas aprofundadas 100% artesanais** (16 seções cada), **Árvore de Conhecimentos (48 habilidades A1→C1)** com estágios de retenção espaçada, **17 Comparações Gramaticais para Brasileiros**, **Decodificador de Frases & Radar de Interpretação de Jogos** (12 decomposições curadas + 6 drills Radar + analisador livre determinístico), **Trilha Complementar Tecnologia & Dados** (**20 módulos** cobrindo Git, APIs, SQL, bancos relacionais, Python/Pandas, limpeza de dados, estatística, Excel, Power BI/DAX, DataViz, KPIs, EDA/Storytelling, A/B testing, Web Perf, ML e App Security), **Trilha 2027 Resiliente** (férias/pausas planejadas com tombstones, horizonte 2028 e `.ics`) e **Consulta Rápida**.
3. **Praticar (`PracticeHub`)** — **Central de Exercícios** (**384 questões** no banco de prática, fila cumulativa `50/30/20` integrada à retenção espaçada), **Prática Multi-Formato Real** (**24 atividades** em 6 formatos não-MCQ acessíveis por teclado), **Treino de Compreensão Sem Tradução** (**30 exercícios** em 5 modalidades com métricas separadas com vs. sem apoio PT), **Caderno Inteligente de Erros** (16 causas prováveis com reclassificação manual + recuperação conceitual por transferência), **Laboratório de Jogos** (**52 cenários originais A1–C1**) e **Diagnóstico (30q/15q) + Avaliações Reservadas** (**280 questões exclusivas**: 140 Forma A + 140 Forma B de reteste inédito, **0% de vazamento** para prática e classificação estritamente baseada em evidências).
4. **Vocabulário (`VocabHub` + `AnkiModule`)** — **Anki FSRS-5** com **previsão de carga 7d / 14d / 30d**, controlador automático de carga diária, prioridade por urgência de retenção, desfazer revisão consistente pós-sync (`cardRev` + `deletedReviewLogIds`), suspensão, duplicatas, edição em lote e modos **Clozemaster / Pares Rápidos** separados do agendamento FSRS; **Dicionário Pessoal Unificado**; **Explorador Lexical & Sentidos Independentes** (8 famílias, 6 grupos confundíveis, 6 palavras polissêmicas com 23 sentidos independentes); e **7 Coleções Progressivas** (**272 cartões curados únicos**).
5. **Imersão (`ImmersionHub`)** — **Leitor Interativo** (**36 textos graduados A1→C1** + importação offline `.epub` em IndexedDB + `.txt`/`.srt`, cobertura dupla, retomada exata por parágrafo, WPM validado só com `≥75%`); **História Contínua do Ano** (*The Shattered Meridian*, **12 capítulos progressivos A1→C1**); **Laboratório de Compreensão Auditiva** (**32 atividades graduadas / 64 questões** em 3 passadas, aviso transparente de voz sintética, suporte a áudio local e flag `independentListening`); **Treinador de Legendas** (**34 cenas bilíngues** em 3 passadas com cronômetro real ativo); **Player de Mídia Local** (fingerprint por arquivo, Loop A–B, busca em legendas, atraso separado EN/PT, zero upload); e **Central Minha Imersão + Catálogo** (31 obras).
6. **Evolução (`ProgressModule` + `AnnualReportModal`)** — Painel em **4 grupos** (**Esforço**, **Desempenho**, **Domínio Comprovado** deduplicado, **Autonomia**) com filtros `Hoje / 7d / 30d / 90d / 365d / Personalizado` e preservação integral de histórico arquivado (`historicalRollup`), **12 Desafios Mensais de Autonomia**, **Retrospectiva Semanal Automática**, **Histórico Editável de Atividades**, **Relatório Comparativo 2027** exportável em Markdown (`.md`), Matriz de Domínio (48 habilidades), conquistas, mapa de calor anual e 12 check-ups.

Recursos transversais: **Captura Rápida Inteligente (`Ctrl+Shift+C`)** com análise lexical/estrutural instantânea, Caixa de Entrada e **OCR Local sob demanda**, **Busca Global (`Ctrl+K`)** (excluindo avaliações reservadas), **Configurações** com aba interativa **Como usar o site**, **Backup v7 validado** (+ EPUBs e arquivo histórico do IndexedDB + auto-backup recuperável), **Sync Multi-Dispositivo single-flight idempotente** (`SyncCoordinator`) com tombstones completos, arquivamento automático no IndexedDB v2 e Service Worker **PWA v12**.

---

## Execução, Testes e Publicação

```bash
# 1. Instalar dependências exatas do lockfile
npm ci

# 2. Desenvolvimento local
npm run dev

# 3. Verificação TypeScript + Suíte Vitest (120 testes, incl. Quality Gate e regressões da auditoria)
npm run typecheck
npm test

# 4. Suíte E2E comportamental isolada (8 fluxos reais sem acessar a nuvem)
# Em ambiente limpo sem Chrome/Edge local, rode antes: npx playwright install chromium
npm run test:e2e

# 5. Build de produção e preview local
npm run build
npm run preview
```

### Publicação na Vercel

- Build: `npm run build` · Saída: `dist` · endpoint: `api/sync.js`
- Variáveis públicas de build: `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Variáveis **somente do servidor Vercel**: `SYNC_LINK_TOKEN` e `SYNC_SECRET`; nunca use prefixo `VITE_` nelas. `SYNC_LINK_TOKEN` é aleatório, com 64 caracteres hexadecimais (32 bytes). `SYNC_SECRET` é enviado às RPCs apenas pelo endpoint.
- A sincronização usa link privado `https://dominio/#sync=TOKEN`, sem conta nem email. Ao validar o token, o endpoint grava um cookie `HttpOnly`, `Secure`, `SameSite=Lax`, válido por 365 dias. O fragmento é removido da URL após a validação; o cookie pode ser removido em **Configurações → Desconectar sincronização**. Gere e compartilhe o link por canal privado.
- Compatibilidade retroativa total: o schema `v7` preserva o payload JSONB atual (`lexis_pull` / `lexis_push`) e migra estados `v1`–`v6` automaticamente sem perda de dados.
- **Concorrência CAS atômica no Supabase:** aplique `supabase/migrations/003_atomic_cas_sync.sql` no SQL Editor do projeto Supabase para ativar verificação atômica de `expected_rev` no servidor. Sem essa migration, a sincronização para com uma mensagem explícita; o cliente nunca recorre à RPC antiga não atômica da migration 002.

#### Rotação de credenciais

- Se o link privado for exposto, gere outro `SYNC_LINK_TOKEN` de 64 caracteres hexadecimais no servidor e faça deploy. Links/cookies antigos deixam de autorizar; distribua o link novo em canal privado. Isso não altera o payload Supabase.
- Se `SYNC_SECRET` for exposto, gere um segredo novo e atualize a variável somente servidor na Vercel. No SQL Editor do Supabase, atualize **apenas** o hash da linha existente, mantendo `payload` e `rev`:

```sql
update public.lexis_personal_sync
set secret_hash = encode(digest('COLE_AQUI_O_NOVO_SYNC_SECRET', 'sha256'), 'hex')
where workspace_id = 'luiz-2027';
```

  Substitua o texto de exemplo pelo mesmo segredo configurado na Vercel; não o salve no repositório. A migration 003 preserva a tabela e acrescenta o CAS, então não recrie nem apague a linha para rotacionar. Depois, confirme o sync com o link privado vigente.
