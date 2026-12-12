# Fundação 1.0.1 — desenvolvimento incremental

Idealização e desenvolvimento: Douglas Corrêa Cavasso. / Concept and development: Douglas Corrêa Cavasso.

Primeira entrega parcial de F01, F02 e F05 (matriz V0.18). Contrato nativo v1, journal local com duas gerações, checksum não criptográfico, recuperação explícita e validação antes de restaurar. Mantém o formato JSON, campos desconhecidos e os controles existentes. Checkpoint é único por origem do navegador; exporte JSON como backup durável. Não é autosave; não use simultaneamente em múltiplas abas. Se a cota impedir a gravação, a revisão confirmada permanece. Não substitui instalador ou homologação. F03 (migração V12) e integração real permanecem pendentes.

Run: `node testes/foundation-v1.test.cjs`. Report: `testes/foundation-v1-result.json`. Testes V8 com armazenamento simulado, três fixtures reais do catálogo. UI não executada nesta rodada. Branch experimental; main preservada.

EN: Native v1 contract, two-generation manual local checkpoint journal, explicit restore, metadata preservation. JSON export remains the durable backup. Single writer only; storage quota and real-browser behavior require validation. No automatic save, V12 migration, native packaging, or game integration yet.
