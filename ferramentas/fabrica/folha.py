# -*- coding: utf-8 -*-
"""Gera folha de contato (grade de prévias) de um conjunto de modelos, em paralelo."""
import sys, os, time
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image, ImageDraw
from modelo import PALETAS
import sdf

def _um(args):
    spec, pal, tam, yaw, pitch = args
    from modelo import Modelo
    m = Modelo(); m.pecas = spec
    im = sdf.desenhar(m.para_render({'$1': pal[0], '$2': pal[1]}), tam=tam, ss=2, yaw=yaw, pitch=pitch)
    return im

def folha(itens, saida, tam=200, cols=8, fundo=(246, 242, 250), rotulos=True, workers=12, yaw=38, pitch=24):
    """itens: lista de (rotulo, modelo, paleta_idx)"""
    args = [(m.pecas, PALETAS[p % len(PALETAS)], tam, yaw, pitch) for _, m, p in itens]
    with ProcessPoolExecutor(workers) as ex: ims = list(ex.map(_um, args))
    rows = (len(itens) + cols - 1) // cols; h = tam + (18 if rotulos else 0)
    W = Image.new('RGB', (cols * tam, rows * h), fundo); d = ImageDraw.Draw(W)
    for i, ((r, _, _), im) in enumerate(zip(itens, ims)):
        x, y = (i % cols) * tam, (i // cols) * h
        W.paste(im, (x, y), im)
        if rotulos: d.text((x + 6, y + tam), r[:30], fill=(90, 80, 110))
    W.save(saida); return W

if __name__ == '__main__':
    import corpos
    t = time.time(); ch = list(corpos.CORPOS)
    sel = sys.argv[2:] or ch
    itens = [(corpos.CORPOS[c][0], corpos.construir(c, 0), i) for i, c in enumerate(sel)]
    folha(itens, sys.argv[1], tam=int(os.environ.get('TAM', 200)), cols=8)
    print('ok', len(itens), round(time.time() - t, 1), 's')
