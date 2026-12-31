# Inglês 2027 — Plataforma Pessoal de Compreensão Receptiva (A1 → C1)

Plataforma web (PWA) pessoal 100% voltada à **compreensão receptiva em inglês** — jogos (RPGs, menus, itens, missões, patch notes), filmes e séries com legendas em inglês, livros/artigos e documentação técnica de Engenharia de Software & Análise de Dados — sem exigência de conversação, gravação de voz ou redação, com sincronização multi-dispositivo via Supabase (sem tela de login) e funcionamento offline-first.

- **Cronograma:** `01/01/2027` a `31/12/2027` (313 sessões de segunda a sábado · 52 domingos livres · 12 avaliações mensais + 4 trimestrais + Avaliação Final)
- **Aplicação:** https://estudo-ingles-five.vercel.app/
- **Repositório:** https://github.com/Lypezin/estudo-ingles
- **Documentação Técnica & Pedagógica:** [Arquitetura](docs/ARCHITECTURE.md) · [Currículo](docs/CURRICULUM.md) · [Auditoria](docs/AUDIT.md) · [Roadmap](docs/ROADMAP.md) · [Testes](docs/TESTING.md) · [Release Checklist](docs/RELEASE_CHECKLIST.md)

---

## Arquitetura (6 Áreas Integradas · Schema v6)

1. **Hoje (`TodayCockpit`)** — Fluxo guiado automático em **5 etapas estáveis** (`Vocabulário`, `Conteúdo Novo`, `Exercícios Cumulativos`, `Compreensão Prática`, `Revisão de Erros & Fechamento`) com **papéis diários diferenciados de segunda a sábado** (`Introdução → Reconhecimento → Aplicação contextual → Compreensão prática → Transferência inédita → Consolidação`), **cronômetro global persistente** baseado em timestamps e livro-razão de eventos sem dupla contagem, fuso oficial `America/Sao_Paulo` com detecção automática de virada de dia, modos **Padrão (60 min)** e **Express (25 min)**, registro honesto de tempo cronometrado vs. manual vs. previsto, Modo Focado e recomendações adaptativas com feedback efetivo.
2. **Aprender (`LearnHub`)** — **53/53 aulas aprofundadas 100% artesanais** (16 seções cada), **Árvore de Conhecimentos (48 habilidades A1→C1)**, **17 Comparações Gramaticais para Brasileiros** (incl. `raise vs. rise` e `affect vs. effect`), **Decodificador de Frases & Radar de Interpretação de Jogos** (12 decomposições semânticas curadas + 6 drills Radar + analisador livre transparente), **Trilha Complementar Tecnologia & Dados** (8 módulos de Git, APIs, SQL, Python/TS, BI, A/B tests, Web Perf e ML), **Trilha 2027 Resiliente** (férias/pausas planejadas, horizonte 2028 e exportação `.ics`) e **Consulta Rápida**.
3. **Praticar (`PracticeHub`)** — **Central de Exercícios** com fila cumulativa balanceada (`50/30/20`, **357 questões no banco**, ≥5 em todas as 48 habilidades), **Prática Multi-Formato Real** (**24 atividades** em 6 formatos não-MCQ acessíveis por teclado: V/F, Seleção Múltipla, Pares, Ordenação ↑/↓, Cloze por Banco e Seleção de Evidência em Texto), **Caderno Inteligente de Erros** agrupado por conceito exigindo transferência independente, **Laboratório de Jogos** (**25 cenários originais A1–C1**) e **Diagnóstico (30q/15q) + Avaliações Reservadas** (**156 questões exclusivas** — 96 mensais únicas + 32 trimestrais únicas + 12 Avaliação Final + 16 Forma B — com **0% de vazamento** para prática e classificação honesta em 3 níveis: Demonstrado / Em Consolidação / Próximo Recomendado).
4. **Vocabulário (`VocabHub` + `AnkiModule`)** — **Anki FSRS** com **controlador automático de carga diária** (reduz novos cartões quando há fila atrasada alta), prioridade por urgência de retenção, desfazer revisão com tombstone sincronizado, suspensão, duplicatas, edição em lote e modos **Clozemaster / Pares Rápidos** claramente separados do agendamento FSRS de recuperação ativa; **Dicionário Pessoal Unificado**; **Explorador Lexical & Sentidos Independentes** (8 famílias, 6 grupos confundíveis como `though/thought/through/tough`, 6 palavras polissêmicas com 23 sentidos independentes como `run`); e **7 Coleções Progressivas** (**272 cartões curados únicos**).
5. **Imersão (`ImmersionHub`)** — **Leitor Interativo** (**36 textos graduados A1→C1** + importação offline `.epub` em IndexedDB + `.txt`/`.srt`, cobertura dupla, retomada exata por parágrafo, WPM validado só com `≥75%`); **História Contínua do Ano** (*The Shattered Meridian*, **12 capítulos progressivos A1→C1** com escolhas opcionais e marcador de parágrafo); **Treinador de Legendas** (**34 cenas bilíngues** em 3 passadas); **Player de Mídia Local** (fingerprint único por arquivo, Loop A–B, busca em legendas, atraso separado EN/PT, zero upload); e **Central Minha Imersão + Catálogo** (30 obras).
6. **Evolução (`ProgressModule` + `AnnualReportModal`)** — Painel em **4 grupos** (**Esforço**, **Desempenho**, **Domínio Comprovado** com vocabulário único deduplicado entre Anki e Dicionário, e **Autonomia**), **12 Desafios Mensais de Autonomia** (objetivo vs. autoavaliação separados), **Retrospectiva Semanal Automática** (sem dados fictícios), **Histórico Editável de Atividades**, **Relatório Comparativo 2027** exportável em Markdown (`.md`), Matriz de Domínio (48 habilidades), conquistas comprovadas, mapa de calor anual e 12 check-ups.

Recursos transversais: **Captura Rápida (`Ctrl+Shift+C`)** com Caixa de Entrada e **OCR Local sob demanda**, **Busca Global (`Ctrl+K`)** com deep-link exato, **Configurações efetivas** (tema, fonte, voz/velocidade, 4 modos de idioma da interface, viés de dificuldade, apoio PT, dias de descanso, **Backup v6 validado com prévia + EPUBs + Recuperar backup anterior**, CSV, ICS e Saúde Offline), **Sync Multi-Dispositivo baseado em eventos idempotentes** (PC 20m + Celular 30m = 50m), hidratação segura com recuperação de JSON corrompido e Service Worker **PWA v7**.

---

## Execução, Testes e Publicação

```bash
# 1. Instalar dependências exatas do lockfile
npm ci

# 2. Desenvolvimento local
npm run dev

# 3. Verificação TypeScript + Suíte Completa (52 testes, incl. simulação anual de 365 dias)
npm run typecheck
npm test

# 4. Build de produção e preview local
npm run build
npm run preview
```

### Publicação na Vercel

- Build: `npm run build` · Saída: `dist`
- Variáveis de ambiente preservadas em **Settings → Environment Variables**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SYNC_SECRET`
- Compatibilidade retroativa total: o schema `v6` preserva o payload JSONB atual (`lexis_pull` / `lexis_push`) e migra estados `v1`–`v5` automaticamente sem perda de dados.
