# -*- coding: utf-8 -*-
"""Gerador do CATÁLOGO DA LOJA do XODÓ (ferramenta de desenvolvedor, parte da Oficina).

Cada item é desenhado por uma FAMÍLIA de modelo (função em moveis.py, comida.py, itens_a.py, itens_b.py, plataformas.py)
combinada com uma PALETA / material / tamanho. O mesmo desenho alimenta: a prévia (webp), a galeria e, depois, as peças da Oficina.

Uso:   python -X utf8 catalogo.py especificar     -> catalogo_itens.json + itens_specs.json (rápido)
       python -X utf8 catalogo.py renderizar       -> previas/*.webp (paralelo; retoma de onde parou)
       python -X utf8 catalogo.py tudo

IMPORTANTE (honestidade): são ~240 desenhos-base multiplicados por paletas/materiais/tamanhos; NÃO são 5.000 modelos desenhados à mão.
Preços, durabilidade, revenda e raridade são PROPOSTAS de equilíbrio (editáveis), não números testados em jogo.
"""
import sys, os, json, math, zlib, inspect, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from modelo import Modelo, NEON
import moveis, comida, plataformas
import itens_a as A
import itens_b as B

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.normpath(os.path.join(AQUI, '..', '..', 'fabrica_saida', 'itens'))
PREVIAS = os.path.join(SAIDA, 'previas')

RARIDADES = ['comum', 'incomum', 'raro', 'épico', 'lendário']
MULT_RAR = {'comum': 1.0, 'incomum': 1.4, 'raro': 2.2, 'épico': 3.6, 'lendário': 6.0}

CATEGORIAS = {  # chave: (nome, emoji, tipo, interesse, preço_base_min, preço_base_max)
    'mobilia': ('Mobília', '🛋️', 'movel', 'casa', 8, 120), 'comida': ('Comida', '🍎', 'consumivel', 'comida', 3, 40),
    'robo': ('Peças de robô', '🔩', 'equipamento', 'tecno', 20, 140), 'ferramentas': ('Ferramentas', '🔧', 'equipamento', 'oficina', 12, 70),
    'instrumentos': ('Instrumentos', '🎸', 'equipamento', 'musica', 25, 160), 'brinquedos': ('Brinquedos', '🧸', 'decoracao', 'brincar', 6, 45),
    'plantas': ('Plantas e sementes', '🌱', 'decoracao', 'jardim', 4, 50), 'construcao': ('Materiais de construção', '🧱', 'material', 'oficina', 6, 60),
    'acessorios': ('Acessórios', '🎩', 'equipamento', 'moda', 10, 90), 'luz': ('Luzes', '💡', 'decoracao', 'casa', 8, 70),
    'eletronicos': ('Eletrônicos', '📱', 'equipamento', 'tecno', 40, 220), 'cozinha': ('Utensílios de cozinha', '🍳', 'equipamento', 'comida', 8, 60),
    'papelaria': ('Papelaria', '✏️', 'equipamento', 'estudo', 3, 30), 'esportes': ('Esportes', '⚽', 'equipamento', 'esporte', 12, 90),
    'higiene': ('Higiene', '🧼', 'consumivel', 'higiene', 3, 30), 'roupas': ('Roupas', '👕', 'equipamento', 'moda', 10, 80),
    'veiculos': ('Veículos de brinquedo', '🚗', 'decoracao', 'brincar', 14, 90), 'pelucias': ('Pelúcias', '🧸', 'decoracao', 'brincar', 10, 70),
    'decoracao': ('Decoração', '🖼️', 'decoracao', 'casa', 8, 80), 'jogos': ('Jogos', '🎲', 'decoracao', 'brincar', 10, 80),
    'magia': ('Magia', '🔮', 'equipamento', 'magia', 40, 260), 'terreno': ('Terreno e jardim', '🪨', 'decoracao', 'jardim', 8, 70),
    'gemas': ('Gemas', '💎', 'valioso', 'tesouro', 60, 400), 'moedas': ('Moedas e medalhas', '💰', 'valioso', 'tesouro', 30, 220),
    'minerios': ('Minérios e metais', '⛏️', 'material', 'tesouro', 25, 200), 'pocoes': ('Poções', '🧪', 'consumivel', 'magia', 20, 140),
    'livros': ('Livros e mapas', '📚', 'equipamento', 'estudo', 15, 180), 'reliquias': ('Relíquias', '🏺', 'valioso', 'tesouro', 90, 500),
    'chaves_baus': ('Chaves e baús', '🗝️', 'equipamento', 'tesouro', 30, 260), 'plataformas': ('Plataformas de trabalho e estantes', '🏗️', 'plataforma', 'trabalho', 120, 800),
}

