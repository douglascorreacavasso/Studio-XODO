# XODÓ Studio V12 — catálogo construído e bancada adicional

## Base e escopo
A V11 foi copiada, preservando editor, câmera, pintura, efeitos, recorte e bibliotecas. Os nomes, IDs, 60 temas, cinco variantes, 20 tipos, 20 estilos e dimensões dos cômodos foram recuperados do caderno XODO_Revise_e_Feedback_V3.html. A fonte extraída está em catalogo/fonte.json. A geração está em catalogo/gerar.py, reutilizável localmente com essa fonte. A geometria nova é uma interpretação modular das especificações, não uma reconstrução fiel de todas as imagens de referência.

## Entrega
- 700 construções: 300 mundos e 400 cômodos; 39.780 peças, 16 a 170 por construção.
- 700 assinaturas geométricas distintas; 35 pacotes locais, 700 miniaturas de geometria.
- Mundos com 15 × 15 unidades, quatro setores temáticos, rota central em cruz, entrada e retorno decorativos; cinco variantes com módulos e posições diferentes.
- Cômodos com fundação, paredes nomeadas, quatro conjuntos e circulação aberta. Fundação elevada quando prevista na fonte.
- Cada entrada possui descrição, montagem, objetivo, tipo, dimensão e contagem de peças. Os desafios são metadados de projeto, não mecânicas implementadas.

## Ataques e correções
1. Interferências nos modelos de engrenagens: substituição por dentes cardinais com contato tangencial e sem interpenetração das caixas.
2. Escada de piscina cruzando volume líquido: realocação para o exterior do recipiente; volume de água separado dos sólidos.
3. Prismas da V11 ausentes da lista de tipos aceitos: adição de tipos ao validador e integração à cadeia de geometria/UV existente, evitando substituição externa do construtor.
4. Repetição de IDs na biblioteca de texturas e gravação acima da quota: deduplicação e tratamento de falha; limite de resolução para importação via URL. Importações ainda dependem de permissões CORS.
5. Descrições e geometrias poderiam divergir: índice derivado da mesma geração dos projetos e validado com a fonte.
6. Catálogo grande poderia ocupar a memória: paginação de 12 entradas, cache de três pacotes, miniaturas pequenas; carregamento do projeto ao solicitar.
7. Atualização PWA: chave de cache V12 e novos módulos no shell.

## Rodada final
100.000 verificações adicionais, semente 0x1204a6b3, 10 famílias × 10.000, 0 falhas. Auditoria exaustiva independente: 700 projetos validados, 1.634.170 comparações AABB de pares de peças, zero sobreposições volumétricas detectadas. AABB não prova física ou jogabilidade, e testes de UV são matemáticos. Os resultados não equivalem a 100 mil edições independentes nem a 100 mil sessões gráficas.

## Interface
Chromium com viewport de 1366 × 768, 390 × 844 e 844 × 390: pesquisa, filtragem, paginação, conteúdo das miniaturas, carregamento dos dados e download JSON testados, sem erros na interface de catálogo e sem transbordamento horizontal. A navegação file:// foi bloqueada pelo administrador; o harness incorporou os módulos e forneceu os mesmos bytes locais dos pacotes e miniaturas. Não comprova navegação local ou WebGL integrado.

## Pendências
Renderização 3D integrada, física completa, missões e portais reais, integração com o jogo, desempenho em aparelhos físicos e verificação visual individual em GPU de todos os modelos não homologados. O projeto entregue não foi gravado na unidade E: do usuário. Preservar os arquivos anteriores.
