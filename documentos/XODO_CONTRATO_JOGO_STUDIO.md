## Edição 29 — oficina e fabricação (12/12/2026)
Documento Mestre: 311 páginas; 309 anteriores preservadas por atualização incremental, prefixo original e comparação textual.

- Catálogo fonte: 120 materiais de construção, 168 ferramentas e 72 minérios; 24, 14 e zero registros respectivamente elegíveis no nível zero com fonte loja. Cinco IDs reais integrados com preços originais: construcao_0061 (14), construcao_0071 (12), construcao_0091 (8), ferramentas_0013 (15, durabilidade 233), ferramentas_0097 (14, durabilidade 77). Durabilidade interpretada experimentalmente como usos restantes.
- Duas receitas novas do jogo: suporte de oficina (1 cano + 1 viga, 4 energia), suporte pintado (mesmos insumos + 1 tinta, 6 energia). Exigem oficina visitada e bancada funcional, consomem um uso da chave inglesa e aumentam a fome em 2. Produtos entram no inventário da ala com IDs próprios e base 1 × 0,5 u; posicionamento, rotação e armazenamento usam mecanismos existentes. Bloqueada compra direta gratuita.
- Inspeção única por produto usando lupa e 1 energia. Qualidade teórica min(100, 60 + 5 × produções anteriores da mesma receita), sem aprendizado neural ou medição física. Registro de eventos workshop29 reconstrói estoque, gastos, ferramentas e produtos; valida correspondência dos IDs ao inventário e conservação do saldo. Schema 2, fallback Ed.28, limite de importação 1 MB.
- 78 novos testes (39 por resolução), 108 regressões domésticas (54 por resolução): 186/186 aprovados em Chromium Linux. Armazenamento simulado e saldo inicial preparado por fixture. Demais bancadas não repetidas. Sem venda, fabricação geométrica, desgaste da bancada causado pela fabricação, física de contato, persistência nativa ou certificação de plataformas.
- Entregas locais: HTML SHA-256 6b52f7b3d11dfc52a0618bb836692bafeb2d055b6b13e2fb5d0e9919b163a3d1; PDF SHA-256 2387d1105c3e75a364510916567f2108004de2f82e049ce7530568d44c6d966a; ZIP SHA-256 342d63c1f042724a97856473d4cf9afdf5f295bb1c67e0954930e6ce9f70beab. Atualização do Studio apenas documental; código do jogo permanece separado.
- EN: experimental workshop with five source catalog items, two crafting recipes, tool wear, inspection, conserved inventory and wallet, 186 passing checks. No certified 3D runtime or final release.

## Edição 28 — alimentação, cozinha e higiene (12/12/2026)
Documento Mestre: 309 páginas; 307 anteriores preservadas por atualização incremental, prefixo original e texto idênticos.

- Auditoria da fonte Studio: 610 registros de comida correspondem a 305 IDs alimentares em 14 categorias; 125 registros de nível zero e fonte loja. Integrados quatro alimentos e dois itens de higiene elegíveis, com IDs e preços originais: comida_0033 (11), comida_0059 (10), comida_0117 (15), comida_0161 (14), higiene_0037 (4), higiene_0121 (14). Os 156 utensílios de cozinha da fonte não são elegíveis no nível zero.
- Cozinha e banheiro experimentais, geladeira, bancada e pia. Compra de alimento rende cinco porções. Receita virtual de cinco porções de alface e cinco de bife gera dez porções. Digestão, fome, energia, resíduos, higiene e limpeza vinculados à contabilidade de consumo. Efeitos não representam nutrição real.
- Correção nesta rodada: estoque refrigerado individual por ID de geladeira (dez porções), retirada limitada à cozinha local e bloqueio de guardar geladeira ocupada. Migração determinística do estoque agrupado intermediário. Schema 2, campo domestic28, fallback Ed.27; conservação de porções e saldo verificados.
- 108 novas verificações (54 por resolução) e 54 regressões Ed.27 (27 por resolução): 162/162 aprovadas em Chromium Linux. Saldo inicial preparado por fixture, armazenamento simulado; demais bancadas não repetidas. Sem renderização física, validade temporal dos alimentos, automação doméstica, dispositivos reais ou instaladores homologados.
- Próxima prioridade: oficina, materiais, fabricação e rotinas autônomas; não substituir catálogo original nem liberar itens fora da fase.
- Entregas locais: HTML SHA-256 2128db978236e0b70817e2d3d116ca854971bbf7092b42f6f8d8aa3eae034fdb; PDF SHA-256 bff3a03c9e083a76617a1038445e1f5fedca12f5f6ba1c4f7db0619871fa860e; ZIP SHA-256 e70b35efd866e86a1818005b61e42edcdbd6472f1e77868e43935a2ff2e9653d. Atualização no Studio apenas documental.
- EN: experimental domestic routines, source catalog reconciliation, four foods and two hygiene items, per-appliance refrigerated stock, legacy save migration. 162 passing checks, no certified physical runtime or release.

## Edição 27 — catálogo real, manutenção e durabilidade (12/12/2026)
Documento Mestre: 307 páginas. As 305 anteriores foram preservadas por atualização incremental do PDF, prefixo original idêntico e comparação textual.

- Auditoria de fabrica_saida/itens/catalogo_itens.json (blob fe27a9025dea59d315ea514a01ea85d5867a434a) e itens_specs.json (blob a71aa21914e6415bcbd7e0dfc669c723d345cd50): 5.270 IDs únicos em 30 categorias, todos com especificação correspondente, sem ausências ou órfãos. Inclui 656 móveis, 610 alimentos, 132 itens de higiene e 276 livros. Divergências frente às metas do Documento Mestre ainda devem ser reconciliadas.
- Protótipo Ed.26 ampliado com quatro móveis Studio elegíveis no nível zero: mobilia_0145 (14 moedas), mobilia_0209 (8), mobilia_0273 (8), mobilia_0289 (10); IDs e preços preservados. Bases aproximadas derivadas das primitivas e arredondadas conservadoramente à grade, sem renderização 3D dos móveis; tapete ainda bloqueia células. Seis registros consultáveis inicialmente, importador JSON somente leitura para o catálogo completo; não habilita compra dos demais itens. Durabilidade nula dos quatro modelos preservada.
- Manutenção opcional de cadeira, banco, sofá e bancada experimentais legados, com materiais e desgaste por uso propostos, reparo pago, persistência upkeep27 e validação da conservação do saldo. Repouso e uso de bancada são transições lógicas, sem fabricação. Sem alteração de bens já adquiridos; fallback Ed.26 e schema 2.
- Chromium Linux: 54 novos testes (27 por resolução), 68 regressões residenciais Ed.26 (34 por resolução), total 122/122. Importação pela interface testada com fixture de um registro; 5.270 registros originais verificados separadamente pelos mesmos critérios do importador via conector. Saldo inicial preparado por fixture; armazenamento simulado. Corrigida largura dos seletores. Demais bancadas não repetidas.
- Limites: não há importação integral efetivamente executada no navegador, compra dos 5.270 itens, importação dos 400 cômodos, cozinha/banheiro funcionais, fabricação, reparos físicos, níveis posteriores homologados ou certificação de plataformas. Próximo foco: alimentos, higiene, armazenamento, receitas e materiais.
- Entregas locais: HTML SHA-256 6226ffb0719d2b821178a58aa6e4c2ec672fdfd991ff41b99201221bfff8fff9; PDF SHA-256 a86940e60691708424ee8b9d22977f75dc634f6ce6db558d6a9054a907c53546; ZIP SHA-256 b387fa36fffab03b53caf8ea24a4631296d755a4521e4fb54a14bda0fc6d089b. Atualização no Studio exclusivamente documental; não misturar o jogo experimental com o editor.
- EN: audited 5,270 original catalog IDs and geometry specs, four purchasable source items, read-only catalog importer, optional legacy furniture upkeep. 122 passing browser checks, no certified 3D runtime or final release.

