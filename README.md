# Lexis 2027 — Inglês para Leitura, Jogos e Legendas (A1 → C1)

Plataforma web (PWA) pessoal 100% focada em **compreensão receptiva**: leitura de textos, jogos em inglês e filmes/séries com legendas em inglês — sem fala e sem redação — com sincronização automática na nuvem via Supabase (sem tela de login).

## Principais módulos

- **Início**: roteiro diário em 4 etapas numeradas (Mini-Aula, Prática com cronômetro nos modos 60 min ou Express 25 min, Quiz de fixação e Fechamento/Lazer), além de recomendações de filmes e jogos alinhadas ao nível da semana.
- **Anki (FSRS-5)**: 120 cartões iniciais distribuídos em 5 baralhos, limite diário saudável (10 novos/dia + revisão antecipada de recém-errados), Modo Lacuna (Cloze), destaque da expressão no contexto, filtro de cartões difíceis e importação/exportação `.tsv`.
- **Leitor Interativo (estilo LingQ / Readlang)**: 8 textos graduados (A1→C1) + importação de `.txt`/`.srt`, medidor de cobertura (`% conhecido`), marcação de palavras conhecidas, tradução de frase inteira no contexto, seleção de expressões multi-palavra e áudio completo.
- **Legendas e Imersão (estilo FluentU / Language Reactor)**: 18 cenas bilíngues (95 a 190 WPM) com tradução simultânea opcional (tecla `T`) e palavras clicáveis no player + catálogo de **30 filmes, séries, jogos e canais por nível (A1–C1)** com método prático em 3 fases de estudo por filmes.
- **Trilha 2027**: calendário anual completo (313 sessões de segunda a sábado, 52 semanas A1→C1 e 12 check-ups mensais).
- **Evolução**: estimativa composta de nível, teste rápido de nivelamento receptivo (10 questões A1→C1), mapa de constância de 12 meses e gráfico dos 12 check-ups.

## Rodar localmente

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
npm run preview
```

## Publicar online grátis (Vercel / Cloudflare Pages)

1. Importe este repositório na **Vercel** ou **Cloudflare Pages** (`npm run build`, saída `dist`).
2. Adicione em **Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_SYNC_SECRET`
3. Abra o link HTTPS no navegador de casa, do trabalho ou do celular e instale como aplicativo (PWA) — o progresso sincroniza automaticamente em segundo plano.
