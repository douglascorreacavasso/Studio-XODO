# XODÓ Studio V33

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

## Oficina de corpos N4 / PLAYER
Abra [Árvore de corpos N4](corpos-n4.html) pelo cabeçalho do Studio hospedado. O núcleo de malha é uma cópia do PLAYER (blob 37f6ba8a9a7eac514f580e36aef97574cd8bff93). A oficina gera triângulos e normais por peça, conserva IDs, cores e grupos do catálogo, oferece visualização WebGL, aramado e JSON de corpo ou de peça para importação no PLAYER. São 197 corpos, 4.582 peças e 13 famílias; 975.552 triângulos no detalhe padrão e 2.668.288 no detalhado, gerados sob demanda. Teste: `node testes/corpos-n4.cjs`. A árvore é uma proposta de progressão por fase e família, não uma regra de desbloqueio homologada. N4 usa geometria suavizada e normais; normal maps texturizados, animação articulada e colisores completos ainda não foram integrados. A galeria web e a importação no PLAYER não foram testadas visualmente. As versões autocontidas e a aparência durante a simulação original não foram substituídas nesta rodada.

### Atualização N4 na simulação
Os pontos de entrada index.html e index-local.html agora carregam o catálogo e o rig N4, com seleção dos 197 corpos, modo automático por perfil e opção legada. A geometria entra no renderizador de profundidade existente, sem alterar os colisores ou a regra de desbloqueio. O LOD leve tem 409.136 triângulos somando todo o catálogo (apenas um corpo é desenhado por vez). As 725 juntas de grupo existentes recebem movimentos rígidos conforme a distância percorrida: rodas, pernas, braços e garras. Corpos sem grupos continuam estáticos; não há cinemática inversa, contato individual dos pés ou motores físicos de voo/água. Verificações computacionais: 1.576 poses e 1.707.104 vértices transformados dentro do envelope de teste, 100 passos de simulação e ligação de geometria com o renderizador em ambiente simulado. Repetir: `node testes/corpos-rig-n4.cjs`. A execução WebGL no navegador, FPS real, dispositivos móveis e recompilação dos HTML autocontidos permanecem pendentes.

### XODÓ V3 — reconstrução integral PLAYER N4
A revisão reconstrói sob demanda todos os 197 corpos originais, 4.582 peças, 13 famílias de locomoção; nenhum ID, grupo, paleta ou fase foi removido. O núcleo foi conferido com o blob oficial do PLAYER `37f6ba8a9a7eac514f580e36aef97574cd8bff93`. N4 padrão usa 24 segmentos nas formas radiais e subdivisão adicional de esferas e caixas; o detalhado usa 40 segmentos. LOD leve anterior preservado. Perfis de superfície para carcaças, metal, aderência, visores e sensores; a oficina aplica micro-relevo de normais procedural em espaço do objeto por fragmento, brilho e emissão. Isso não equivale a normal maps assados ou PBR completo. Os JSONs de corpo e peça carregam os parâmetros da superfície.
 
| Detalhe | Corpos | Peças | Triângulos |
|---|---:|---:|---:|
| Leve | 197 | 4582 | 409136 |
| N4 padrão | 197 | 4582 | 2282752 |
| N4 detalhado | 197 | 4582 | 6850560 |
 
Todos os três detalhes foram gerados e conferidos com o motor PLAYER em execução JavaScript: 591 reconstruções, topologia fechada, normais unitárias, grupos e quantidade de peças preservados. Auditoria adicional: 394 poses no detalhe padrão, 2.300.392 vértices transformados dentro do envelope; catálogo embutido e árvore iguais aos dados oficiais. Inventário por corpo: [auditoria N4 V3](fabrica_saida/auditoria-n4-v3.json). Repetir topologia: `node testes/corpos-n4.cjs`.
 
O simulador hospedado e index-local usam o detalhe padrão por default, com LOD leve e representação anterior selecionáveis. O renderizador da simulação ainda não usa o shader de micro-relevo da oficina. Não houve teste WebGL real, captura visual, medição de FPS, validação de importação no PLAYER nem recompilação dos HTML autocontidos. As estatísticas anteriores acima são históricas; não correspondem à nova densidade.