PAL_GERAL = [  # nome, $1, $2, $3, raridade
    ('Rosa pastel', '#f2a7c9', '#8fd6d0', '#fff0d8', 'comum'), ('Azul lunar', '#a9c6f5', '#ffd77a', '#f2f6ff', 'comum'), ('Menta', '#9fe0b5', '#f59fc2', '#f2fff6', 'comum'),
    ('Lilás', '#b9a5ee', '#8be8c0', '#f4efff', 'comum'), ('Amarelo sol', '#f6d77a', '#a98cf0', '#fff8dc', 'comum'), ('Coral', '#ff9f8f', '#7fc4ff', '#fff0eb', 'comum'),
    ('Branco gelo', '#eef2fa', '#ff7fb8', '#ffffff', 'comum'), ('Pêssego', '#ffc9a8', '#8fd0f2', '#fff4ea', 'incomum'), ('Grafite', '#6d7385', '#6fe8f0', '#d9dde8', 'incomum'),
    ('Verde-limão', '#c8e85a', '#b98acb', '#f6ffe0', 'incomum'), ('Ciano neon', '#58f0e6', '#ff67d4', '#e6fbff', 'raro'), ('Roxo neon', '#a889ff', '#ffd45e', '#f1ecff', 'raro'),
    ('Rosa neon', '#ff67d4', '#3df2e6', '#ffe9f8', 'raro'), ('Dourado', '#ffd45e', '#ff9a5c', '#fff6d0', 'épico'), ('Prata', '#d6dbe8', '#6aa8ff', '#ffffff', 'épico'),
    ('Holográfico', '#b6f0ff', '#ffb6f6', '#ffffff', 'lendário'),
]
PAL_NATUREZA = [
    ('Verde folha', '#6fcf86', '#ff9fc0', '#fff0d8', 'comum'), ('Verde musgo', '#8fbf6a', '#f6d77a', '#f2fff0', 'comum'), ('Rosa flor', '#ff9fc0', '#ffd45e', '#fff0f4', 'comum'),
    ('Amarelo flor', '#ffd86a', '#a05a3a', '#fff8dc', 'comum'), ('Roxo flor', '#b99aff', '#ffd45e', '#f4efff', 'comum'), ('Vermelho', '#ff6b7a', '#fff3a8', '#fff0f0', 'comum'),
    ('Outono', '#ffa04a', '#c0502a', '#fff0d8', 'incomum'), ('Azul', '#6aa8ff', '#ffe27a', '#eef3ff', 'incomum'), ('Pedra clara', '#c9ccd8', '#8a8fa6', '#f4f5fa', 'comum'),
    ('Neve', '#e8f4ff', '#6aa8ff', '#ffffff', 'incomum'), ('Brilho neon', '#58f0e6', '#ff67d4', '#e6fbff', 'raro'), ('Encantado', '#c9a6ff', '#7dffb2', '#f6f0ff', 'épico'),
]
METAIS = list(A.METAIS.items())                        # nome, cor
METAL_RAR = {'Bronze': 'comum', 'Cobre': 'comum', 'Aço': 'comum', 'Prata': 'incomum', 'Rosa': 'incomum', 'Ouro': 'raro', 'Platina': 'épico', 'Neon': 'lendário'}
COR_RAR = {'Rubi': 'raro', 'Safira': 'raro', 'Esmeralda': 'raro', 'Diamante': 'lendário', 'Opala': 'épico', 'Ametista': 'incomum', 'Topázio': 'incomum', 'Água-marinha': 'incomum',
           'Citrino': 'comum', 'Turmalina': 'incomum', 'Quartzo rosa': 'comum', 'Jade': 'incomum', 'Granada': 'incomum', 'Peridoto': 'comum', 'Zircão': 'comum', 'Ônix': 'comum'}
