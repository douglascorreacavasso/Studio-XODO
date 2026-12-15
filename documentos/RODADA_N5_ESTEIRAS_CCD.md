# XODÓ — Rodada N5: esteiras e colisão rotativa
Data: 15/12/2026. Base do catálogo: blob 81367fafc24d8f418d731b8263acdd4473bb7ea7.
## Esteiras
Os 15 corpos continham 30 caixas sólidas com 150 discos externos. Criado módulo experimental de cinta fechada oca, com perfil de estádio extrudado, duas rodas de extremidade e três roletes de apoio por lado, fase periódica e comando diferencial. As dimensões originais foram usadas como referência. 30 cintas, 150 rodas/roletes, 12.000 triângulos de cinta, 8.085 verificações aprovadas (topologia, volume, folgas, espaçamento e fase). Os roletes e rodas usam o gerador existente. Não é transmissão dinâmica com força/atrito.
Integração em repouso: 434 pares cinta-corpo, bloco sólido original 40 sinalizações, cinta inicial 34; seis pares agravados acima da tolerância e 60 pares rolete-corpo após especialização. Pesquisa de posicionamento simétrico: 179 configurações, passo 0,01 u, limite de aumento da largura de 25% e deslocamento de 0,12 u por lado. 14/15 corpos sem interferência amostrada cinta/roletes contra demais peças em repouso, um pendente (m_esteiras_torso, quatro pares). Comparação com zero deslocamento: 34 -> 4 pares cinta, 60 -> 0 rolete. A largura dos 14 candidatos cresce 8,7%–13,6%; precisa de avaliação visual e funcional. Não foram instalados eixos, mancais, suportes ou cavidades de montagem: afastar os módulos não garante conectividade. Nenhum candidato foi promovido.
## CCD de rotação
Núcleo de proxies esféricos com limite Lipschitz para rotação linear e sinusoidal em eixo fixo. Distingue CLEAR, PROXY_CONTACT e UNRESOLVED. 382.810 verificações aprovadas, incluindo 382.764 amostras de conferência para casos CLEAR e 800 casos pseudoaleatórios determinísticos. Em catálogo: 86.943 pares, 20.059 excluídos por transformação rígida equivalente, 4.824 excluídos por hierarquia/traslação não coberta, 62.060 testados no ciclo nominal de baixo detalhe com ganho fixo. 55.756 CLEAR, 6.304 PROXY_CONTACT, zero UNRESOLVED. CLEAR significa separação dos volumes envolventes naquele ciclo; PROXY_CONTACT não prova colisão da malha. Não é certificação contínua do catálogo inteiro.
## Interface
Bancada esteiras-qa.html vinculada à galeria N5. Mostra seção lateral, fase, rodas, roletes, velocidade, giro, pausa e indicadores. Teste em DOM/canvas simulado: 90 quadros, 15 corpos, ambos os lados, três velocidades; dados e comandos de desenho finitos. Não houve execução em navegador real, WebGL, renderização PBR das novas esteiras ou teste no jogo.
## Reproduzir
```sh
node testes/esteiras-mecanicas.cjs
node testes/esteiras-integracao.cjs
node testes/esteiras-otimizar-montagem.cjs
node testes/rotation-ccd.cjs
node testes/ccd-catalogo-n5.cjs
```
As bancadas foram executadas com os módulos reais recuperados do GitHub em JavaScript. O catálogo ativo continua inalterado; a barreira de homologação permanece fechada. Próximas dependências: eixos com furos/folgas, suportes rígidos, CCD hierárquico e narrow phase para proxies sobrepostos, ajuste anatômico do torso, integração no simulador, testes visuais e distribuição. Sem treinamento neural, atualização offline ou instalação nesta rodada.