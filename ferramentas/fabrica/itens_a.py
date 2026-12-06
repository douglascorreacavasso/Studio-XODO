# -*- coding: utf-8 -*-
"""Itens valiosos e de aventura (parte A): gemas, moedas, minérios, cristais, poções, livros, pergaminhos, relíquias, chaves e baús.
Cada tipo é uma função que desenha em escala de ~0.4 de largura; o desenhador ajusta o enquadramento."""
import math
from modelo import *

def _ngon(m, x, y, z, r, n, c, g=0, h=0.04):
    for k in range(n):
        a = math.radians(k * 360 / n); m.sph(x + math.sin(a) * r, y, z + math.cos(a) * r, h, c=c, g=g)

# ----------------------------------------------------------------- gemas
def g_brilhante(m, c, t=1.0, g=0.45):
    m.tcyl(0, 0.1 * t, 0, 0.16 * t, 0.07 * t, 0.12 * t, c, r=0.015 * t, g=g); m.tcyl(0, 0.0, 0, 0.0001 + 0.01 * t, 0.16 * t, 0.1 * t, c, r=0.006, g=g)
    m.cyl(0, 0.2 * t, 0, 0.065 * t, 0.015 * t, '#ffffff', r=0.006, g=0.35)
def g_esfera(m, c, t=1.0, g=0.4): m.sph(0, 0.14 * t, 0, 0.14 * t, c=c, g=g); m.sph(-0.04 * t, 0.2 * t, 0.08 * t, 0.03 * t, 0.045 * t, 0.015, c='#ffffff', g=0.5)
def g_ovo(m, c, t=1.0, g=0.4): m.sph(0, 0.16 * t, 0, 0.12 * t, 0.17 * t, 0.12 * t, c=c, g=g); m.sph(-0.04 * t, 0.22 * t, 0.07 * t, 0.025 * t, 0.045 * t, 0.012, c='#ffffff', g=0.5)
def g_cristal(m, c, t=1.0, g=0.5):
    m.tcyl(0, 0.0, 0, 0.08 * t, 0.1 * t, 0.26 * t, c, r=0.01 * t, g=g); m.tcyl(0, 0.26 * t, 0, 0.1 * t, 0.0001 + 0.003, 0.14 * t, c, r=0.0, g=g)
def g_lagrima(m, c, t=1.0, g=0.45): m.sph(0, 0.11 * t, 0, 0.11 * t, c=c, g=g); m.tcyl(0, 0.16 * t, 0, 0.1 * t, 0.012, 0.16 * t, c, r=0.004, g=g)
def g_cubo(m, c, t=1.0, g=0.4): m.rbox(-0.1 * t, 0.0, -0.1 * t, 0.2 * t, 0.2 * t, 0.2 * t, c, r=0.03 * t, rot=[0, 45, 0], g=g); m.rbox(-0.06 * t, 0.2 * t, -0.06 * t, 0.12 * t, 0.01, 0.12 * t, '#ffffff', r=0.004, rot=[0, 45, 0], g=0.4)
def g_cluster(m, c, t=1.0, g=0.5):
    for k, (x, z, h, rr) in enumerate([(0, 0, 0.32, 0.06), (0.1, 0.04, 0.22, 0.05), (-0.09, 0.05, 0.2, 0.05), (0.03, -0.1, 0.18, 0.045), (-0.04, 0.12, 0.14, 0.04)]):
        m.tcyl(x * t, 0.0, z * t, rr * t * 1.3, rr * t, h * t, c, r=0.008, g=g); m.tcyl(x * t, h * t, z * t, rr * t, 0.0001 + 0.003, rr * t * 1.4, c, r=0.0, g=g)
    m.cyl(0, 0, 0, 0.17 * t, 0.04 * t, '#6b6f85', r=0.015)
def g_coracao(m, c, t=1.0, g=0.45):
    for s in (-1, 1): m.sph(s * 0.07 * t, 0.2 * t, 0, 0.09 * t, c=c, g=g)
    m.tcyl(0, 0.02 * t, 0, 0.14 * t, 0.0001 + 0.005, 0.15 * t, c, r=0.02, g=g) if False else m.tcyl(0, 0.01 * t, 0, 0.0001 + 0.005, 0.16 * t, 0.19 * t, c, r=0.01, g=g)
