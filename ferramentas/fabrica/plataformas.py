# -*- coding: utf-8 -*-
"""As 10 PLATAFORMAS DE TRABALHO do XODÓ + estantes de 3 tamanhos + altar do livro de feitiços.
Estilo das imagens de referência do doug: base pastel rosa/verde-água, formas macias e arredondadas, luz neon.
Escala: 1 unidade da Oficina (a plataforma ocupa ~3 × 3)."""
import math
from modelo import *

def base_plat(m, w=3.0, d=3.0, c1='$1', c2='$2', redonda=False):
    if redonda:
        m.cyl(0, 0, 0, w / 2, 0.14, c1, r=0.06); m.cyl(0, 0.14, 0, w / 2 - 0.16, 0.08, c2, r=0.04); m.tor(0, 0.2, 0, w / 2 - 0.1, 0.022, NEON, g=1.0)
    else:
        m.rbox(-w / 2, 0, -d / 2, w, 0.14, d, c1, r=0.06); m.rbox(-w / 2 + 0.14, 0.14, -d / 2 + 0.14, w - 0.28, 0.08, d - 0.28, c2, r=0.04)
        m.rbox(-w / 2 + 0.04, 0.17, -d / 2 + 0.04, w - 0.08, 0.02, 0.04, NEON, r=0.01, g=0.9)
        m.rbox(-w / 2 + 0.04, 0.17, d / 2 - 0.08, w - 0.08, 0.02, 0.04, NEON, r=0.01, g=0.9)
    return 0.22

def degrau_entrada(m, z, w=1.0):
    m.rbox(-w / 2, 0, z, w, 0.08, 0.4, '$2', r=0.03); m.rbox(-w / 2 + 0.1, 0.08, z + 0.05, w - 0.2, 0.04, 0.3, '#ffffff', r=0.02)

def braco_robo(m, x, y, z, esc=1.0, ang=0, c='#fbf8ff'):
    """Braço de 3 segmentos estilo imagem do doug (branco-rosado, juntas esféricas)."""
    m.cyl(x, y, z, 0.28 * esc, 0.08 * esc, '$1', r=0.03); m.cyl(x, y + 0.08 * esc, z, 0.2 * esc, 0.2 * esc, c, r=0.07)
    m.sph(x, y + 0.34 * esc, z, 0.14 * esc, c='$1')
    a = math.radians(ang); dx, dz = math.sin(a), math.cos(a)
    p1 = (x + dx * 0.2 * esc, y + 0.95 * esc, z + dz * 0.2 * esc); m.cap([x, y + 0.34 * esc, z], p1, 0.075 * esc, c); m.sph(*p1, 0.1 * esc, c='$1')
    p2 = (x + dx * 0.85 * esc, y + 0.78 * esc, z + dz * 0.85 * esc); m.cap(p1, p2, 0.065 * esc, c); m.sph(*p2, 0.085 * esc, c='$2')
    p3 = (x + dx * 1.0 * esc, y + 0.5 * esc, z + dz * 1.0 * esc); m.cap(p2, p3, 0.055 * esc, c)
    m.rbox(p3[0] - 0.09 * esc, p3[1] - 0.06 * esc, p3[2] - 0.07 * esc, 0.18 * esc, 0.1 * esc, 0.14 * esc, '$2', r=0.03 * esc)
    for s in (-1, 1): m.cap([p3[0] + s * 0.05 * esc, p3[1] - 0.05 * esc, p3[2]], [p3[0] + s * 0.07 * esc, p3[1] - 0.2 * esc, p3[2] + 0.02 * esc], 0.02 * esc, PRETO)
    return p3

def caixa_obj(m, x, y, z, s=0.3, c='#d9a86b', tampa=True):
    m.rbox(x - s / 2, y, z - s / 2, s, s, s, c, r=s * 0.12)
    if tampa: m.rbox(x - s / 2 - 0.01, y + s * 0.82, z - s / 2 - 0.01, s + 0.02, s * 0.2, s + 0.02, '#c28d52', r=s * 0.08)
    m.rbox(x - s * 0.1, y + s * 0.2, z + s / 2 - 0.004, s * 0.2, s * 0.14, 0.02, '#f6e7b8', r=0.01)