## Edição 26 — arquitetura residencial e circulação (12/12/2026)
Documento Mestre: 305 páginas; 303 anteriores preservadas por atualização incremental do PDF (prefixo original idêntico), comparação textual e renderização.

- Protótipo Ed.25 ampliado com ala opcional: seis projetos de cômodo (estudo, biblioteca, oficina, jardim interno, sala, depósito), doze tipos de mobiliário com dimensões e preços experimentais. Quarto original, extensão Ed.25 e bens anteriores preservados.
- Grade de 0,5 u, rotação de 90 graus, ocupação multicélula e busca em largura que verifica conectividade das células livres e acesso adjacente aos móveis. Grafo cardinal de pai/filho, coordenadas de lote exclusivas e vãos reservados. Sem teleporte entre salas não adjacentes. Coordenadas de lote abstratas, não planta métrica global.
- Saldo + gastos Ed.25 + gastos Ed.26 = ganhos históricos; gastos recalculados. Campo opcional house26, schema 2, chave Ed.26 e fallback Ed.25. Estantes com capacidade nominal de 3 ou 6 livros, somente BOOK-H01-001 existente; localização exclusiva entre módulos, leitura sem renda.
- 68 novos testes (34 por resolução), 54 regressões Ed.25 e cinco ensaios sintéticos de escala: 127 verificações aprovadas. Corrigido painel que não era atualizado no render principal. Cadeia sintética de 400 extensões e 400 móveis no inventário aceita; 401 rejeitado. Não comprova importação dos 400 cômodos existentes nem circulação de todos pela interface. Chromium Linux e armazenamento simulado; demais bancadas não repetidas.
- Próxima etapa: inventariar catálogos existentes, correspondência de IDs, importação não destrutiva, dimensões e vãos físicos, materiais, durabilidade e novos livros com fontes verificáveis. Sem certificação de física 3D, WebGL, dispositivos reais ou instaladores.
- Entregas locais: HTML SHA-256 8f95f11ffd0556d17346a4c943ae20683e698f9aa4dd8c58762ac30b18f86383; PDF SHA-256 1f2cd0b0dff506f9751f1dcb3e10ca37a7554f37bad0ebee6bf2434dfb3a426a; ZIP SHA-256 c53b580e7fd9b231891a7e1a330c8441b0eeeea4facfe41ce03ae6dbf3758e03. Atualização no Studio limitada à documentação.
- EN: optional logical architectural wing with six room types, 12 furniture types, adjacency and grid connectivity checks; 127 checks passed. No certified 3D runtime or final release.

## Edição 25 — residência, biblioteca e economia doméstica (12/12/2026)
Documento Mestre: 303 páginas; 301 anteriores preservadas por comparação textual e raster de baixa resolução.

- Protótipo Ed.24 ampliado com residência lógica: quarto original de 2 × 2 preservado, um cômodo adicional de 2 × 2 por 8 moedas, visita por conexão interna lógica, estante (3), mesa (4) e planta (2). Valores experimentais. Inventário com IDs, posicionamento em células exclusivas, duas células originais reservadas à cama e à porta. Sem venda. Porta M001 e sono exigem quarto original.
- Saldo disponível + gastos calculados pelos bens = ganhos históricos das esteiras. Save schema 2, campo opcional house25, chave Ed.25, fallback Ed.24 corrigido. Livro BOOK-H01-001 pode ser guardado em estante posicionada, retirado ou lido no mesmo cômodo; estante ocupada não pode ser movida. Leitura exige fonte sustentada, custa 2 energia e +1 fome, sem XP ou moedas.
- 54 novos testes (27 por resolução), 40 regressões de transferência e biblioteca, 42 regressões de vida e trabalho: 136/136 verificações executadas nesta rodada. Fixture de saldo inicial, coleta efetiva após compras testada. Corrigida ausência de atualização do painel no render principal. Chromium Linux, armazenamento simulado. Demais bancadas Ed.24 não reexecutadas nesta rodada; não somar resultados históricos como novos.
- Limites: grade interativa de dois cômodos, um livro e três tipos de móveis, não física 3D, circulação física, leitura autônoma, 400 cômodos integrados, persistência nativa ou distribuição homologada. Próxima etapa: catálogo, grafo de adjacência, dimensões de móveis, corredores e capacidade de estantes.
- Entregas locais: HTML SHA-256 aa08bb169a98bb6c625616ad5916b2839d5ea3f601c5e821efbe5c2c07de7707; PDF SHA-256 4c1cdf1b9b6f877e800b3d04ca654c0f7c5fc06ebf0936f8bfaf2bd2d735c325; ZIP SHA-256 d9bb09bd9821f4be7fe8b2982538bb28bbd1e39afe384a9c1e3a23e77fe9cba6. Atualização documental do Studio, sem substituir recursos do editor.
- EN: experimental two-room house, furniture inventory, conserved wallet and individually shelved scientific book. 136 checks passed in this round, no certified physical house or release.

## Edição 24 — transferência de conhecimento e biblioteca científica (12/12/2026)
Documento Mestre: 301 páginas, 299 anteriores preservadas por comparação textual e raster de baixa resolução.

