# XODÓ — Plano diretor de engenharia de corpos N5/N6
Data: 15/12/2026. Base: catálogo N5 de 197 IDs. N6 é uma meta, não um nível implementado.
> **Revisão de produto:** aplicar mecânica detalhada somente conforme a [diretriz de complexidade evolutiva](DIRETRIZ_COMPLEXIDADE_EVOLUTIVA.md). Esteiras abstratas são válidas nos estágios iniciais; N4/N5/N6 visual não determina a complexidade funcional. Os critérios abaixo devem ser interpretados por estágio, e os módulos mecânicos detalhados são candidatos a desbloqueios posteriores.

## Objetivo
Construir uma biblioteca de corpos evolutivos utilizáveis no jogo, com aparência consistente, conexões justificadas, movimento mecanicamente plausível e custo computacional controlado. O Studio é a oficina; PLAYER fornece geometria/materiais; Studio Games fornece receitas gráficas e renderização; o XODÓ consome os ativos e controla progressão. Não substituir o catálogo aprovado sem evidência.
## Diagnóstico
N4 histórico: 111 interferências amostradas em 34 corpos. N5 posterior: 5482 peças, 900 conectores adicionados, 725 grupos; os testes de envelope e de comprimento de aresta não demonstram ausência de colisão. O reparo por pontes aproxima superfícies, mas não distingue encaixe, decoração, eixo, rolamento, volume oco ou obstáculo. O rig move partes rígidas e reposiciona a altura pela menor coordenada; isso não equivale a contato físico com o piso. A geometria visual e o colisor precisam de contratos independentes. Não comparar contagens N4 e N5 sem reproduzir o mesmo método e catálogo.
## Fases, dependências e critérios
| Fase | Trabalho | Saída e condição de avanço |
|---|---|---|
| 0 | Congelar IDs, hashes, catálogo, versões dos motores e estados aprovados; inventariar 13 famílias | Manifesto reproduzível e rollback |
| 1 | Medir interferências em repouso e movimento; separar pares rígidos e móveis; registrar profundidade, peça e pose | Relatório por corpo, nenhum par incerto tratado como aprovado |
| 2 | Contrato de montagem: unidade, eixos, pivôs, massa, centros, parentesco, juntas, limites e papéis físicos | Esquema versionado; falha explícita em dados inválidos |
| 3 | Definir contatos intencionais por par: encaixe, eixo/cubo, revestimento e sensor; projetar cavidades e folgas | Aprovação nominal e limite de contato; não ignorar por nome |
| 4 | Separar malha visual de colisores; primitivas convexas/compostas, malhas côncavas quando necessárias | Testes analíticos, pares positivos/negativos e casos degenerados |
| 5 | Detectar colisões discretas e contínuas; broad phase conservadora, narrow phase robusta, avanço conservador e tempo de impacto | Sem tunneling nos testes; resolução e tolerâncias documentadas |
| 6 | Reconstruir conexões e pivôs: minimizar conectores, limitar comprimento e espessura; preservar silhueta | Conectividade estrutural e folga em todo curso; antes/depois visual |
| 7 | Rig hierárquico, DOF e limites, IK, motores e torque; rejeitar pose inválida com retorno ao último estado seguro | Testes de ciclo, reversão, parada e simultaneidade |
| 8 | Motores por família: rodas (rolamento/atrito), esteiras (roletes, cinta e transmissão), pernas (apoio e marcha), salto (impulso), esfera (rolagem), serpente (juntas), voo (sustentação/controle), água (empuxo/arrasto), trilho (restrição), flutuação/balanço, fixo e ovo | Bancadas específicas, sem simular capacidades ausentes como reais |
| 9 | Colisões corpo-mundo, rampas, degraus, plataformas móveis, obstáculos e interação entre corpos | Sem atravessamento, contato estável e recuperação de travamento |
| 10 | Materiais PBR N5: UV, albedo, normal, roughness, metalness e canais conforme receita; conferir costuras, escala e desgaste | Capturas reais em ângulos fixos e inspeção de mapas; nenhum ganho apenas por contagem de polígonos |
| 11 | LOD por distância/tamanho de tela, cache, instancing, orçamento de VRAM, descarte e carregamento progressivo | Perfis PC/celular; p95 de frame e memória medidos no dispositivo |
| 12 | Galeria de QA: vistas 360°, cortes, sobreposição de colisores, replay de falha e comparação visual | Cada corpo inspecionável por ID e pose |
| 13 | Integração PLAYER/Studio Games: APIs versionadas, fixtures, hashes, import/export e round-trip | Mesma semântica de unidades, materiais, articulação e IDs |
| 14 | Jogo: progressão, desbloqueios, salvamentos, checkpoint e migração, sem alterar história | Testes de compatibilidade com catálogo anterior |
| 15 | Empacotamento offline/PC/mobile, dependências e manifesto; testes de abertura e instalador conforme plataforma | Artefatos compilados e testados, não apenas index |
| 16 | CI, regressão, fuzzing determinístico, dados de falhas, relatório por versão e promoção controlada | Release apenas após aprovação física, visual e funcional independente |
## Política de homologação
P0 bloqueia publicação para o jogo: atravessamento indevido, peça solta, NaN, perda de ID, regressão de save. P1: contato instável, proporção/UV, lentidão. P2: refinamentos visuais. Não liberar por porcentagem agregada: cada um dos 197 corpos precisa de evidência. Metas propostas: 100% IDs preservados, zero colisões não autorizadas em cenários cobertos, zero novos erros em regressão; 60 FPS PC e 30 FPS celular como metas a medir, não resultados. Teste discreto por amostras não é prova contínua; pares não analisados e contatos de projeto ficam pendentes. Aprendizado: registrar entrada, versão, seed, pose, falha, correção e resultado independente; não afirmar treino neural sem execução e métricas de validação.
## Primeira implementação
Bancada de diagnóstico N5 usando geometria e rig atuais, amostras bidirecionais em primitivas, filtro conservador por raio, identificação de pares com movimento relativo possível e separação de contatos em repouso e emergentes. Conectores são incluídos, não isentos automaticamente. Não altera o catálogo, a física do jogo nem a distribuição. A saída é triagem, não homologação. Repetir: node testes/auditoria-cinematica-n5.cjs.