CORES_LIVRO = [('rosa', '#f2a7c9'), ('azul', '#6aa8ff'), ('verde', '#6fcf86'), ('roxo', '#a889ff'), ('amarelo', '#f6d77a'), ('vermelho', '#ff6b7a'), ('turquesa', '#4fd6c8'), ('laranja', '#ffa04a'),
               ('preto', '#4a4d63'), ('branco', '#eef2fa'), ('dourado', '#ffd45e'), ('marrom', '#9a6a4a')]
SIMB_NOMES = ['da estrela', 'das engrenagens', 'da folha', 'da chama', 'da gota', 'do olho', 'da lua', 'da chave', 'do coração', 'do raio']
POCAO_FORMAS = ['redondo', 'alto', 'triangular', 'coração', 'tubo', 'estrela', 'gota', 'quadrado']
BAU_CORES = [('Madeira clara', '#e0b98a'), ('Madeira escura', '#9a6a4a'), ('Rosa', '#f2a7c9'), ('Azul', '#a9c6f5'), ('Menta', '#9fe0b5'), ('Lilás', '#b9a5ee'), ('Grafite', '#6d7385'), ('Branco', '#eef2fa')]

# Preços de referência do LIVRO MESTRE do XODÓ (PDF de 06/12/2026, §16): o item comum de tamanho normal custa exatamente isto; raridade e tamanho multiplicam.
PRECO_LIVRO = {'Cama': 35, 'Estante de livros': 45, 'Sofá': 60, 'Estação de carga': 120, 'Piscina': 180, 'Impressora 3D': 850}
# plataforma -> (preço X$, nível mínimo, origem). As 10 primeiras vêm da tabela do §16; estantes e altar não estão no livro (proposta nossa).
PLAT_LIVRO = {'plat_cognitiva': (60, 3, 'Livro Mestre'), 'plat_memoria': (120, 8, 'Livro Mestre'), 'plat_logica': (180, 15, 'Livro Mestre'), 'plat_motora': (250, 16, 'Livro Mestre'),
              'plat_sensorial': (320, 20, 'Livro Mestre'), 'plat_linguistica': (350, 25, 'Livro Mestre'), 'plat_simulador': (500, 35, 'Livro Mestre'), 'plat_invencao': (750, 50, 'Livro Mestre'),
              'plat_livros': (900, 65, 'Livro Mestre'), 'plat_nucleo': (1500, 80, 'Livro Mestre'),
              'estante_p': (45, 1, 'proposta'), 'estante_m': (90, 5, 'proposta'), 'estante_g': (160, 12, 'proposta'), 'altar_feitico': (600, 40, 'proposta')}
# fase (1–9) -> nível mínimo sugerido, ligando ao quadro de estágios do §7 (Eclosão 4, Locomoção 9, Pernas 16, Quadril 31, Cabeça 47, Cotovelos 63, Garras 79, Dedos 95)
NIVEL_FASE = [0, 0, 4, 9, 16, 31, 47, 63, 79, 95]
FONTE_RAR = {'comum': 'loja', 'incomum': 'loja', 'raro': 'loja ou baú', 'épico': 'baú ou desafio', 'lendário': 'desafio de mundo raro'}

ITENS = []       # dicionários do catálogo
MODELOS = []     # (id, Modelo, pal) em paralelo
_cont = {}