def monitor(m, x, y, z, w=0.9, h=0.55, c_tela='#2a86d4', ang=0, g=0.4):
    m.rbox(x - 0.06, y, z - 0.05, 0.12, 0.28, 0.1, '$2', r=0.03); m.rbox(x - 0.22, y, z - 0.1, 0.44, 0.04, 0.2, '$2', r=0.02)
    m.rbox(x - w / 2, y + 0.26, z - 0.05, w, h, 0.1, '#24222e', r=0.04, rot=[0, ang, 0]); m.rbox(x - w / 2 + 0.04, y + 0.3, z + 0.0, w - 0.08, h - 0.08, 0.06, c_tela, r=0.03, g=g, rot=[0, ang, 0])

def rack(m, x, z, h=1.8, w=0.7, d=0.6, c='$1', unidades=6):
    m.rbox(x - w / 2, 0.22, z - d / 2, w, h, d, c, r=0.07)
    for k in range(unidades):
        y = 0.34 + k * (h - 0.2) / unidades
        m.rbox(x - w / 2 + 0.06, y, z + d / 2 - 0.01, w - 0.12, (h - 0.2) / unidades - 0.05, 0.03, '$2', r=0.02)
        m.rbox(x - w / 2 + 0.1, y + 0.05, z + d / 2 + 0.01, 0.1, 0.03, 0.01, NEON if k % 2 else ROSA, r=0.005, g=1.0)
        m.rbox(x + 0.1, y + 0.05, z + d / 2 + 0.01, 0.12, 0.03, 0.01, '#ffffff', r=0.005)

def livro(m, x, y, z, w=0.14, h=0.2, d=0.03, c='$1', rot=None):
    m.rbox(x - w / 2, y, z - d / 2, w, h, d, c, r=0.008, rot=rot)

def pilha_livros(m, x, y, z, n=4, cores=None):
    cores = cores or ['$1', '$2', ROSA, AMARELO, NEON, ROXO]
    for k in range(n): m.rbox(x - 0.16 + (k % 2) * 0.02, y + k * 0.06, z - 0.12, 0.32, 0.055, 0.24, cores[k % len(cores)], r=0.015, rot=[0, (k * 11) % 20 - 8, 0])

def engrenagem(m, x, y, z, r=0.2, c='#c9ced8', ax='y'):
    rot = [90, 0, 0] if ax == 'z' else None
    m.cyl(x, y, z, r, 0.06, c, r=0.015, rot=rot, yc=True)
    n = 8
    for k in range(n):
        a = math.radians(k * 360 / n)
        if ax == 'y': m.rbox(x + math.sin(a) * (r + 0.02) - 0.03, y - 0.03, z + math.cos(a) * (r + 0.02) - 0.03, 0.06, 0.06, 0.06, c, r=0.01)
        else: m.rbox(x + math.sin(a) * (r + 0.02) - 0.03, y + math.cos(a) * (r + 0.02) - 0.03, z - 0.03, 0.06, 0.06, 0.06, c, r=0.01)

