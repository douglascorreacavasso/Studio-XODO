# XODÓ Studio V33

## Escopo do Studio / Studio scope
O Studio é o editor independente de mundos, objetos e regras do XODÓ. Prioridade: construção 3D, biblioteca, edição detalhada e exportação de dados. As bancadas de simulação são auxiliares experimentais; não constituem o jogo principal. Na branch experimental V1.0.27, a Fábrica oferece busca por ID e múltiplos termos, ordenação e origem por peça; o inspetor de autoria na aba Regras permite editar propriedades e regras em lote sem alterar geometria. Nenhum novo comportamento de jogo é exigido para editar os dados.

EN: independent world/object/rule editor, not the game itself. Simulation workshops are optional experimental aids. See `documentos/foundation-v1.md` for branch-specific development and limitations.

## Abrir
- Para publicação: envie a estrutura de pastas inteira para a hospedagem estática (por exemplo GitHub Pages), com index.html na raiz. O layout é detectado por largura e tipo de ponteiro. `?layout=desktop` ou `?layout=mobile` força a escolha.
- Para uso offline, use os HTML autocontidos entregues separadamente. No ZIP, `offline/XODO_V33_Offline.html` contém a versão automática. Não necessita de scripts externos.
- O limite de proteção do editor para dimensões quadradas é 2–1000 u. 2 × 2 é o quarto padrão; 30 × 30 é o tamanho padrão de referência dos novos mundos, não uma trava. Em territórios muito grandes, a visualização e análise de caminhos usam amostragem adaptativa. O limite anterior de 5000 peças e 500 linhas por projeto continua.

## Ferramentas
- Território: digite um lado e aplique. A ampliação preserva as dimensões dos objetos e redimensiona o piso-base; a redução que cortaria objetos, planta ou portal é rejeitada. Novo mundo vazio é uma operação separada. A área de trabalho continua quadrada.
- Regras > Trajetória programável: offsets X,Y,Z relativos à origem, um por linha. Ciclo por relógio: período por estado e tempo de transição. Embarque: dois estados, deslocamento quando o personagem está apoiado. A física bloqueia movimentos que conflitam com sólidos. Há aceleração do relógio somente para teste, no painel de simulação. Os checkpoints guardam também a posição dos mecanismos.
- Território > Visualização dos andares: corte visual acima de uma altura Y; não altera a geometria. Na simulação, a opção de ocultar andares superiores acompanha o personagem.
- Móveis > Criar móvel do zero: abre uma área isolada; use as ferramentas normais de geometria, cores, texturas e grupos; volte à aba Móveis e salve com nome, categoria, preço, finalidade e durabilidade. Edite modelos existentes e exporte/importa o catálogo JSON. Voltar ao mundo restaura o projeto anterior em memória. Não feche a página com trabalho não exportado. Armazenamento local depende do navegador; se indisponível, use exportação JSON. Há 15 modelos iniciais.
- 10 novos padrões de textura procedural, com repetição proporcional. Perfis econômicos, de conhecimento, móveis e movimento são preservados na exportação runtime.

## Catálogo
310 mundos: 10 introdutórios, 61 labirintos móveis, 75 travessias suspensas, 61 mundos de três estratos e 103 mundos de terraços. 34.390 peças. 400 cômodos V32 preservados, não redesenhados. Três mundos no topo: Labirinto vivo (v23world1), Serpente das alturas (v23world3), Cidadela subterrânea (v31island). São construções procedurais, com gramáticas repetidas e variações de tema; não são reproduções artesanais das referências. As miniaturas dos mundos são geradas a partir da geometria por projeção simplificada, não capturas da renderização em tempo real. Os três exemplos têm capturas reais em testes/.

## Verificações realizadas
- 54 verificações no Chromium (18 por resolução: 1366×768, 390×844, 844×390), rede desativada, carregamento do HTML autocontido em memória. A política do ambiente bloqueou file://; abertura direta no Android físico e hospedagem pública não foram homologadas nesta rodada.
- 310 pontos de nascimento válidos; 1.999.854 pares estáticos e 3.086.880 comparações de estados e envelopes de transição, sem interseções volumétricas encontradas na bancada. 1.220 estados de labirintos avaliados. Teste de movimento, retorno ao estado inicial e transporte da plataforma de retorno passou.
- Os testes não provam a conclusão de todos os percursos, nem IA autônoma, combate, leitura de pacotes de conhecimento ou física articulada completa. São verificações geométricas, de mecanismos e de interface. O gerador descartou 1.659 tentativas opcionais de posicionamento para prevenir sobreposições/limites; o número não representa objetos perdidos de um mundo já salvo.
- Para repetir a auditoria: `node testes/motion-bench.js`. Para repetir a interface, instale Playwright Python e Chromium e execute `python testes/teste-interface.py` (ajuste o caminho do Chromium de acordo com seu sistema). O gerador Python usa Pillow e a lista catalogo.json existente; execute em uma cópia do projeto, pois reescreve os mundos e suas miniaturas. Depois de regenerar, os HTML autocontidos também precisam ser recompilados.
