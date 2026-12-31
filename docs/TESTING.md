# Estratégia de Testes e Qualidade — Inglês 2027

Toda regra crítica de negócio, integridade de conteúdo e jornada anual é verificada de forma automatizada com **Vitest** e **TypeScript (`tsc --noEmit`)**, complementada por inspeção visual ao vivo no navegador (desktop e mobile).

---

## 1. Comandos Oficiais de Verificação

```bash
# Instalar exatamente conforme package-lock.json
npm ci

# Checagem estrita de tipos TypeScript (zero erros tolerados)
npm run typecheck

# Suíte completa de testes unitários, integridade e simulação anual
npm test

# Build de produção (TypeScript + Vite com code-splitting)
npm run build
```

---

## 2. Catálogo da Suíte Automatizada (5 Arquivos · 52 Testes)

| Arquivo | Testes | O que valida |
|---|---|---|
| `src/tests/coreRules.test.ts` | **28** | Calendário 2027 (313 sessões, domingos livres, 12 check-ups, `.ics` com UIDs estáveis); cronômetro global por timestamps reais; FSRS (curva de retenção `R(t,S)`, controlador automático de carga diária, prioridade de atraso, suspensão); embaralhamento determinístico de alternativas; motor adaptativo (não domina com 1 acerto ou resposta revelada, ignora `revealedBeforeAnswer` em `distinctDays`, fila diária não zera dificuldades); livro-razão de tempo (5 etapas = 60m, sobreposição Timer+Leitor = 0 duplicação); sync multi-dispositivo idempotente (PC 20m + Celular 30m = 50m, tombstones de sessão desmarcada e revisão desfeita); hidratação de baralho intencionalmente vazio; validação estrita de backup JSON v6 (+ EPUBs); classificação de diagnóstico 3 níveis (nunca promove B1→B2 sem evidência B2); deduplicação lexical Anki+Dicionário; sentidos independentes; Decodificador livre; 4 modos de idioma da interface; papéis Seg→Sáb; parser SRT/VTT; sequência com domingo livre. |
| `src/tests/contentIntegrity.test.ts` | **9** | Zero IDs duplicados em todos os bancos; zero `skillId` ou pré-requisitos quebrados; gabaritos válidos e sem alternativas repetidas; Diagnóstico 30q com distribuição equilibrada de índices; **53/53 aulas artesanais**; **17 comparações gramaticais**; **6 formatos interativos multi-formato**; **156 questões reservadas de avaliação com 0% de vazamento** para prática/diagnóstico e **96 questões mensais únicas** sem repetição entre meses; cobertura mínima em todas as 48 habilidades; zero termos duplicados nos 272 cartões; 36 textos com quiz; 12 capítulos de história e 12 desafios de autonomia; zero emojis e zero marca `"Lexis"` no conteúdo pedagógico. |
| `src/tests/annualSimulation.test.ts` | **8** | **Simulação dos 365 dias de 2027 com 8 perfis de estudante:** (1) Consistente 60m (313 sessões, 52 domingos, 18.780m reais, 96 mensais + 32 trimestrais + 12 final únicas, domínio acumulado real); (2) Express 25m (7.825m exatos); (3) Dificuldade gramatical recorrente (`unless` → `needs_review` + priorização); (4) Backlog Anki 42 vencidos → controlador pausa novos; (5) Retorno após 10 dias de férias em julho sem empilhar horas; (6) Dois dispositivos (PC+Celular+Offline) com soma 50m idempotente e tombstones; (7) Aprendiz acelerado B1 com ajuste por feedback `too_easy`; (8) Revisão extra, sentidos independentes e round-trip de backup v6 com EPUB. |
| `src/tests/day1Readiness.test.ts` | **3** | Prontidão exata para `01/01/2027` (Semana 0), `02/01` (preparação), `03/01` (domingo livre), `04/01` (Semana 1); primeiras 14 sessões completas com aula artesanal, fila cumulativa e leituras/cenas compatíveis; jornada ponta a ponta do Dia 1. |
| `src/tests/epubAndDb.test.ts` | **4** | Parser `.epub` offline (ZIP sem compressão e Deflate, bloqueio de DRM, ordenação de capítulos, limpeza HTML e fallback de storage). |

---

## 3. Verificação Visual e Funcional no Navegador

Antes de publicar cada marco, a build real (`npm run build && npm run preview`) é validada em navegador headless/interativo nos viewports **Desktop (1440×900)** e **Mobile (390×844)** checando:

- Zero erros em `console.error` e `pageerror`;
- Zero overflow horizontal (`scrollWidth <= innerWidth`) em todas as 6 abas principais;
- Renderização e interatividade real dos módulos (Hoje, Aprender + Decodificador + Tech & Dados, Praticar + Multi-Formato + Provas Reservadas, Vocabulário + Explorador Lexical, Imersão + História Contínua + Player, Evolução + Autonomia + Histórico Editável, Captura Rápida + Configurações);
- Contraste e integridade em Tema Claro e Tema Escuro sem tocar nos dados reais em nuvem.
