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
