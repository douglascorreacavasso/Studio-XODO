# XODÓ — revisão N4 (197 corpos)

**Textura:** PLAYER gera mapas nativos albedo, height e normal em 1024×1024; Studio Games fornece a receita nível 4 e a projeção UV, com seu shader diffuse+normal portado para CPU. As imagens SVG contêm pixels PNG de uma renderização real 320×320, não imagens conceituais. A malha é produzida pelo pipeline anterior (detalhe 2). O uso de concreto é apenas o perfil procedural de microvariação da casca, com intensidade reduzida; metal e grip usam perfis distintos. Não se declara PBR N5.

**Física:** 197/197 candidatos conectados no grafo de amostragem. 30 conjuntos de esteiras realinhados; 40→0 interferências amostradas envolvendo esteiras em repouso. Após separar as trajetórias de pernas e corrigir poses rígidas de braços em 16 corpos, ainda há 111 interferências amostradas entre partições articuladas em 34 corpos; não foram removidas à força. O teste usa malhas de amostragem, descarta interseções próximas aos pivôs de montagem e eixos intencionais; não certifica malhas sólidas, colisões em movimento, nem o funcionamento mecânico de esteiras (a representação ainda é sólida). Não se deve promover estes candidatos ao jogo antes de homologação. Catálogo original intacto.

As 15 texturas PNG nativas de 1024×1024 estão em [texturas/](texturas/). As [10 pranchas PNG](pranchas/) cobrem todos os 197 IDs, numerados conforme a tabela; verde significa nenhum conflito nos pares amostrados, laranja significa pendência (não certifica física dinâmica).

Abra [galeria](index.html) localmente no navegador depois de baixar o repositório. [Auditoria](auditoria.json) · [Materiais](materiais.json). Cada ID tem um JSON em corpos/ e uma imagem em imagens/.

