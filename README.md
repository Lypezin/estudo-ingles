# Inglês 2027 — Plataforma Pessoal de Compreensão Receptiva (A1 → C1)

Plataforma web (PWA) pessoal 100% voltada à **compreensão receptiva em inglês** — jogos (RPGs, menus, itens, missões, patch notes), filmes e séries com legendas em inglês, livros/artigos e documentação técnica de Engenharia de Software — sem exigência de conversação, gravação de voz ou redação, com sincronização multi-dispositivo via Supabase (sem tela de login) e funcionamento offline-first.

- **Cronograma:** `01/01/2027` a `31/12/2027` (313 sessões de segunda a sábado · domingos livres · 12 check-ups mensais + 4 avaliações trimestrais)
- **Aplicação:** https://estudo-ingles-five.vercel.app/
- **Repositório:** https://github.com/Lypezin/estudo-ingles

---

## Arquitetura (6 Áreas Integradas)

1. **Hoje (`TodayCockpit`)** — Fluxo guiado automático em **5 etapas estáveis** (`Vocabulário`, `Conteúdo Novo`, `Exercícios Cumulativos`, `Compreensão Prática`, `Revisão de Erros & Fechamento`) com **cronômetro global persistente** (continua rodando ao trocar de aba), fuso oficial `America/Sao_Paulo`, modos **Padrão (60 min)** e **Express (25 min)** configuráveis sem perder etapas marcadas, gestão sem culpa de sessões atrasadas, registro separado de tempo previsto vs. tempo real, Modo Focado e recomendações adaptativas com feedback.
2. **Aprender (`LearnHub`)** — **Aulas aprofundadas em 16 seções** (Semanas 0–52), **Árvore de Conhecimentos com 48 habilidades (A1→C1)** com critérios determinísticos de domínio (`<60%` revisar · `60–84%` consolidação · `≥85%` em `≥3` questões inéditas sem dica e `≥2` dias distintos), **15 Comparações Gramaticais para Brasileiros** (ex.: `by vs. until`, `mustn't vs. don't have to`, `unless vs. if`, `reduced by vs. to`), **Trilha Anual 2027** (visões Mensal, Semanal e Anual + exportação `.ics` com UIDs estáveis) e **Consulta Rápida**.
3. **Praticar (`PracticeHub`)** — **Central de Exercícios** com fila cumulativa adaptativa (`50%` atual / `30%` anteriores / `20%` dificuldades) e embaralhamento determinístico de alternativas, **Caderno Inteligente de Erros** (causa provável + sessão de recuperação com questões inéditas), **Laboratório de Jogos** (15 cenários originais A1–C1 de quests, tooltips, buffs, NPCs e patch notes) e **Diagnóstico (30q / 15q em 12 categorias sem spoiler intermediário) + Avaliações Mensais e Trimestrais em 4 áreas**.
4. **Vocabulário (`VocabHub` + `AnkiModule`)** — **Anki FSRS-5** com prioridade de revisões atrasadas, desfazer revisão, suspensão de cartões, detector de duplicatas, edição em lote, limite diário configurável, modos **Clozemaster** e **Pares Rápidos**; **Dicionário Pessoal Unificado** (7 status + exposições + exemplos); e **Coleções Progressivas** desbloqueáveis (Tecnologia & Engenharia de Software, Multi-Sentidos & Phrasal Verbs, UK/C1).
5. **Imersão (`ImmersionHub`)** — **Leitor Interativo** (18 textos graduados A1→C1 + importação `.txt`/`.srt`, cobertura dupla por ocorrências e palavras únicas, modos Intensiva/Extensiva/Sem Tradução/Foco, quiz integrado validando WPM só com `≥75%`, revisão manual opcional de palavras novas sem auto-marcar desconhecidas); **Treinador de Legendas** (18 cenas + método de **3 Passadas**, tradução Visível/Borrada/Oculta, loop `L`, WPM validado só com compreensão `≥75%`); **Player de Mídia Local** (vídeo local + `.srt`/`.vtt` bilíngue, ajuste de atraso, loop, marcadores, zero upload na nuvem); e **Central Minha Imersão + Catálogo** (30 obras por nível).
6. **Evolução (`ProgressModule`)** — Painel em **3 grupos** (**Esforço**, **Desempenho** e **Domínio Comprovado**) com filtro Semana/Mês/Trimestre/Ano, **Matriz de Domínio das 48 habilidades**, conquistas baseadas em aprendizado comprovado, mapa de calor de 12 meses, comparativo do diagnóstico inicial vs. recente, curva e registros dos 12 check-ups.

Recursos transversais: **Busca Global (`Ctrl+K`)**, **Configurações completas** (tema, fonte, voz/velocidade, durações, dias de descanso, progressão opcional de idioma PT→EN, notificações), **Reconciliação multi-dispositivo não destrutiva (`mergeAppStates`)**, fila offline persistente, **Backup JSON com prévia antes de importar (Mesclar vs. Substituir)**, exportação **CSV** e **ICS**, code splitting sob demanda e Service Worker PWA v3.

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

### Arquitetura e Plataforma (P0, P1 e P2)
- [x] **P0:** Todas as 16 correções funcionais da especificação, lockfile sincronizado (`npm ci`), code splitting, build limpo, testes automatizados.
- [x] **P1:** 6 hubs integrados, Árvore de 48 habilidades, Motor Adaptativo determinístico, 15 comparações gramaticais, Central de Exercícios cumulativa 50/30/20, Caderno de Erros, Anki Pro (undo, suspender, duplicatas, lote), Dicionário Pessoal unificado, Avaliações mensais/trimestrais, Painel 3 grupos.
- [x] **P2:** Laboratório de Jogos, Treinador de Legendas 3 Passadas, Player de Mídia Local (`.srt`/`.vtt`), Central Minha Imersão, Busca Global (`Ctrl+K`), Configurações completas, PWA v3 offline-first.

### Expansão Progressiva de Acervo ao Longo de 2027
- [x] Base completa operacional: 53 unidades de aula (Semanas 0–52), 48 habilidades, 15 comparações gramaticais, 173 exercícios no banco + 30 questões diagnósticas, 15 cenários no Laboratório de Jogos, 18 textos graduados com quiz, 18 cenas didáticas de legenda, 165 cartões (120 iniciais + 45 em coleções progressivas).
- [ ] Expandir banco de questões inéditas rumo à meta anual de 1.500 questões conforme avanço mensal.
- [ ] Expandir biblioteca de textos graduados de 18 para 104 textos originais (2/semana) e suporte a importação de `.epub`.
- [ ] Expandir cenas didáticas de legenda de 18 para 52 cenas (1/semana).
- [ ] Expandir coleções progressivas de vocabulário de 165 para 1.500 cartões curados (somados às suas minerações reais).