GEMAS = {'brilhante': g_brilhante, 'esfera': g_esfera, 'ovo': g_ovo, 'cristal': g_cristal, 'lágrima': g_lagrima, 'cubo': g_cubo, 'aglomerado': g_cluster, 'coração': g_coracao}
GEMA_CORES = [('Rubi', '#ff4f6a'), ('Safira', '#4f7bff'), ('Esmeralda', '#3fd68a'), ('Topázio', '#ffc94a'), ('Ametista', '#a46bff'), ('Água-marinha', '#6fe8f0'), ('Ônix', '#3b3f55'), ('Opala', '#f2d6ff'),
              ('Citrino', '#ffa84a'), ('Turmalina', '#ff7fb8'), ('Quartzo rosa', '#ffb6d0'), ('Diamante', '#e6f4ff'), ('Jade', '#7bd58e'), ('Granada', '#c23a4a'), ('Peridoto', '#c8e85a'), ('Zircão', '#9fb8ff')]

# ----------------------------------------------------------------- moedas e medalhas
METAIS = {'Bronze': '#c98a4a', 'Prata': '#d6dbe8', 'Ouro': '#ffd45e', 'Cobre': '#e08a5a', 'Platina': '#eef2fa', 'Neon': '#58f0e6', 'Rosa': '#ff9fc0', 'Aço': '#aab1c0'}
def moeda_base(m, c, r=0.2, esp=0.04):
    m.cyl(0, 0, 0, r, esp, c, r=esp * 0.45, rot=[90, 0, 0], yc=False, n='moeda'); m.tor(0, r, 0, r - 0.025, 0.008, '#ffffff', rot=[90, 0, 0], g=0.0) if False else None
def mo_estrela(m, c):
    m.cyl(0, 0.2, 0, 0.2, 0.04, c, r=0.018, rot=[90, 0, 0], yc=True); m.cyl(0, 0.2, 0.025, 0.15, 0.012, '#ffffff', r=0.005, rot=[90, 0, 0], yc=True, g=0.05)
    for k in range(5): a = math.radians(k * 72); m.cap([0, 0.2, 0.034], [math.sin(a) * 0.1, 0.2 + math.cos(a) * 0.1, 0.034], 0.016, c)
def mo_coroa(m, c):
    m.cyl(0, 0.2, 0, 0.2, 0.04, c, r=0.018, rot=[90, 0, 0], yc=True); m.rbox(-0.09, 0.15, 0.022, 0.18, 0.08, 0.016, '#ffffff', r=0.006)
    for k in range(3): m.sph(-0.07 + k * 0.07, 0.24, 0.03, 0.02, c='#ffffff')
def mo_robo(m, c):
    m.cyl(0, 0.2, 0, 0.2, 0.04, c, r=0.018, rot=[90, 0, 0], yc=True); m.rbox(-0.07, 0.15, 0.022, 0.14, 0.1, 0.016, '#ffffff', r=0.02); m.sph(-0.03, 0.21, 0.04, 0.012, c='#14121e'); m.sph(0.03, 0.21, 0.04, 0.012, c='#14121e')
def mo_livro(m, c):
    m.cyl(0, 0.2, 0, 0.2, 0.04, c, r=0.018, rot=[90, 0, 0], yc=True); m.rbox(-0.09, 0.15, 0.022, 0.08, 0.1, 0.016, '#ffffff', r=0.006); m.rbox(0.01, 0.15, 0.022, 0.08, 0.1, 0.016, '#ffffff', r=0.006)
def mo_folha(m, c):
    m.cyl(0, 0.2, 0, 0.2, 0.04, c, r=0.018, rot=[90, 0, 0], yc=True); m.sph(0, 0.2, 0.03, 0.07, 0.1, 0.012, c='#ffffff', rot=[0, 0, 30])
def mo_coruja(m, c):
    m.cyl(0, 0.2, 0, 0.2, 0.04, c, r=0.018, rot=[90, 0, 0], yc=True); m.sph(0, 0.19, 0.03, 0.09, 0.11, 0.012, c='#ffffff'); m.sph(-0.04, 0.22, 0.045, 0.03, 0.03, 0.01, c='#14121e'); m.sph(0.04, 0.22, 0.045, 0.03, 0.03, 0.01, c='#14121e')
