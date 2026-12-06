# -*- coding: utf-8 -*-
"""Converte as especificações da fábrica (peças SDF) em PEÇAS DA OFICINA (box, rounded, cylinder, cone, sphere) e grava js/fabrica-data.js.
Aproximações honestas: inclinações > 35° viram caixa envolvente; cápsulas diagonais viram fileira de esferas; toros finos (r < 0,012) são omitidos;
tela do rosto e brilho (g) não existem na Oficina. A prévia bonita (webp) vem do desenhador SDF; a peça da Oficina é a versão editável."""
import json, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdf import rotm

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
ITENS = os.path.join(RAIZ, 'fabrica_saida', 'itens')

def r3(v): return round(float(v), 3)

def converter(pecas):
    out = []
    def add(t, x, y, z, w, h, d, cor, rot=0, nome='Peça'):
        out.append([t, r3(x), r3(y), r3(z), r3(max(w, 0.01)), r3(max(h, 0.01)), r3(max(d, 0.01)), cor, r3(rot % 360), nome])
    for q in pecas:
        k = q['k']; cor = q.get('c', '#cccccc'); nome = q.get('n') or {'rbox': 'Bloco', 'cyl': 'Cilindro', 'tcyl': 'Cone', 'sph': 'Esfera', 'cap': 'Haste', 'tor': 'Anel'}.get(k, 'Peça')
        rot = q.get('rot', [0, 0, 0]); rx, ry, rz = rot
        incl = max(abs(rx), abs(rz)) > 35
        if k == 'tela': continue
        if k in ('rbox', 'cyl', 'tcyl', 'sph'):
            x, y, z = q['p']; s = q['s']
            if k == 'rbox': w, h, d = 2 * s[0], 2 * s[1], 2 * s[2]
            elif k == 'cyl': w, h, d = 2 * s[0], 2 * s[1], 2 * s[0]
            elif k == 'tcyl': w, h, d = 2 * max(s[0], s[1]), 2 * s[2], 2 * max(s[0], s[1])
            else: w, h, d = 2 * s[0], 2 * s[1], 2 * s[2]
            if incl:  # caixa envolvente da forma girada
                M = rotm(rot); hs = np.array([w / 2, h / 2, d / 2]); cs = np.array([[a, b, c] for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]) * hs
                P = cs @ M.T; ext = (P.max(0) - P.min(0)); add('rounded' if k != 'sph' else 'sphere', x, y - ext[1] / 2, z, ext[0], ext[1], ext[2], cor, 0, nome); continue
            if k == 'sph': add('sphere', x, y - h / 2, z, w, h, d, cor, ry, nome)
            elif k == 'rbox': add('rounded' if q.get('r', 0) > 0.018 else 'box', x, y - h / 2, z, w, h, d, cor, ry, nome)
            elif k == 'cyl': add('cylinder', x, y - h / 2, z, w, h, d, cor, ry, nome)
            else:
                r1, r2 = s[0], s[1]; hh = 2 * s[2]; base = y - hh / 2
                if r2 < 0.15 * r1 + 1e-4: add('cone', x, base, z, 2 * r1, hh, 2 * r1, cor, ry, nome)
                elif abs(r1 - r2) < 0.12 * max(r1, r2): add('cylinder', x, base, z, 2 * (r1 + r2) / 2, hh, 2 * (r1 + r2) / 2, cor, ry, nome)
                else:
                    n = 4
                    for i in range(n):
                        t = (i + 0.5) / n; rr = r1 + (r2 - r1) * t
                        add('cylinder', x, base + hh * i / n, z, max(0.02, 2 * rr), hh / n + 0.002, max(0.02, 2 * rr), cor, ry, nome)
        elif k == 'cap':
            a = np.array(q['a'], float); b = np.array(q['b'], float); rad = q['s'][0]; v = b - a; L = float(np.linalg.norm(v))
            if L < 1e-6: add('sphere', a[0], a[1] - rad, a[2], 2 * rad, 2 * rad, 2 * rad, cor, 0, nome); continue
            hor = math.hypot(v[0], v[2])
            if hor < 0.18 * L:      # quase vertical
                lo = min(a[1], b[1]) - rad; add('rounded', (a[0] + b[0]) / 2, lo, (a[2] + b[2]) / 2, 2 * rad, L + 2 * rad * 0.9 + abs(v[1]) * 0 if False else abs(v[1]) + 2 * rad, 2 * rad, cor, 0, nome)
            elif abs(v[1]) < 0.18 * L:   # quase horizontal
                ang = math.degrees(math.atan2(-v[2], v[0])); mid = (a + b) / 2
                add('rounded', mid[0], mid[1] - rad, mid[2], hor + 2 * rad, 2 * rad, 2 * rad, cor, ang, nome)
            else:                   # diagonal: fileira de esferas
                n = max(2, min(10, int(math.ceil(L / (rad * 1.3)))))
                for i in range(n + 1):
                    p = a + v * (i / n); add('sphere', p[0], p[1] - rad, p[2], 2 * rad, 2 * rad, 2 * rad, cor, 0, nome)
        elif k == 'tor':
            R, r = q['s']
            if r < 0.012: continue
            x, y, z = q['p']; M = rotm(rot); N = 12 if R > 0.08 else 8
            for i in range(N):
                a = 2 * math.pi * i / N; p = M @ np.array([math.cos(a) * R, 0, math.sin(a) * R]) + np.array([x, y, z])
                add('sphere', p[0], p[1] - r, p[2], 2 * r, 2 * r, 2 * r, cor, 0, nome)
    return out

def resolver(pecas, pal):
    c1, c2 = pal[0], pal[1]; c3 = pal[2] if len(pal) > 2 else '#fff0d8'; res = []
    for p in pecas:
        q = dict(p); c = q.get('c', '#cccccc'); q['c'] = c1 if c == '$1' else (c2 if c == '$2' else (c3 if c == '$3' else c)); res.append(q)
    return res

def main():
    cat = json.load(open(os.path.join(ITENS, 'catalogo_itens.json'), encoding='utf-8'))
    specs = json.load(open(os.path.join(ITENS, 'itens_specs.json'), encoding='utf-8'))
    cats = {k: dict(nome=v['nome'], emoji=v['emoji'], n=v['n']) for k, v in cat['categorias'].items()}
    itens = []; sp = {}
    for i in cat['itens']:
        itens.append([i['id'], i['nome'], i['cat'], i['sub'], i['preco'], i['raridade'], i['pal'][0], i['pal'][1]]); sp[i['id']] = converter(specs[i['id']])
    corpos = json.load(open(os.path.join(RAIZ, 'fabrica_saida', 'corpos.json'), encoding='utf-8'))
    for c in corpos:
        iid = 'corpo_' + c['id']; itens.append([iid, c['nome'], 'corpos', c.get('grupo', 'Corpo'), 0, 'comum', c['pal'][0], c['pal'][1]]); sp[iid] = converter(resolver(c['pecas'], c['pal']))
    cats['corpos'] = dict(nome='Corpos do bichinho', emoji='🤖', n=len(corpos))
    dados = dict(versao='1.0', gerado=cat['gerado'], total=len(itens), cats=cats, itens=itens, specs=sp)
    js = 'window.XodoFabrica=' + json.dumps(dados, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(RAIZ, 'js', 'fabrica-data.js'), 'w', encoding='utf-8').write(js)
    n = sum(len(v) for v in sp.values()); print('itens', len(itens), 'peças', n, 'KB', len(js.encode('utf-8')) // 1024)

if __name__ == '__main__': main()