def h(txt, mod=100): return zlib.crc32(txt.encode('utf-8')) % mod

def subir(rar, n=1):
    return RARIDADES[min(len(RARIDADES) - 1, RARIDADES.index(rar) + n)]

def registrar(cat, nome, sub, m, pal, rar='comum', preco_base=None, extra=None, tam=''):
    """Cria o registro do item e guarda o modelo. pal = [c1, c2, c3]."""
    nome_cat, emoji, tipo, interesse, lo, hi = CATEGORIAS[cat]
    k = _cont.get(cat, 0) + 1; _cont[cat] = k
    iid = '%s_%04d' % (cat, k)
    fam_f = 0.6 + h(sub) / 100 * 1.0                              # fator da família 0,6–1,6
    base = preco_base if preco_base else lo + (hi - lo) * (h(sub, 1000) / 1000.0)
    preco = max(1, int(round(base * fam_f * MULT_RAR[rar] * (1.35 if tam == 'grande' else (0.85 if tam == 'compacto' else 1.0)))))
    pct = 0.45 + 0.30 * (h(nome + sub, 101) / 100.0)                     # revenda nunca passa de 75 % (regra do plano de economia)
    revenda = int(preco * min(0.75, pct))
    durab = None if tipo in ('movel', 'decoracao', 'valioso', 'plataforma') else (1 if tipo == 'consumivel' else 30 + h(nome, 271))
    ref = None
    if cat == 'mobilia' and sub in PRECO_LIVRO:
        preco = max(1, int(round(PRECO_LIVRO[sub] * MULT_RAR[rar] * (1.35 if tam == 'grande' else (0.85 if tam == 'compacto' else 1.0))))); ref = 'Livro Mestre'
    nivel_plat = None
    if extra and extra.get('chave_plataforma') in PLAT_LIVRO:
        preco, nivel_plat, ref = PLAT_LIVRO[extra['chave_plataforma']]
    revenda = int(preco * min(0.75, pct))
    fase = 1 + min(8, int(math.log2(max(1, preco / 8.0))))
    reg = dict(id=iid, nome=nome, cat=cat, sub=sub, tipo=tipo, interesse=interesse, raridade=rar, preco=preco, revenda=revenda, durabilidade=durab, fase=fase, nivel_min=nivel_plat if nivel_plat is not None else NIVEL_FASE[fase], fonte=FONTE_RAR[rar], pal=list(pal))
    if ref: reg['preco_ref'] = ref
    if tam: reg['tam'] = tam
    if extra: reg.update(extra)
    ITENS.append(reg); MODELOS.append((iid, m, pal))
    return reg

def modelo(fn, *a, **k):
    m = Modelo(); fn(m, *a, **k); return m

# ----------------------------------------------------------------- mobília
def gerar_mobilia():
    for nome, (fn, area, uso, preco) in moveis.FAMILIAS.items():
        for pi in range(12):
            m = moveis.construir(nome, pi, 0); p = moveis.PALETAS_MOVEIS[pi]
            rar = 'comum' if pi < 8 else ('incomum' if pi in (8, 10, 11) else 'raro')
            registrar('mobilia', '%s %s' % (nome, p[0]), nome, m, m.meta['pal'], rar, preco, dict(area=area, uso=uso))
        for pi in (0, 3, 5, 8):
            m = moveis.construir(nome, pi, 2); p = moveis.PALETAS_MOVEIS[pi]
            registrar('mobilia', '%s compacto %s' % (nome, p[0]), nome, m, m.meta['pal'], 'comum' if pi < 8 else 'incomum', preco, dict(area=area, uso=uso), tam='compacto')