MOEDAS = {'Estrela': mo_estrela, 'Coroa': mo_coroa, 'Robô': mo_robo, 'Livro': mo_livro, 'Folha': mo_folha, 'Coruja': mo_coruja}
def medalha(m, c, fita='#ff7fb8'):
    m.cap([-0.1, 0.4, 0], [0, 0.22, 0], 0.03, fita); m.cap([0.1, 0.4, 0], [0, 0.22, 0], 0.03, fita)
    m.cyl(0, 0.2, 0, 0.14, 0.04, c, r=0.016, rot=[90, 0, 0], yc=True); m.sph(0, 0.2, 0.03, 0.07, 0.07, 0.012, c='#ffffff')
def ficha(m, c):
    m.cyl(0, 0.02, 0, 0.18, 0.05, c, r=0.02); m.tor(0, 0.07, 0, 0.12, 0.012, '#ffffff');
    for k in range(6): a = math.radians(k * 60); m.rbox(math.sin(a) * 0.17 - 0.02, 0.03, math.cos(a) * 0.17 - 0.02, 0.04, 0.04, 0.04, '#ffffff', r=0.01, rot=[0, k * 60, 0])
def pilha_moedas(m, c):
    for k in range(5): m.cyl(0.0 + (k % 2) * 0.01, k * 0.042, 0, 0.16, 0.04, c, r=0.016)
# ----------------------------------------------------------------- lingotes e minérios
def lingote(m, c):
    m.rbox(-0.25, 0, -0.12, 0.5, 0.14, 0.24, c, r=0.04); m.rbox(-0.2, 0.12, -0.08, 0.4, 0.04, 0.16, c, r=0.02, g=0.1)
def pilha_lingotes(m, c):
    for k, (x, y, z) in enumerate([(-0.14, 0, 0), (0.14, 0, 0), (0, 0.13, 0)]): m.rbox(x - 0.12, y, z - 0.07, 0.24, 0.12, 0.14, c, r=0.03)
def pepita(m, c):
    for x, y, z, r in [(0, 0.1, 0, 0.12), (0.1, 0.07, 0.06, 0.08), (-0.09, 0.06, 0.04, 0.07), (0.02, 0.05, -0.09, 0.07)]: m.sph(x, y, z, r, r * 0.85, r, c=c, g=0.1)
def minerio(m, c, rocha='#7d8296'):
    m.sph(0, 0.12, 0, 0.22, 0.14, 0.18, c=rocha); m.sph(0.05, 0.1, 0.1, 0.12, 0.09, 0.1, c=rocha)
    for x, y, z, r in [(-0.08, 0.2, 0.08, 0.05), (0.08, 0.16, 0.14, 0.04), (0.0, 0.24, -0.02, 0.045), (-0.14, 0.12, 0.12, 0.035)]: m.sph(x, y, z, r, c=c, g=0.5)
def cristal_energia(m, c, t=1.0):
    m.tcyl(0, 0.0, 0, 0.1 * t, 0.13 * t, 0.06 * t, '#3b3f55', r=0.01); m.tcyl(0, 0.06 * t, 0, 0.1 * t, 0.08 * t, 0.34 * t, c, r=0.006, g=1.0); m.tcyl(0, 0.4 * t, 0, 0.08 * t, 0.0001 + 0.002, 0.14 * t, c, r=0.0, g=1.0)
    m.tor(0, 0.06 * t, 0, 0.12 * t, 0.012, '#ffffff', g=0.8); m.sph(0, 0.28 * t, 0, 0.04 * t, c='#ffffff', g=0.9)
