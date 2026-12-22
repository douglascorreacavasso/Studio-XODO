# Studio XODÓ: triagem de entradas por forma

Acesse **Catálogo → Triar entradas por forma**. Escolha um perfil nativo
de simulação e até seis mundos para sondar um trecho de 2,2 u com ida e
volta. O painel não abre portais, dá recompensas, muda o catálogo ou
altera a física. Pode confirmar somente o trecho inicial feito pelo
runtime determinístico do editor. Altura indica o percurso curto medido,
não a dificuldade do mapa nem alcance da saída.

- Entrada ausente ou bloqueada causa abstenção; spawn alternativo não
  é aceito como entrada confirmada.
- Objetos respeitam as camadas selecionadas por nível e capacidade;
  simulação usa as APIs nativas de colisão, movimento, apoio e saúde.
- O reprodutor testa até quatro direções, inclusa a volta com apoio e
  saúde intacta. Não certifica missões, saltos, terrenos sobrenaturais,
  física do jogo XOD-, progressão ou 197 corpos catalogados.
- A memória experimental guarda contagens suavizadas por perfil, folga
  e degrau. Opcional no nível 16; desempata sondas com mesma cobertura
  da pré-checagem geométrica. Sem apoio, volta à ordem geométrica.
  Mundos já medidos no ajuste executam sem ajuda da memória.

## Prova reproduzível

node testes/world-readiness.cjs --write

Seis temas/mundos reais para ajuste, seis temas/mundos diferentes para
teste, cada um com três perfis. O baseline forte é a ordem geométrica
nativa sem memória; o teste físico de confirmação é o mesmo nos dois.
Resultado: **18/18 trechos confirmados**, com **18 sondas** no baseline
e **18 sondas** no experimental. Nesta amostra o primeiro candidato
geométrico já funcionou, logo **não houve ganho de eficiência**.
Controle sem portal: abstenção sem sonda. O modelo permanece optativo.
Os resultados e o modelo derivado foram salvos sem alterar mundos.
