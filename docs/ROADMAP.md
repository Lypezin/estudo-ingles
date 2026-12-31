# Roadmap de Evolução — Inglês 2027 (Master Specification)

Organização incremental seguindo a ordem obrigatória de prioridades (**P0 → P1 → P2 → P3**), mantendo a aplicação compilando, testada e pronta para uso em **01/01/2027** ao final de cada fase.

---

## Fase P0 — Integridade de Dados, Sincronização, Avaliações Inéditas e Prontidão 01/01/2027

**Objetivo:** Eliminar todos os defeitos críticos listados na Seção 6 da Master Specification.

| Item | Entrega | Critério de Aceitação | Status |
|---|---|---|---|
| **6.1** | Modelo de eventos de atividade (`StudyActivityEvent[]`), separação `plannedMin` vs. `timedMin` vs. `manualMin` vs. `immersionMin` vs. `independentMin`, prevenção de dupla contagem Timer+Leitor, histórico editável de sessões | 5 etapas (10+10+15+20+5 min) somam exatamente 60 min; leitor com timer ativo não duplica; tempo planejado nunca é gravado como real sem ação; histórico editável funcional | Concluído |
| **6.2** | Sincronização multi-dispositivo baseada em eventos idempotentes + tombstones para sessões desmarcadas (`sessionDoneTombstones`) e revisões desfeitas (`deletedReviewLogIds`) + revisão otimista (`rev`) | PC 20 min + Celular 30 min = 50 min (e re-sync mantém 50 min); sessão desmarcada e revisão desfeita não ressuscitam; exclusões de cartões/léxico/imersão respeitadas | Concluído |
| **6.3** | Hidratação segura diferenciando estado inexistente vs. baralho intencionalmente vazio (`cardsInitialized`) vs. JSON corrompido (salvo em cópia recuperável com aviso ao usuário) | Esvaziar baralho não ressuscita os 120 iniciais; JSON inválido gera backup recuperável e alerta explícito | Concluído |
| **6.4** | Validador estrito de backups JSON (tipos, IDs, datas, números, cartões, eventos) + auto-backup pré-restauração (`Recuperar backup anterior`) + exportação/importação opcional de EPUBs do `IndexedDB` | Backups malformados rejeitados com mensagem clara; prévia detalhada + restauração do backup anterior testada | Concluído |
| **6.5** | Banco reservado exclusivo de avaliações (`assessmentBank.ts`) separado de `EXERCISE_BANK`: 12 avaliações mensais (Form A + Form B) + 4 trimestrais + Avaliação Final, **0% de sobreposição** com prática comum | 0 IDs compartilhados entre `EXERCISE_BANK` e `ASSESSMENT_BANK`; nenhuma avaliação mensal repete questões de outro mês | Concluído |
| **6.6** | Classificação rigorosa de nível separando **Nível Demonstrado**, **Nível em Consolidação** e **Próximo Nível Recomendado** (sem promover B1→B2 sem evidência B2) | 100% em A1–B1 + 0% em B2 classifica Demonstrado = `B1`, Consolidação = `B1`, Recomendado = `B2` | Concluído |
| **6.7** | Motor adaptativo: `distinctDays` contabiliza apenas tentativas válidas sem resposta revelada; balanceamento semanal de fila diária para dificuldades nunca zerarem; feedbacks `too_easy`/`too_hard` alteram recomendações | Tentativas reveladas não inflacionam `distinctDays`; fila diária inclui dificuldades rotacionadas na semana; feedback altera nível sugerido | Concluído |
| **6.8** | Deduplicação lexical real nas métricas (`computeLexicalMetrics`): separa **Palavras Únicas Consolidadas**, **Sentidos Conhecidos** e **Cartões Anki Dominados** | Mesma palavra no dicionário + Anki dominado conta 1 palavra única (nunca 2) | Concluído |
| **6.9** | Preferências 100% efetivas (`interfaceLang` 4 modos reais nos módulos principais, `difficultyBias` aplicado em exercícios/leituras/recomendações, aviso explícito se `Notification` não for suportada) | Mudar idioma/dificuldade/apoio altera comportamento real nos módulos | Concluído |
| **6.10** | Virada automática de dia em `America/Sao_Paulo` com a aba aberta (relógio + `visibilitychange` + `online`), oferecendo banner não intrusivo sem interromper sessão em andamento | Mudança de dia detectada sem recarregar; sessão em andamento preservada | Concluído |

---

## Fase P1 — Consolidação Pedagógica