# ----------------------------------------------------------------- comida
def gerar_comida():
    nomes = json.load(open(os.path.join(AQUI, 'comidas_nomes.json'), encoding='utf-8'))
    for c in nomes:
        m = comida.construir(c['nome'], c['cat'], 0)
        registrar('comida', c['nome'], c['cat'], m, m.meta['pal'], 'comum', None, dict(comida_id=c['id'], categoria_comida=c['cat'], forma=m.meta['forma']))
    for c in nomes:
        m = comida.construir(c['nome'], c['cat'], 11); m.tor(0, 0.012, 0, 0.24, 0.012, NEON, g=1.0)
        registrar('comida', c['robo'], c['cat'], m, m.meta['pal'], 'incomum', None, dict(comida_id=c['id'], categoria_comida=c['cat'], versao='robô', forma=m.meta['forma']))

# ----------------------------------------------------------------- famílias simples (itens_b)
def _tem_c2(fn):
    ps = list(inspect.signature(fn).parameters.values())
    return len(ps) >= 3 and ps[2].default is inspect.Parameter.empty

def gerar_familia(cat, familias, pals, npal):
    for sub, fn, kw in familias:
        for pi in range(npal):
            pn, c1, c2, c3, rar = pals[pi]
            m = Modelo()
            if _tem_c2(fn): fn(m, '$1', '$2', **kw)
            else: fn(m, '$1', **kw)
            registrar(cat, '%s %s' % (sub, pn.lower()), sub, m, [c1, c2, c3], rar)

def _simples(d): return [(n, f, {}) for n, f in d.items()]

def robo_variantes():
    L = []
    for i, n in enumerate(['Motor simples', 'Motor com anel', 'Motor com chave', 'Motor premium']): L.append((n, B.r_motor, dict(tipo=i)))
    for i, n in enumerate(['Sensor de distância', 'Câmera de visão', 'Sensor de cor', 'Microfone', 'Sensor de toque', 'Lidar', 'Antena de rádio']): L.append((n, B.r_sensor, dict(tipo=i)))
    L += [('Roda pequena', B.r_roda, dict(tam=0.7)), ('Roda média', B.r_roda, dict(tam=1.0)), ('Roda grande', B.r_roda, dict(tam=1.4)), ('Roda de raios', B.r_roda, dict(tam=1.1, raios=6))]
    L.append(('Esteira', B.r_esteira, {}))
    L += [('Bateria pequena', B.r_bateria, dict(tam=0.8)), ('Bateria média', B.r_bateria, dict(tam=1.0)), ('Bateria grande', B.r_bateria, dict(tam=1.3))]
    L += [('Placa básica', B.r_placa, dict(tipo=0)), ('Placa dupla', B.r_placa, dict(tipo=1)), ('Placa avançada', B.r_placa, dict(tipo=2))]
    L += [('Garra de 2 dedos', B.r_garra, dict(dedos=2)), ('Garra de 3 dedos', B.r_garra, dict(dedos=3)), ('Garra de 4 dedos', B.r_garra, dict(dedos=4))]
    L += [('Braço curto', B.r_braco, dict(seg=1)), ('Braço médio', B.r_braco, dict(seg=2)), ('Braço longo', B.r_braco, dict(seg=3))]
    L += [('Perna simples', B.r_perna, dict(tipo=0)), ('Perna com quadril', B.r_perna, dict(tipo=1)), ('Cabeça simples', B.r_cabeca, dict(tipo=0)), ('Cabeça com antena', B.r_cabeca, dict(tipo=1))]
    for n, f in [('Hélice', B.r_helice), ('Painel solar', B.r_painel_solar), ('Alto-falante', B.r_alto_falante), ('Tela', B.r_tela), ('Junta', B.r_junta), ('Canhão de bolhas', B.r_canhao), ('Mochila', B.r_mochila), ('Antena', B.r_antena)]: L.append((n, f, {}))
    return L

