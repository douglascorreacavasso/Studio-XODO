# Contrato de integração XODÓ / Studio — edição 07
**Idealização e desenvolvimento:** Douglas Corrêa Cavasso.  
**Estado:** proposta de design, 11/12/2026. Não é implementação nem lançamento.
  
## Continuidade
O Studio V33 é o editor; XODÓ é o jogo. O README consultado descreve 310 mundos existentes e 400 cômodos. O Documento Mestre do jogo cataloga 413 mundos propostos. Não substituir os catálogos, IDs, geometrias, saves ou funcionalidades existentes. Inventariar e mapear IDs com migração reversível antes de importar conteúdo novo. O M001 V05 mantém ponte arqueada aprovada, porta estreita, estoque cobrindo a faixa de fundo, montanha única de areia, muro de toras, árvores altas e baú elevado.

## Contrato proposto de exportação
Cada pacote declara schema_version, world_id, revisão, unidades, eixos, hash de conteúdo, fonte editável, malhas e colisores, materiais, objetos com IDs estáveis, portais, mecanismos, gatilhos, recompensas e requisitos de capacidade. GLB sozinho não contém a lógica do mundo. Os saves do jogo são independentes dos projetos do editor. Validar pacote antes de importar; não sobrescrever versões aprovadas. Para cada perfil corporal, provar entrada e retorno; o baú avançado deve ser inacessível ao perfil inicial e alcançável por uma rota física válida do perfil elegível.
  
## Interface com o jogo
- Anatomia modular: partes e sockets versionados, massa, inércia, limites, colisor, sensores, atuadores e evidência de calibração.
- Inteligência recebe apenas observações autorizadas; a visão total do editor não se transfere ao agente.
- As duas esteiras do M001 ensinam por demonstração, observação, tentativa e cooperação. O validador físico concede uma moeda por ID de peça correta, sem duplicação; duas peças corretas = duas moedas, ambas para XODÓ.
- Livro, XP, capacidade motora, saldo e memória são eixos distintos. Toda mudança de corpo preserva identidade e recalibra capacidades afetadas.
- Produção de mundos: ficha → grafo → planta → relevo → geometria → mecanismos → verificação física → revisão visual → pacote. Não confundir variação de cor com diversidade funcional.

## Sequência de implementação
G0 inventário e schemas; G1 ovo, quarto e save; G2 M001, renda e retorno; G3 corpo e mente; G4 gerador, casa, biblioteca e trabalhos; G5 distribuição homologada, PT-BR/EN, tutoriais e regressões. O Documento Mestre Ed.07 consolidado (232 páginas) é a fonte de projeto; este arquivo registra apenas o contrato que afeta o Studio.

## Evidência e limites
Bancada separada em Python/SQLite em memória: 30 exemplos rotulados, 300 ocorrências de três classes fixas; associação discreta de 100/300 para 300/300 após ensino; quatro verificações de pagamento, duplicidade, erro e rollback/retry aprovadas no modelo isolado. Sem teste de física, IA neural, concorrência real ou compilação do jogo. Não declarar homologação. Nenhum código, catálogo ou asset do Studio é alterado por este registro.

## English summary
Design-only integration contract. Preserve the existing Studio V33 and game data; map 310 existing worlds to the 413 proposed world IDs without overwriting content. Export versioned world packages with geometry, collisions, triggers, requirements and stable IDs. Validate physical entry, return, and capability-based routes. Keep game saves and editor projects independent. Sorting rewards are idempotent, one coin per correctly collected unique item. No runtime or platform certification is claimed.