| Item | Entrega | Critério de Aceitação | Status |
|---|---|---|---|
| **9** | Completar as 26 aulas aprofundadas restantes (**53/53 artesanais**) + diferenciar progressão diária Seg→Sáb nos **313 dias** (`Introdução → Reconhecimento → Aplicação → Compreensão → Transferência → Consolidação`) | 53/53 semanas com conteúdo artesanal completo e cada dia da semana com papel distinto | Concluído |
| **13** | Expandir Comparações Gramaticais para 17+ (incluindo `raise vs. rise` e `affect vs. effect`) | Todas com explicação, exemplos, armadilha e exercício | Concluído |
| **14–15** | Motor de exercícios multi-formato real (Múltipla Escolha, Verdadeiro/Falso, Seleção Múltipla, Associação de Pares, Ordenação Cronológica/Blocos, Preenchimento por Seleção, Seleção de Evidência em Texto) + expansão progressiva do banco | Todos os formatos interativos reais, acessíveis por teclado, sem exigir produção textual EN | Concluído |
| **16** | Caderno de Erros conceitual agrupado por habilidade com trilha de recuperação e transferência em questão equivalente inédita | Erro só marca recuperado após acerto independente em questão equivalente sem dica | Concluído |
| **17** | Controlador automático de carga diária no Anki (reduz novos quando houver fila atrasada alta) + separação de logs de recuperação ativa vs. cloze/match + validação de vetores FSRS | Testes unitários validando controlador de carga e invariantes FSRS | Concluído |

---

## Fase P2 — Novos Módulos de Imersão e Valor Real

| Item | Entrega | Critério de Aceitação | Status |
|---|---|---|---|
| **12 & 25** | **Decodificador de Frases** + **Radar de Interpretação de Jogos** (blocos semânticos curados + identificação interativa de ação/alvo/quantidade/prazo/exceção + analisador transparente para frases livres) | Integrado em Aprender/Praticar e acessível a partir de frases das aulas e textos | Concluído |
| **19 & 20** | **Explorador Lexical & Dicionário por Sentidos** (famílias de palavras, grupo de palavras confundíveis `though/thought/through/tough`, múltiplos sentidos independentes por lema como `run`) | Marcar um sentido de `run` não marca os demais como conhecidos | Concluído |
| **21 & 23** | **História Contínua do Ano** (campanha narrativa serializada A1→C1 com capítulos progressivos, glossário, escolhas opcionais) + retomada exata de parágrafo no Leitor | Fechar no meio do capítulo/texto e retornar ao mesmo parágrafo | Concluído |
| **24** | Expansão do RPG Educacional com decisões ramificadas e consequências didáticas | Erros explicam o detalhe mal interpretado e alimentam o Caderno de Erros | Concluído |
| **26 & 27** | **Captura Rápida (`Capturar`)** com caixa de entrada pendente + **OCR Local sob demanda** (recorte/upload/colar imagem com fallback manual, zero impacto no bundle inicial) | Fluxo acessível por atalho/botão sem travar jogo/filme | Concluído |
| **29** | Player de Mídia aprimorado: fingerprint de arquivo (`name+size+lastModified`), Loop A–B, busca em legendas, atraso separado EN/PT | Vídeos distintos com mesmo nome não misturam posição | Concluído |
| **30 & 32** | Trilha Complementar **Inglês para Tecnologia & Dados** + **Desafios Mensais de Autonomia** | Integrados à evolução e métricas de autonomia | Concluído |
| **34–36** | **Cronograma Resiliente** (férias/pausas/modo retorno após ausência + continuidade 2028) + **Painel 4 grupos (incl. Autonomia)** + **Retrospectiva Semanal Automática** | Filtros temporais refletem período exato; retrospectiva semanal sem dados fictícios | Concluído |

---

## Fase P3 — Simulação Anual, Qualidade 10/10, Documentação e Release

| Item | Entrega | Critério de Aceitação | Status |
|---|---|---|---|
| **46** | Simulação automatizada dos 365 dias de 2027 com 8 perfis de estudante (consistente, Express, dificuldade gramatical, dificuldade lexical, retorno após ausência, 2 dispositivos, acelerado, revisão extra) | 0 loops infinitos, 0 provas repetidas, sincronização e recuperação validadas em todos os 8 perfis | Concluído |
| **45** | Ampliação de testes Vitest + verificação ponta a ponta completa | `npm run typecheck`, `npm test` (52/52), `npm run build` 100% verdes | Concluído |
| **50** | Documentação final completa (`README.md`, `docs/AUDIT.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/CURRICULUM.md`, `docs/TESTING.md`, `docs/RELEASE_CHECKLIST.md`) | Todos os documentos refletem fielmente números e comportamentos reais | Concluído |

---

## Expansão Contínua de Acervo ao Longo de 2027 (Sem Preenchimento Artificial)

Toda a engenharia, motores, bancos separados e módulos da Master Specification estão implementados e testados. O volume editorial continuará crescendo organicamente por lotes curados sem duplicatas:

- **Questões de prática:** 357 atuais (+ 24 multi-formato + 30 diagnóstico + 156 avaliações reservadas + 51 drills de jogos/radar/tech/autonomia = **618 itens avaliáveis originais**) → meta anual progressiva de 1.500 questões de prática.
- **Textos graduados:** 36 textos graduados + 12 capítulos da História Contínua (**48 leituras internas**) + importador `.epub`/`.txt`/`.srt` offline → meta anual de 104 textos graduados.
- **Cenas de legenda:** 34 cenas bilíngues (3 passadas) → meta anual de 52 cenas.
- **Vocabulário curado:** 272 cartões únicos (120 iniciais + 152 em 7 coleções) + minerações ilimitadas do estudante → meta anual de 1.500 cartões curados.