- Protótipo Ed.23 ampliado: H01 sustentada no caderno habilita a previsão de tempo com coeficiente estimado dos tempos anteriores. C01 (5 m; 25°/35°) e C02 (2 m; 10°/40°) comparados com integração semi-implícita de passo 0,002 s e tolerância relativa de 2%; C03 (4 m; 25°/35°; atrito 0,1) recusado por aderência. Os dois modelos compartilham hipóteses físicas; não são medições independentes ou mundos visitáveis. Custo 2 energia e +1 fome por contexto, sem moedas.
- Biblioteca lógica: livro único BOOK-H01-001 após dois contextos validados, C03 recusado e fonte sustentada. Proveniência por chaves e cópias dos tempos; save confere fonte e recalcula resultados. Contradição posterior mantém livro e sinaliza revisão. Consulta e exportação TXT; não concede XP, capacidades, renda nem acesso. Schema 2, chave Ed.24 e fallback Ed.23.
- 40 novos testes aprovados (20 por resolução); 296 regressões registradas (38 ciência Ed.23, 32 ciência Ed.22, 36 espacial, 36 planar, 46 navegação, 42 vida, 38 filas e 28 transporte). Total 336 resultados aprovados. A chamada conjunta de transporte atingiu o limite após ambos os logs registrarem TOTAL 14; encerramento da chamada não confirmado. Chromium Linux, localStorage simulado; sem certificação WebGL, persistência nativa, toque físico, dinâmica ou plataformas.
- Referências: [How People Learn, cap. 15](https://www.nationalacademies.org/read/9853/chapter/15), [OpenStax — Rolling Motion](https://openstax.org/books/university-physics-volume-1/pages/11-1-rolling-motion). Próximas etapas: estantes e livros físicos, leitura ativa, outras hipóteses, medições da cena e efeitos.
- Entregas locais: HTML SHA-256 99226abdaae3649b8812f092644087a49e737cb856325a9bc818dfcad65291eb; PDF SHA-256 a8b91c9c96e8150d78afed868812182451128259fbec19aa89e98406e0dd55f6; ZIP SHA-256 dc2c1c537b760eaf94b329f9ca51fb8e262e703b9a2e04ac34127283af62431b. Atualização documental no Studio; modelos, maquete e catálogo preservados.
- EN: limited analytical transfer, two valid contexts and one out-of-domain refusal, provenance-linked scientific book. 336 passing check results logged; no certified 3D runtime or physical book inventory.

## Edição 23 — investigação científica e caderno de evidências (12/12/2026)
Documento Mestre: 299 páginas, 297 anteriores preservadas por comparação textual e raster de baixa resolução.

- Laboratório Ed.22 ampliado com quatro hipóteses predefinidas, oito pares de comparação e 14 configurações únicas. Seleção prioriza completar pares iniciados; ensaio unitário ou lote síncrono de até seis, solicitado pelo jogador. Respeita disponibilidade, energia, fome e ausência de transporte/fluxo ativo. Nenhuma renda.
- Caderno persistente science23 v1: até quatro observações por configuração, parâmetros, resultado, tempo aplicável, origem manual ou autônoma. Classificação por evidências: a investigar, provisória/inconclusiva, sustentada no modelo, contrariada, em disputa. Exportação TXT e fallback de save Ed.22. Não reconstrói observações antigas ausentes. Hipóteses não são geradas livremente; execução não é contínua nem em segundo plano.
- H01: inclinação e tempo; H02: diferença de resultado de elevação sob comando idêntico (não isola torque/preensão); H03: tempo ideal de rolamento em esferas diferentes; H04: verificação da regra de aderência. Oito pares sustentados na bancada analítica, não em medições independentes.
- Chromium Linux: 38 novos testes (19 por resolução), 258 regressões (32 ciência Ed.22, 36 espacial, 36 planar, 46 navegação, 42 vida, 38 filas, 28 transporte). Total 296 verificações aprovadas; script de vida inicialmente falhou por chave fixa Ed.22, corrigido para KEY e repetido 42/42. Redação H02 refinada e 38 novos testes repetidos. localStorage simulado, sem homologação WebGL, dinâmica física, persistência nativa ou dispositivos reais.
- Referência: [King et al., Nature 427, 247–252 (2004)](https://pubmed.ncbi.nlm.nih.gov/14724639/). Próximos passos: medições reais de cena, proveniência, repetição/incerteza, validação contextual entre mundos, efeitos audiovisuais.
- Entregas locais: HTML SHA-256 f0e879fcc155e700e7530f29bdcd6420db1c6abb43866374e26317909f253b51; PDF SHA-256 485044bb46389e887a52c3e316a1e8e6bb4e27064f998ca8ef1db089a60864e8; ZIP SHA-256 63856c36cdd151a707ad20ae78a25f078d4b177cd1307d597e0f000a19d6468b. Atualização documental no Studio; maquete, modelos e catálogo não alterados.
- EN: controlled analytical investigation with four predefined hypotheses, 14 configurations, evidence notebook, contradiction handling and export. 296 passing checks. No certified physical measurements, autonomous continuous research or final release.

## Edição 22 — massa, preensão, rolamento e liquidação individual (12/12/2026)
Documento Mestre: 297 páginas; 295 anteriores preservadas por comparação textual e raster de baixa resolução.

- Laboratório opcional de esferas em M001, fora do modo exploração: três amostras maciças de diferentes densidades, volumes e luminosidade visual; massa calculada, peso, capacidade de preensão por duas mandíbulas, torque ideal e trabalho de elevação. Consumo de energia parametrizado e memória científica persistente de contagens e última experiência.
- Rolamento analítico em rampa ideal de 3 m: a=5g sen(theta)/7 e atrito estático mínimo=2 tan(theta)/7. Se aderência insuficiente, recusa a previsão; não simula deslizamento, deformação da areia ou contatos. Perfil gráfico esquemático, não integração às esferas da maquete. Parâmetros em SI não calibrados ao corpo.
- Opção de liquidação individual no modo espacial: cada peça vale uma moeda se o destino detectado corresponde à cor; destino inválido conta como falha; peça fora das zonas retorna ao estoque lógico. Uma falha não cancela o acerto da outra peça. Modo conjunto anterior preservado como padrão. Schema 2 com fallback Ed.21.
- Chromium Linux: 32 verificações novas (16 por resolução, 192 combinações analíticas), 226 regressões (36 espacial, 36 planar, 46 navegação, 42 vida/trabalho, 38 filas, 28 transporte). Total 258/258. Corrigido script de teste e chave de armazenamento; execução concorrente interrompida, fila desktop e vida repetidas com sucesso. Armazenamento simulado; sem homologação física 3D ou plataformas.
- Referências: [OpenStax — Rolling Motion](https://openstax.org/books/university-physics-volume-1/pages/11-1-rolling-motion), [Godot RigidBody3D](https://docs.godotengine.org/en/4.5/classes/class_rigidbody3d.html). Próximo foco: relevo e objetos reais, investigação autônoma, efeitos de eventos e energia.
- Entregas locais: HTML SHA-256 62b53c859fa6a448bae094e32caf662456bd9b6ea8b6239e403727e8546d6438; PDF SHA-256 9c7bce507a7bba639402176a01dc54c187e45ead074ff4051fd0d68b616eff4f; ZIP SHA-256 616b47957419a88d51b9605d8ca866cb51f9f2d885c7b7cea73f14e67c902b72. Atualização documental; maquete Ed.17, Studio V33 e modelos anteriores intactos.
- EN: analytical sphere laboratory with persistent experiment counters and optional independent piece settlement. 258 checks passed. No certified 3D physics or final release.

## Edição 21 — manipulação espacial e memória motora parametrizada (12/12/2026)
Documento Mestre: 295 páginas; 293 anteriores preservadas por comparação textual e raster de baixa resolução.

- Protótipo Ed.20 ampliado com braço espacial opcional: azimute, dois ângulos de flexão, rotação do pulso; controles de altura, desvio lateral e rotação. Projeções superior e lateral; soltura balística ideal e detecção de volume da peça após aterrissagem. Sem solver de contatos ou controle livre das juntas.
- O sensor calcula a zona de chegada a partir da posição e rotação da peça. Alvos de soltura impossíveis são rejeitados. Uma entrega fora da zona cancela a rodada inteira sem moeda, débito ou aprendizagem; liquidação independente por peça ainda pendente.
- Memória persistente work.motor21: último perfil de parâmetros bem-sucedido por cor, com contador de demonstrações. XODÓ repete o perfil anterior à rodada ou usa perfil inicial explícito. Não é aprendizagem neural ou de trajetória livre. Save schema 2, chave Ed.21 e fallback Ed.20; modo clássico e planar preservados.
- Chromium Linux: 36 novos testes (18 por resolução, 9.600 amostras cinemáticas), 190 regressões (36 planar, 42 vida/trabalho, 46 navegação, 38 filas, 28 transporte clássico). Total 226/226. Os três testes móveis pendentes da Ed.20 foram concluídos nesta edição. Armazenamento simulado; não há certificação WebGL, dinâmica articulada, preensão, plataformas ou dispositivos reais.
- Referências: [Modern Robotics](https://modernrobotics.northwestern.edu/nu-gm-book-resource/inverse-kinematics-of-open-chains/), [Godot Area3D](https://docs.godotengine.org/en/stable/classes/class_area3d.html), [RigidBody3D](https://docs.godotengine.org/en/stable/classes/class_rigidbody3d.html). Próxima etapa: contato e massa, economia por peça e aplicação às esferas M001.
- Entregas locais: HTML SHA-256 9487f305a6b93bc8abcaecb440032e2a6fdc14a451dd619645c062a1fdc98122; PDF SHA-256 fc94a108058761a84801d90a139d7efa85f9f057cffc06800ca9ebb694916c47; ZIP SHA-256 a268963dd5f28e01e9d70daaca6f1d95581164e124448a146c1694ad297b56da. Studio V33, modelos e maquete Ed.17 não alterados; atualização documental.
- EN: optional spatial kinematics, ballistic drop, volume sensor and persistent successful motion parameters. 226 checks passed; no certified rigid-body dynamics or final release.

## Edição 20 — braços e coleta assistida (12/12/2026)
Documento Mestre: 293 páginas; as 291 anteriores preservadas por comparação textual e raster de baixa resolução.

- Modo opcional integrado ao protótipo Ed.19: dois segmentos rígidos em plano normalizado, cinemática inversa analítica, aproximação, fechamento da garra, transporte da peça pela ponta, soltura e retorno. Rodada de 2,3 s. Modo clássico, fila, cooperação, estoque e saves preservados; chave Ed.20 com fallback Ed.19.
- Confirmação geométrica de centro dentro da zona do coletor ou rejeito, antes da liquidação. O sensor e a peça são calculados pelo mesmo modelo ideal, não sensores independentes nem física de contato. Nenhuma aprendizagem motora nova; a segunda esteira continua usando votos anteriores.
- 36 novos testes aprovados (18 por resolução, 4.040 amostras determinísticas por resolução). Regressões: 46 navegação, 42 vida/trabalho, 38 filas e 25 transporte clássico. Total de 187 verificações aprovadas; três verificações móveis de transporte não concluídas devido ao limite de execução. Chromium Linux, armazenamento simulado; WebGL indisponível. Sem homologação integral.
- Referências: [Modern Robotics — IK](https://modernrobotics.northwestern.edu/nu-gm-book-resource/inverse-kinematics-of-open-chains/), [Godot Area3D](https://docs.godotengine.org/en/stable/classes/class_area3d.html). Próxima etapa: manipulador espacial e sensores de contato independentes.
- Arquivos locais: HTML SHA-256 e7b5341887c8afe86f79382ae4838bdcca1124af19d65b4fa1e7e09c36ba6254; PDF SHA-256 40866db71bfffe3fe9bc2890d73e6e6a07e745498a3929a12616e40736a2e795; ZIP SHA-256 06987827494b1047cad94ad38fab43fcd4f0713834eeb47daf2391831deacd79. Atualização documental apenas, sem alteração de assets do Studio.
- EN: optional planar articulated arms and geometric delivery check, 187 passing checks and three unfinished mobile regression checks. No independent physical sensor or certified 3D runtime.

## Edição 19 — abastecimento e filas cadenciadas (12/12/2026)
Documento Mestre: 291 páginas; 289 anteriores preservadas por comparação textual e raster de baixa resolução. Studio V33, maquete Ed.17 e biblioteca corporal preservados.

- Protótipo Ed.18 ampliado com modo opcional de alimentação automática: até três peças por esteira, avanço de 0,8 s à decisão, espera pelo jogador, coleta em 1,1 s e reposição automática da cabeça da fila. Até seis peças em cooperação; as duas esteiras continuam liquidando rodadas juntas. Modo clássico mantido.
- IDs lógicos M001-rodada-esteira derivados do contador persistido; fila volátil e retomada explícita. Estoque separado do modo clássico: 2.411 por lote, debitado somente na liquidação (inclusive erros). Reposição gratuita experimental quando restam menos de duas peças, preservando o saldo. Campo opcional work.stream no schema 2; fallback Ed.18.
- 154 verificações aprovadas no Chromium Linux: 46 navegação, 42 vida/trabalho, 28 transporte clássico, 38 filas (19 por resolução). Execução conjunta atingiu limite durante transporte móvel; 14 testes móveis repetidos integralmente e aprovados. Fixture de cooperação nos testes de fila; ensino pela interface exercitado na regressão. localStorage simulado.
- Limites: não há alimentação física da pilha, processamento independente de múltiplas peças, braços articulados, sensores físicos, WebGL homologado, persistência nativa ou plataformas certificadas. Próxima prioridade: mecanismo de braço e sensor de chegada, integrados ao transporte, sem substituir o modo anterior.
- Entregas locais: HTML SHA-256 2ba1056913b9b22aa56ec620cd8e33a25d67397eda1be1a2419587453b2fbd22; PDF SHA-256 694e62bf8201286871da37ea8cf9d596c5ef1eaf6d49ff8f091292a1cb1d6ca6; ZIP SHA-256 af5cce035d9509269125d5de45c4515f5f3837eef2e440da4a33651d45dd072b. Atualização do Studio limitada à documentação.
- EN: optional staged automatic feeder and three-piece buffers per belt, conserved logical stock and stable logical IDs; 154 passing checks. No certified 3D runtime or release.

## Edição 18 — transporte e liquidação de trabalho (12/12/2026)
Documento Mestre: 289 páginas; 287 anteriores preservadas em texto e raster de baixa resolução. Maquete Ed.17, biblioteca corporal e Studio V33 intactos.

- Protótipo Ed.17 ampliado: duas esteiras com três coletores cada; uma peça por esteira por rodada, percurso 2D cinemático de 1,1 s. Escolha do destino não credita moeda. Somente progresso final autoriza a liquidação interna; cada acerto gera uma moeda para o XODÓ. A segunda esteira usa votos anteriores à rodada; previsão ambígua é recusada.
- Rodada em trânsito volátil: retorno, deslocamento, importação, reinício ou recarga cancelam sem prêmio ou consumo. Bloqueio de comando repetido durante trânsito e de rodada vencida; chave Ed.18 com fallback Ed.17, schema 2 preservado.
- Chromium Linux: 46 verificações de navegação e 42 regressões de vida/trabalho, mais 14 testes de transporte em cada uma das resoluções 1366 × 768 e 390 × 844. Total 116 aprovadas; execução inicial de transporte interrompida pelo limite do ambiente após desktop completo e parte do móvel; móvel repetido integralmente com 14/14. Armazenamento simulado, sem certificação de persistência nativa, WebGL, toque físico ou plataformas.
- Limites: não há fila de múltiplas peças por esteira, estoque físico consumível, alimentação contínua independente, braço articulado, colisão, sensor de coletor ou física 3D. A confirmação é cinemática, não contato físico. Próxima etapa: fila e IDs persistentes, estoque e sensores, integração do braço.
- Entregas locais: HTML SHA-256 721c83cfcaf8eb5251f1149b9e09b144cf38742d006a30e9b3e631521d880484; PDF SHA-256 c994c3057a27b584c4274172897543ed8b3011e069007894047076087882862d; ZIP SHA-256 d782312960bb195f9ae62cc5185bbde605ad9f913b9be2e1698783e45261cee6. Atualização documental no Studio, não lançamento.
- EN: two-lane kinematic transport prototype, payout only at trajectory completion, safe cancellation and legacy save fallback; 116 passing checks. No certified physical collection or 3D runtime.

## Edição 17 — conectividade da ponte M001 (12/12/2026)
Documento Mestre: 287 páginas; 285 anteriores preservadas por comparação textual e raster de baixa resolução.

- Falha Ed.16: lacunas de aproximação e cotas alternadas das tábuas. Ensaio com duas rampas apenas ainda excedeu o limite de 0,35 u no eixo central (0,49 → 1,00 u). Correção experimental: duas rampas de 2 × 4,5 u e uma faixa curva de madeira de 0,15 u de espessura e coroa de 2,82 u. Mantidos 1.925 nós originais, erro máximo de vértices transformados zero após reimportação. V05 original intacta. Aprovação artística da faixa nova pendente.
- Grade: 35.185 células alcançáveis (antes 34.037); 1.100 de 1.300 células originais do tabuleiro alcançáveis (antes zero). Travessia direta de 65 passos em cada sentido, maior desnível central 0,15 u; rota de 131 passos à estação preservada. Água sem apoio e baú B01 bloqueados. Não é simulação de contato contínuo.
- Protótipo incremental Ed.17: destinos margem sul, margem norte e topo; vistas estáticas V05 identificadas como anteriores. Chave de save distinta com fallback Ed.16. Chromium Linux: 46 verificações de exploração e 42 de regressão aprovadas (88 no total); execução de cada transição de rota sem temporizador. WebGL indisponível; armazenamento simulado. As 200 células restantes do tabuleiro não são alcançáveis nesta grade. Não há homologação de marcha física, braços, coleta física ou plataformas.
- Próxima prioridade: deslocamento das peças e confirmação de chegada ao coletor, antes da integração do braço. Não remover funções anteriores.
- Entregas locais: Documento Mestre Ed.17 SHA-256 dea3a4710d3651130f269b60c8abab8bbf60c994f992f18d5d4cb263119b871a; GLB Ed.17 SHA-256 5a6fc744bef1dea42f3c915013e9590604d1640dcaec3fc98604ad814e271a43; HTML SHA-256 7c19909b5fc777a6277e3c29577d651fe0a52315b8049345a2e38e41520000a5; ZIP SHA-256 77ff833fc5adf10826b009fa3da2226b1acd66436173f1caf4e4dc6c6541f74a. Publicação no Studio limitada ao contrato documental.
- EN: bridge approach ramps and continuous curved tread; all original mesh nodes retained, 65 grid steps each way, 88 passing checks. No WebGL or physical locomotion certification.

## Edição 16 — exploração e auditoria geométrica do M001 (12/12/2026)
Documento Mestre: 285 páginas; as 282 anteriores são idênticas em texto e raster de baixa resolução. Studio V33, GLB M001 V05, biblioteca corporal e catálogos anteriores preservados.

- Protótipo HTML Ed.15 ampliado com malha V05 (276.570 vértices de triângulos) e B01 (3.840 vértices de triângulos), renderizador WebGL programado e alternativa funcional de mapa 2D. WebGL não ficou disponível no Chromium do ambiente; câmera e visualização 3D não homologadas.
- Grade 262 × 234, passo 0,25 u, cotas derivadas dos triângulos de terreno e tábuas do GLB, obstáculos selecionados por AABB com margem 0,23 u. Desnível máximo experimental de 0,35 u entre células. 61.308 células, 26.165 bloqueadas e 34.037 alcançáveis a partir da porta. Rota à estação: 131 passos; retorno testado. Baú bloqueado no perfil inicial. Não é colisão dinâmica nem marcha física.
- Auditoria REPROVADA da ponte: 0 das 1.300 células do tabuleiro alcançáveis no modelo atual. Investigar continuidade de apoio e aproximação, cotas e falsos positivos da discretização; preservar a curvatura aprovada. Não criar teleporte para mascarar falha.
- Posição opcional no save schema 2, movimento direcional, busca em largura, revalidação de cada passo e proximidade de 2 u para classificação no modo exploração. Modo legado e retorno gratuito de emergência preservados. As esteiras ainda usam classificação lógica.
- 38 verificações novas e 42 regressões Ed.15 aprovadas em Chromium Linux, 1366 × 768 e 390 × 844, armazenamento simulado; rotas percorridas pela transição de passo sem espera do temporizador. Separadamente, auditoria da ponte reprovada. Sem certificação WebGL, física, persistência nativa, dispositivos físicos ou instaladores.
- Referências: [Godot Navigation Meshes](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationmeshes.html), [Godot Actor Types](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_different_actor_types.html), [MDN Canvas getContext](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/getContext).
- Entregas locais: XODO_Documento_Mestre_Ed16.pdf SHA-256 bdb85af64c5fe266be7ce3426843eba71d6e14895531d19c52b5fb56d4a030b4; XODO_Prototipo_Integrado_Ed16.html SHA-256 ed71b1acc62b83242ae7bf97c1b16ca3d29aef53bbe4409680a77f07c15beea9; ZIP SHA-256 6130d3b011ce380aea7b6a6dec2d434d021ec0cb48a360c03c5de73e9e4ecc55. Atualização neste repositório do editor limitada à documentação.
- EN: incremental ground-grid exploration, 80 passing interface/regression checks; bridge connectivity audit failed. WebGL not verified, no dynamic physics certification.

## Edição 15 — integração do quarto, M001 e trabalho (12/12/2026)
Documento Mestre consolidado: 282 páginas. As 279 páginas anteriores foram preservadas por comparação de texto e renderização em baixa resolução. Studio V33, biblioteca corporal e maquete M001 V05 não modificados.

- Protótipo HTML autocontido: conserva nascimento e cuidados Ed.14, acrescenta entrada e retorno gratuitos do M001, duas vistas renderizadas da maquete, estação de trabalho, saldo e histórico compartilhados, hibernação manual e migração do save. O visualizador 3D V05 e catálogo de 413 conceitos permanecem separados no pacote.
- Ensino por associação discreta: matriz de votos cor/destino baseada em classificações corretas; dois exemplos positivos de cada cor habilitam a segunda esteira. XODÓ usa maior voto não ambíguo. Cada acerto gera uma moeda para a criatura; dois acertos pagam duas; rodada vencida é rejeitada. Consumo de energia e fome limitam trabalho. Não constitui visão ou controle motor aprendido.
- Save schema 2 e chave distinta: preserva save legado e valida indicadores, conservação de alimento e dados do trabalho. Hibernação simulada manualmente no quarto após 14 dias, sem renda offline. Sem relógio civil seguro, nem proteção contra edição deliberada de arquivo local.
- 42 verificações de interface/lógica aprovadas (21 em 1366 x 768 e 21 em 390 x 844), mais 22 testes de regressão da referência Python Ed.13. Chromium Linux; navegação HTTP bloqueada pelo ambiente; conteúdo em memória e localStorage simulado. Exportação/importação JSON verificadas, persistência nativa e dispositivos físicos não homologados.
- Próximo marco: integrar GLB de corpo e M001, colisores, movimento e coleta física; depois sensores reais do motor e políticas motoras. A interface atual é SVG e imagens renderizadas com animação ilustrativa das esteiras, não uma cena 3D jogável.
- Entregas locais: XODO_Documento_Mestre_Ed15.pdf SHA-256 4b149d2ffe055f5e6bcbe101ff8b3456790e4967eae1357254bdd618cfe07bb2; XODO_Prototipo_Integrado_Ed15.html SHA-256 e5983ee0b6185c9e801ef31d2a1e72d86be493614a7552197c7287a627b0dd94; ZIP com fontes, versões anteriores e evidências SHA-256 f4c970c8c97d17bc825c0b8b224c63de11498db1b74fd45a928a413d5dd9f5ca. Atualização no Studio apenas documental.
- EN: integrated experimental life/work prototype with free portal and return, learned color-to-bin votes, shared wallet and save migration. 64 isolated checks passed; no native persistence, physics or platform certification.

## Edição 14 — nascimento interativo (12/12/2026)
Documento Mestre: 279 páginas; 275 anteriores preservadas, verificadas por comparação de texto e renderização de baixa resolução. Studio V33, M001 V05, GLB e catálogos existentes não modificados.

- Protótipo HTML autocontido de vida, com JavaScript/SVG isométrico (não motor 3D). Ovo, carinho, nome, arraste de alimento, ingestão parcial, tempo ativo manual, eclosão única, quarto 2 × 2 com cama e porta, sem carregador; sono, despertar, digestão, limpeza, registro e exportação/importação JSON.
- Implementação paralela à referência Python/SQLite Ed.13, não sua substituição. A interface não integra hibernação, relógio de ausência, física corporal, IA nem portal M001. Limiares experimentais preservados; apresentação provisória não substitui GLB Ed.09. Persistência automática via localStorage dependente do navegador, exportação comprovada como alternativa.
- Chromium Linux: 36 verificações aprovadas (18 em 1366 × 768, 18 em 390 × 844); regressão Ed.13 22/22. Navegação file:// e HTTPS bloqueada; conteúdo carregado em memória. Arraste por mouse testado no desktop; perfil móvel testado por controles equivalentes, não toque em aparelho real. Falha de sincronização no teste de importação assíncrona corrigida. Abertura direta, persistência após reload, plataformas, tradução integral e instaladores não homologados.
- Referências: [MDN Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events), [Godot AnimationTree](https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html).
- Entrega local: XODO_Prototipo_Nascimento_Ed14.html (SHA-256 7dd294993b7870b39f168cb51455837b5c5ec40c771902ad61eec97173686b57), ZIP com código e evidências; Documento Mestre Ed.14 (SHA-256 d9dc051c2147a6300d13db5c53258320fcd72012d5d9d0236449655f7d82a9d6). Publicação neste repositório limitada ao contrato documental, preservando a separação do editor e do jogo.
- EN: interactive SVG/JS birth prototype, 36 UI checks and 22 reference regression tests passed; no certified 3D runtime or final release.

## Edição 13 — ciclo de vida e persistência (12/12/2026)
Documento Mestre: 275 páginas; 269 anteriores preservadas, verificadas por texto e renderização de baixa resolução. Studio V33, M001 V05 e biblioteca corporal Ed.09 não modificados.

- Referência lógica Python/SQLite: ovo, carinho válido, identificação do cuidador, reserva/cancelamento de alimento, ingestão parcial por alcance, eclosão única, quarto 2 × 2 com cama e porta (sem carregador), sono, digestão, resíduo, limpeza, vínculo simples e hibernação.
- Limiar experimental: 3 contatos, 40 porções de 100, 5 minutos ativos, nome válido e quarto livre. Estoque de teste de 3 alimentos; valores não são balanceamento final. Preservar catálogo de 305 alimentos em 14 famílias, sem declarar sua implementação.
- Relógios distintos: tempo ativo e ausência; 14 dias de ausência simulada ativam hibernação sem perda de perfil ou renda offline. Retorno explícito. Morte por acidente e eventual perda definitiva seguem decisões abertas.
- Transação única para estado e evento; repetição de ID/comando retorna resultado histórico sem reaplicar; conflito de ID rejeitado; falha injetada antes de commit e reabertura de banco em disco testadas. 22 casos unittest aprovados, incluindo 1.000 passos aleatórios determinísticos.
- Limites: contato, alcance, apoio e espaço são flags de bancada; nenhum motor físico, animação, jogo ou plataforma homologado. Não há inferência de personalidade, relógio civil seguro, migração ou teste de desligamento real.
- Referências: [Tamagotchi Paradise](https://tamagotchi-official.com/us/series/paradise/howto/), [Godot AnimationTree](https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html), [SQLite Atomic Commit](https://www.sqlite.org/atomiccommit.html), [Game AI Pro](https://www.gameaipro.com/).
- Arquivos entregues localmente: Documento Mestre Ed.13 SHA-256 b3b268fadfebd022813b8e82b9df89d4387c468cef72f4eb56fdd85502b3c5ae; bancada Python SHA-256 c9585a0e60e650809bb2b3887463ee608a583e23863f6c68264fb55dfcd70214; log. GitHub: registro documental, não lançamento.
- EN: experimental life-cycle state machine, partial feeding, room creation, sleep and hibernation; 22 isolated tests passed. No real physics or platform certification.

## Edição 12 — câmera e autonomia experimental (12/12/2026)
Documento Mestre: 269 páginas; 263 anteriores verificadas por texto e renderização. Studio V33, M001 V05, GLB e catálogos preservados.

- Bancada CPU de câmera perspectiva 64 × 64, raios contra caixas orientadas, oclusão por profundidade, exposição, ruído e dominante cromática; classificação a partir de pixels, sem ID do objeto. Paleta aproximada do estoque V05 (vermelho/amarelo/azul).
- 9 imagens de ensino, 450 quadros de avaliação. Primeira rodada: 49 erros sob dominante forte. Após calibração por referência cinza conhecida, repetição dos mesmos casos: 178 acertos, 272 recusas, zero erros. Não é generalização independente; fundo neutro conhecido é pressuposto da bancada.
- Controlador de necessidades: fome, fadiga, higiene, curiosidade, confiança; utilidades e vetos, prioridade para fome crítica fora do sono, ações disponíveis, serialização JSON. 16 testes finais aprovados, incluindo 10.000 passos de estado. Confiança ainda não aprende; consumo, repouso e higiene são transições abstratas, não interações físicas.
- Propostas: câmera do corpo via render target, expressões vinculadas a eventos, áudio e texto opcionais, investigação e hipóteses, acessibilidade. Sem integração com física, jogo, fala, animações ou treino neural. Pagamento continua dependente de coleta real validada.
- Referências: [Godot Viewports](https://docs.godotengine.org/en/stable/tutorials/rendering/viewports.html), [OpenCV Color spaces](https://opencv.org/color-spaces-in-opencv/), [Colour and illumination](https://pmc.ncbi.nlm.nih.gov/articles/PMC6015817/), [Game AI Pro](https://www.gameaipro.com/).
- Entregues localmente: Documento Mestre Ed.12 (SHA-256 bc96ad5785e566cb70084fb8fc61afb6f584983129414b8254e70cc78a61b039), bancada Python e logs. EN: synthetic camera and needs controller; 16 isolated tests passed, no runtime certification.

## Edição 11 — percepção e contato experimental (12/12/2026)
Documento Mestre: 263 páginas, com 258 anteriores preservadas por comparação textual e renderização. M001 V05, oito GLB Ed.09, 310 mundos do Studio e 400 cômodos não modificados.

- Barramento proposto de sensores: instante físico, ID, versão corporal, coordenadas locais, unidade, valor, validade e confiança. Separar observação do agente do estado privilegiado do validador.
- Bancada Python padrão: raio contra caixas 3D com oclusão e alcance; integração semi-implícita de esfera contra um plano estático, restituição, atrito e força; classificador supervisionado de RGB sintético normalizado com recusa de baixa luz e ambiguidade.
- 20 testes aprovados (9 geometria e sensores, 7 dinâmica simplificada, 4 aprendizagem), incluindo 1.000 raios e 300 observações de avaliação após 9 exemplos. 300/300 corretas nesse conjunto sintético. Cores amostrais vermelho/verde/azul não substituem paleta M001. Erro vertical em queda livre de 0,5 s: 0,024525 m a passo 0,01 s; 0,00613125 m a 0,0025 s.
- MuJoCo ausente; tentativa de instalação não encontrou distribuição. Não há simulação de corpos rígidos articulados, câmera real, rotação da esfera, colisões entre corpos, treino neural, integração do jogo ou homologação de plataformas.
- Próxima prioridade: câmera renderizada, solver disponível, colisores e contato, suporte B02 e validação física de percursos M001. Nenhuma moeda por mera previsão do classificador.
- Referências: [MuJoCo Computation](https://mujoco.readthedocs.io/en/stable/computation/), [Godot RayCast3D](https://docs.godotengine.org/en/stable/classes/class_raycast3d.html), [ShapeCast3D](https://docs.godotengine.org/en/stable/classes/class_shapecast3d.html).
- Arquivos locais: XODO_Documento_Mestre_Ed11.pdf (SHA-256 fd394a37fd966c21dc28623e1070a31a54019c9029d6d9824c5b7ad02a761f9d), XODO_Bancada_Sensorial_Ed11.py (SHA-256 cea3ea364771da0e57c26cee0416749a36234d961678026b48edc0f308bc9739), log de testes. Atualização documental apenas.
- EN: simplified 3D ray/plane and synthetic color reference, 20 passing tests, no certified rigid-body simulation or camera vision.

## Edição 10 — engenharia motora (12/12/2026)
Documento Mestre: 258 páginas, 252 anteriores preservadas (texto e comparação de renderização em baixa resolução). Sem alterações nos assets do Studio, nos GLB Ed.09 ou na maquete M001 V05.

- Inspeção B02: raio 0,16 u, bitola 0,64 u, soma das massas propostas 41,7649 kg. Massa e escala não calibradas. Duas rodas sem terceiro apoio declarado: avaliar apoio adicional ou equilíbrio ativo. Ombro Y e cotovelo X na convenção Z-up: o ensaio planar 2R não representa o braço espacial original.
- Referência analítica: cinemática diferencial exata para comandos constantes, margem de tração quasi-estática, colisão segmento/disco, IK planar com limites, sustentação ideal da garra, apoio estático retangular, altura balística e energia simplificada.
- Testes: 27 casos unittest aprovados, incluindo 1.000 amostras de integração e 1.000 de cinemática inversa; hashes dos oito GLB conferidos. MuJoCo/PyBullet não instalados no ambiente. Não se trata de solver 3D, simulação de contatos, treino neural, homologação do jogo ou instaladores.
- Critério futuro: cenas de contato e convergência, marcha, impulso, aterrissagem, garra espacial e avaliação dos percursos M001. Preservar ponte, baú, estoque, montanha e regras de pagamento.
- Referências: [Modern Robotics](https://modernrobotics.northwestern.edu/chapters/chapter13/), [MuJoCo Modeling](https://mujoco.readthedocs.io/en/stable/modeling.html), [MIT Underactuated Robotics](https://underactuated.mit.edu/).
- Arquivos locais entregues na conversa: XODO_Documento_Mestre_Ed10.pdf (SHA-256 cc6e590e4e9c0651e9507889c53e9fbc91e82c47fda0c928558de244dae217b8), XODO_Bancada_Motora_Ed10.py e log. Não confundir com lançamento do Studio.
- EN: analytical reference bench, 27 passing tests, 2,000 deterministic samples in two tests. No dynamic physics or platform certification.

## Edição 09 — biblioteca corporal experimental (12/12/2026)
Documento Mestre consolidado: 252 páginas. Preservadas 244 páginas da Ed.08, verificadas por texto e renderização. M001 V05 e Studio V33 não modificados.

- Oito GLB experimentais de nós rígidos: B00 ovo, B01 recém-nascido, B02 rodas + garra, B03 esteiras + garra, B04 bípede, B05 quadrúpede, B06 humanoide, B07 híbrido quadrúpede + garra. 187 nós de peças, 92 canais cinemáticos distribuídos nos oito modelos. B06 possui 43 canais; meta anterior de 79+ continua válida.
- Catálogo local JSON declara pai, pivô, offset visual, dimensões, eixo, amplitude, massa proposta e revisão do colisor. Metadados Z para cima; GLB Y para cima. Não confundir hierarquia e cinemática com simulação dinâmica ou skinning.
- 48 verificações isoladas aprovadas: estrutura, reimportação, hierarquia, hashes, correções visuais, rejeição de dados/comandos inválidos e cinemática direta. Correções: rosto duplicado no humanoide, eixo motriz independente da carcaça da esteira e enquadramento. Sem homologação física, autocolisão, percepção, animações, treino neural ou plataformas.
- Próxima etapa: validar encaixes e colisores, controladores de rodas, pernas e braço, ensaios de contato e força; preservar M001 e testar capacidades por percurso.
- Referências: [Godot BoneAttachment3D](https://docs.godotengine.org/en/stable/classes/class_boneattachment3d.html), [MuJoCo Modeling](https://mujoco.readthedocs.io/en/stable/modeling.html), [glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [Li et al. 2023](https://doi.org/10.1007/s44267-023-00006-x).
- Arquivos entregues na conversa, não neste repositório do editor: XODO_Biblioteca_Corporal_Ed09.zip (SHA-256 96aa67d7f4b836ea369348b76fd3a2e4246e185cbea056c4901c3999d1173f55) e XODO_Documento_Mestre_Ed09.pdf (SHA-256 1725709dd86f40e866e6eca13eba3703544084f2b62fc76248ef0e1b4d58a098).
- EN: eight experimental rigid-node models; 48 isolated checks passed. No game runtime, physics certification or installer. Existing editor assets and game design history preserved.

## Edição 08 — atualização de 12/12/2026
Documento Mestre consolidado: 244 páginas, preservando as 232 páginas da edição 07. Design do jogo, não release do Studio.

- Navegação: arestas direcionadas por perfil corporal, largura, altura livre, inclinação, desnível, superfície e ação. Validar retorno independentemente da ida. Um link no grafo não comprova salto ou escalada física.
- M001: preservar maquete V05 e ponte aprovada. As medidas de navegação da bancada são sintéticas, não extraídas do GLB.
- Memória: separar eventos episódicos, hipóteses semânticas, políticas motoras, mapa percebido e diário. IDs de eventos estáveis, autoria manual/autônoma, revisão do mundo e corpo.
- Léxico: observações distintas e evidências contextuais; significado confirmado contradito torna-se disputado, sem substituição silenciosa. Interface bilíngue não concede vocabulário automaticamente.
- Evolução: montar candidato, validar encaixes e envelope, preservar identidade e save, recalibrar habilidades e confirmar ou restaurar. Não liberar acesso ao baú apenas pelo nível.
- Bancada Python/SQLite e grafo sintético: 13 casos; primeira execução 12 aprovados e 1 reprovado (mudança silenciosa de significado), correção da confirmação persistente, segunda execução 13 aprovados. Não testados: visão, voz, física, IA neural, jogo completo e plataformas.
- Referências: [Soar Semantic Memory](https://soar.eecs.umich.edu/soar_manual/06_SemanticMemory/), [Smith e Yu](https://pubmed.ncbi.nlm.nih.gov/17692305/), [Godot NavigationLinks](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationlinks.html).
- EN: design-only revision; directed capability graph, persistent evidence and disputed confirmed meanings. Thirteen isolated tests passed after one initial failure was corrected. No runtime assets or executable changed.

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
