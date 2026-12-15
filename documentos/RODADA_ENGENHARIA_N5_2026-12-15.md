# Rodada de engenharia N5 — 15/12/2026
Base congelada: blob 81367fafc24d8f418d731b8263acdd4473bb7ea7 do catálogo ativo (197 corpos, 5482 peças). Nenhum ID ou catálogo ativo foi substituído.
## Entregas
- Triagem integral em repouso: 86.943 pares, 14.659 candidatos narrow phase, 6.960 pares sinalizados. União com a auditoria de movimento: 7.126 pares únicos, todos pendentes de avaliação. Classificação heurística: 4.991 montagem rígida, 888 candidatos a contato de pivô, 653 outros contatos, 428 juntas independentes, 166 emergentes. Não equivale a número de defeitos confirmados, nem autoriza contatos.
- Octópodes: causa concreta de 44 pares de joelhos coincidentes em 11 modelos. Foram testados 3 fatores de correção por corpo, 33 variantes. 9 candidatos separados, 2 rejeitados por novos pares. Nos 9, comparação em grade de 37 poses: 466 -> 170 pares sinalizados; entre pernas independentes, 324 -> 36; zero novos pares únicos amostrados. Pares emergentes 44 -> 72: alguns pares antes presentes em repouso passam a aparecer só no movimento; não declarar melhora cinemática integral. Conectividade/pivôs preservados. Malhas N5 padrão reconstruídas: 377 peças, 233.472 triângulos. Candidatos não homologados.
- Limites cinemáticos: 43 corpos, 172 variantes, 14 candidatos. Em segunda grade temporal: 77 -> 28 emergentes, 257 -> 208 pares totais, zero novos pares e zero profundidades amostradas agravadas acima de 0,003. Redução de amplitude de 25–50%; funcionalidade e alcance não homologados. Não combinar automaticamente os dois conjuntos de candidatos.
- Núcleos físicos experimentais: CCD analítico de esferas/AABB com translação linear, IK planar de dois segmentos, polígono de suporte estático e tração diferencial. 2.062 testes aprovados (incluindo 2.000 trajetórias geradas). Não cobre corpos rotativos, colisão contínua articulada, dinâmica ou contato completo.
- Galeria N5: botão de comparação dos nove candidatos, marcação experimental nas exportações, bloqueio de uso na simulação, links para evidências. Código JS analisado sintaticamente; navegador/WebGL e dispositivos não testados. A interface usa o renderizador N5 existente.
## Repetição
```sh
node testes/triagem-contatos-n5.cjs
node testes/limites-cinematicos-n5.cjs
node testes/octopodes-candidatos.cjs
node testes/physics-kernels.cjs
node testes/gate-corpos-n5.cjs --self-test
```
O teste de reprodução dos octópodes foi adicionado após executar as comparações originais; o comando completo ainda requer execução Node local. As bancadas foram executadas em ambiente JavaScript com módulos reais do GitHub. Não houve renderização visual, execução no jogo, aprendizagem neural, atualização dos binários/offline ou homologação de distribuição.
## Próxima dependência técnica
Definir semântica explícita de cada par mecânico, colisores com cavidades, folgas e limites; distinguir rotação contínua articulada de CCD linear. As nove geometrias e catorze limites são experimentos independentes, não substituição aprovada. A barreira permanece fechada.