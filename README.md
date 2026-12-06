# XODÓ Studio V32 — edição PC, celular e publicação

## Abrir
- Para publicar: extraia o ZIP e publique o conteúdo da pasta, mantendo `index.html`, `css/`, `js/`, `mundos/`, `comodos/`, `miniaturas/` e `catalogo.json` na mesma estrutura. O index detecta a interface de desktop ou celular. `?layout=desktop` e `?layout=mobile` permitem forçar o layout.
- Para uso local Android: abra diretamente o HTML único em `offline/XODO_V32_Offline.html`, sem depender de fetch, internet ou CDN. Extraia antes de abrir. O navegador precisa executar JavaScript. Não abra apenas a prévia de um gerenciador de arquivos.
- `index-local.html` é uma alternativa modular com dados incorporados, mas requer acesso aos scripts relativos. O `index.html` publicado carrega os JSONs individualmente.
- Salve seus mundos em JSON antes de trocar de arquivo. O navegador pode restringir o armazenamento local em URLs content:// ou file://; exporte também os pontos de teste para garantir recuperação.

## Correções
- Renderização com buffer de profundidade por WebGL, com alternativa por CPU. Sombras projetadas no chão e luz ambiente/direcional; seleção com profundidade, não desenho do personagem por cima da parede.
- Rotação em graus e atalhos Q/E, ±90°; colisão orientada de caixas. Formas irregulares e malhas ainda usam aproximações conservadoras.
- Histórico: Ctrl+Z, Ctrl+Shift+Z/Ctrl+Y e botões sempre visíveis. Retomada de testes por cenário, forma e nível. Se uma edição bloquear o ponto salvo, volta a apoio válido.
- Seleção: Área seleciona o território inteiro; clicar no piso seleciona o terreno, clicar em peça abre Peça; seleção múltipla separada. Piso não entra na seleção múltipla de peças.
- Camadas evolutivas são regras de aparecimento por nível e capacidade, não andares nem camadas de textura. O editor mostra a geometria completa; o simulador filtra conteúdo bloqueado. Nível zero e nenhum requisito = disponível sempre. A revelação por proximidade e a câmera seguindo o personagem são opcionais, inicialmente desligadas.
- Ovo padrão 0,35 × 0,35 u, independente da área. Sem piso, busca apoio em peça sólida com espaço suficiente; se não houver apoio seguro, não inicia. Pode solicitar início sobre a peça selecionada. Cobrir o chão preserva peças manuais e ajusta as alturas ao criar o piso.
- Dicas contextuais nas principais ferramentas, ativadas por hover, foco ou seleção, sem alterar a posição dos botões.
- Gerador recorta trechos de paredes que conflitam com objetos manuais; não descarta toda a planta. Textura composta do chão não é repetida integralmente por célula; renderização CPU inclui filtragem de nível de detalhe.

## Catálogo
310 mundos, 400 cômodos, 710 miniaturas. Cada cenário possui um JSON individual. As construções foram preservadas da base anterior; não foi realizada uma nova reconstrução artística individual nesta rodada.

## Resultados
- 42 verificações de regressão em três resoluções: 42 aprovadas.
- 51 verificações adicionais de seleção, camadas, escala e apoio: 51 aprovadas.
- 300 gerações de plantas e 31.422 comparações de colisão, sem falhas no verificador geométrico.
- Teste de oclusão CPU: 0 pixels alterados com o personagem oculto atrás da parede e 340 à frente.
- Teste modular com carregamento de dois JSONs a partir dos arquivos reais, substituindo fetch por leitura local. A navegação HTTP real foi bloqueada pelo ambiente gerenciado. Não foi publicada nenhuma versão no GitHub.
- Testes de navegador em Chromium, com resoluções de 1366×768, 390×844 e 844×390. Sem teste em aparelho físico; WebGL não homologado neste ambiente (usou alternativa CPU). Não há garantia de colisões exatas para todas as malhas ou física corporal articulada.
- Scripts de reprodução em `testes/` (Python + Playwright + Chromium em `/usr/bin/chromium`, adapte o executável se necessário).
