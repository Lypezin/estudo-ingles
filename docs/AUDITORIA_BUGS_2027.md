# Auditoria funcional do Inglês 2027

Base local a610613, branch main. A auditoria começou com a árvore de trabalho limpa. As correções permanecem locais.

## Resultados reproduzidos e corrigidos

| Prioridade | Reprodução e impacto | Correção e evidência |
|---|---|---|
| Alta | Simular uma leitura com revisão mas sem payload, ou uma gravação com ok sem revisão. O cliente interpretava a primeira como nuvem vazia e inventava uma revisão na segunda. | supabase.ts exige resposta explícita e confirmação da revisão esperada mais um. Conflitos sem snapshot pedem nova leitura. Testes em domainAuditRegressions.test.ts. |
| Alta | Mesclar seis tentativas antigas sem IDs, quatro corretas, com uma tentativa já contabilizada. O total subia para sete e o resumo da habilidade podia cair para uma tentativa. | syncMerge.ts preserva a base incompleta e considera a data da última evidência válida. syncMergeSafety.test.ts cobre as duas ordens, novas tentativas, outra habilidade e repetições. |
| Alta | Instalar a aplicação, desconectar e abrir Captura Rápida pela primeira vez. O navegador falhava ao carregar o módulo. | O build gera a lista versionada de arquivos JS e CSS. O service worker baixa os módulos na instalação e limita a limpeza aos caches do aplicativo. offline.spec.ts verifica primeira abertura e recarga sem rede. A instalação inicial transfere mais dados. |
| Média | Uma resposta correta e uma revelada produziam 50% de acerto independente. | adaptive.ts e ProgressModule.tsx excluem revelações do denominador. O exemplo passa a 100% e só revelações deixam a métrica sem valor. Cobertura em domainFront3.test.ts. |
| Média | Um cartão com vencimento inválido entrava na fila, mas recebia prioridade inferior à de cartões atrasados. | fsrs.ts aplica prioridade alta e finita para permitir a revisão. Cobertura em domainFront3.test.ts. |
| Média | Com foco em um botão do treinador de legendas ou do player local, pressionar espaço disparava o atalho de mídia. | Os dois componentes preservam a ação do controle focado. Dois testes em local-ui-audit.spec.ts. |
| Média | Em Evolução, o seletor do Desafio Mensal ultrapassava a tela em 78 px a 390 px e 128 px a 340 px no build local. | ProgressModule.tsx limita o seletor ao espaço disponível. Excesso final de 0 px nas duas larguras. app.spec.ts aguarda o conteúdo antes de medir os seis módulos. |

## Validação local

| Verificação | Antes | Depois |
|---|---|---|
| Vitest | 125 de 125 | 130 de 130 em 14 arquivos |
| Playwright | 8 de 8 | 12 de 12, sem testes ignorados |
| Build com TypeScript | Aprovado | Aprovado |
| npm audit | 0 alertas | 0 alertas |

Para reproduzir, executar em ordem `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e` e `npm audit`. O teste offline precisa do build em dist. O comando `git diff --check` passou com avisos de normalização de finais de linha no Windows.

A bateria inclui cronômetro, revisão e desfazer, leitura, escuta, exercícios, busca, configurações, backups e arquivamento. O caso de 4.201 eventos preservou 4.209 minutos. Em sync.spec.ts, dois navegadores isolados com fusos de São Paulo e Tóquio usaram um servidor simulado com controle de revisão. As capturas foram preservadas após reconexão e recarga.

## Produção e limites

Na [aplicação publicada](https://estudo-ingles-five.vercel.app/), os seis módulos abriram a 1.366 e 390 px sem exceções de página. A 390 px, apenas Evolução apresentou excesso horizontal de 78 px. A consulta de sessão respondeu HTTP 200 e a leitura sem autorização respondeu HTTP 401. A verificação usou contexto isolado, sem gravar na nuvem ou acessar dados pessoais.

O arquivo principal publicado era index-DEOim7MV.js e o da base local era index-BI6tCp4A.js. Não foi possível confirmar equivalência entre versões pelos arquivos. Nenhum deploy, alteração de autenticação, migração ou mudança no conteúdo pedagógico foi realizado.

As dimensões móveis foram simuladas. Gravações autenticadas em produção e dispositivos físicos ficaram fora da verificação. Em resumos antigos sem identificadores, uma tentativa offline anterior à última evidência pode ser indistinguível de uma duplicata. A mesclagem evita somá-la sem evidência suficiente. Não há como recuperar com certeza a identidade de registros ausentes.
