# Inglês 2027 — Plataforma Pessoal de Compreensão Receptiva (A1 → C1)

Plataforma web (PWA) pessoal 100% voltada à **compreensão receptiva em inglês** — jogos (RPGs, menus, itens, missões, patch notes), filmes e séries com legendas em inglês, livros/artigos e documentação técnica de Engenharia de Software — sem exigência de conversação, gravação de voz ou redação, com sincronização multi-dispositivo via Supabase (sem tela de login) e funcionamento offline-first.

- **Cronograma:** `01/01/2027` a `31/12/2027` (313 sessões de segunda a sábado · domingos livres · 12 check-ups mensais + 4 avaliações trimestrais)
- **Aplicação:** https://estudo-ingles-five.vercel.app/
- **Repositório:** https://github.com/Lypezin/estudo-ingles

---

## Arquitetura (6 Áreas Integradas)

1. **Hoje (`TodayCockpit`)** — Fluxo guiado automático em **5 etapas estáveis** (`Vocabulário`, `Conteúdo Novo`, `Exercícios Cumulativos`, `Compreensão Prática`, `Revisão de Erros & Fechamento`) com **cronômetro global persistente** (continua rodando ao trocar de aba), fuso oficial `America/Sao_Paulo`, modos **Padrão (60 min)** e **Express (25 min)** configuráveis sem perder etapas marcadas, gestão sem culpa de sessões atrasadas, registro separado de tempo previsto vs. tempo real, Modo Focado e recomendações adaptativas com feedback.
2. **Aprender (`LearnHub`)** — **Aulas aprofundadas em 16 seções** (53 semanas, com **27 unidades 100% artesanais** cobrindo todo o 1º trimestre + 13 marcos B1–C1), **Árvore de Conhecimentos com 48 habilidades (A1→C1)** com critérios determinísticos de domínio (`<60%` revisar · `60–84%` consolidação · `≥85%` em `≥3` questões inéditas sem dica e `≥2` dias distintos), **15 Comparações Gramaticais para Brasileiros**, **Trilha Anual 2027** (visões Mensal, Por Semana clicável e Resumo Anual + exportação `.ics` com UIDs estáveis) e **Consulta Rápida**.
3. **Praticar (`PracticeHub`)** — **Central de Exercícios** com fila cumulativa adaptativa (`50%` atual / `30%` anteriores / `20%` dificuldades) congelada por rodada, **355 questões no banco** (garantindo mínimo de 5 questões únicas em todas as 48 habilidades + 18 formatos), **Caderno Inteligente de Erros** (causa provável + sessão de recuperação inédita), **Laboratório de Jogos** (**25 cenários originais A1–C1**, 5 por nível) e **Diagnóstico (30q / 15q em 12 categorias sem spoiler) + Avaliações Mensais e Trimestrais em 4 áreas com relatório comparativo**.
4. **Vocabulário (`VocabHub` + `AnkiModule`)** — **Anki FSRS-5** com prioridade de revisões atrasadas, desfazer revisão, suspensão de cartões, modo de recuperação de difíceis, detector de duplicatas, busca e edição em lote completa, limite diário configurável, modos **Clozemaster** e **Pares Rápidos**; **Dicionário Pessoal Unificado** (7 status + exposições + exemplos); e **7 Coleções Progressivas** desbloqueáveis (**272 cartões curados no total**, incluindo Tecnologia & SWE, Multi-Sentidos, Conectores, Falsos Cognatos, RPG Avançado e Idioms de Séries).
5. **Imersão (`ImmersionHub`)** — **Leitor Interativo** (**36 textos graduados A1→C1** + importação offline de **`.epub`** com seletor de capítulos salvo em **IndexedDB** + `.txt`/`.srt`, cobertura dupla por ocorrências e palavras únicas, 4 modos de leitura, quiz integrado validando WPM só com `≥75%`, revisão manual opcional de palavras novas); **Treinador de Legendas** (**34 cenas bilíngues** + método de **3 Passadas**, tradução Visível/Borrada/Oculta, loop `L`, WPM validado só com `≥75%`); **Player de Mídia Local** (vídeo local + `.srt`/`.vtt` bilíngue, atraso, loop, atalhos, retomada em `loadedmetadata`, zero upload na nuvem); e **Central Minha Imersão + Catálogo** (30 obras por nível).
6. **Evolução (`ProgressModule` + `AnnualReportModal`)** — Painel em **3 grupos** (**Esforço**, **Desempenho** e **Domínio Comprovado**) com filtro Semana/Mês/Trimestre/Ano, **Relatório Comparativo 2027** exportável em Markdown (`.md`), **Matriz de Domínio das 48 habilidades**, conquistas baseadas em aprendizado comprovado, mapa de calor de 12 meses, comparativo diagnóstico inicial vs. recente e 12 check-ups com atalho direto para a prova de cada mês.