# ----------------------------------------------------------------- poções
def pocao(m, forma, c, rolha='#c98a4a'):
    if forma == 'redondo': m.sph(0, 0.2, 0, 0.2, c='#dff4ff', g=0.0); m.sph(0, 0.16, 0, 0.17, 0.14, 0.17, c=c, g=0.6); m.cyl(0, 0.36, 0, 0.06, 0.13, '#dff4ff', r=0.02); m.cyl(0, 0.46, 0, 0.065, 0.06, rolha, r=0.02)
    elif forma == 'alto': m.rbox(-0.1, 0, -0.1, 0.2, 0.46, 0.2, '#dff4ff', r=0.07); m.rbox(-0.085, 0.015, -0.085, 0.17, 0.3, 0.17, c, r=0.06, g=0.6); m.cyl(0, 0.46, 0, 0.055, 0.1, '#dff4ff', r=0.02); m.cyl(0, 0.56, 0, 0.06, 0.05, rolha, r=0.02)
    elif forma == 'triangular': m.tcyl(0, 0.0, 0, 0.2, 0.06, 0.32, '#dff4ff', r=0.03); m.tcyl(0, 0.015, 0, 0.18, 0.058, 0.22, c, r=0.02, g=0.6); m.cyl(0, 0.32, 0, 0.055, 0.14, '#dff4ff', r=0.02); m.cyl(0, 0.46, 0, 0.06, 0.05, rolha, r=0.02)
    elif forma == 'coração':
        for s in (-1, 1): m.sph(s * 0.08, 0.28, 0, 0.12, c='#dff4ff'); m.sph(s * 0.08, 0.27, 0, 0.1, c=c, g=0.6)
        m.tcyl(0, 0.0, 0, 0.0001 + 0.005, 0.2, 0.28, '#dff4ff', r=0.01); m.cyl(0, 0.4, 0, 0.05, 0.1, '#dff4ff', r=0.02); m.cyl(0, 0.5, 0, 0.055, 0.05, rolha, r=0.02)
    elif forma == 'tubo': m.cyl(0, 0, 0, 0.07, 0.4, '#dff4ff', r=0.03); m.cyl(0, 0.015, 0, 0.055, 0.28, c, r=0.02, g=0.6); m.cyl(0, 0.4, 0, 0.075, 0.05, rolha, r=0.02)
    elif forma == 'estrela':
        m.cyl(0, 0.0, 0, 0.18, 0.28, '#dff4ff', r=0.07); m.cyl(0, 0.012, 0, 0.165, 0.2, c, r=0.06, g=0.6); m.cyl(0, 0.28, 0, 0.06, 0.12, '#dff4ff', r=0.02); m.cyl(0, 0.4, 0, 0.065, 0.05, rolha, r=0.02)
        for k in range(5): a = math.radians(k * 72); m.sph(math.sin(a) * 0.1, 0.12, math.cos(a) * 0.1 + 0.03, 0.02, c='#ffffff', g=0.9)
    elif forma == 'gota': m.sph(0, 0.16, 0, 0.17, 0.2, 0.17, c='#dff4ff'); m.sph(0, 0.14, 0, 0.15, 0.17, 0.15, c=c, g=0.6); m.tcyl(0, 0.3, 0, 0.1, 0.05, 0.14, '#dff4ff', r=0.02); m.cyl(0, 0.44, 0, 0.055, 0.05, rolha, r=0.02)
    else: m.rbox(-0.14, 0, -0.14, 0.28, 0.3, 0.28, '#dff4ff', r=0.07); m.rbox(-0.12, 0.015, -0.12, 0.24, 0.2, 0.24, c, r=0.06, g=0.6); m.cyl(0, 0.3, 0, 0.06, 0.12, '#dff4ff', r=0.02); m.cyl(0, 0.42, 0, 0.065, 0.05, rolha, r=0.02)
