# Lexis 2027 — Inglês para Ler, Jogar & Assistir (A1 → C1)

Plataforma web (PWA) pessoal 100% focada em **compreensão receptiva**: leitura de textos, jogos em inglês e filmes/séries com legendas em inglês — com **Anki FSRS integrado**, **Leitor & Minerador de artigos e legendas `.srt`**, **Treinador de Velocidade de Legendas (WPM)** e **sincronização direta na nuvem via Supabase (sem tela de login)**.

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
3. Abra o link HTTPS no navegador de casa, do trabalho ou do celular e clique em **Instalar aplicativo (PWA)** — o progresso sincroniza automaticamente sem precisar criar conta.
