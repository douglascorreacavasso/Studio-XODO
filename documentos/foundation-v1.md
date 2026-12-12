# V1.0.4 — Escultor de relevo (12/12/2026)

Entrega parcial W01/V12-03: oficina independente em Território > Escultor de relevo. Pincéis elevar, rebaixar, suavizar e nivelar; raio, força, cota, cor e edição por coordenadas ou arraste. Cinco modelos: duna encostada ao fundo com declive para o interior, montanha, bacia irregular, platô e plano. Grade de 16, 32 ou 64 células por eixo; 2–1000 u de extensão; alturas de 0,05 a 100 u. Parâmetros iniciais experimentais. Desfazer/refazer de até 24 estados anteriores, exportação/importação do rascunho e exportação de projeto JSON nativo com uma malha triangulada fechada. Abrir no 3D exige confirmação e preserva histórico de desfazer; não substitui o mundo aprovado automaticamente. O mapa de alturas é editável na oficina por arquivo de rascunho. A prévia usa faixas altimétricas ilustrativas, não isolinhas exatas. A malha exportada é visual, explicitamente não sólida, pois o motor anterior interpreta uma malha genérica como apoio plano. Não é terreno caminhável nesta versão. A amostragem triangular de alturas segue a mesma diagonal da malha e prepara futura integração de contato; não suporta cavernas ou saliências com múltiplas alturas por X/Z. A bacia é depressão geométrica, sem água física. O pintor de piso original permanece intacto. Nenhum mundo existente modificado.

Evidência: 40 verificações novas e 73 regressões efetivamente executadas em V8 isolado (113/113), incluindo 12 malhas verificadas quanto à incidência e orientação de arestas e serialização nativa. 2.048 amostras internas comparadas às alturas interpoladas da malha, erro máximo 1,78e-15 u. Duna de exemplo 40 × 40 u, base 1 u, topo 9 u, grade 64 × 64: 4.482 vértices e 8.960 faces, inclinação máxima 19,69°. Não se trata de medição do Free 01. Interface verificada sintaticamente; navegador real, WebGL, contato físico, desempenho, uso em aparelho móvel, instalação e reconstrução offline NÃO TESTADOS. O limite de 5.000 objetos permanece.

Reproduzir: `node testes/terrain-v1.test.cjs` e as bancadas anteriores. Relatório: `testes/terrain-v1-result.json`.

EN: isolated heightfield workshop, raise/lower/smooth/flatten brushes, five presets, undo/redo, draft import/export, native visual mesh export. 40 new checks and 73 regression checks passed in V8. Physical support and real browser interaction remain untested; existing worlds unchanged.

Referências: https://docs.unity.com/en-us/engine/6000.0/manual/creating-environments/script-terrain/terrain-tools ; https://docs.godotengine.org/en/stable/classes/class_heightmapshape3d.html

# V1.0.3 — Índice espacial e navegação de grupos (12/12/2026)

Entrega parcial de E01/E02/E05 e otimização: BVH de caixas delimitadoras, construído novamente a cada operação síncrona em lote; usa a função overlap existente como teste final. Sem cache permanente, sem alterações nos dados, sem substituir o motor de física. Em operações com menos de oito peças ou cenários com menos de 64 peças, mantém busca linear. Limiares e tamanho de folha 12 são decisões experimentais. Integrado à translação da seleção múltipla, translação do grupo e rotação da seleção. Caso o módulo não esteja disponível, mantém comportamento anterior. Navegador de grupos por ID permite selecionar um membro ou conjunto editável, sem fundir geometrias; proteção de terreno existente mantida. Corrigido contrato de persistência para malhas personalizadas (vértices e faces preservados; validação alinhada às regras já existentes do editor).

Evidência: 22 testes novos da API, quatro verificações isoladas da função integrada safeMove e 47 regressões dos módulos de persistência; 73 verificações aprovadas. 2.400 consultas em 40 cenas aleatórias compararam resultados exatos de busca com busca exaustiva, mais quatro arquivos reais do catálogo. Cenário sintético de 5.000 peças e 64 consultas verticalmente separadas: 320.000 chamadas de overlap no método linear, zero no método indexado (há custo de construção e consulta do BVH). Isso não mede tempo de renderização ou FPS. Scripts de integração verificados sintaticamente; controles, rotação e translação pelo navegador real, consumo de memória, física, performance e pacote offline NÃO TESTADOS. O limite atual de 5.000 peças foi mantido. Não houve instanciamento WebGL novo, aumento de limite, mudança de terreno ou da geometria dos mundos.

