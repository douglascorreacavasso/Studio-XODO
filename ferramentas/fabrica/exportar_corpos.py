# -*- coding: utf-8 -*-
"""Gera todos os corpos (48 formatos × variações + 117 combinações modulares) e exporta:
  - XODÓ: web/corpos_v2.js (dados) + web/assets/corpos/<id>.png (prévia)
  - Oficina: fabrica_saida/corpos.json (mesmos dados) para virar peças do Studio
uso: python -X utf8 exportar_corpos.py [--sem-previa]"""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(__file__))
from concurrent.futures import ProcessPoolExecutor
import corpos as C, corpos_mod as M
from modelo import PALETAS
from folha import _um

XODO_WEB = r'E:\PROJETOS\XODO\PROGRAMA\web'
SAIDA = os.path.join(os.path.dirname(__file__), '..', '..', 'fabrica_saida')

def r3(o):
    if isinstance(o, float): return round(o, 3)
    if isinstance(o, list): return [r3(x) for x in o]
    if isinstance(o, dict): return {k: r3(v) for k, v in o.items()}
    return o

def montar():
    lst = []
    n = 0
    for ch, (nome, fn, fase, desc, loco) in C.CORPOS.items():
        nv = len(C.VARIANTES.get(ch) or [{}])
        for v in range(nv):
            m = C.construir(ch, v); pal = PALETAS[n % len(PALETAS)]; n += 1
            sufixo = '' if v == 0 else f' (var. {v + 1})'
            lst.append(dict(id=f'c_{ch}_{v}', nome=nome + sufixo, grupo='Formatos', fase=fase, desc=desc, loco=loco, pal=list(pal), pecas=r3(m.pecas), grupos=r3(m.grupos), assemblyVersion=5))
    for b, c in M.todas():
        m = M.combinar(b, c); pal = PALETAS[n % len(PALETAS)]; n += 1
        lst.append(dict(id=f'm_{b}_{c}', nome=m.nome, grupo='Modulares', fase=m.meta['fase'], desc=m.meta['desc'], loco=m.meta['loco'], pal=list(pal), pecas=r3(m.pecas), grupos=r3(m.grupos), assemblyVersion=5))
    return lst

if __name__ == '__main__':
    t = time.time(); lst = montar(); print(len(lst), 'corpos')
    # A saída precisa passar pela auditoria de encaixes N5 antes de publicar.
    import subprocess
    script = os.path.join(os.path.dirname(__file__), '..', '..', 'testes', 'reconstruir-corpos-n5.cjs')
    proc = subprocess.run(['node', script], input=json.dumps(lst, ensure_ascii=False), text=True, encoding='utf-8', capture_output=True, check=True)
    lst = json.loads(proc.stdout)
    os.makedirs(SAIDA, exist_ok=True)
    json.dump(lst, open(os.path.join(SAIDA, 'corpos.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    js = '// corpos_v2.js — GERADO por fabrica/exportar_corpos.py (Claude, 06/12/2026). Não edite à mão: mude a fábrica e gere de novo.\n// Cada corpo = lista de peças geométricas (rbox, cyl, tcyl, sph, cap, tor, tela) + grupos de animação. Lido por corpos_modelos.js.\nexport const CORPOS_V2 = ' + json.dumps(lst, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(XODO_WEB, 'corpos_v2.js'), 'w', encoding='utf-8').write(js)
    print('dados escritos', round(len(js) / 1024), 'KB')
    if '--sem-previa' not in sys.argv:
        pasta = os.path.join(XODO_WEB, 'assets', 'corpos'); os.makedirs(pasta, exist_ok=True)
        from modelo import Modelo
        args = []
        for e in lst:
            m = Modelo(); m.pecas = e['pecas']
            args.append((m.para_render({'$1': e['pal'][0], '$2': e['pal'][1]}) and e['pecas'], e['pal'], 144, 38, 24))
        with ProcessPoolExecutor(14) as ex:
            for e, im in zip(lst, ex.map(_um, args, chunksize=2)):
                im.save(os.path.join(pasta, e['id'] + '.png'), optimize=True)
        print('prévias ok', round(time.time() - t), 's')