# ----------------------------------------------------------------------------- as 10 plataformas
def p_cognitiva(m):  # 1 — Plataforma cognitiva básica: peças para encaixar e classificar, com braço pequeno
    y = base_plat(m); m.rbox(-1.1, y, -0.5, 1.4, 0.38, 1.0, '$3', r=0.08)
    m.rbox(-1.0, y + 0.38, -0.4, 1.2, 0.03, 0.8, '#fff6e6', r=0.015)
    # peças de encaixar
    m.cyl(-0.65, y + 0.41, -0.15, 0.13, 0.12, ROSA, r=0.04); m.rbox(-0.2, y + 0.41, -0.28, 0.26, 0.12, 0.26, AZUL, r=0.04); m.tcyl(-0.62, y + 0.41, 0.2, 0.15, 0.0001 + 0.02, 0.2, AMARELO, r=0.02); m.sph(-0.2, y + 0.5, 0.2, 0.13, c=VERDE)
    for k in range(4): m.cyl(0.0 + (k % 2) * 0.2 - 0.1, y + 0.38, -0.1 + (k // 2) * 0.3, 0.05, 0.015, '#d8cfe6', r=0.005)
    braco_robo(m, 0.9, y, -0.2, 0.8, 270)
    monitor(m, 0.2, y + 0.0, -1.15, 0.8, 0.5)
    caixa_obj(m, 0.95, y, 1.0, 0.3); caixa_obj(m, 0.6, y, 1.15, 0.24, '#e9b7d0')
    degrau_entrada(m, 1.5)

def p_memoria(m):  # 2 — Terminal de memória: torres de servidor + painel de cartões
    y = base_plat(m)
    rack(m, -0.9, -0.6, 1.9, 0.75, 0.62, '$1', 7); rack(m, 0.0, -0.7, 2.2, 0.75, 0.62, '$1', 8); rack(m, 0.9, -0.6, 1.9, 0.75, 0.62, '$1', 7)
    m.rbox(-1.3, y, 0.2, 2.6, 0.5, 0.8, '$3', r=0.1); m.rbox(-1.2, y + 0.5, 0.25, 2.4, 0.03, 0.7, '#2a2840', r=0.02)
    for k in range(8): m.rbox(-1.05 + k * 0.28, y + 0.54, 0.35, 0.2, 0.014, 0.45, [NEON, ROSA, AMARELO, VERDE][k % 4], r=0.006, g=0.9)
    monitor(m, 0.0, y + 0.5, 0.62, 1.0, 0.4, '#8a6fe0', g=0.6)
    m.tor(0, 1.7, -0.7, 0.3, 0.02, NEON, rot=[90, 0, 0], g=1); degrau_entrada(m, 1.5)

def p_logica(m):  # 3 — Bancada de lógica: portas lógicas como blocos + monitor grande
    y = base_plat(m); m.rbox(-1.3, y, -0.3, 2.6, 0.7, 1.2, '$3', r=0.1); m.rbox(-1.25, y + 0.7, -0.25, 2.5, 0.04, 1.1, '$1', r=0.03)
    monitor(m, -0.5, y + 0.74, -0.5, 1.3, 0.8, '#3d86c8', g=0.5)
    # blocos lógicos
    for k, c in enumerate([ROSA, AMARELO, VERDE, ROXO, LARANJA]):
        m.rbox(0.1 + k * 0.22, y + 0.74, 0.1, 0.18, 0.12, 0.3, c, r=0.04, rot=[0, (k - 2) * 6, 0]); m.rbox(0.13 + k * 0.22, y + 0.86, 0.18, 0.12, 0.02, 0.1, '#ffffff', r=0.005)
    m.cap([0.18, y + 0.82, 0.05], [0.86, y + 0.82, 0.05], 0.012, NEON, g=1.0)
    engrenagem(m, 1.05, y + 0.8, -0.2, 0.13); m.sph(1.15, y + 0.95, 0.35, 0.09, c=AMARELO, g=0.9)
    for sx in (-1, 1): m.cyl(sx * 1.15, y + 0.74, 0.5, 0.1, 0.1, '$2')
    degrau_entrada(m, 1.5)

def p_motora(m):  # 4 — Plataforma motora: braço robótico grande + esteira com caixas
    y = base_plat(m)
    braco_robo(m, -0.6, y, -0.5, 1.4, 90)
    m.rbox(-1.2, y, 0.5, 2.4, 0.2, 0.55, '#4a4f63', r=0.08); m.rbox(-1.15, y + 0.2, 0.55, 2.3, 0.02, 0.45, NEON, r=0.006, g=0.5)
    for k in range(5): m.cyl(-1.0 + k * 0.5, y + 0.21, 0.78, 0.04, 0.02, '#aab1c0', r=0.006)
    caixa_obj(m, -0.7, y + 0.2, 0.78, 0.26); caixa_obj(m, 0.1, y + 0.2, 0.78, 0.3, '#e9b7d0'); caixa_obj(m, 0.85, y + 0.2, 0.78, 0.22, '#b4d7f0')
    caixa_obj(m, 1.0, y, -0.6, 0.4, '#d9a86b'); caixa_obj(m, 1.1, y, -0.15, 0.3, '#c9ced8')
    m.rbox(0.2, y, -1.1, 0.5, 0.9, 0.12, '$3', r=0.04); m.rbox(0.26, y + 0.5, -1.03, 0.38, 0.3, 0.03, '#2a86d4', r=0.02, g=0.5)
    degrau_entrada(m, 1.5)

def p_sensorial(m):  # 5 — Laboratório sensorial: cúpula de sensores, lentes, microfone
    y = base_plat(m, redonda=True)
    m.cyl(0, y, 0, 0.55, 0.22, '$3', r=0.08); m.sph(0, y + 0.55, 0, 0.5, 0.36, 0.5, c='#d9f2ff', g=0.12); m.tor(0, y + 0.5, 0, 0.5, 0.02, NEON, g=1)
    for k in range(6):
        a = math.radians(k * 60 + 15); m.sph(math.sin(a) * 0.82, y + 0.45, math.cos(a) * 0.82, 0.11, c=[ROSA, AMARELO, VERDE, ROXO, LARANJA, AZUL][k], g=0.7)
        m.cap([math.sin(a) * 0.5, y + 0.3, math.cos(a) * 0.5], [math.sin(a) * 0.82, y + 0.45, math.cos(a) * 0.82], 0.025, METAL)
    m.cyl(0.0, y, -1.1, 0.03, 0.9, METAL); m.sph(0, y + 0.95, -1.1, 0.1, c='$1'); m.rbox(-0.6, y, 1.0, 1.2, 0.3, 0.4, '$1', r=0.1); m.rbox(-0.5, y + 0.3, 1.05, 1.0, 0.02, 0.3, NEON, r=0.005, g=0.8)
    for k in range(4): m.cyl(-0.45 + k * 0.3, y + 0.32, 1.2, 0.07, 0.1, [ROSA, NEON, AMARELO, VERDE][k], r=0.03)

def p_linguistica(m):  # 6 — Terminal linguístico: balões de fala, microfone, livro, teclado
    y = base_plat(m); m.rbox(-1.2, y, -0.2, 2.4, 0.55, 0.9, '$3', r=0.09); m.rbox(-1.15, y + 0.55, -0.15, 2.3, 0.04, 0.8, '$1', r=0.03)
    monitor(m, 0.0, y + 0.59, -0.1, 1.2, 0.7, '#7cc3e8', g=0.5)
    for k, (x, c) in enumerate([(-1.3, ROSA), (1.2, AMARELO), (0.0, VERDE)]):
        m.sph(x, y + 1.7 + k * 0.1 - 0.1 * (k == 2), -0.9 + (0.5 if k == 2 else 0), 0.3, 0.22, 0.12, c=c, g=0.6)
        m.cap([x - 0.05, y + 1.5, -0.9], [x - 0.12, y + 1.38, -0.9], 0.03, c)
    m.rbox(-0.5, y + 0.6, 0.45, 1.0, 0.05, 0.28, '#fffaf0', r=0.02)
    for k in range(10): m.rbox(-0.46 + k * 0.1, y + 0.65, 0.5, 0.075, 0.02, 0.07, '#d7d3e6', r=0.01)
    m.cyl(0.9, y + 0.6, 0.45, 0.03, 0.35, METAL); m.sph(0.9, y + 1.0, 0.45, 0.08, c=PRETO); pilha_livros(m, -1.0, y + 0.59, 0.5, 4)
    degrau_entrada(m, 1.5)

def p_simulador(m):  # 7 — Simulador: anel de realidade virtual com globo holográfico
    y = base_plat(m, redonda=True)
    m.cyl(0, y, 0, 0.45, 0.12, '$3', r=0.04); m.sph(0, y + 0.7, 0, 0.38, c='#8fd8ff', g=0.5)
    for k in range(3): m.tor(0, y + 0.7, 0, 0.5 + k * 0.08, 0.015, [NEON, ROSA, AMARELO][k], rot=[k * 60, k * 40, 0], g=1)
    for k in range(4):
        a = math.radians(k * 90 + 45); m.cyl(math.sin(a) * 1.15, y, math.cos(a) * 1.15, 0.08, 1.4, '$1'); m.rbox(math.sin(a) * 1.15 - 0.2, y + 0.8, math.cos(a) * 1.15 - 0.05, 0.4, 0.5, 0.06, '#2a86d4', r=0.03, g=0.4, rot=[0, k * 90 + 45 + 180, 0])
    m.rbox(-0.4, y, 1.0, 0.8, 0.3, 0.5, '$1', r=0.1); m.cyl(0, y + 0.3, 1.2, 0.03, 0.14, METAL); m.sph(0, y + 0.5, 1.2, 0.06, c=VERM, g=0.7)

def p_invencao(m):  # 8 — Laboratório de invenção: bancada, impressora 3D, engrenagens, lâmpada
    y = base_plat(m); m.rbox(-1.3, y, -0.9, 2.6, 0.75, 0.8, '$3', r=0.08); m.rbox(-1.25, y + 0.75, -0.85, 2.5, 0.04, 0.7, '$1', r=0.03)
    # impressora 3D
    m.rbox(-1.1, y + 0.79, -0.8, 0.8, 0.12, 0.6, '#aab1c0', r=0.04)
    for sx in (-1, 1): m.rbox(-0.7 + sx * 0.34 - 0.03, y + 0.9, -0.55, 0.06, 0.8, 0.06, '$2', r=0.02)
    m.rbox(-1.05, y + 1.6, -0.6, 0.7, 0.07, 0.08, '$2', r=0.02); m.rbox(-0.85, y + 1.3, -0.6, 0.12, 0.2, 0.1, NEON, r=0.03, g=0.9); m.rbox(-0.9, y + 0.95, -0.7, 0.2, 0.3, 0.2, ROSA, r=0.05, g=0.2)
    engrenagem(m, 0.15, y + 1.0, -0.6, 0.2, '#c9ced8', 'z'); engrenagem(m, 0.5, y + 0.9, -0.6, 0.13, AMARELO, 'z')
    m.sph(1.0, y + 1.1, -0.6, 0.14, c=AMARELO, g=1.0); m.cyl(1.0, y + 0.79, -0.6, 0.05, 0.1, METAL)
    for k in range(5): m.cap([0.6 + k * 0.1, y + 0.82, -0.3], [0.62 + k * 0.1, y + 1.0, -0.3], 0.015, [ROSA, NEON, AMARELO, VERDE, ROXO][k])
    braco_robo(m, 0.9, y, 0.5, 0.6, 200); caixa_obj(m, -0.9, y, 0.6, 0.3, '#e9b7d0')
    degrau_entrada(m, 1.55)

def p_livros(m):  # 9 — Estação de produção de livros: prensa, esteira, pilhas
    y = base_plat(m); m.rbox(-1.2, y, -0.9, 1.3, 0.9, 1.1, '$1', r=0.12); m.rbox(-1.1, y + 0.9, -0.8, 1.1, 0.12, 0.9, '$2', r=0.04)
    m.cyl(-0.55, y + 1.02, -0.35, 0.28, 0.22, '#aab1c0', r=0.06); m.rbox(-0.95, y + 1.2, -0.7, 0.8, 0.07, 0.7, '$3', r=0.02)
    m.rbox(0.3, y, -0.2, 1.1, 0.2, 1.2, '#4a4f63', r=0.06); m.rbox(0.35, y + 0.2, -0.15, 1.0, 0.015, 1.1, NEON, r=0.005, g=0.5)
    for k, c in enumerate(['$1', '$2', ROSA, AMARELO]): livro(m, 0.62 + k * 0.01, y + 0.215 + k * 0.0, -0.1 + k * 0.28, 0.5, 0.045, 0.34, c)
    pilha_livros(m, 1.0, y, 0.85, 5); pilha_livros(m, -0.8, y, 0.8, 6, [ROSA, AMARELO, '$1', NEON])
    m.rbox(-0.4, y + 0.0, 0.6, 0.7, 0.5, 0.5, '$3', r=0.08); m.rbox(-0.32, y + 0.5, 0.64, 0.56, 0.04, 0.4, '#fffaf0', r=0.01)
    degrau_entrada(m, 1.55)

def p_nucleo(m):  # 10 — Núcleo de autodesenvolvimento: cristal central com anéis orbitais
    y = base_plat(m, redonda=True)
    for k in range(3): m.cyl(0, y + k * 0.06, 0, 1.15 - k * 0.2, 0.06, ['$1', '$3', '$2'][k], r=0.02)
    m.cyl(0, y + 0.18, 0, 0.35, 0.28, '$2', r=0.08)
    m.tcyl(0, y + 0.46, 0, 0.0001 + 0.01, 0.22, 0.2, NEON, g=1.0, r=0.0) if False else None
    m.sph(0, y + 1.0, 0, 0.26, 0.4, 0.26, c='#a889ff', g=1.0); m.sph(0, y + 1.0, 0, 0.18, 0.3, 0.18, c='#ffffff', g=0.6)
    for k in range(3): m.tor(0, y + 1.0, 0, 0.5 + k * 0.12, 0.016, [NEON, ROSA, AMARELO][k], rot=[k * 55, k * 70, 20], g=1.0)
    for k in range(6):
        a = math.radians(k * 60); m.cyl(math.sin(a) * 1.3, y + 0.0, math.cos(a) * 1.3, 0.06, 0.5, '$1'); m.sph(math.sin(a) * 1.3, y + 0.58, math.cos(a) * 1.3, 0.07, c=[NEON, ROSA, AMARELO][k % 3], g=1)
    degrau_entrada(m, 1.55)

# ----------------------------------------------------------------------------- estantes e altar
def p_estante_p(m): _estante_livros(m, 0.9, 1.0, 2)
def p_estante_m(m): _estante_livros(m, 1.5, 1.7, 4)
def p_estante_g(m): _estante_livros(m, 2.6, 2.4, 6)
def _estante_livros(m, w, h, n):
    import random
    rnd = random.Random(int(w * 10 + h))
    m.rbox(-w / 2, 0, -0.2, w, 0.08, 0.4, '$1', r=0.03)
    for sx in (-1, 1): m.rbox(sx * (w / 2 - 0.04) - 0.04, 0, -0.2, 0.08, h, 0.4, '$1', r=0.03)
    m.rbox(-w / 2, h - 0.08, -0.2, w, 0.08, 0.4, '$1', r=0.03); m.rbox(-w / 2, 0.06, -0.19, w, h - 0.1, 0.03, '$2', r=0.01)
    for k in range(1, n):
        yy = k * h / n; m.rbox(-w / 2 + 0.06, yy, -0.2, w - 0.12, 0.05, 0.4, '$1', r=0.015)
    cores = [ROSA, '$2', AMARELO, NEON, ROXO, VERDE, LARANJA, AZUL, '$3']
    for k in range(n):
        yy = k * h / n + 0.06 if k else 0.08; x = -w / 2 + 0.12
        while x < w / 2 - 0.2:
            bw = rnd.choice([0.05, 0.07, 0.09]); bh = h / n - 0.14 - rnd.random() * 0.1
            if x + bw > w / 2 - 0.12: break
            m.rbox(x, yy, -0.12, bw, bh, 0.26, rnd.choice(cores), r=0.012); x += bw + 0.01
    m.sph(0, h + 0.1, 0, 0.07, c=NEON, g=1)

def p_altar_feitico(m):  # altar do livro de feitiços
    m.cyl(0, 0, 0, 0.9, 0.12, '$1', r=0.05); m.cyl(0, 0.12, 0, 0.65, 0.1, '$2', r=0.04); m.tor(0, 0.24, 0, 0.62, 0.02, ROXO, g=1)
    m.cyl(0, 0.22, 0, 0.22, 0.6, '$3', r=0.06); m.tcyl(0, 0.82, 0, 0.3, 0.4, 0.08, '$1', r=0.03)
    m.rbox(-0.34, 0.9, -0.24, 0.32, 0.05, 0.46, '#7a4fd0', r=0.015, rot=[0, 0, -8]); m.rbox(0.02, 0.9, -0.24, 0.32, 0.05, 0.46, '#7a4fd0', r=0.015, rot=[0, 0, 8])
    m.rbox(-0.3, 0.94, -0.2, 0.28, 0.02, 0.38, '#fffaf0', r=0.01, rot=[0, 0, -8]); m.rbox(0.02, 0.94, -0.2, 0.28, 0.02, 0.38, '#fffaf0', r=0.01, rot=[0, 0, 8])
    for k in range(5):
        a = math.radians(k * 72); m.sph(math.sin(a) * 0.34, 1.2 + 0.1 * math.sin(k), math.cos(a) * 0.34, 0.05, c=[ROXO, NEON, ROSA, AMARELO, VERDE][k], g=1.0)
    m.sph(0, 1.35, 0, 0.09, c='#ffffff', g=1.0)
    for k in range(4):
        a = math.radians(k * 90 + 45); m.cyl(math.sin(a) * 0.8, 0.12, math.cos(a) * 0.8, 0.05, 0.5, '$1'); m.sph(math.sin(a) * 0.8, 0.66, math.cos(a) * 0.8, 0.06, c=ROXO, g=1)

PLATAFORMAS = {
 'plat_cognitiva':  ('Plataforma cognitiva básica', p_cognitiva, 1, 'Encaixar e classificar formas simples; treina percepção e categorias.'),
 'plat_memoria':    ('Terminal de memória', p_memoria, 2, 'Guardar e recuperar sequências; treina memória de trabalho.'),
 'plat_logica':     ('Bancada de lógica', p_logica, 3, 'Portas lógicas em blocos; treina raciocínio e causa/efeito.'),
 'plat_motora':     ('Plataforma motora', p_motora, 2, 'Braço robótico e esteira com caixas; treina coordenação e transporte.'),
 'plat_sensorial':  ('Laboratório sensorial', p_sensorial, 4, 'Cúpula de sensores (luz, som, cor, toque); treina percepção e calibração.'),
 'plat_linguistica': ('Terminal linguístico', p_linguistica, 3, 'Balões de fala, teclado e livros; treina palavras e frases.'),
 'plat_simulador':  ('Simulador', p_simulador, 6, 'Anel de realidade virtual; treina cenários de terreno e decisão.'),
 'plat_invencao':   ('Laboratório de invenção', p_invencao, 7, 'Bancada, impressora 3D e engrenagens; cria objetos e ferramentas.'),
 'plat_livros':     ('Estação de produção de livros', p_livros, 8, 'Prensa e esteira de livros; escreve e organiza conhecimento.'),
 'plat_nucleo':     ('Núcleo de autodesenvolvimento', p_nucleo, 9, 'Cristal central com anéis; o bichinho se reprograma e escolhe o que aprender.'),
 'estante_p':       ('Estante de livros pequena', p_estante_p, 1, 'Guarda até 20 livros.'),
 'estante_m':       ('Estante de livros média', p_estante_m, 3, 'Guarda até 80 livros.'),
 'estante_g':       ('Estante de livros grande', p_estante_g, 6, 'Guarda até 200 livros.'),
 'altar_feitico':   ('Altar do livro de feitiços', p_altar_feitico, 9, 'Livros raros e conhecimento avançado; brilha ao aprender.'),
}
PAL_PLAT = [('#f2a7c9', '#8fd6d0', '#fff0d8'), ('#a9c6f5', '#ffd77a', '#f2f6ff'), ('#b9a5ee', '#8be8c0', '#f4efff'), ('#9fe0b5', '#f59fc2', '#f2fff6')]

def construir(chave, pal_i=0):
    nome, fn, fase, desc = PLATAFORMAS[chave]
    m = Modelo(nome, 'plataforma'); fn(m); p = PAL_PLAT[pal_i % len(PAL_PLAT)]
    m.meta = dict(chave=chave, fase=fase, desc=desc, pal=list(p))
    return m