Reproduzir testes puros: `node testes/spatial-v1.test.cjs`, `node testes/foundation-v1.test.cjs` e `node testes/project-library-v1.test.cjs`. Relatório: `testes/spatial-v1-result.json`.

EN: conservative per-operation bounding-volume hierarchy for group transforms, exact collision predicate unchanged, group/member navigation and native mesh persistence fix. 73 isolated checks including regressions. No FPS, browser UI, runtime physics or offline build certification; 5,000-object cap unchanged.

# V1.0.2 — Biblioteca de projetos e revisões (12/12/2026)

Entrega parcial de F01/F02/F05 e persistência: biblioteca IndexedDB separada do checkpoint V1.0.1. Cada projeto tem identificador independente do nome; até oito revisões recentes (proposta de limite); comparação da revisão esperada dentro de transação readwrite, confirmação somente no evento complete; conteúdo inalterado não gera revisão. Exportar qualquer revisão íntegra em JSON. Uma revisão antiga pode ser aberta e salva como nova revisão, sem renumerar histórico. Sem exclusão automática de projetos. Autosave opt-in por intervalo de 30 s; desliga ao trocar de referência de cenário, inclusive em undo/redo, ou ao detectar erro; não salva automaticamente ao fechar a página. Não vincular ateliê de móveis. Salve como cópia quando houver conflito. Limite por projeto de 24 Mi caracteres na serialização (não bytes), além dos limites atuais do editor. Nome repetido não implica identidade. A biblioteca não altera arquivos nem checkpoints anteriores.

**Evidência:** 21 novos testes e 26 regressões aprovados em V8 isolado, usando backend transacional simulado e três mundos reais. Testes da API, concorrência lógica, falhas simuladas e preservação de JSON; código da interface verificado sintaticamente. IndexedDB real, persistência após recarga, interação, concorrência real entre abas, desempenho e instalação ainda NÃO TESTADOS. A versão autocontida offline ainda não foi regenerada. O importador antigo continua disponível, sem certificação de conversão sem perdas. Não confundir backup local com arquivo externo durável. O contrato documental do jogo foi sincronizado a partir de main; nenhuma mecânica do jogo foi alterada.

Reproduzir: `node testes/project-library-v1.test.cjs` e `node testes/foundation-v1.test.cjs`. Evidência: `testes/project-library-v1-result.json`.

EN: opt-in project library with eight retained revisions, optimistic revision checks inside an IndexedDB transaction, JSON export, manual restore and optional 30-second autosave. 21 isolated checks and 26 regression checks passed; actual browser storage, UI, offline bundles and platforms remain untested. Existing native save/open and checkpoint controls are unchanged.

References: https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction ; https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria

# Fundação 1.0.1 — desenvolvimento incremental

Idealização e desenvolvimento: Douglas Corrêa Cavasso. / Concept and development: Douglas Corrêa Cavasso.

Primeira entrega parcial de F01, F02 e F05 (matriz V0.18). Contrato nativo v1, journal local com duas gerações, checksum não criptográfico, recuperação explícita e validação antes de restaurar. Mantém o formato JSON, campos desconhecidos e os controles existentes. Checkpoint é único por origem do navegador; exporte JSON como backup durável. Não é autosave; não use simultaneamente em múltiplas abas. Se a cota impedir a gravação, a revisão confirmada permanece. Não substitui instalador ou homologação. F03 (migração V12) e integração real permanecem pendentes.

Run: `node testes/foundation-v1.test.cjs`. Report: `testes/foundation-v1-result.json`. Testes V8 com armazenamento simulado, três fixtures reais do catálogo. UI não executada nesta rodada. Branch experimental; main preservada.

EN: Native v1 contract, two-generation manual local checkpoint journal, explicit restore, metadata preservation. JSON export remains the durable backup. Single writer only; storage quota and real-browser behavior require validation. No automatic save, V12 migration, native packaging, or game integration yet.