# ----------------------------------------------------------------- livros
SIMBOLOS = ['estrela', 'engrenagem', 'folha', 'chama', 'gota', 'olho', 'lua', 'chave', 'coração', 'raio']
def livro_item(m, c, c2='#fffaf0', simbolo=0, grosso=1.0):
    t = 0.07 * grosso
    m.rbox(-0.14, 0, -0.2, 0.28, t * 2 + 0.02, 0.4, c, r=0.02); m.rbox(-0.125, 0.015, -0.19, 0.265, t * 2 - 0.01, 0.38, c2, r=0.008); m.rbox(-0.14, 0, -0.2, 0.04, t * 2 + 0.02, 0.4, c, r=0.02)
    y = t * 2 + 0.02; m.rbox(-0.1, y - 0.004, -0.14, 0.2, 0.012, 0.28, c, r=0.004)
    s = simbolo % len(SIMBOLOS)
    if s == 0: m.sph(0, y + 0.012, 0, 0.05, 0.012, 0.05, c='#ffd45e', g=0.5)
    elif s == 1: m.cyl(0, y + 0.002, 0, 0.05, 0.012, '#d3d8e2', r=0.003)
    elif s == 2: m.sph(0, y + 0.012, 0, 0.03, 0.012, 0.06, c='#7bd58e')
    elif s == 3: m.sph(0, y + 0.012, 0, 0.03, 0.012, 0.06, c='#ff8f4a', g=0.5)
    elif s == 4: m.sph(0, y + 0.012, 0, 0.04, 0.012, 0.055, c='#6aa8ff', g=0.4)
    elif s == 5: m.sph(0, y + 0.012, 0, 0.06, 0.012, 0.035, c='#ffffff'); m.sph(0, y + 0.02, 0, 0.02, 0.01, 0.02, c='#3b3f55')
    elif s == 6: m.sph(0, y + 0.012, 0, 0.05, 0.012, 0.05, c='#fff3a8', g=0.4)
    elif s == 7: m.rbox(-0.01, y + 0.002, -0.05, 0.02, 0.012, 0.1, '#ffd45e', r=0.004)
    elif s == 8: m.sph(-0.02, y + 0.012, 0, 0.03, 0.012, 0.03, c='#ff6b8a'); m.sph(0.02, y + 0.012, 0, 0.03, 0.012, 0.03, c='#ff6b8a')
    else: m.rbox(-0.01, y + 0.002, -0.05, 0.02, 0.012, 0.1, '#ffe14a', r=0.004, rot=[0, 25, 0], g=0.5)
def pilha_livros_item(m, c, c2):
    for k, (w, d) in enumerate([(0.36, 0.28), (0.32, 0.26), (0.3, 0.24)]): m.rbox(-w / 2, k * 0.07, -d / 2, w, 0.065, d, [c, c2, '#fffaf0'][k % 3], r=0.02, rot=[0, k * 9 - 9, 0])
