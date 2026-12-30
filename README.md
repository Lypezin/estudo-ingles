# Inglês 2027 — Leitura, Jogos e Legendas (A1 → C1)

Plataforma web (PWA) pessoal 100% focada em **compreensão receptiva**: leitura de textos, jogos em inglês e filmes/séries com legendas em inglês — sem fala e sem redação — com sincronização automática na nuvem via Supabase (sem tela de login).

## Principais módulos e recursos

- **Início**: roteiro diário em 4 etapas numeradas (Mini-Aula, Prática com cronômetro nos modos 60 min ou Express 25 min, Quiz com explicação e Fechamento/Lazer), **Sequência de dias com domingo livre protegido**, meta diária e recomendações de filmes e jogos alinhadas ao nível da semana.
- **Anki (FSRS-5 + Clozemaster + Pares Rápidos)**: 120 cartões iniciais em 5 baralhos, limite diário saudável (10 novos/dia), **modo Clozemaster** (múltipla escolha em contexto + modo Escuta), **Pares Rápidos** (reflexo visual EN ↔ PT estilo Duolingo Match Madness), edição inline de cartões, progresso de domínio por baralho, filtro de difíceis e importação/exportação `.tsv`.
- **Leitor Interativo (estilo LingQ + Readlang)**: 10 textos graduados (2 por nível A1→C1) + importação de `.txt`/`.srt`, selo `% conhecido` em cada texto da biblioteca, marcação de palavras conhecidas, tradução da frase inteira no contexto, seleção de expressões multi-palavra, velocidade de áudio (`0.75×`–`1.15×`), **Modo Foco**, controle de fonte (`A-`/`A+`) e cronômetro de velocidade real de leitura (WPM).
- **Legendas e Imersão (estilo Language Reactor Pro + Migaku + FluentU)**: 18 cenas bilíngues (95–190 WPM) com **3 modos de tradução PT** (Visível, **Borrada com desfoque ao passar o mouse** e Oculta), **Loop de fala (`L`)**, destaque de palavras do Anki dentro da legenda, palavras clicáveis com exemplos reais de outras cenas, **prévia de vocabulário da cena** e catálogo com **30 filmes, séries, jogos e canais por nível (A1–C1)** + método prático em 3 fases.
- **Trilha 2027 + Consulta Rápida**: calendário anual completo (313 sessões, 52 semanas A1→C1, 12 check-ups) + guia pesquisável de **Falsos Amigos, Conectores, Contrações, Modais e as 52 Armadilhas**.
- **Evolução**: estimativa composta de nível, **8 Marcos Desbloqueados**, teste rápido de nivelamento receptivo (10 questões A1→C1), mapa de constância de 12 meses e gráfico dos 12 check-ups.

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
