# Release Checklist — Prontidão para 01/01/2027 (Inglês 2027 v6)

Checklist objetivo de verificação antes do início oficial dos estudos em **01/01/2027**.

---

## 1. Integridade Técnica & Build

- [x] `npm run typecheck` passa com **0 erros TypeScript**.
- [x] `npm test` passa com **56/56 testes verdes** (incluindo simulação anual de 365 dias com 8 perfis + regressão forense de bugs).
- [x] `npm run build` gera produção limpa com code-splitting (`index.js` ~41,8 kB gzip; `QuickCaptureModal` ~3,9 kB gzip).
- [x] `package.json` e `package-lock.json` sincronizados.
- [x] Service Worker atualizado para `ingles-2027-v9` (`public/sw.js`) limpando caches antigos automaticamente.
- [x] Zero credenciais, chaves privadas ou strings de conexão expostas no repositório (`git grep --cached` limpo).

---

## 2. Correções Críticas P0 (Seções 6.1–6.10)

- [x] **6.1 Cronômetro & Livro-Razão:** 5 etapas (10+10+15+20+5) somam exatamente 60m; sobreposição com Leitor não duplica; tempo previsto não é falsificado como tempo real; histórico editável funcional.
- [x] **6.2 Sync Multi-Dispositivo:** reconciliação idempotente por evento (PC 20m + Celular 30m = 50m); tombstones para sessões desmarcadas e revisões desfeitas.
- [x] **6.3 Hidratação Segura:** baralho intencionalmente vazio permanece vazio (`cardsInitialized`); JSON local corrompido gera cópia baixável e aviso explícito.
- [x] **6.4 Backups v6:** validação estrita rejeita backups malformados; auto-backup antes de substituir (`Recuperar backup anterior`); exportação/restauração incluindo livros `.epub` do IndexedDB.
- [x] **6.5 Avaliações Reservadas:** 156 questões exclusivas (96 mensais únicas, 32 trimestrais únicas, 12 final, 16 Forma B) com **0% de vazamento** para prática comum.
- [x] **6.6 Classificação de Nível:** separa Demonstrado / Em Consolidação / Próximo Recomendado (sem promoção indevida B1→B2).
- [x] **6.7 Motor Adaptativo:** `distinctDays` ignora tentativas com resposta revelada; fila diária equilibrada garante presença de dificuldades; feedback `too_easy`/`too_hard` ajusta recomendações.
- [x] **6.8 Deduplicação Lexical:** palavras presentes no Anki dominado e no Dicionário Pessoal contam apenas 1 vez nas métricas consolidadas.
- [x] **6.9 Preferências Reais:** 4 níveis de idioma da interface, `difficultyBias`, apoio de tradução e aviso explícito quando `Notification` não é suportada.
- [x] **6.10 Virada de Dia SP:** detecção automática de mudança de data em `America/Sao_Paulo` com banner não intrusivo sem interromper sessão em curso.

---

## 3. Funcionalidades P1 & P2 Validadas

- [x] **53/53 aulas aprofundadas 100% artesanais** + papéis diários diferenciados de segunda a sábado nas 313 sessões.
- [x] **17 comparações gramaticais** (incluindo `raise vs. rise` e `affect vs. effect`).
- [x] **Motor Multi-Formato real** (6 tipos não-MCQ acessíveis por teclado) + Caderno de Erros conceitual exigindo transferência em questão equivalente ou em outro dia.
- [x] **Controlador automático de carga Anki** + separação clara entre recuperação ativa FSRS e prática de reconhecimento (Cloze / Pares Rápidos).
- [x] **Decodificador de Frases + Radar de Jogos**, **Trilha Tecnologia & Dados**, **Explorador Lexical & Sentidos Independentes**, **História Contínua do Ano (12 cap.)**, **Retomada exata de parágrafo no Leitor**, **Player com fingerprint + Loop A–B + busca + atraso EN/PT**, **Captura Rápida (`Ctrl+Shift+C`) + OCR Local sob demanda**, **Desafios Mensais de Autonomia**, **Cronograma Resiliente (férias/pausas + 2028)** e **Retrospectiva Semanal Automática**.

---

## 4. Deploy & Operação na Vercel

- [x] Push realizado em `https://github.com/Lypezin/estudo-ingles` (`main`).
- [x] Variáveis de ambiente da Vercel preservadas (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SYNC_SECRET`) — nenhuma nova migration necessária no banco Supabase.
- [x] Nenhuma escrita de teste realizada no estado pessoal real de produção durante QA.

---

## 5. Passos do Usuário no Dia 1 (`01/01/2027`)

1. Abrir `https://estudo-ingles-five.vercel.app/` (ou o atalho PWA instalado).
2. Confirmar ritmo inicial (Padrão 60m ou Express 25m) e realizar o **Diagnóstico Inicial (30q ou 15q)**.
3. Clicar em **Continuar Etapa 01** na página **Hoje** e seguir o fluxo guiado de 5 etapas.
4. *(Opcional)* Exportar `ingles-2027-cronograma.ics` em **Configurações** para acompanhar as 313 sessões no calendário pessoal.