| # | Corpo | Imagem | Modelo | Interferências em repouso |
|---:|---|---|---|---:|
| 1 | Ovo sensorial | [Ver imagem](imagens/c_ovo_0.svg) | [JSON](corpos/c_ovo_0.json) | 0 |
| 2 | Ovo sensorial (var. 2) | [Ver imagem](imagens/c_ovo_1.svg) | [JSON](corpos/c_ovo_1.json) | 0 |
| 3 | Ovo sensorial (var. 3) | [Ver imagem](imagens/c_ovo_2.svg) | [JSON](corpos/c_ovo_2.json) | 0 |
| 4 | Ovo sensorial (var. 4) | [Ver imagem](imagens/c_ovo_3.svg) | [JSON](corpos/c_ovo_3.json) | 0 |
| 5 | Corpo oscilante | [Ver imagem](imagens/c_oscilante_0.svg) | [JSON](corpos/c_oscilante_0.json) | 0 |
| 6 | Corpo oscilante (var. 2) | [Ver imagem](imagens/c_oscilante_1.svg) | [JSON](corpos/c_oscilante_1.json) | 0 |
| 7 | Duas rodas | [Ver imagem](imagens/c_duas_rodas_0.svg) | [JSON](corpos/c_duas_rodas_0.json) | 0 |
| 8 | Duas rodas (var. 2) | [Ver imagem](imagens/c_duas_rodas_1.svg) | [JSON](corpos/c_duas_rodas_1.json) | 8 |
| 9 | Duas rodas (var. 3) | [Ver imagem](imagens/c_duas_rodas_2.svg) | [JSON](corpos/c_duas_rodas_2.json) | 0 |
| 10 | Duas rodas (var. 4) | [Ver imagem](imagens/c_duas_rodas_3.svg) | [JSON](corpos/c_duas_rodas_3.json) | 0 |
| 11 | Quatro rodas | [Ver imagem](imagens/c_quatro_rodas_0.svg) | [JSON](corpos/c_quatro_rodas_0.json) | 0 |
| 12 | Quatro rodas (var. 2) | [Ver imagem](imagens/c_quatro_rodas_1.svg) | [JSON](corpos/c_quatro_rodas_1.json) | 0 |
| 13 | Quatro rodas (var. 3) | [Ver imagem](imagens/c_quatro_rodas_2.svg) | [JSON](corpos/c_quatro_rodas_2.json) | 0 |
| 14 | Seis rodas (rover) | [Ver imagem](imagens/c_seis_rodas_0.svg) | [JSON](corpos/c_seis_rodas_0.json) | 2 |
| 15 | Seis rodas (rover) (var. 2) | [Ver imagem](imagens/c_seis_rodas_1.svg) | [JSON](corpos/c_seis_rodas_1.json) | 2 |
| 16 | Esteiras | [Ver imagem](imagens/c_esteiras_0.svg) | [JSON](corpos/c_esteiras_0.json) | 0 |
| 17 | Esteiras (var. 2) | [Ver imagem](imagens/c_esteiras_1.svg) | [JSON](corpos/c_esteiras_1.json) | 0 |
| 18 | Esteira com garra | [Ver imagem](imagens/c_esteira_garra_0.svg) | [JSON](corpos/c_esteira_garra_0.json) | 7 |
| 19 | Braços e rodas | [Ver imagem](imagens/c_bracos_rodas_0.svg) | [JSON](corpos/c_bracos_rodas_0.json) | 6 |
| 20 | Braços e rodas (var. 2) | [Ver imagem](imagens/c_bracos_rodas_1.svg) | [JSON](corpos/c_bracos_rodas_1.json) | 6 |
| 21 | Braços de garra | [Ver imagem](imagens/c_bracos_garras_0.svg) | [JSON](corpos/c_bracos_garras_0.json) | 2 |
| 22 | Braços articulados | [Ver imagem](imagens/c_bracos_articulados_0.svg) | [JSON](corpos/c_bracos_articulados_0.json) | 0 |
| 23 | Pernas simples | [Ver imagem](imagens/c_pernas_simples_0.svg) | [JSON](corpos/c_pernas_simples_0.json) | 0 |
| 24 | Pernas simples (var. 2) | [Ver imagem](imagens/c_pernas_simples_1.svg) | [JSON](corpos/c_pernas_simples_1.json) | 0 |
| 25 | Pernas simples (var. 3) | [Ver imagem](imagens/c_pernas_simples_2.svg) | [JSON](corpos/c_pernas_simples_2.json) | 0 |
| 26 | Quatro pernas | [Ver imagem](imagens/c_quatro_pernas_0.svg) | [JSON](corpos/c_quatro_pernas_0.json) | 0 |
| 27 | Quatro pernas (var. 2) | [Ver imagem](imagens/c_quatro_pernas_1.svg) | [JSON](corpos/c_quatro_pernas_1.json) | 0 |
| 28 | Quatro pernas (var. 3) | [Ver imagem](imagens/c_quatro_pernas_2.svg) | [JSON](corpos/c_quatro_pernas_2.json) | 0 |
| 29 | Seis pernas | [Ver imagem](imagens/c_seis_pernas_0.svg) | [JSON](corpos/c_seis_pernas_0.json) | 0 |
| 30 | Oito pernas (aranha) | [Ver imagem](imagens/c_oito_pernas_0.svg) | [JSON](corpos/c_oito_pernas_0.json) | 0 |
| 31 | Tripé | [Ver imagem](imagens/c_tripe_0.svg) | [JSON](corpos/c_tripe_0.json) | 0 |
| 32 | Humanoide inicial | [Ver imagem](imagens/c_humanoide_inicial_0.svg) | [JSON](corpos/c_humanoide_inicial_0.json) | 0 |
| 33 | Humanoide inicial (var. 2) | [Ver imagem](imagens/c_humanoide_inicial_1.svg) | [JSON](corpos/c_humanoide_inicial_1.json) | 0 |
| 34 | Humanoide completo | [Ver imagem](imagens/c_humanoide_completo_0.svg) | [JSON](corpos/c_humanoide_completo_0.json) | 2 |
| 35 | Humanoide completo (var. 2) | [Ver imagem](imagens/c_humanoide_completo_1.svg) | [JSON](corpos/c_humanoide_completo_1.json) | 2 |
| 36 | Humanoide completo (var. 3) | [Ver imagem](imagens/c_humanoide_completo_2.svg) | [JSON](corpos/c_humanoide_completo_2.json) | 2 |
| 37 | Humanoide completo (var. 4) | [Ver imagem](imagens/c_humanoide_completo_3.svg) | [JSON](corpos/c_humanoide_completo_3.json) | 2 |
| 38 | Manipulador múltiplo | [Ver imagem](imagens/c_multi_manipulador_0.svg) | [JSON](corpos/c_multi_manipulador_0.json) | 2 |
| 39 | Manipulador múltiplo (var. 2) | [Ver imagem](imagens/c_multi_manipulador_1.svg) | [JSON](corpos/c_multi_manipulador_1.json) | 1 |
| 40 | Manipulador múltiplo (var. 3) | [Ver imagem](imagens/c_multi_manipulador_2.svg) | [JSON](corpos/c_multi_manipulador_2.json) | 1 |
| 41 | Híbrido centauro | [Ver imagem](imagens/c_hibrido_0.svg) | [JSON](corpos/c_hibrido_0.json) | 0 |
| 42 | Híbrido centauro (var. 2) | [Ver imagem](imagens/c_hibrido_1.svg) | [JSON](corpos/c_hibrido_1.json) | 0 |
| 43 | Mecha pesado | [Ver imagem](imagens/c_mecha_0.svg) | [JSON](corpos/c_mecha_0.json) | 8 |
| 44 | Mecha pesado (var. 2) | [Ver imagem](imagens/c_mecha_1.svg) | [JSON](corpos/c_mecha_1.json) | 8 |
| 45 | Mecha pesado (var. 3) | [Ver imagem](imagens/c_mecha_2.svg) | [JSON](corpos/c_mecha_2.json) | 8 |
| 46 | Caranguejo | [Ver imagem](imagens/c_garras_caranguejo_0.svg) | [JSON](corpos/c_garras_caranguejo_0.json) | 0 |
| 47 | Bola rolante | [Ver imagem](imagens/c_bola_rolante_0.svg) | [JSON](corpos/c_bola_rolante_0.json) | 0 |
| 48 | Cubo saltador | [Ver imagem](imagens/c_cubo_saltador_0.svg) | [JSON](corpos/c_cubo_saltador_0.json) | 0 |
| 49 | Drone | [Ver imagem](imagens/c_drone_0.svg) | [JSON](corpos/c_drone_0.json) | 0 |
| 50 | Drone (var. 2) | [Ver imagem](imagens/c_drone_1.svg) | [JSON](corpos/c_drone_1.json) | 0 |
| 51 | Drone (var. 3) | [Ver imagem](imagens/c_drone_2.svg) | [JSON](corpos/c_drone_2.json) | 0 |
| 52 | Disco flutuante | [Ver imagem](imagens/c_disco_0.svg) | [JSON](corpos/c_disco_0.json) | 0 |
| 53 | Lagarta | [Ver imagem](imagens/c_lagarta_0.svg) | [JSON](corpos/c_lagarta_0.json) | 0 |
| 54 | Lagarta (var. 2) | [Ver imagem](imagens/c_lagarta_1.svg) | [JSON](corpos/c_lagarta_1.json) | 0 |
| 55 | Cobra | [Ver imagem](imagens/c_cobra_0.svg) | [JSON](corpos/c_cobra_0.json) | 0 |
| 56 | Cobra (var. 2) | [Ver imagem](imagens/c_cobra_1.svg) | [JSON](corpos/c_cobra_1.json) | 0 |
| 57 | Polvo | [Ver imagem](imagens/c_polvo_0.svg) | [JSON](corpos/c_polvo_0.json) | 0 |
| 58 | Polvo (var. 2) | [Ver imagem](imagens/c_polvo_1.svg) | [JSON](corpos/c_polvo_1.json) | 0 |
| 59 | Polvo (var. 3) | [Ver imagem](imagens/c_polvo_2.svg) | [JSON](corpos/c_polvo_2.json) | 0 |
| 60 | Tartaruga | [Ver imagem](imagens/c_tartaruga_0.svg) | [JSON](corpos/c_tartaruga_0.json) | 0 |
| 61 | Pássaro | [Ver imagem](imagens/c_passaro_0.svg) | [JSON](corpos/c_passaro_0.json) | 0 |
| 62 | Guindaste | [Ver imagem](imagens/c_guindaste_0.svg) | [JSON](corpos/c_guindaste_0.json) | 0 |
| 63 | Escavadeira | [Ver imagem](imagens/c_escavadeira_0.svg) | [JSON](corpos/c_escavadeira_0.json) | 0 |
| 64 | Empilhadeira | [Ver imagem](imagens/c_empilhadeira_0.svg) | [JSON](corpos/c_empilhadeira_0.json) | 6 |
| 65 | Pogo saltador | [Ver imagem](imagens/c_pogo_0.svg) | [JSON](corpos/c_pogo_0.json) | 0 |
| 66 | Lancha | [Ver imagem](imagens/c_lancha_0.svg) | [JSON](corpos/c_lancha_0.json) | 0 |
| 67 | Peixe | [Ver imagem](imagens/c_peixe_0.svg) | [JSON](corpos/c_peixe_0.json) | 0 |
| 68 | Libélula | [Ver imagem](imagens/c_libelula_0.svg) | [JSON](corpos/c_libelula_0.json) | 0 |
| 69 | Cabeça flutuante | [Ver imagem](imagens/c_cabeca_flutuante_0.svg) | [JSON](corpos/c_cabeca_flutuante_0.json) | 0 |
| 70 | Totem de módulos | [Ver imagem](imagens/c_totem_0.svg) | [JSON](corpos/c_totem_0.json) | 0 |
| 71 | Totem de módulos (var. 2) | [Ver imagem](imagens/c_totem_1.svg) | [JSON](corpos/c_totem_1.json) | 0 |
| 72 | Totem de módulos (var. 3) | [Ver imagem](imagens/c_totem_2.svg) | [JSON](corpos/c_totem_2.json) | 0 |
| 73 | Aranha-esfera | [Ver imagem](imagens/c_aranha_esfera_0.svg) | [JSON](corpos/c_aranha_esfera_0.json) | 4 |
| 74 | Escorpião | [Ver imagem](imagens/c_escorpiao_0.svg) | [JSON](corpos/c_escorpiao_0.json) | 0 |
| 75 | Corpo de blocos | [Ver imagem](imagens/c_blocos_0.svg) | [JSON](corpos/c_blocos_0.json) | 0 |
| 76 | Guincho | [Ver imagem](imagens/c_guincho_0.svg) | [JSON](corpos/c_guincho_0.json) | 2 |
| 77 | Gato robô | [Ver imagem](imagens/c_gato_0.svg) | [JSON](corpos/c_gato_0.json) | 0 |
| 78 | Tatu | [Ver imagem](imagens/c_tatu_0.svg) | [JSON](corpos/c_tatu_0.json) | 0 |
| 79 | Defensor com escudo | [Ver imagem](imagens/c_escudo_0.svg) | [JSON](corpos/c_escudo_0.json) | 2 |
| 80 | Bot-bancada | [Ver imagem](imagens/c_bancada_0.svg) | [JSON](corpos/c_bancada_0.json) | 0 |
| 81 | Duas rodas + Cabeça | [Ver imagem](imagens/m_rodas2_cabeca.svg) | [JSON](corpos/m_rodas2_cabeca.json) | 2 |
| 82 | Duas rodas + Garra | [Ver imagem](imagens/m_rodas2_garra.svg) | [JSON](corpos/m_rodas2_garra.json) | 2 |
| 83 | Duas rodas + Braços | [Ver imagem](imagens/m_rodas2_bracos.svg) | [JSON](corpos/m_rodas2_bracos.json) | 2 |
| 84 | Duas rodas + Duas garras | [Ver imagem](imagens/m_rodas2_garras2.svg) | [JSON](corpos/m_rodas2_garras2.json) | 2 |
| 85 | Duas rodas + Torso | [Ver imagem](imagens/m_rodas2_torso.svg) | [JSON](corpos/m_rodas2_torso.json) | 2 |
| 86 | Duas rodas + Canhões | [Ver imagem](imagens/m_rodas2_canhao.svg) | [JSON](corpos/m_rodas2_canhao.json) | 2 |
| 87 | Duas rodas + Asas | [Ver imagem](imagens/m_rodas2_asas.svg) | [JSON](corpos/m_rodas2_asas.json) | 2 |
| 88 | Duas rodas + Olho sensor | [Ver imagem](imagens/m_rodas2_sensor.svg) | [JSON](corpos/m_rodas2_sensor.json) | 2 |
| 89 | Quatro rodas + Cabeça | [Ver imagem](imagens/m_rodas4_cabeca.svg) | [JSON](corpos/m_rodas4_cabeca.json) | 0 |
| 90 | Quatro rodas + Garra | [Ver imagem](imagens/m_rodas4_garra.svg) | [JSON](corpos/m_rodas4_garra.json) | 0 |
| 91 | Quatro rodas + Braços | [Ver imagem](imagens/m_rodas4_bracos.svg) | [JSON](corpos/m_rodas4_bracos.json) | 0 |
| 92 | Quatro rodas + Duas garras | [Ver imagem](imagens/m_rodas4_garras2.svg) | [JSON](corpos/m_rodas4_garras2.json) | 0 |
| 93 | Quatro rodas + Torso | [Ver imagem](imagens/m_rodas4_torso.svg) | [JSON](corpos/m_rodas4_torso.json) | 0 |
| 94 | Quatro rodas + Multibraços | [Ver imagem](imagens/m_rodas4_multi.svg) | [JSON](corpos/m_rodas4_multi.json) | 0 |
| 95 | Quatro rodas + Canhões | [Ver imagem](imagens/m_rodas4_canhao.svg) | [JSON](corpos/m_rodas4_canhao.json) | 0 |
| 96 | Quatro rodas + Guindaste | [Ver imagem](imagens/m_rodas4_guindaste.svg) | [JSON](corpos/m_rodas4_guindaste.json) | 0 |
| 97 | Quatro rodas + Asas | [Ver imagem](imagens/m_rodas4_asas.svg) | [JSON](corpos/m_rodas4_asas.json) | 0 |
| 98 | Quatro rodas + Olho sensor | [Ver imagem](imagens/m_rodas4_sensor.svg) | [JSON](corpos/m_rodas4_sensor.json) | 0 |
| 99 | Seis rodas + Cabeça | [Ver imagem](imagens/m_rodas6_cabeca.svg) | [JSON](corpos/m_rodas6_cabeca.json) | 0 |
| 100 | Seis rodas + Garra | [Ver imagem](imagens/m_rodas6_garra.svg) | [JSON](corpos/m_rodas6_garra.json) | 1 |
| 101 | Seis rodas + Braços | [Ver imagem](imagens/m_rodas6_bracos.svg) | [JSON](corpos/m_rodas6_bracos.json) | 0 |
| 102 | Seis rodas + Duas garras | [Ver imagem](imagens/m_rodas6_garras2.svg) | [JSON](corpos/m_rodas6_garras2.json) | 0 |
| 103 | Seis rodas + Torso | [Ver imagem](imagens/m_rodas6_torso.svg) | [JSON](corpos/m_rodas6_torso.json) | 0 |
| 104 | Seis rodas + Multibraços | [Ver imagem](imagens/m_rodas6_multi.svg) | [JSON](corpos/m_rodas6_multi.json) | 0 |
| 105 | Seis rodas + Canhões | [Ver imagem](imagens/m_rodas6_canhao.svg) | [JSON](corpos/m_rodas6_canhao.json) | 0 |
| 106 | Seis rodas + Guindaste | [Ver imagem](imagens/m_rodas6_guindaste.svg) | [JSON](corpos/m_rodas6_guindaste.json) | 0 |
| 107 | Seis rodas + Asas | [Ver imagem](imagens/m_rodas6_asas.svg) | [JSON](corpos/m_rodas6_asas.json) | 0 |
| 108 | Seis rodas + Olho sensor | [Ver imagem](imagens/m_rodas6_sensor.svg) | [JSON](corpos/m_rodas6_sensor.json) | 0 |
| 109 | Esteiras + Cabeça | [Ver imagem](imagens/m_esteiras_cabeca.svg) | [JSON](corpos/m_esteiras_cabeca.json) | 0 |
| 110 | Esteiras + Garra | [Ver imagem](imagens/m_esteiras_garra.svg) | [JSON](corpos/m_esteiras_garra.json) | 0 |
| 111 | Esteiras + Braços | [Ver imagem](imagens/m_esteiras_bracos.svg) | [JSON](corpos/m_esteiras_bracos.json) | 0 |
| 112 | Esteiras + Duas garras | [Ver imagem](imagens/m_esteiras_garras2.svg) | [JSON](corpos/m_esteiras_garras2.json) | 0 |
| 113 | Esteiras + Torso | [Ver imagem](imagens/m_esteiras_torso.svg) | [JSON](corpos/m_esteiras_torso.json) | 2 |
| 114 | Esteiras + Multibraços | [Ver imagem](imagens/m_esteiras_multi.svg) | [JSON](corpos/m_esteiras_multi.json) | 0 |
| 115 | Esteiras + Canhões | [Ver imagem](imagens/m_esteiras_canhao.svg) | [JSON](corpos/m_esteiras_canhao.json) | 0 |
| 116 | Esteiras + Guindaste | [Ver imagem](imagens/m_esteiras_guindaste.svg) | [JSON](corpos/m_esteiras_guindaste.json) | 0 |
| 117 | Esteiras + Asas | [Ver imagem](imagens/m_esteiras_asas.svg) | [JSON](corpos/m_esteiras_asas.json) | 0 |
| 118 | Esteiras + Olho sensor | [Ver imagem](imagens/m_esteiras_sensor.svg) | [JSON](corpos/m_esteiras_sensor.json) | 0 |
| 119 | Duas pernas + Cabeça | [Ver imagem](imagens/m_pernas2_cabeca.svg) | [JSON](corpos/m_pernas2_cabeca.json) | 0 |
| 120 | Duas pernas + Garra | [Ver imagem](imagens/m_pernas2_garra.svg) | [JSON](corpos/m_pernas2_garra.json) | 0 |
| 121 | Duas pernas + Braços | [Ver imagem](imagens/m_pernas2_bracos.svg) | [JSON](corpos/m_pernas2_bracos.json) | 0 |
| 122 | Duas pernas + Duas garras | [Ver imagem](imagens/m_pernas2_garras2.svg) | [JSON](corpos/m_pernas2_garras2.json) | 0 |
| 123 | Duas pernas + Torso | [Ver imagem](imagens/m_pernas2_torso.svg) | [JSON](corpos/m_pernas2_torso.json) | 0 |
| 124 | Duas pernas + Multibraços | [Ver imagem](imagens/m_pernas2_multi.svg) | [JSON](corpos/m_pernas2_multi.json) | 0 |
| 125 | Duas pernas + Canhões | [Ver imagem](imagens/m_pernas2_canhao.svg) | [JSON](corpos/m_pernas2_canhao.json) | 0 |
| 126 | Duas pernas + Guindaste | [Ver imagem](imagens/m_pernas2_guindaste.svg) | [JSON](corpos/m_pernas2_guindaste.json) | 0 |
| 127 | Duas pernas + Asas | [Ver imagem](imagens/m_pernas2_asas.svg) | [JSON](corpos/m_pernas2_asas.json) | 0 |
| 128 | Duas pernas + Olho sensor | [Ver imagem](imagens/m_pernas2_sensor.svg) | [JSON](corpos/m_pernas2_sensor.json) | 0 |
| 129 | Quatro pernas + Cabeça | [Ver imagem](imagens/m_pernas4_cabeca.svg) | [JSON](corpos/m_pernas4_cabeca.json) | 0 |
| 130 | Quatro pernas + Garra | [Ver imagem](imagens/m_pernas4_garra.svg) | [JSON](corpos/m_pernas4_garra.json) | 0 |
| 131 | Quatro pernas + Braços | [Ver imagem](imagens/m_pernas4_bracos.svg) | [JSON](corpos/m_pernas4_bracos.json) | 0 |
| 132 | Quatro pernas + Duas garras | [Ver imagem](imagens/m_pernas4_garras2.svg) | [JSON](corpos/m_pernas4_garras2.json) | 0 |
| 133 | Quatro pernas + Torso | [Ver imagem](imagens/m_pernas4_torso.svg) | [JSON](corpos/m_pernas4_torso.json) | 0 |
| 134 | Quatro pernas + Multibraços | [Ver imagem](imagens/m_pernas4_multi.svg) | [JSON](corpos/m_pernas4_multi.json) | 0 |
| 135 | Quatro pernas + Canhões | [Ver imagem](imagens/m_pernas4_canhao.svg) | [JSON](corpos/m_pernas4_canhao.json) | 0 |
| 136 | Quatro pernas + Guindaste | [Ver imagem](imagens/m_pernas4_guindaste.svg) | [JSON](corpos/m_pernas4_guindaste.json) | 0 |
| 137 | Quatro pernas + Asas | [Ver imagem](imagens/m_pernas4_asas.svg) | [JSON](corpos/m_pernas4_asas.json) | 0 |
| 138 | Quatro pernas + Olho sensor | [Ver imagem](imagens/m_pernas4_sensor.svg) | [JSON](corpos/m_pernas4_sensor.json) | 0 |
| 139 | Seis pernas + Cabeça | [Ver imagem](imagens/m_pernas6_cabeca.svg) | [JSON](corpos/m_pernas6_cabeca.json) | 0 |
| 140 | Seis pernas + Garra | [Ver imagem](imagens/m_pernas6_garra.svg) | [JSON](corpos/m_pernas6_garra.json) | 0 |
| 141 | Seis pernas + Braços | [Ver imagem](imagens/m_pernas6_bracos.svg) | [JSON](corpos/m_pernas6_bracos.json) | 0 |
| 142 | Seis pernas + Duas garras | [Ver imagem](imagens/m_pernas6_garras2.svg) | [JSON](corpos/m_pernas6_garras2.json) | 0 |
| 143 | Seis pernas + Torso | [Ver imagem](imagens/m_pernas6_torso.svg) | [JSON](corpos/m_pernas6_torso.json) | 6 |
| 144 | Seis pernas + Multibraços | [Ver imagem](imagens/m_pernas6_multi.svg) | [JSON](corpos/m_pernas6_multi.json) | 0 |
| 145 | Seis pernas + Canhões | [Ver imagem](imagens/m_pernas6_canhao.svg) | [JSON](corpos/m_pernas6_canhao.json) | 0 |
| 146 | Seis pernas + Guindaste | [Ver imagem](imagens/m_pernas6_guindaste.svg) | [JSON](corpos/m_pernas6_guindaste.json) | 0 |
| 147 | Seis pernas + Asas | [Ver imagem](imagens/m_pernas6_asas.svg) | [JSON](corpos/m_pernas6_asas.json) | 0 |
| 148 | Seis pernas + Olho sensor | [Ver imagem](imagens/m_pernas6_sensor.svg) | [JSON](corpos/m_pernas6_sensor.json) | 0 |
| 149 | Oito pernas + Cabeça | [Ver imagem](imagens/m_pernas8_cabeca.svg) | [JSON](corpos/m_pernas8_cabeca.json) | 0 |
| 150 | Oito pernas + Garra | [Ver imagem](imagens/m_pernas8_garra.svg) | [JSON](corpos/m_pernas8_garra.json) | 0 |
| 151 | Oito pernas + Braços | [Ver imagem](imagens/m_pernas8_bracos.svg) | [JSON](corpos/m_pernas8_bracos.json) | 2 |
| 152 | Oito pernas + Duas garras | [Ver imagem](imagens/m_pernas8_garras2.svg) | [JSON](corpos/m_pernas8_garras2.json) | 0 |
| 153 | Oito pernas + Torso | [Ver imagem](imagens/m_pernas8_torso.svg) | [JSON](corpos/m_pernas8_torso.json) | 0 |
| 154 | Oito pernas + Multibraços | [Ver imagem](imagens/m_pernas8_multi.svg) | [JSON](corpos/m_pernas8_multi.json) | 0 |
| 155 | Oito pernas + Canhões | [Ver imagem](imagens/m_pernas8_canhao.svg) | [JSON](corpos/m_pernas8_canhao.json) | 0 |
| 156 | Oito pernas + Guindaste | [Ver imagem](imagens/m_pernas8_guindaste.svg) | [JSON](corpos/m_pernas8_guindaste.json) | 0 |
| 157 | Oito pernas + Asas | [Ver imagem](imagens/m_pernas8_asas.svg) | [JSON](corpos/m_pernas8_asas.json) | 0 |
| 158 | Oito pernas + Olho sensor | [Ver imagem](imagens/m_pernas8_sensor.svg) | [JSON](corpos/m_pernas8_sensor.json) | 0 |
| 159 | Bola rolante + Cabeça | [Ver imagem](imagens/m_bola_cabeca.svg) | [JSON](corpos/m_bola_cabeca.json) | 0 |
| 160 | Bola rolante + Garra | [Ver imagem](imagens/m_bola_garra.svg) | [JSON](corpos/m_bola_garra.json) | 0 |
| 161 | Bola rolante + Braços | [Ver imagem](imagens/m_bola_bracos.svg) | [JSON](corpos/m_bola_bracos.json) | 0 |
| 162 | Bola rolante + Duas garras | [Ver imagem](imagens/m_bola_garras2.svg) | [JSON](corpos/m_bola_garras2.json) | 0 |
| 163 | Bola rolante + Torso | [Ver imagem](imagens/m_bola_torso.svg) | [JSON](corpos/m_bola_torso.json) | 0 |
| 164 | Bola rolante + Asas | [Ver imagem](imagens/m_bola_asas.svg) | [JSON](corpos/m_bola_asas.json) | 0 |
| 165 | Bola rolante + Olho sensor | [Ver imagem](imagens/m_bola_sensor.svg) | [JSON](corpos/m_bola_sensor.json) | 0 |
| 166 | Disco flutuante + Cabeça | [Ver imagem](imagens/m_disco_cabeca.svg) | [JSON](corpos/m_disco_cabeca.json) | 0 |
| 167 | Disco flutuante + Garra | [Ver imagem](imagens/m_disco_garra.svg) | [JSON](corpos/m_disco_garra.json) | 1 |
| 168 | Disco flutuante + Braços | [Ver imagem](imagens/m_disco_bracos.svg) | [JSON](corpos/m_disco_bracos.json) | 0 |
| 169 | Disco flutuante + Duas garras | [Ver imagem](imagens/m_disco_garras2.svg) | [JSON](corpos/m_disco_garras2.json) | 0 |
| 170 | Disco flutuante + Torso | [Ver imagem](imagens/m_disco_torso.svg) | [JSON](corpos/m_disco_torso.json) | 0 |
| 171 | Disco flutuante + Multibraços | [Ver imagem](imagens/m_disco_multi.svg) | [JSON](corpos/m_disco_multi.json) | 0 |
| 172 | Disco flutuante + Canhões | [Ver imagem](imagens/m_disco_canhao.svg) | [JSON](corpos/m_disco_canhao.json) | 0 |
| 173 | Disco flutuante + Asas | [Ver imagem](imagens/m_disco_asas.svg) | [JSON](corpos/m_disco_asas.json) | 0 |
| 174 | Disco flutuante + Olho sensor | [Ver imagem](imagens/m_disco_sensor.svg) | [JSON](corpos/m_disco_sensor.json) | 0 |
| 175 | Mola saltadora + Cabeça | [Ver imagem](imagens/m_mola_cabeca.svg) | [JSON](corpos/m_mola_cabeca.json) | 0 |
| 176 | Mola saltadora + Garra | [Ver imagem](imagens/m_mola_garra.svg) | [JSON](corpos/m_mola_garra.json) | 0 |
| 177 | Mola saltadora + Braços | [Ver imagem](imagens/m_mola_bracos.svg) | [JSON](corpos/m_mola_bracos.json) | 0 |
| 178 | Mola saltadora + Duas garras | [Ver imagem](imagens/m_mola_garras2.svg) | [JSON](corpos/m_mola_garras2.json) | 0 |
| 179 | Mola saltadora + Canhões | [Ver imagem](imagens/m_mola_canhao.svg) | [JSON](corpos/m_mola_canhao.json) | 0 |
| 180 | Mola saltadora + Asas | [Ver imagem](imagens/m_mola_asas.svg) | [JSON](corpos/m_mola_asas.json) | 0 |
| 181 | Mola saltadora + Olho sensor | [Ver imagem](imagens/m_mola_sensor.svg) | [JSON](corpos/m_mola_sensor.json) | 0 |
| 182 | Hélices + Cabeça | [Ver imagem](imagens/m_helices_cabeca.svg) | [JSON](corpos/m_helices_cabeca.json) | 0 |
| 183 | Hélices + Garra | [Ver imagem](imagens/m_helices_garra.svg) | [JSON](corpos/m_helices_garra.json) | 0 |
| 184 | Hélices + Braços | [Ver imagem](imagens/m_helices_bracos.svg) | [JSON](corpos/m_helices_bracos.json) | 0 |
| 185 | Hélices + Duas garras | [Ver imagem](imagens/m_helices_garras2.svg) | [JSON](corpos/m_helices_garras2.json) | 0 |
| 186 | Hélices + Multibraços | [Ver imagem](imagens/m_helices_multi.svg) | [JSON](corpos/m_helices_multi.json) | 0 |
| 187 | Hélices + Canhões | [Ver imagem](imagens/m_helices_canhao.svg) | [JSON](corpos/m_helices_canhao.json) | 0 |
| 188 | Hélices + Asas | [Ver imagem](imagens/m_helices_asas.svg) | [JSON](corpos/m_helices_asas.json) | 0 |
| 189 | Hélices + Olho sensor | [Ver imagem](imagens/m_helices_sensor.svg) | [JSON](corpos/m_helices_sensor.json) | 0 |
| 190 | Trilho + Cabeça | [Ver imagem](imagens/m_trilho_cabeca.svg) | [JSON](corpos/m_trilho_cabeca.json) | 0 |
| 191 | Trilho + Garra | [Ver imagem](imagens/m_trilho_garra.svg) | [JSON](corpos/m_trilho_garra.json) | 0 |
| 192 | Trilho + Braços | [Ver imagem](imagens/m_trilho_bracos.svg) | [JSON](corpos/m_trilho_bracos.json) | 0 |
| 193 | Trilho + Duas garras | [Ver imagem](imagens/m_trilho_garras2.svg) | [JSON](corpos/m_trilho_garras2.json) | 0 |
| 194 | Trilho + Multibraços | [Ver imagem](imagens/m_trilho_multi.svg) | [JSON](corpos/m_trilho_multi.json) | 0 |
| 195 | Trilho + Canhões | [Ver imagem](imagens/m_trilho_canhao.svg) | [JSON](corpos/m_trilho_canhao.json) | 0 |
| 196 | Trilho + Guindaste | [Ver imagem](imagens/m_trilho_guindaste.svg) | [JSON](corpos/m_trilho_guindaste.json) | 0 |
| 197 | Trilho + Olho sensor | [Ver imagem](imagens/m_trilho_sensor.svg) | [JSON](corpos/m_trilho_sensor.json) | 0 |