# ----------------------------------------------------------------- valiosos e aventura
def gerar_valiosos():
    # gemas: 8 formas × 16 cores × 2 tamanhos
    for fn_nome, fn in A.GEMAS.items():
        for cn, cc in A.GEMA_CORES:
            for t, tn in ((1.0, ''), (1.35, 'grande')):
                m = Modelo(); fn(m, '$1', t=t)
                registrar('gemas', '%s %s%s' % (cn, fn_nome, ' (grande)' if tn else ''), 'Gema ' + fn_nome, m, [cc, '#ffffff', '#ffffff'], subir(COR_RAR[cn], 1 if tn else 0), None, tam=tn)
    # moedas: 6 desenhos × 8 metais
    for mn, fn in A.MOEDAS.items():
        for metal, cor in METAIS:
            registrar('moedas', 'Moeda %s de %s' % (mn.lower(), metal.lower()), 'Moeda ' + mn.lower(), modelo(fn, '$1'), [cor, '#ffffff', '#ffffff'], METAL_RAR[metal])
    for metal, cor in METAIS:
        for fita, fc in (('rosa', '#ff7fb8'), ('azul', '#6aa8ff'), ('verde', '#6fcf86')):
            registrar('moedas', 'Medalha de %s com fita %s' % (metal.lower(), fita), 'Medalha', modelo(A.medalha, '$1', fita=fc), [cor, '#ffffff', '#ffffff'], subir(METAL_RAR[metal], 0))
        registrar('moedas', 'Ficha de %s' % metal.lower(), 'Ficha', modelo(A.ficha, '$1'), [cor, '#ffffff', '#ffffff'], METAL_RAR[metal])
        registrar('moedas', 'Pilha de moedas de %s' % metal.lower(), 'Pilha de moedas', modelo(A.pilha_moedas, '$1'), [cor, '#ffffff', '#ffffff'], subir(METAL_RAR[metal], 1))
        registrar('minerios', 'Lingote de %s' % metal.lower(), 'Lingote', modelo(A.lingote, '$1'), [cor, '#ffffff', '#ffffff'], METAL_RAR[metal])
        registrar('minerios', 'Pilha de lingotes de %s' % metal.lower(), 'Pilha de lingotes', modelo(A.pilha_lingotes, '$1'), [cor, '#ffffff', '#ffffff'], subir(METAL_RAR[metal], 1))
        registrar('minerios', 'Pepitas de %s' % metal.lower(), 'Pepita', modelo(A.pepita, '$1'), [cor, '#ffffff', '#ffffff'], METAL_RAR[metal])
    for cn, cc in A.GEMA_CORES:
        registrar('minerios', 'Minério de %s' % cn.lower(), 'Minério', modelo(A.minerio, '$1'), [cc, '#ffffff', '#ffffff'], COR_RAR[cn])
        for t, tn in ((1.0, ''), (1.4, 'grande')):
            registrar('minerios', 'Cristal de energia %s%s' % (cn.lower(), ' (grande)' if tn else ''), 'Cristal de energia', modelo(A.cristal_energia, '$1', t=t), [cc, '#ffffff', '#ffffff'], subir(COR_RAR[cn], 1 if tn else 0), tam=tn)
        for forma in POCAO_FORMAS:
            m = Modelo(); A.pocao(m, forma, '$1')
            registrar('pocoes', 'Poção de %s (%s)' % (cn.lower(), forma), 'Poção ' + forma, m, [cc, '#ffffff', '#ffffff'], COR_RAR[cn])
    # livros
    for si, sn in enumerate(SIMB_NOMES):
        for ln, lc in CORES_LIVRO:
            for g, gn in ((1.0, 'Livro'), (1.6, 'Tomo')):
                m = Modelo(); A.livro_item(m, '$1', '#fffaf0', simbolo=si, grosso=g)
                registrar('livros', '%s %s %s' % (gn, sn, ln), '%s %s' % (gn, sn), m, [lc, '#fffaf0', '#ffffff'], 'comum' if gn == 'Livro' else 'raro')
    for i in range(8):
        a, b = CORES_LIVRO[i], CORES_LIVRO[(i + 3) % 12]
        registrar('livros', 'Pilha de livros %s e %s' % (a[0], b[0]), 'Pilha de livros', modelo(A.pilha_livros_item, '$1', '$2'), [a[1], b[1], '#ffffff'], 'incomum')
    for ln, lc in CORES_LIVRO:
        registrar('livros', 'Grimório %s' % ln, 'Grimório', modelo(A.grimorio, '$1'), [lc, '#ffd45e', '#ffffff'], 'épico')
    for i in range(8):
        registrar('livros', 'Pergaminho %s' % CORES_LIVRO[i][0], 'Pergaminho', modelo(A.pergaminho, '$1'), [CORES_LIVRO[i][1], '#ffffff', '#ffffff'], 'incomum')
        registrar('livros', 'Mapa do tesouro %s' % CORES_LIVRO[i][0], 'Mapa', modelo(A.mapa, '$1'), [CORES_LIVRO[i][1], '#ffffff', '#ffffff'], 'raro')
    # relíquias
    for rn, fn in A.RELIQUIAS.items():
        for metal, cor in METAIS:
            registrar('reliquias', '%s de %s' % (rn, metal.lower()), rn, modelo(fn, '$1'), [cor, '#ffffff', '#ffffff'], subir(METAL_RAR[metal], 1))
    # chaves e baús
    for ti, tn in enumerate(['Chave simples', 'Chave dupla', 'Chave de cristal', 'Chave ornada', 'Chave mestra', 'Chave antiga']):
        for metal, cor in METAIS:
            registrar('chaves_baus', '%s de %s' % (tn, metal.lower()), tn, modelo(A.chave, '$1', tipo=ti), [cor, '#ffffff', '#ffffff'], subir(METAL_RAR[metal], ti // 3))
    for ti, tn in enumerate(['Baú de madeira', 'Baú reforçado', 'Baú de ferro', 'Baú rubi', 'Baú encantado', 'Baú real']):
        for cn, cc in BAU_CORES:
            registrar('chaves_baus', '%s %s' % (tn, cn.lower()), tn, modelo(A.bau, '$1', tipo=ti, metal='#ffd45e' if ti < 3 else '#d6dbe8'), [cc, '#ffd45e', '#ffffff'], ['comum', 'comum', 'incomum', 'raro', 'épico', 'lendário'][ti])

def gerar_plataformas():
    for chave, (nome, fn, fase, desc) in plataformas.PLATAFORMAS.items():
        for pi in range(4):
            m = plataformas.construir(chave, pi)
            registrar('plataformas', '%s (%s)' % (nome, ['rosa', 'azul', 'lilás', 'menta'][pi]), nome, m, m.meta['pal'], ['épico', 'épico', 'lendário', 'raro'][pi], 150 * fase,
                      dict(fase_trabalho=fase, descricao=desc, chave_plataforma=chave))

def gerar_tudo():
    ITENS.clear(); MODELOS.clear(); _cont.clear()
    gerar_mobilia(); gerar_comida()
    gerar_familia('robo', robo_variantes(), PAL_GERAL, 8)
    plano = [('ferramentas', B.FERRAMENTAS, PAL_GERAL, 12), ('instrumentos', B.INSTRUMENTOS, PAL_GERAL, 12), ('brinquedos', B.BRINQUEDOS, PAL_GERAL, 14), ('plantas', B.PLANTAS, PAL_NATUREZA, 12),
             ('construcao', B.MATERIAIS, PAL_GERAL, 10), ('acessorios', B.ACESSORIOS, PAL_GERAL, 14), ('luz', B.LUZES, PAL_GERAL, 12), ('eletronicos', B.ELETRONICOS, PAL_GERAL, 12),
             ('cozinha', B.COZINHA, PAL_GERAL, 12), ('papelaria', B.PAPELARIA, PAL_GERAL, 12), ('esportes', B.ESPORTES, PAL_GERAL, 12), ('higiene', B.HIGIENE, PAL_GERAL, 12),
             ('roupas', B.ROUPAS, PAL_GERAL, 14), ('veiculos', B.VEICULOS, PAL_GERAL, 12), ('pelucias', B.PELUCIAS, PAL_GERAL, 14), ('decoracao', B.DECORACAO, PAL_GERAL, 12),
             ('jogos', B.JOGOS, PAL_GERAL, 12), ('magia', B.MAGIA, PAL_GERAL, 12), ('terreno', B.TERRENO, PAL_NATUREZA, 10)]
    for cat, d, pals, n in plano: gerar_familia(cat, _simples(d), pals, n)
    gerar_valiosos(); gerar_plataformas()

# ----------------------------------------------------------------- saída
def compacta(m, pal):
    res = m.para_render({'$1': pal[0], '$2': pal[1], '$3': pal[2] if len(pal) > 2 else '#fff0d8'})
    out = []
    for p in res:
        q = {}
        for k, v in p.items():
            if v is None: continue
            if isinstance(v, float): v = round(v, 3)
            elif isinstance(v, list): v = [round(x, 3) if isinstance(x, float) else x for x in v]
            q[k] = v
        out.append(q)
    return out

def especificar():
    gerar_tudo()
    os.makedirs(PREVIAS, exist_ok=True)
    specs = {}
    for (iid, m, pal) in MODELOS: specs[iid] = compacta(m, pal)
    cats = {}
    for r in ITENS: cats[r['cat']] = cats.get(r['cat'], 0) + 1
    cat_json = {k: dict(nome=v[0], emoji=v[1], tipo=v[2], interesse=v[3], n=cats.get(k, 0)) for k, v in CATEGORIAS.items()}
    rar = {}
    for r in ITENS: rar[r['raridade']] = rar.get(r['raridade'], 0) + 1
    cat = dict(versao='1.0', gerado=time.strftime('%Y-%m-%d %H:%M'), total=len(ITENS), categorias=cat_json, raridades=rar,
               regras=dict(revenda_maxima=0.75, livro_mestre='Itens com preco_ref=Livro Mestre usam o preço de referência do PDF XODO_Livro_Mestre_do_Projeto (06/12/2026, §16). nivel_min liga a fase ao quadro de estágios do §7.', nota='Preços, durabilidade, revenda, raridade, nível e fonte são propostas de equilíbrio (editáveis); não foram testados em jogo.'), itens=ITENS)
    json.dump(cat, open(os.path.join(SAIDA, 'catalogo_itens.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(specs, open(os.path.join(SAIDA, 'itens_specs.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('itens:', len(ITENS)); print(cats); print(rar)
    return specs

def _render(a):
    iid, pecas = a
    import sdf
    caminho = os.path.join(PREVIAS, iid + '.webp')
    im = sdf.desenhar(pecas, tam=128, ss=2)
    im.save(caminho, 'WEBP', quality=82, method=4)
    return iid

def renderizar(refazer=False, workers=12):
    from concurrent.futures import ProcessPoolExecutor
    specs = json.load(open(os.path.join(SAIDA, 'itens_specs.json'), encoding='utf-8'))
    os.makedirs(PREVIAS, exist_ok=True)
    fila = [(i, p) for i, p in specs.items() if refazer or not os.path.exists(os.path.join(PREVIAS, i + '.webp'))]
    print('a renderizar:', len(fila), 'de', len(specs), flush=True)
    t0 = time.time(); feitos = 0
    with ProcessPoolExecutor(workers) as ex:
        for _ in ex.map(_render, fila, chunksize=8):
            feitos += 1
            if feitos % 250 == 0: print('  %d/%d  (%.0f s)' % (feitos, len(fila), time.time() - t0), flush=True)
    print('pronto em %.0f s' % (time.time() - t0))

if __name__ == '__main__':
    modo = sys.argv[1] if len(sys.argv) > 1 else 'tudo'
    if modo in ('especificar', 'tudo'): especificar()
    if modo in ('renderizar', 'tudo'): renderizar('--refazer' in sys.argv)