Recursos transversais: **Busca Global (`Ctrl+K`)** com deep-linking exato, **Configurações completas** (tema, fonte, voz/velocidade, durações, dias de descanso, progressão PT→EN, notificações, **Saúde do Armazenamento Offline** com `localStorage` + `IndexedDB` + limpeza segura de cache), **Reconciliação multi-dispositivo não destrutiva (`mergeAppStates`)**, fila offline persistente, **Backup JSON com prévia antes de importar (Mesclar vs. Substituir)**, exportação **CSV** e **ICS**, code splitting sob demanda (`index.js` ~95,6 kB / 31,2 kB gzip) e Service Worker PWA v4.

---

## Execução, Testes e Publicação

```bash
# 1. Instalar dependências exatas do lockfile
npm ci

# 2. Desenvolvimento local
npm run dev

# 3. Verificação TypeScript + Testes Automatizados (regras de negócio + validador de conteúdo)
npm run typecheck
npm test

# 4. Build de produção e preview local
npm run build
npm run preview
```

### Publicação na Vercel

1. O repositório está conectado à Vercel (`npm run build`, pasta de saída `dist`).
2. Variáveis de ambiente em **Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_SYNC_SECRET`
3. Não é necessária nenhuma migration nova no banco Supabase: o schema `v5` é compatível com o payload JSONB atual (`lexis_pull` / `lexis_push`) e migra dados legados (`v1`–`v4`) automaticamente sem perda.

---

## Checklist de Preparação para 01/01/2027

- [x] Calendário 2027 validado com 313 sessões (01/01 e 02/01 de preparação, 03/01 domingo livre, 12 check-ups).
- [x] Fuso horário real em `America/Sao_Paulo` e detecção inteligente de sessões atrasadas sem acúmulo automático.
- [x] Experiência de Boas-Vindas e confirmação de plano na página Hoje.
- [x] Diagnóstico Inicial (15q rápido ou 30q completo, 12 categorias, respostas balanceadas, sem spoilers antes do fim).
- [x] Fluxo guiado de 5 etapas com cronômetro global persistente ao navegar entre módulos.
- [x] Primeiras 14+ sessões (Mês 1) com aulas aprofundadas, exercícios inéditos variados, Anki FSRS, leitura graduada, Laboratório de Jogos e Treinador de Legendas integrados.
- [x] Sincronização multi-dispositivo reconciliada por campo/registro + fila offline + Backup JSON com prévia.
- [ ] *(No dia 01/01/2027)* Abrir o app, confirmar preferências, realizar o Diagnóstico Inicial e concluir a Sessão 01.
- [ ] *(Opcional)* Exportar `ingles-2027-cronograma.ics` em Configurações e importar no Google Calendar / Outlook.

---

## Checklist de Completude do Projeto Anual

### Arquitetura e Plataforma (P0, P1, P2 e v4)
- [x] **P0:** Todas as 16 correções funcionais da especificação, lockfile sincronizado (`npm ci`), code splitting (`index.js` ~95,6 kB), build limpo, 27 testes automatizados (Vitest).
- [x] **P1:** 6 hubs integrados, Árvore de 48 habilidades, Motor Adaptativo determinístico, 15 comparações gramaticais, Central de Exercícios cumulativa 50/30/20, Caderno de Erros, Anki Pro (undo, suspender, duplicatas, lote, recuperação de difíceis), Dicionário Pessoal unificado, Avaliações mensais/trimestrais, Painel 3 grupos + Relatório Comparativo 2027 (`.md`).
- [x] **P2 + v4:** Laboratório de Jogos (25 cenários), Treinador de Legendas 3 Passadas (34 cenas), Player de Mídia Local (`.srt`/`.vtt`), Central Minha Imersão, Importador `.epub` 100% offline sem dependências + `IndexedDB`, Busca Global (`Ctrl+K`), Saúde do Armazenamento Offline, PWA v4.

### Expansão Progressiva de Acervo ao Longo de 2027
- [x] Base v4 operacional: 53 unidades de aula (**27 artesanais**: todo o 1º trimestre + 13 marcos B1–C1), 48 habilidades, 15 comparações gramaticais, **355 exercícios no banco + 30 diagnósticas = 385 questões originais** (≥5 por habilidade em 100% das 48 habilidades), **25 cenários no Laboratório de Jogos**, **36 textos graduados** com quiz, **34 cenas didáticas de legenda**, **272 cartões curados** (120 iniciais + 152 em 7 coleções progressivas).
- [ ] Expandir banco de questões inéditas de 385 rumo à meta anual de 1.500 questões conforme avanço mensal.
- [ ] Expandir biblioteca interna de textos graduados de 36 rumo a 104 textos originais (além de qualquer livro `.epub` importado offline).
- [ ] Expandir cenas didáticas de legenda de 34 rumo a 52 cenas (1/semana).
- [ ] Expandir coleções progressivas de vocabulário de 272 rumo a 1.500 cartões curados (somados às suas minerações reais).
