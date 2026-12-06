# -*- coding: utf-8 -*-
"""Folha de contato para modelos com paleta própria ($1,$2,$3)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw
import sdf
from modelo import Modelo

def _um(a):
    pecas, pal, tam, yaw, pitch = a
    m = Modelo(); m.pecas = pecas
    return sdf.desenhar(m.para_render({'$1': pal[0], '$2': pal[1], '$3': pal[2] if len(pal) > 2 else '#fff0d8'}), tam=tam, ss=2, yaw=yaw, pitch=pitch)

def folha(itens, saida, tam=180, cols=8, workers=14, yaw=38, pitch=24):
    args = [(m.pecas, m.meta['pal'], tam, yaw, pitch) for _, m in itens]
    with ProcessPoolExecutor(workers) as ex: ims = list(ex.map(_um, args, chunksize=1))
    rows = (len(itens) + cols - 1) // cols; h = tam + 16
    W = Image.new('RGB', (cols * tam, rows * h), (246, 242, 250)); d = ImageDraw.Draw(W)
    for i, ((r, _), im) in enumerate(zip(itens, ims)):
        x, y = (i % cols) * tam, (i // cols) * h; W.paste(im, (x, y), im); d.text((x + 4, y + tam), r[:28], fill=(90, 80, 110))
    W.save(saida)