def grimorio(m, c, c2='#ffd45e'):
    m.rbox(-0.17, 0, -0.22, 0.34, 0.14, 0.44, c, r=0.03); m.rbox(-0.15, 0.02, -0.2, 0.3, 0.1, 0.4, '#fffaf0', r=0.01); m.rbox(-0.17, 0.12, -0.22, 0.34, 0.04, 0.44, c, r=0.03)
    m.sph(0, 0.17, 0, 0.07, 0.015, 0.07, c=c2, g=0.7); m.tor(0, 0.16, 0, 0.1, 0.01, c2, g=0.6)
    for k in range(4): m.sph(-0.06 + (k % 2) * 0.12, 0.17, -0.12 + (k // 2) * 0.24, 0.02, c=c2, g=0.8)
def pergaminho(m, c):
    m.cyl(0, 0.0, 0, 0.05, 0.42, c, r=0.02, rot=[0, 0, 90], yc=True) if False else m.cap([-0.2, 0.06, 0], [0.2, 0.06, 0], 0.06, c)
    m.rbox(-0.18, 0.0, -0.14, 0.36, 0.012, 0.28, '#fff3d8', r=0.005, rot=[0, 0, 0]); m.cap([-0.2, 0.06, 0.15], [0.2, 0.06, 0.15], 0.04, '#c98a4a')
    for k in range(4): m.rbox(-0.13, 0.013, -0.1 + k * 0.06, 0.24 - (k % 2) * 0.06, 0.004, 0.012, '#8a6a4a', r=0.002)
def mapa(m, c):
    m.rbox(-0.2, 0.0, -0.15, 0.4, 0.012, 0.3, '#fff3d8', r=0.005); m.rbox(-0.2, 0.0, -0.15, 0.4, 0.016, 0.02, c, r=0.004)
    m.sph(0.1, 0.016, -0.04, 0.03, 0.008, 0.03, c='#ff5f76'); m.cap([-0.14, 0.014, 0.08], [-0.02, 0.014, 0.0], 0.006, '#8a6a4a'); m.cap([-0.02, 0.014, 0.0], [0.1, 0.014, -0.04], 0.006, '#8a6a4a')
    m.sph(-0.12, 0.02, -0.06, 0.04, 0.012, 0.03, c='#7bd58e')
# ----------------------------------------------------------------- relíquias
def calice(m, c): m.cyl(0, 0, 0, 0.12, 0.03, c, r=0.012); m.cyl(0, 0.03, 0, 0.025, 0.18, c, r=0.01); m.tcyl(0, 0.2, 0, 0.04, 0.14, 0.2, c, r=0.03); m.sph(0, 0.4, 0, 0.12, 0.02, 0.12, c='#ff4f6a', g=0.5); m.sph(0, 0.12, 0, 0.04, c='#4f7bff', g=0.6)
def coroa(m, c):
    m.cyl(0, 0, 0, 0.18, 0.1, c, r=0.025)
    for k in range(5): a = math.radians(k * 72); m.tcyl(math.sin(a) * 0.15, 0.1, math.cos(a) * 0.15, 0.04, 0.0001 + 0.005, 0.16, c, r=0.006); m.sph(math.sin(a) * 0.15, 0.27, math.cos(a) * 0.15, 0.03, c=[ROSA, NEON, AMARELO, VERDE, ROXO][k], g=0.9)
    m.tor(0, 0.06, 0, 0.18, 0.01, '#ffffff', g=0.3)
def anel(m, c): m.tor(0, 0.12, 0, 0.12, 0.03, c, rot=[90, 0, 0]); m.sph(0, 0.27, 0, 0.06, c='#6fe8f0', g=0.8); m.tcyl(0, 0.22, 0, 0.0001 + 0.02, 0.05, 0.05, c, r=0.0)
def colar(m, c):
    m.tor(0, 0.28, 0, 0.2, 0.012, c, rot=[0, 0, 0]) if False else None
    for k in range(14): a = math.radians(k * 14 - 90); m.sph(math.sin(a) * 0.2, 0.4 - math.cos(a) * 0.18, 0, 0.022, c=c)
    m.sph(0, 0.16, 0.0, 0.06, 0.08, 0.04, c='#ff4f6a', g=0.8)
def amuleto(m, c): m.tor(0, 0.22, 0, 0.14, 0.025, c, rot=[90, 0, 0]); m.sph(0, 0.22, 0, 0.09, 0.09, 0.04, c='#a46bff', g=0.9); m.sph(0, 0.22, 0.04, 0.03, c='#ffffff', g=1)
def estatueta(m, c): m.cyl(0, 0, 0, 0.16, 0.06, '#8a8fa6', r=0.02); m.sph(0, 0.2, 0, 0.1, 0.14, 0.09, c=c, g=0.1); m.sph(0, 0.4, 0, 0.07, c=c); m.cap([-0.1, 0.24, 0], [-0.17, 0.14, 0.02], 0.03, c); m.cap([0.1, 0.24, 0], [0.17, 0.34, 0.02], 0.03, c)
def escudo(m, c): m.sph(0, 0.2, 0, 0.2, 0.24, 0.04, c=c); m.sph(0, 0.2, 0.03, 0.12, 0.15, 0.02, c='#ffffff', g=0.15); m.sph(0, 0.2, 0.05, 0.05, 0.05, 0.02, c='#ff4f6a', g=0.6)
def espada(m, c):
    m.rbox(-0.025, 0.1, -0.008, 0.05, 0.42, 0.016, '#e8eef8', r=0.008); m.tcyl(0, 0.52, 0, 0.025, 0.0001 + 0.002, 0.06, '#e8eef8', r=0.0); m.rbox(-0.1, 0.08, -0.02, 0.2, 0.03, 0.04, c, r=0.012); m.cyl(0, -0.04, 0, 0.018, 0.12, '#6b4a3a', r=0.008); m.sph(0, -0.05, 0, 0.03, c=c, g=0.3)
def vaso_antigo(m, c): m.cyl(0, 0, 0, 0.1, 0.04, c, r=0.015); m.sph(0, 0.18, 0, 0.15, 0.17, 0.15, c=c); m.cyl(0, 0.3, 0, 0.07, 0.1, c, r=0.02); m.tor(0, 0.4, 0, 0.08, 0.015, c); m.tor(0, 0.18, 0, 0.152, 0.01, '#ffffff', g=0.3)
def lanterna_magica(m, c): m.cyl(0, 0, 0, 0.1, 0.04, c, r=0.012); m.cyl(0, 0.04, 0, 0.09, 0.2, '#e8f8ff', r=0.03, g=0.1); m.sph(0, 0.15, 0, 0.05, c='#ffd45e', g=1.0); m.cyl(0, 0.24, 0, 0.11, 0.03, c, r=0.01); m.tor(0, 0.32, 0, 0.05, 0.01, c, rot=[0, 0, 0])
def relogio_bolso(m, c): m.cyl(0, 0.0, 0, 0.17, 0.05, c, r=0.02); m.cyl(0, 0.05, 0, 0.14, 0.006, '#fffaf0', r=0.002); m.rbox(-0.005, 0.056, 0, 0.01, 0.003, 0.1, '#3b3f55', r=0.001); m.rbox(0, 0.056, -0.005, 0.07, 0.003, 0.01, '#3b3f55', r=0.001); m.tor(0, 0.0, -0.2, 0.05, 0.012, c, rot=[90, 0, 0])
def bussola(m, c): m.cyl(0, 0, 0, 0.18, 0.06, c, r=0.02); m.cyl(0, 0.06, 0, 0.15, 0.006, '#fffaf0', r=0.002); m.sph(0.0, 0.075, 0.04, 0.012, 0.006, 0.06, c='#ff4f6a', rot=[0, 0, 0]); m.sph(0.0, 0.075, -0.04, 0.012, 0.006, 0.05, c='#4f7bff')
def trofeu(m, c): m.rbox(-0.15, 0, -0.1, 0.3, 0.06, 0.2, '#6b6f85', r=0.02); m.cyl(0, 0.06, 0, 0.03, 0.14, c, r=0.01); m.tcyl(0, 0.2, 0, 0.04, 0.14, 0.2, c, r=0.03); m.tor(-0.15, 0.3, 0, 0.05, 0.012, c, rot=[0, 0, 0]); m.sph(0, 0.45, 0, 0.05, 0.02, 0.05, c='#ffffff', g=0.2)
RELIQUIAS = {'Cálice': calice, 'Coroa': coroa, 'Anel': anel, 'Colar': colar, 'Amuleto': amuleto, 'Estatueta': estatueta, 'Escudo': escudo, 'Espada': espada, 'Vaso antigo': vaso_antigo, 'Lanterna mágica': lanterna_magica, 'Relógio de bolso': relogio_bolso, 'Bússola': bussola, 'Troféu': trofeu}
# ----------------------------------------------------------------- chaves e baús
def chave(m, c, tipo=0):
    m.tor(-0.18, 0.1, 0, 0.07 + 0.01 * tipo, 0.02, c, rot=[90, 0, 0]); m.cap([-0.11, 0.1, 0], [0.22, 0.1, 0], 0.02, c)
    for k in range(2 + tipo % 2): m.rbox(0.12 + k * 0.05, 0.0, -0.012, 0.03 + 0.01 * (k % 2) * tipo, 0.1, 0.024, c, r=0.006)
    if tipo % 3 == 2: m.sph(-0.18, 0.1, 0.0, 0.03, c='#6fe8f0', g=0.9)
def bau(m, c, tipo=0, metal='#ffd45e'):
    m.rbox(-0.25, 0, -0.16, 0.5, 0.2, 0.32, c, r=0.04); m.sph(0, 0.2, 0, 0.25, 0.13, 0.16, c=c) if tipo % 2 == 0 else m.rbox(-0.25, 0.2, -0.16, 0.5, 0.1, 0.32, c, r=0.04)
    for s in (-1, 1): m.rbox(s * 0.16 - 0.02, 0, -0.165, 0.04, 0.3 if tipo % 2 else 0.31, 0.33, metal, r=0.01)
    m.rbox(-0.03, 0.1, 0.15, 0.06, 0.08, 0.03, metal, r=0.01)
    if tipo >= 3: m.sph(0, 0.34, 0, 0.04, c='#ff4f6a', g=0.9)
    if tipo >= 4: m.tor(0, 0.22, 0, 0.27, 0.01, '#6fe8f0', g=0.8)
