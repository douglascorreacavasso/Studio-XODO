# Auditoria V10 — XODÓ Studio

## Resultado
- 100.000/100.000 verificações algorítmicas na rodada final, semente 0x584f444f, dez famílias com 10.000 casos cada. Arquivo resultado.json.
- Duas regressões reais V9 → V10 reproduzidas: encaixe no fim de face e vedação incorreta por parede suspensa. Ambas corrigidas. Arquivo regressoes.json.
- Chromium em 1366×768, 390×844 e 844×390: teste isolado de recorte por Canvas, diagnóstico de indisponibilidade e largura da página. Dependências externas indisponíveis; WebGL não iniciou. Arquivo browser.json.
- Sintaxe de todos os módulos JavaScript validada pelo Node.

## Atacantes e correções aplicadas
| Área | Ataque | Correção | Verificação |
|---|---|---|---|
| Construção | Encaixe excedia última célula da face | Limite tangencial com dimensão efetiva | Fuzz e regressão |
| Volume | Recorte de caixas, contato e rotação | Contrato de AABB, tolerância, conservação de volume | Fuzz |
| Textura | Recorte esticava arte original | Recorte por janela UV em blocos não girados; recusa segura de rotacionados | Matemática UV; integração gráfica pendente |
| Malha | Pintura aplicada antes dos grupos de faces | Aplicação após preparação de materiais/UV | Revisão e sintaxe; WebGL pendente |
| Texturas | Callback atrasado altera outra face; ordem assíncrona | Token e carregamento ordenado das camadas | Revisão e sintaxe |
| Memória | Acúmulo de mapas e histórico de pincel | Descarte de mapas clonados e cache inativo; limite visível de pontos | Revisão e sintaxe |
| Líquido | Parede suspensa considerada vedação | Teste de vedação desde o nível inferior ao superior | Fuzz e regressão |
| Importação | Dados corrompidos, duplicatas, URLs, dimensões | Validação de contratos e restauração em caso de falha | Fuzz |
| Área | Dimensões inconsistentes | Cálculo de extensão necessário e proteção de edições | Fuzz |
| Edição | Movimento/escala sobre outro sólido | Transação com rollback para caixas retangulares (sobreposições antigas e dentro de grupos preservadas) | Predicado testado; integração gráfica pendente |
| Pintura | Textura antiga cobre nova cor | Remoção da textura em pintura sólida | Revisão e sintaxe |
| Salvamento | Quota excedida e nome com HTML | Tratamento de erro e escape de rótulos | Fuzz de rótulos; quota real pendente |

## Portões de qualidade pendentes
Renderização integrada Three.js em navegador com dependências, teste físico Android/iOS e computador do usuário, desempenho de mundos grandes, colisões por malhas reais, simulação física avançada. A versão não está homologada para produção. Nenhum teste físico foi simulado como aprovado.
