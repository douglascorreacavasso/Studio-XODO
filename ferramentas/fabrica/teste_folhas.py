# -*- coding: utf-8 -*-
"""Teste visual: folhas de contato das famílias de itens (A e B)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from modelo import Modelo
import folha2, itens_b as B, itens_a as A

PAL = ('#f2a7c9', '#8fd6d0', '#fff0d8')
def mk(nome, fn, *a, **k):
    m = Modelo(nome); fn(m, *a, **k); m.meta['pal'] = PAL; return (nome, m)

def familia(d, nome2=True):
    out = []
    for nome, fn in d.items():
        try:
            if nome2: out.append(mk(nome, fn, '$1', '$2'))
            else: out.append(mk(nome, fn, '$1'))
        except Exception as e: print('ERRO', nome, e)
    return out

if __name__ == '__main__':
    saida = sys.argv[1]; which = sys.argv[2:]
    itens = []
    fams = {'robo': (B.ROBO, False), 'ferr': (B.FERRAMENTAS, True), 'inst': (B.INSTRUMENTOS, True), 'brinq': (B.BRINQUEDOS, True), 'plant': (B.PLANTAS, True), 'mat': (B.MATERIAIS, True),
            'acess': (B.ACESSORIOS, True), 'luz': (B.LUZES, True), 'eletr': (B.ELETRONICOS, True), 'coz': (B.COZINHA, True), 'pap': (B.PAPELARIA, True), 'esp': (B.ESPORTES, True), 'hig': (B.HIGIENE, True),
            'roupa': (B.ROUPAS, True), 'veic': (B.VEICULOS, True), 'pel': (B.PELUCIAS, True), 'dec': (B.DECORACAO, True), 'jogo': (B.JOGOS, True), 'magia': (B.MAGIA, True), 'terr': (B.TERRENO, True)}
    for w in which:
        d, n2 = fams[w]; itens += familia(d, n2)
    print(len(itens), 'itens')
    folha2.folha(itens, saida, tam=150, cols=10, workers=12)
