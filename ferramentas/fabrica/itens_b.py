# -*- coding: utf-8 -*-
"""Itens (parte B): peças de robô, ferramentas, instrumentos, brinquedos, plantas, materiais, terreno, acessórios, luzes, eletrônicos, cozinha, papelaria, esportes, higiene, roupas, veículos de brinquedo, pelúcias, decoração, jogos e magia."""
import math
from modelo import *

# ----------------------------------------------------------------- peças de robô
def r_motor(m, c, tipo=0):
    m.cyl(0, 0, 0, 0.12, 0.2, c, r=0.03); m.cyl(0, 0.2, 0, 0.04, 0.12, '#d3d8e2', r=0.01); m.cyl(0, 0.0, 0, 0.125, 0.03, '#3b3f55', r=0.01)
    if tipo % 2: m.tor(0, 0.12, 0, 0.12, 0.01, '#58f0e6', g=0.9)
    if tipo >= 2: m.rbox(-0.14, 0.04, -0.02, 0.06, 0.1, 0.04, '#ffd45e', r=0.01)
def r_servo(m, c):
    m.rbox(-0.14, 0, -0.07, 0.28, 0.2, 0.14, c, r=0.025); m.rbox(-0.2, 0.06, -0.07, 0.06, 0.03, 0.14, c, r=0.008); m.rbox(0.14, 0.06, -0.07, 0.06, 0.03, 0.14, c, r=0.008)
    m.cyl(0.06, 0.2, 0, 0.045, 0.03, '#f6f0e6', r=0.01); m.cyl(0.06, 0.23, 0, 0.012, 0.03, '#c9ced8')
def r_roda(m, c, tam=1.0, raios=0):
    m.cyl(0, 0, 0, 0.18 * tam, 0.1, '#3b3f4d', r=0.04, rot=[0, 0, 90], yc=False) if False else m.cyl(0, 0.18 * tam, 0, 0.18 * tam, 0.1, '#3b3f4d', r=0.04, rot=[0, 0, 90], yc=True)
    m.cyl(0.056, 0.18 * tam, 0, 0.1 * tam, 0.02, c, r=0.006, rot=[0, 0, 90], yc=True); m.cyl(0.07, 0.18 * tam, 0, 0.03 * tam, 0.02, '#58f0e6', r=0.006, rot=[0, 0, 90], yc=True, g=0.8)
    for k in range(raios): a = math.radians(k * 360 / raios); m.cap([0.058, 0.18 * tam, 0], [0.058, 0.18 * tam + math.cos(a) * 0.1 * tam, math.sin(a) * 0.1 * tam], 0.01, '#d3d8e2')
def r_esteira(m, c):
    m.rbox(-0.06, 0, -0.3, 0.12, 0.18, 0.6, '#3b3f4d', r=0.08)
    for k in range(5): m.cyl(0.062, 0.09, -0.24 + k * 0.12, 0.03, 0.012, c, r=0.004, rot=[0, 0, 90], yc=True)
def r_sensor(m, c, tipo=0):
    if tipo == 0: m.rbox(-0.13, 0, -0.06, 0.26, 0.12, 0.12, c, r=0.03); m.cyl(-0.06, 0.1, 0.05, 0.04, 0.04, '#14121e', r=0.01, rot=[90, 0, 0], yc=True) if False else m.sph(-0.06, 0.06, 0.06, 0.04, c='#14121e'); m.sph(0.06, 0.06, 0.06, 0.04, c='#14121e')  # ultrassom
    elif tipo == 1: m.rbox(-0.1, 0, -0.08, 0.2, 0.14, 0.16, c, r=0.04); m.sph(0, 0.07, 0.08, 0.06, c='#3d86c8', g=0.7); m.tor(0, 0.07, 0.08, 0.065, 0.01, '#d3d8e2', rot=[90, 0, 0])  # câmera
    elif tipo == 2: m.rbox(-0.12, 0, -0.06, 0.24, 0.08, 0.12, c, r=0.02); m.sph(-0.05, 0.1, 0, 0.035, c='#ff4f6a', g=0.8); m.sph(0.05, 0.1, 0, 0.035, c='#ffd45e', g=0.8)  # luz/cor
    elif tipo == 3: m.cyl(0, 0, 0, 0.07, 0.16, c, r=0.03); m.sph(0, 0.2, 0, 0.09, c='#d3d8e2'); m.cyl(0, 0.0, 0, 0.1, 0.02, '#3b3f4d', r=0.005)  # microfone
    elif tipo == 4: m.rbox(-0.1, 0, -0.1, 0.2, 0.06, 0.2, c, r=0.03); m.sph(0, 0.08, 0, 0.1, 0.04, 0.1, c='#3b3f55')  # toque/pressão
    elif tipo == 5: m.rbox(-0.1, 0, -0.08, 0.2, 0.2, 0.16, c, r=0.04); m.sph(0, 0.12, 0.08, 0.05, c='#ffffff', g=0.9); m.rbox(-0.06, 0.02, 0.08, 0.12, 0.04, 0.01, '#58f0e6', r=0.004, g=0.8)  # lidar
    else: m.cyl(0, 0, 0, 0.12, 0.1, c, r=0.03); m.cap([0, 0.1, 0], [0.0, 0.3, 0.0], 0.012, '#d3d8e2'); m.sph(0, 0.32, 0, 0.03, c='#58f0e6', g=1)  # antena
def r_bateria(m, c, tam=1.0):
    m.rbox(-0.1 * tam, 0, -0.07, 0.2 * tam, 0.3 * tam, 0.14, c, r=0.04); m.rbox(-0.04 * tam, 0.3 * tam, -0.03, 0.08 * tam, 0.04, 0.06, '#d3d8e2', r=0.01)
    for k in range(3): m.rbox(-0.07 * tam, 0.04 + k * 0.08 * tam, 0.068, 0.14 * tam, 0.05 * tam, 0.008, '#7dffb2' if k < 2 else '#ffffff', r=0.003, g=0.9)
def r_placa(m, c, tipo=0):
    m.rbox(-0.2, 0, -0.14, 0.4, 0.02, 0.28, c, r=0.01)
    for k in range(4 + tipo): m.rbox(-0.16 + (k % 3) * 0.1, 0.02, -0.1 + (k // 3) * 0.1, 0.07, 0.025, 0.07, ['#3b3f55', '#d3d8e2', '#ffd45e', '#3b3f55'][k % 4], r=0.006)
    for k in range(6): m.rbox(-0.18 + k * 0.06, 0.02, 0.1, 0.012, 0.02, 0.025, '#ffd45e', r=0.002)
    m.sph(0.15, 0.04, -0.1, 0.012, c='#7dffb2', g=1)
def r_garra(m, c, dedos=2):
    m.cyl(0, 0.2, 0, 0.07, 0.08, c, r=0.02); m.rbox(-0.08, 0.14, -0.05, 0.16, 0.08, 0.1, '#d3d8e2', r=0.02)
    for k in range(dedos): x = (k - (dedos - 1) / 2) * 0.11; m.cap([x, 0.14, 0], [x * 1.4, 0.02, 0], 0.025, '#3b3f4d'); m.sph(x * 1.4, 0.02, 0, 0.03, c='#3b3f4d')
def r_braco(m, c, seg=3):
    m.cyl(0, 0, 0, 0.12, 0.05, '#3b3f4d', r=0.02); p = (0, 0.05, 0)
    pts = [(0, 0.2, 0), (0.18, 0.34, 0), (0.34, 0.24, 0), (0.42, 0.1, 0)][:seg + 1]
    for a, b in zip([(0, 0.05, 0)] + pts, pts): m.cap(a, b, 0.04, c); m.sph(*b, 0.055, c='#d3d8e2')
def r_perna(m, c, tipo=0):
    m.cap([0, 0.44, 0], [0.05, 0.24, 0], 0.045, c); m.sph(0.05, 0.24, 0, 0.06, c='#d3d8e2'); m.cap([0.05, 0.24, 0], [0.0, 0.04, 0], 0.04, c); m.rbox(-0.08, 0, -0.1, 0.16, 0.05, 0.22, '#3b3f4d', r=0.02)
    if tipo: m.sph(0, 0.44, 0, 0.06, c='#d3d8e2')
def r_cabeca(m, c, tipo=0):
    m.rbox(-0.2, 0, -0.16, 0.4, 0.3, 0.32, c, r=0.1); m.rbox(-0.16, 0.06, 0.15, 0.32, 0.18, 0.02, '#171525', r=0.03); m.rbox(-0.1, 0.17, 0.17, 0.05, 0.06, 0.006, '#58f0e6', r=0.002, g=1); m.rbox(0.05, 0.17, 0.17, 0.05, 0.06, 0.006, '#58f0e6', r=0.002, g=1)
    if tipo % 2: m.cap([0, 0.3, 0], [0, 0.42, 0], 0.012, '#d3d8e2'); m.sph(0, 0.44, 0, 0.03, c='#ff67d4', g=1)
def r_helice(m, c):
    m.cyl(0, 0, 0, 0.05, 0.1, '#3b3f4d', r=0.02); m.rbox(-0.3, 0.1, -0.03, 0.6, 0.012, 0.06, c, r=0.006); m.rbox(-0.03, 0.1, -0.3, 0.06, 0.012, 0.6, c, r=0.006); m.sph(0, 0.11, 0, 0.03, c='#58f0e6', g=0.8)
def r_painel_solar(m, c):
    m.rbox(-0.26, 0.1, -0.18, 0.52, 0.02, 0.36, c, r=0.01, rot=[-20, 0, 0])
    for i in range(3):
        for j in range(2): m.rbox(-0.22 + i * 0.15, 0.115, -0.15 + j * 0.15, 0.13, 0.004, 0.13, '#5b8be0', r=0.003, rot=[-20, 0, 0], g=0.15)
    m.cyl(0, 0, 0, 0.02, 0.12, '#d3d8e2')
def r_alto_falante(m, c):
    m.rbox(-0.12, 0, -0.1, 0.24, 0.34, 0.2, c, r=0.05); m.cyl(0, 0.1, 0.1, 0.07, 0.02, '#14121e', r=0.006, rot=[90, 0, 0], yc=True); m.cyl(0, 0.26, 0.1, 0.035, 0.02, '#14121e', r=0.006, rot=[90, 0, 0], yc=True); m.sph(0, 0.1, 0.11, 0.025, c='#58f0e6', g=0.7)
def r_tela(m, c):
    m.rbox(-0.2, 0.04, -0.03, 0.4, 0.26, 0.06, '#24222e', r=0.03); m.rbox(-0.18, 0.06, 0.02, 0.36, 0.22, 0.02, c, r=0.02, g=0.5); m.rbox(-0.04, 0, -0.05, 0.08, 0.06, 0.1, '#d3d8e2', r=0.01)
def r_junta(m, c):
    m.sph(0, 0.12, 0, 0.12, c=c); m.cyl(0, 0.12, 0, 0.14, 0.04, '#d3d8e2', r=0.01, rot=[90, 0, 0], yc=True); m.rbox(-0.04, 0.02, -0.04, 0.08, 0.2, 0.08, '#3b3f4d', r=0.02)
def r_canhao(m, c):
    m.rbox(-0.1, 0, -0.14, 0.2, 0.14, 0.28, c, r=0.04); m.cyl(0, 0.07, 0.04, 0.045, 0.3, '#3b3f4d', r=0.015, rot=[90, 0, 0], yc=True); m.sph(0, 0.07, 0.34, 0.03, c='#ff67d4', g=1)
def r_mochila(m, c):
    m.rbox(-0.16, 0, -0.08, 0.32, 0.36, 0.16, c, r=0.06); m.rbox(-0.12, 0.04, 0.07, 0.24, 0.12, 0.02, '#d3d8e2', r=0.01); m.tor(0, 0.28, 0.08, 0.04, 0.008, '#58f0e6', g=0.9)
def r_antena(m, c): m.cyl(0, 0, 0, 0.06, 0.04, '#3b3f4d', r=0.012); m.cap([0, 0.04, 0], [0, 0.42, 0], 0.012, c); m.sph(0, 0.44, 0, 0.035, c='#58f0e6', g=1); m.tor(0, 0.3, 0, 0.06, 0.008, c)
ROBO = {'Motor': r_motor, 'Servo': r_servo, 'Roda': r_roda, 'Esteira': r_esteira, 'Sensor': r_sensor, 'Bateria': r_bateria, 'Placa': r_placa, 'Garra': r_garra, 'Braço': r_braco, 'Perna': r_perna, 'Cabeça': r_cabeca,
        'Hélice': r_helice, 'Painel solar': r_painel_solar, 'Alto-falante': r_alto_falante, 'Tela': r_tela, 'Junta': r_junta, 'Canhão': r_canhao, 'Mochila': r_mochila, 'Antena': r_antena}

# ----------------------------------------------------------------- ferramentas
def t_martelo(m, c, cm): m.cyl(0, 0, 0, 0.025, 0.4, cm, r=0.01); m.rbox(-0.1, 0.34, -0.045, 0.2, 0.1, 0.09, c, r=0.02)
def t_chave_inglesa(m, c, cm): m.cap([0, 0.04, 0], [0, 0.34, 0], 0.03, c); m.tor(0, 0.4, 0, 0.07, 0.03, c, rot=[90, 0, 0]); m.rbox(-0.02, 0.38, -0.04, 0.04, 0.1, 0.08, '#aab1c0', r=0.0)
def t_serra(m, c, cm): m.rbox(-0.2, 0.06, -0.01, 0.4, 0.1, 0.012, c, r=0.004); m.rbox(0.2, 0.02, -0.02, 0.1, 0.16, 0.04, cm, r=0.03)
def t_furadeira(m, c, cm): m.rbox(-0.14, 0.14, -0.05, 0.28, 0.14, 0.1, c, r=0.04); m.rbox(-0.06, 0.0, -0.04, 0.1, 0.16, 0.08, cm, r=0.03); m.cap([0.14, 0.21, 0], [0.3, 0.21, 0], 0.012, '#aab1c0')
def t_alicate(m, c, cm): m.cap([-0.04, 0.0, 0], [0.04, 0.3, 0], 0.025, cm); m.cap([0.04, 0.0, 0], [-0.04, 0.3, 0], 0.025, cm); m.sph(0, 0.2, 0, 0.03, c=c)
def t_chave_fenda(m, c, cm): m.cyl(0, 0, 0, 0.04, 0.16, cm, r=0.02); m.cyl(0, 0.16, 0, 0.012, 0.22, c, r=0.004)
def t_pa(m, c, cm): m.cyl(0, 0, 0, 0.018, 0.36, cm, r=0.008); m.sph(0, 0.44, 0, 0.09, 0.11, 0.02, c=c)
def t_machado(m, c, cm): m.cyl(0, 0, 0, 0.022, 0.4, cm, r=0.008); m.sph(0.06, 0.38, 0, 0.1, 0.07, 0.015, c=c)
def t_lupa(m, c, cm): m.tor(0, 0.34, 0, 0.1, 0.014, c, rot=[90, 0, 0]); m.sph(0, 0.34, 0, 0.09, 0.09, 0.008, c='#dff4ff', g=0.2); m.cyl(0, 0, 0, 0.02, 0.22, cm, r=0.008)
def t_trena(m, c, cm): m.cyl(0, 0, 0, 0.12, 0.08, c, r=0.03); m.rbox(0.1, 0.03, -0.015, 0.16, 0.012, 0.03, '#ffd45e', r=0.003)
def t_pincel(m, c, cm): m.cyl(0, 0, 0, 0.02, 0.3, cm, r=0.008); m.cyl(0, 0.3, 0, 0.026, 0.05, '#d3d8e2', r=0.005); m.sph(0, 0.4, 0, 0.03, 0.07, 0.03, c=c)
def t_tesoura(m, c, cm): m.cap([0, 0.1, 0], [-0.08, 0.4, 0], 0.014, '#d3d8e2'); m.cap([0, 0.1, 0], [0.08, 0.4, 0], 0.014, '#d3d8e2'); m.tor(-0.06, 0.04, 0, 0.05, 0.014, c, rot=[90, 0, 0]); m.tor(0.06, 0.04, 0, 0.05, 0.014, c, rot=[90, 0, 0])
def t_serrote(m, c, cm): t_serra(m, c, cm)
def t_nivel(m, c, cm): m.rbox(-0.22, 0, -0.03, 0.44, 0.06, 0.06, c, r=0.015); m.cyl(0, 0.03, 0.03, 0.02, 0.01, '#dff4ff', r=0.004, rot=[90, 0, 0], yc=True, g=0.3); m.sph(0, 0.03, 0.04, 0.01, c='#7dffb2', g=0.8)
def t_solda(m, c, cm): m.cyl(0, 0, 0, 0.03, 0.26, cm, r=0.012, rot=[0, 0, 70], yc=False); m.cap([0.1, 0.22, 0], [0.22, 0.28, 0], 0.01, c); m.sph(0.23, 0.28, 0, 0.012, c='#ff8f4a', g=1)
FERRAMENTAS = {'Martelo': t_martelo, 'Chave inglesa': t_chave_inglesa, 'Serra': t_serra, 'Furadeira': t_furadeira, 'Alicate': t_alicate, 'Chave de fenda': t_chave_fenda, 'Pá': t_pa, 'Machado': t_machado, 'Lupa': t_lupa, 'Trena': t_trena, 'Pincel': t_pincel, 'Tesoura': t_tesoura, 'Nível': t_nivel, 'Ferro de solda': t_solda}

# ----------------------------------------------------------------- instrumentos
def i_violao(m, c, c2): m.sph(0, 0.14, 0, 0.17, 0.14, 0.05, c=c); m.sph(0, 0.34, 0, 0.12, 0.12, 0.05, c=c); m.cap([0, 0.4, 0], [0, 0.7, 0], 0.025, c2); m.rbox(-0.03, 0.7, -0.015, 0.06, 0.1, 0.03, c2, r=0.01); m.sph(0, 0.2, 0.05, 0.045, 0.045, 0.01, c='#3b3f55')
def i_tambor(m, c, c2): m.cyl(0, 0, 0, 0.2, 0.22, c, r=0.02); m.cyl(0, 0.22, 0, 0.21, 0.015, '#fffaf0', r=0.006); m.tor(0, 0.12, 0, 0.202, 0.01, c2); m.cap([0.1, 0.3, 0], [0.26, 0.36, 0.0], 0.012, '#c98a4a'); m.cap([0.0, 0.3, 0.1], [0.12, 0.38, 0.2], 0.012, '#c98a4a')
def i_flauta(m, c, c2): m.cap([-0.3, 0.06, 0], [0.3, 0.06, 0], 0.03, c); [m.sph(-0.15 + k * 0.1, 0.09, 0, 0.012, c=c2) for k in range(5)]
def i_teclado(m, c, c2):
    m.rbox(-0.3, 0, -0.1, 0.6, 0.06, 0.2, c, r=0.02)
    for k in range(8): m.rbox(-0.27 + k * 0.07, 0.06, -0.08, 0.06, 0.02, 0.14, '#fffaf0', r=0.006)
    for k in (0, 1, 3, 4, 5): m.rbox(-0.24 + k * 0.07, 0.07, -0.08, 0.04, 0.025, 0.08, '#3b3f55', r=0.004)
def i_trompete(m, c, c2): m.cap([-0.26, 0.1, 0], [0.12, 0.1, 0], 0.025, c); m.tcyl(0.2, 0.1, 0, 0.1, 0.02, 0.12, c, r=0.01, rot=[0, 0, 90], yc=True); m.tor(-0.1, 0.1, 0, 0.08, 0.02, c, rot=[90, 0, 0]); [m.cyl(-0.05 + k * 0.05, 0.12, 0, 0.012, 0.08, c2) for k in range(3)]
def i_sino(m, c, c2): m.tcyl(0, 0.06, 0, 0.09, 0.2, 0.26, c, r=0.03); m.sph(0, 0.02, 0, 0.05, c=c2); m.tor(0, 0.34, 0, 0.04, 0.012, c2)
def i_xilofone(m, c, c2):
    for k in range(6): m.rbox(-0.27 + k * 0.09, 0.04, -0.05 - k * 0.004, 0.08, 0.025, 0.2 - k * 0.025, [ROSA, LARANJA, AMARELO, VERDE, AZUL, ROXO][k], r=0.008)
    m.rbox(-0.3, 0, -0.08, 0.04, 0.05, 0.22, c, r=0.01); m.rbox(0.26, 0, -0.08, 0.04, 0.05, 0.22, c, r=0.01)
def i_microfone(m, c, c2): m.cyl(0, 0, 0, 0.03, 0.26, c, r=0.012); m.sph(0, 0.32, 0, 0.07, c=c2); m.cyl(0, 0, 0, 0.09, 0.02, '#3b3f55', r=0.006)
def i_violino(m, c, c2): i_violao(m, c, c2)
def i_harmonica(m, c, c2): m.rbox(-0.22, 0, -0.04, 0.44, 0.07, 0.08, '#d3d8e2', r=0.015); [m.rbox(-0.2 + k * 0.045, 0.07, -0.02, 0.035, 0.012, 0.04, '#3b3f55', r=0.003) for k in range(9)]
def i_pandeiro(m, c, c2): m.cyl(0, 0, 0, 0.2, 0.05, c, r=0.02); m.cyl(0, 0.05, 0, 0.18, 0.006, '#fffaf0', r=0.002); [m.sph(math.sin(k * 1.05) * 0.2, 0.025, math.cos(k * 1.05) * 0.2, 0.02, 0.012, 0.02, c='#ffd45e') for k in range(6)]
def i_caixa_musica(m, c, c2): m.rbox(-0.18, 0, -0.12, 0.36, 0.16, 0.24, c, r=0.04); m.rbox(-0.18, 0.16, -0.12, 0.36, 0.05, 0.24, c2, r=0.03, rot=[-25, 0, 0]); m.cyl(0.2, 0.1, 0, 0.012, 0.04, '#ffd45e', rot=[0, 0, 90], yc=True)
INSTRUMENTOS = {'Violão': i_violao, 'Tambor': i_tambor, 'Flauta': i_flauta, 'Teclado': i_teclado, 'Trompete': i_trompete, 'Sino': i_sino, 'Xilofone': i_xilofone, 'Microfone': i_microfone, 'Gaita': i_harmonica, 'Pandeiro': i_pandeiro, 'Caixa de música': i_caixa_musica}

# ----------------------------------------------------------------- brinquedos
def b_bola(m, c, c2): m.sph(0, 0.2, 0, 0.2, c=c); m.tor(0, 0.2, 0, 0.2, 0.012, c2); m.tor(0, 0.2, 0, 0.2, 0.012, c2, rot=[90, 0, 0])
def b_cubo(m, c, c2): m.rbox(-0.15, 0, -0.15, 0.3, 0.3, 0.3, c, r=0.06, rot=[0, 20, 0]); m.rbox(-0.08, 0.3, -0.08, 0.16, 0.01, 0.16, c2, r=0.004, rot=[0, 20, 0])
def b_piao(m, c, c2): m.tcyl(0, 0.1, 0, 0.0001 + 0.01, 0.18, 0.2, c, r=0.006); m.tcyl(0, 0.26, 0, 0.18, 0.0001 + 0.03, 0.08, c2, r=0.01) if False else m.sph(0, 0.26, 0, 0.18, 0.1, 0.18, c=c2); m.cap([0, 0.32, 0], [0, 0.46, 0], 0.016, c)
def b_ioio(m, c, c2): m.cyl(0, 0.2, 0, 0.17, 0.04, c, r=0.015, rot=[90, 0, 0], yc=True) if False else (m.cyl(0, 0.2, -0.04, 0.17, 0.05, c, r=0.02, rot=[90, 0, 0], yc=True), m.cyl(0, 0.2, 0.04, 0.17, 0.05, c, r=0.02, rot=[90, 0, 0], yc=True), m.cyl(0, 0.2, 0, 0.04, 0.05, c2, rot=[90, 0, 0], yc=True), m.cap([0, 0.2, 0], [0, 0.0, 0], 0.006, '#ffffff'))
def b_boneco(m, c, c2): m.sph(0, 0.34, 0, 0.1, c=c2); m.rbox(-0.1, 0.1, -0.06, 0.2, 0.2, 0.12, c, r=0.05); [m.cap([s * 0.12, 0.26, 0], [s * 0.16, 0.14, 0], 0.025, c2) for s in (-1, 1)]; [m.cap([s * 0.05, 0.1, 0], [s * 0.05, 0.0, 0], 0.03, c2) for s in (-1, 1)]
def b_carrinho(m, c, c2): m.rbox(-0.2, 0.06, -0.1, 0.4, 0.1, 0.2, c, r=0.04); m.rbox(-0.1, 0.15, -0.08, 0.2, 0.08, 0.16, c2, r=0.04); [m.cyl(x, 0.06, z, 0.06, 0.04, '#3b3f4d', r=0.015, rot=[90, 0, 0], yc=True) for x in (-0.12, 0.12) for z in (-0.11, 0.11)]
def b_blocos(m, c, c2): [m.rbox(-0.2 + k * 0.14, 0, -0.07, 0.13, 0.13, 0.14, [c, c2, '#ffd45e'][k % 3], r=0.02) for k in range(3)]; m.rbox(-0.13, 0.13, -0.07, 0.13, 0.13, 0.14, '#ff7fb8', r=0.02); m.rbox(0.01, 0.13, -0.07, 0.13, 0.13, 0.14, '#7dffb2', r=0.02)
def b_quebra(m, c, c2):
    for k in range(4): m.rbox(-0.16 + (k % 2) * 0.16, 0, -0.16 + (k // 2) * 0.16, 0.15, 0.03, 0.15, [c, c2, '#ffd45e', '#7dffb2'][k], r=0.01)
    m.sph(0.0, 0.03, 0.0, 0.025, 0.02, 0.025, c='#ffffff')
def b_pelota(m, c, c2): b_bola(m, c, c2)
def b_robozinho(m, c, c2): m.rbox(-0.1, 0.08, -0.07, 0.2, 0.2, 0.14, c, r=0.05); m.rbox(-0.08, 0.28, -0.06, 0.16, 0.14, 0.12, c2, r=0.05); m.cap([0, 0.42, 0], [0, 0.5, 0], 0.01, '#d3d8e2'); [m.sph(s * 0.03, 0.35, 0.065, 0.015, c='#58f0e6', g=1) for s in (-1, 1)]; [m.cyl(s * 0.06, 0, 0, 0.04, 0.08, '#3b3f4d') for s in (-1, 1)]
def b_pato(m, c, c2): m.sph(0, 0.12, 0, 0.16, 0.12, 0.2, c=c); m.sph(0, 0.28, 0.1, 0.09, c=c); m.sph(0, 0.27, 0.18, 0.04, 0.02, 0.05, c=c2); [m.sph(s * 0.04, 0.31, 0.15, 0.015, c='#14121e') for s in (-1, 1)]
def b_foguete(m, c, c2): m.cyl(0, 0.04, 0, 0.1, 0.34, c, r=0.04); m.tcyl(0, 0.38, 0, 0.1, 0.0001 + 0.015, 0.16, c2, r=0.02); [m.rbox(s * 0.1 - 0.02, 0.04, -0.02, 0.04, 0.14, 0.04, c2, r=0.01) for s in (-1, 1)]; m.sph(0, 0.26, 0.1, 0.04, c='#6fe8f0', g=0.6); m.sph(0, 0.0, 0, 0.07, 0.04, 0.07, c='#ff8f4a', g=1)
def b_pipa(m, c, c2): m.rbox(-0.2, 0.1, -0.005, 0.4, 0.4, 0.01, c, r=0.003, rot=[0, 0, 45]); m.rbox(-0.2, 0.1, -0.004, 0.4, 0.4, 0.008, c2, r=0.003, rot=[0, 0, 0]) if False else None; m.cap([0, 0.1, 0], [0.1, -0.05, 0], 0.006, '#ffffff')
def b_ursinho(m, c, c2): m.sph(0, 0.14, 0, 0.14, 0.16, 0.12, c=c); m.sph(0, 0.34, 0, 0.1, c=c); [m.sph(s * 0.08, 0.42, 0, 0.04, c=c) for s in (-1, 1)]; m.sph(0, 0.32, 0.09, 0.04, 0.03, 0.02, c=c2); [m.sph(s * 0.18, 0.16, 0, 0.05, c=c) for s in (-1, 1)]; [m.sph(s * 0.07, 0.02, 0.02, 0.05, c=c) for s in (-1, 1)]
def b_dado(m, c, c2): m.rbox(-0.12, 0, -0.12, 0.24, 0.24, 0.24, c, r=0.05, rot=[0, 25, 0]); [m.sph(0.0 + dx, 0.245, dz, 0.016, 0.004, 0.016, c=c2) for dx, dz in [(-0.04, -0.04), (0.04, 0.04), (0, 0), (-0.04, 0.04), (0.04, -0.04)]]
BRINQUEDOS = {'Bola': b_bola, 'Cubo de brinquedo': b_cubo, 'Pião': b_piao, 'Ioiô': b_ioio, 'Boneco': b_boneco, 'Carrinho': b_carrinho, 'Blocos de montar': b_blocos, 'Quebra-cabeça': b_quebra,
              'Robozinho': b_robozinho, 'Patinho': b_pato, 'Foguetinho': b_foguete, 'Pipa': b_pipa, 'Ursinho': b_ursinho, 'Dado': b_dado}

# ----------------------------------------------------------------- plantas
def pl_flor(m, c, c2):
    m.cap([0, 0.0, 0], [0, 0.3, 0], 0.015, '#4fa860'); [m.sph(math.sin(k * 1.256) * 0.09, 0.34, math.cos(k * 1.256) * 0.09, 0.07, 0.03, 0.07, c=c) for k in range(5)]; m.sph(0, 0.35, 0, 0.05, c=c2); m.sph(0.08, 0.14, 0, 0.07, 0.015, 0.03, c='#5fc47a', rot=[0, 0, 30])
def pl_arvore(m, c, c2): m.cyl(0, 0, 0, 0.06, 0.28, '#8a5a3a', r=0.02); [m.sph(x, y, z, r, c=c) for x, y, z, r in [(0, 0.4, 0, 0.2), (-0.12, 0.34, 0.04, 0.14), (0.12, 0.34, 0, 0.14), (0, 0.5, 0.0, 0.14)]]; m.sph(0.1, 0.42, 0.14, 0.03, c=c2)
def pl_pinheiro(m, c, c2): m.cyl(0, 0, 0, 0.05, 0.12, '#8a5a3a', r=0.015); [m.tcyl(0, 0.1 + k * 0.14, 0, 0.2 - k * 0.04, 0.0001 + 0.02, 0.2, c, r=0.01) for k in range(4)]; m.sph(0, 0.74, 0, 0.03, c=c2, g=0.9)
def pl_cacto(m, c, c2): m.cyl(0, 0.0, 0, 0.1, 0.34, c, r=0.05); m.cap([0.1, 0.18, 0], [0.18, 0.3, 0], 0.04, c); m.cap([-0.1, 0.12, 0], [-0.18, 0.24, 0], 0.04, c); m.sph(0, 0.36, 0, 0.04, c=c2)
def pl_cogumelo(m, c, c2): m.cyl(0, 0, 0, 0.06, 0.16, '#fff1dc', r=0.025); m.sph(0, 0.18, 0, 0.18, 0.1, 0.18, c=c); [m.sph(math.sin(k * 1.2) * 0.1, 0.25, math.cos(k * 1.2) * 0.1, 0.025, 0.015, 0.025, c='#ffffff') for k in range(5)]
def pl_semente(m, c, c2): [m.sph(-0.07 + k * 0.07, 0.04, (k % 2) * 0.05, 0.04, 0.025, 0.03, c=c, rot=[0, k * 30, 0]) for k in range(4)]; m.sph(0.1, 0.04, -0.05, 0.03, 0.02, 0.025, c=c2)
def pl_arbusto(m, c, c2): [m.sph(x, 0.1, z, r, 0.8 * r, r, c=c) for x, z, r in [(0, 0, 0.18), (-0.14, 0.04, 0.12), (0.14, 0, 0.12), (0, 0.1, 0.1)]]; [m.sph(0.0 + dx, 0.2, dz, 0.025, c=c2) for dx, dz in [(0.05, 0.1), (-0.1, 0.06), (0.12, 0.0)]]
def pl_vaso_flor(m, c, c2): m.tcyl(0, 0, 0, 0.1, 0.14, 0.16, '#e08a5a', r=0.02); [m.cap([0, 0.16, 0], [(k - 1) * 0.06, 0.34, 0], 0.012, '#4fa860') for k in range(3)]; [m.sph((k - 1) * 0.06, 0.36, 0, 0.05, c=[c, c2, c][k]) for k in range(3)]
def pl_trevo(m, c, c2): [m.sph(math.sin(k * 1.57) * 0.08, 0.04, math.cos(k * 1.57) * 0.08, 0.07, 0.015, 0.07, c=c) for k in range(4)]; m.cap([0, 0.04, 0], [0.05, 0.02, -0.18], 0.01, c2)
def pl_bambu(m, c, c2): [m.cyl(-0.1 + k * 0.1, 0, (k % 2) * 0.04, 0.035, 0.34 + k * 0.06, c, r=0.01) for k in range(3)]; [m.tor(-0.1 + k * 0.1, 0.14, (k % 2) * 0.04, 0.036, 0.008, c2) for k in range(3)]
def pl_girassol(m, c, c2): m.cap([0, 0.0, 0], [0, 0.4, 0], 0.016, '#4fa860'); m.cyl(0, 0.42, 0.0, 0.14, 0.03, c, r=0.012, rot=[90, 0, 0], yc=True); m.cyl(0, 0.42, 0.02, 0.075, 0.03, c2, r=0.012, rot=[90, 0, 0], yc=True)
PLANTAS = {'Flor': pl_flor, 'Árvore': pl_arvore, 'Pinheiro': pl_pinheiro, 'Cacto': pl_cacto, 'Cogumelo': pl_cogumelo, 'Sementes': pl_semente, 'Arbusto': pl_arbusto, 'Vaso de flor': pl_vaso_flor, 'Trevo': pl_trevo, 'Bambu': pl_bambu, 'Girassol': pl_girassol}

# ----------------------------------------------------------------- materiais de construção
def ma_tijolo(m, c, c2): [m.rbox(-0.2 + (k % 2) * 0.2 + (j % 2) * 0.1, j * 0.1, -0.09, 0.19, 0.095, 0.18, c, r=0.012) for k in range(2) for j in range(3)]
def ma_tabua(m, c, c2): [m.rbox(-0.3, k * 0.06, -0.1 + (k % 2) * 0.02, 0.6, 0.055, 0.2, c if k % 2 else c2, r=0.012) for k in range(4)]
def ma_bloco(m, c, c2): m.rbox(-0.16, 0, -0.16, 0.32, 0.32, 0.32, c, r=0.03); m.rbox(-0.1, 0.0, -0.17, 0.2, 0.2, 0.01, c2, r=0.005)
def ma_painel(m, c, c2): m.rbox(-0.25, 0, -0.03, 0.5, 0.4, 0.06, c, r=0.015); m.rbox(-0.2, 0.05, 0.03, 0.4, 0.3, 0.01, c2, r=0.008)
def ma_vidro(m, c, c2): m.rbox(-0.2, 0, -0.015, 0.4, 0.4, 0.03, '#cfeeff', r=0.01, g=0.1); m.rbox(-0.2, 0, -0.02, 0.4, 0.4, 0.01, c2, r=0.0) if False else m.rbox(-0.2, 0.0, -0.02, 0.4, 0.03, 0.04, c2, r=0.005)
def ma_telha(m, c, c2): [m.rbox(-0.22 + k * 0.11, 0.02 * k, -0.1, 0.12, 0.04, 0.2, c if k % 2 else c2, r=0.015, rot=[0, 0, -15]) for k in range(4)]
def ma_cano(m, c, c2): m.cyl(0, 0.0, 0, 0.06, 0.4, c, r=0.02); m.tor(0, 0.02, 0, 0.06, 0.012, c2); m.tor(0, 0.38, 0, 0.06, 0.012, c2)
def ma_viga(m, c, c2): m.rbox(-0.3, 0.0, -0.06, 0.6, 0.04, 0.12, c, r=0.008); m.rbox(-0.3, 0.2, -0.06, 0.6, 0.04, 0.12, c, r=0.008); m.rbox(-0.3, 0.04, -0.015, 0.6, 0.16, 0.03, c2, r=0.005)
def ma_saco(m, c, c2): m.rbox(-0.16, 0, -0.1, 0.32, 0.34, 0.2, c, r=0.08); m.rbox(-0.1, 0.14, 0.095, 0.2, 0.1, 0.01, c2, r=0.004); m.rbox(-0.12, 0.32, -0.09, 0.24, 0.05, 0.18, c, r=0.03)
def ma_tinta(m, c, c2): m.cyl(0, 0, 0, 0.14, 0.26, '#d3d8e2', r=0.02); m.cyl(0, 0.26, 0, 0.145, 0.02, c, r=0.008); m.tor(0, 0.3, 0, 0.1, 0.01, '#aab1c0', rot=[0, 0, 0]); m.cyl(0, 0.1, 0.14, 0.1, 0.01, c, r=0.003, rot=[90, 0, 0], yc=True)
def ma_pedra(m, c, c2): [m.sph(x, 0.1, z, r, 0.7 * r, r, c=c if k % 2 else c2) for k, (x, z, r) in enumerate([(0, 0, 0.18), (0.16, 0.06, 0.11), (-0.14, 0.08, 0.1)])]
def ma_argamassa(m, c, c2): m.rbox(-0.16, 0, -0.12, 0.32, 0.12, 0.24, c, r=0.05); m.sph(0, 0.14, 0, 0.12, 0.05, 0.1, c=c2)
MATERIAIS = {'Tijolos': ma_tijolo, 'Tábuas': ma_tabua, 'Bloco': ma_bloco, 'Painel': ma_painel, 'Vidro': ma_vidro, 'Telhas': ma_telha, 'Cano': ma_cano, 'Viga': ma_viga, 'Saco de cimento': ma_saco, 'Lata de tinta': ma_tinta, 'Pedras': ma_pedra, 'Massa': ma_argamassa}

# ----------------------------------------------------------------- acessórios
def ac_chapeu(m, c, c2): m.cyl(0, 0, 0, 0.2, 0.03, c, r=0.012); m.cyl(0, 0.03, 0, 0.12, 0.17, c, r=0.04); m.cyl(0, 0.04, 0, 0.125, 0.04, c2, r=0.01)
def ac_cartola(m, c, c2): m.cyl(0, 0, 0, 0.2, 0.03, c, r=0.012); m.cyl(0, 0.03, 0, 0.12, 0.3, c, r=0.02); m.cyl(0, 0.06, 0, 0.125, 0.05, c2, r=0.01)
def ac_oculos(m, c, c2): [m.tor(s * 0.1, 0.1, 0, 0.08, 0.014, c, rot=[90, 0, 0]) for s in (-1, 1)]; [m.sph(s * 0.1, 0.1, 0, 0.075, 0.075, 0.006, c='#9fd8ff', g=0.1) for s in (-1, 1)]; m.cap([-0.03, 0.1, 0], [0.03, 0.1, 0], 0.01, c); [m.cap([s * 0.18, 0.1, 0], [s * 0.18, 0.1, -0.2], 0.008, c) for s in (-1, 1)]
def ac_coroa(m, c, c2):
    m.cyl(0, 0, 0, 0.18, 0.08, c, r=0.02); [m.tcyl(math.sin(k * 1.256) * 0.15, 0.08, math.cos(k * 1.256) * 0.15, 0.04, 0.0001 + 0.005, 0.14, c, r=0.004) for k in range(5)]; [m.sph(math.sin(k * 1.256) * 0.15, 0.24, math.cos(k * 1.256) * 0.15, 0.025, c=c2, g=0.8) for k in range(5)]
def ac_capa(m, c, c2): m.sph(0, 0.2, -0.02, 0.2, 0.28, 0.04, c=c); m.tor(0, 0.46, 0, 0.06, 0.012, c2, rot=[90, 0, 0]); m.sph(0, 0.42, 0.04, 0.03, c=c2, g=0.4)
def ac_gravata(m, c, c2): m.rbox(-0.04, 0.26, -0.015, 0.08, 0.06, 0.03, c, r=0.012); m.tcyl(0, 0.0, 0, 0.0001 + 0.01, 0.06, 0.26, c, r=0.006) if False else m.tcyl(0, 0.0, 0, 0.0001 + 0.02, 0.06, 0.26, c, r=0.006)
def ac_fone(m, c, c2): m.tor(0, 0.12, 0, 0.18, 0.016, c, rot=[0, 0, 0]) if False else m.cap([-0.17, 0.1, 0], [0, 0.3, 0], 0.016, c); m.cap([0.17, 0.1, 0], [0, 0.3, 0], 0.016, c); [m.cyl(s * 0.18, 0.04, 0, 0.07, 0.1, c2, r=0.03, rot=[0, 0, 90], yc=True) for s in (-1, 1)]
def ac_mochila(m, c, c2): m.rbox(-0.16, 0, -0.1, 0.32, 0.36, 0.2, c, r=0.08); m.rbox(-0.12, 0.06, 0.095, 0.24, 0.14, 0.02, c2, r=0.03); m.tor(0, 0.38, 0, 0.08, 0.016, c2, rot=[0, 0, 0])
def ac_cachecol(m, c, c2): m.tor(0, 0.1, 0, 0.15, 0.05, c, rot=[90, 0, 0]); m.rbox(-0.05, -0.12, 0.12, 0.1, 0.26, 0.04, c2, r=0.02); [m.rbox(-0.14, 0.08 + k * 0.06, 0.1, 0.28, 0.02, 0.04, c2, r=0.006) for k in range(2)]
def ac_laco(m, c, c2): [m.sph(s * 0.1, 0.12, 0, 0.1, 0.07, 0.04, c=c) for s in (-1, 1)]; m.sph(0, 0.12, 0, 0.04, c=c2)
def ac_luva(m, c, c2): m.rbox(-0.1, 0, -0.04, 0.2, 0.24, 0.08, c, r=0.04); [m.cap([-0.07 + k * 0.047, 0.22, 0], [-0.07 + k * 0.047, 0.34 - (k % 2) * 0.03, 0], 0.022, c) for k in range(4)]; m.rbox(-0.11, 0, -0.045, 0.22, 0.05, 0.09, c2, r=0.02)
def ac_tenis(m, c, c2): m.rbox(-0.1, 0, -0.2, 0.2, 0.08, 0.4, c2, r=0.04); m.rbox(-0.09, 0.08, -0.2, 0.18, 0.16, 0.22, c, r=0.06); m.rbox(-0.08, 0.1, 0.0, 0.16, 0.05, 0.14, c, r=0.03); [m.rbox(-0.06, 0.15 + k * 0.03, 0.04, 0.12, 0.01, 0.02, '#ffffff', r=0.003) for k in range(3)]
def ac_bone(m, c, c2): m.sph(0, 0.08, 0, 0.16, 0.12, 0.16, c=c); m.rbox(-0.1, 0.02, 0.1, 0.2, 0.02, 0.18, c2, r=0.01); m.sph(0, 0.2, 0, 0.02, c=c2)
def ac_asas(m, c, c2): [m.sph(s * 0.18, 0.2, 0, 0.14, 0.24, 0.02, c=c, rot=[0, 0, s * -20]) for s in (-1, 1)]; [m.sph(s * 0.2, 0.12, 0.0, 0.08, 0.16, 0.02, c=c2, rot=[0, 0, s * -30]) for s in (-1, 1)]
ACESSORIOS = {'Chapéu': ac_chapeu, 'Cartola': ac_cartola, 'Óculos': ac_oculos, 'Coroa de enfeite': ac_coroa, 'Capa': ac_capa, 'Gravata': ac_gravata, 'Fone de ouvido': ac_fone, 'Mochila escolar': ac_mochila, 'Cachecol': ac_cachecol, 'Laço': ac_laco, 'Luvas': ac_luva, 'Tênis': ac_tenis, 'Boné': ac_bone, 'Asas': ac_asas}

# ----------------------------------------------------------------- luzes
def lu_lampada(m, c, c2): m.sph(0, 0.2, 0, 0.12, 0.15, 0.12, c='#fff6c8', g=0.9); m.cyl(0, 0.0, 0, 0.06, 0.1, c2, r=0.015); m.tor(0, 0.08, 0, 0.06, 0.01, '#d3d8e2')
def lu_lanterna(m, c, c2): m.cyl(0, 0, 0, 0.06, 0.26, c, r=0.02); m.tcyl(0, 0.26, 0, 0.06, 0.11, 0.12, c2, r=0.02); m.sph(0, 0.33, 0.0, 0.07, 0.02, 0.07, c='#fff6c8', g=1)
def lu_lampiao(m, c, c2): m.cyl(0, 0, 0, 0.1, 0.04, c, r=0.01); m.cyl(0, 0.04, 0, 0.09, 0.2, '#e8f8ff', r=0.03, g=0.15); m.sph(0, 0.14, 0, 0.04, 0.07, 0.04, c='#ffb84a', g=1); m.cyl(0, 0.24, 0, 0.1, 0.04, c, r=0.01); m.tor(0, 0.34, 0, 0.05, 0.012, c)
def lu_neon(m, c, c2): m.rbox(-0.25, 0.0, -0.02, 0.5, 0.2, 0.04, '#24222e', r=0.02); m.rbox(-0.2, 0.06, 0.02, 0.4, 0.016, 0.01, c, r=0.004, g=1.0); m.rbox(-0.2, 0.12, 0.02, 0.4, 0.016, 0.01, c2, r=0.004, g=1.0)
def lu_vela(m, c, c2): m.cyl(0, 0, 0, 0.07, 0.22, c, r=0.02); m.sph(0, 0.28, 0, 0.025, 0.045, 0.025, c='#ffb84a', g=1); m.cyl(0, 0.0, 0, 0.1, 0.02, c2, r=0.008)
def lu_fada(m, c, c2): m.sph(0, 0.2, 0, 0.1, c=c, g=1.0); m.sph(0, 0.2, 0, 0.14, c='#ffffff', g=0.3); [m.sph(math.sin(k * 1.57) * 0.18, 0.2 + math.cos(k * 1.57) * 0.1, 0, 0.02, c=c2, g=1) for k in range(4)]
def lu_poste(m, c, c2): m.cyl(0, 0, 0, 0.05, 0.04, c, r=0.01); m.cap([0, 0.04, 0], [0, 0.6, 0], 0.016, c); m.cap([0, 0.6, 0], [0.1, 0.66, 0], 0.014, c); m.sph(0.12, 0.64, 0, 0.06, c='#fff6c8', g=1.0)
def lu_holofote(m, c, c2): m.cyl(0, 0, 0, 0.12, 0.03, c, r=0.01); m.rbox(-0.1, 0.03, -0.1, 0.2, 0.06, 0.2, c2, r=0.02); m.tcyl(0, 0.2, 0.06, 0.08, 0.12, 0.14, c, r=0.02, rot=[60, 0, 0]); m.sph(0, 0.26, 0.14, 0.06, c='#ffffff', g=1)
LUZES = {'Lâmpada': lu_lampada, 'Lanterna': lu_lanterna, 'Lampião': lu_lampiao, 'Placa neon': lu_neon, 'Vela': lu_vela, 'Fada de luz': lu_fada, 'Poste': lu_poste, 'Holofote': lu_holofote}

# ----------------------------------------------------------------- eletrônicos
def e_celular(m, c, c2): m.rbox(-0.09, 0, -0.01, 0.18, 0.34, 0.02, c, r=0.025); m.rbox(-0.08, 0.02, 0.008, 0.16, 0.3, 0.004, c2, r=0.02, g=0.5)
def e_notebook(m, c, c2): m.rbox(-0.25, 0, -0.17, 0.5, 0.025, 0.34, c, r=0.01); m.rbox(-0.25, 0.01, -0.18, 0.5, 0.32, 0.02, c, r=0.01, rot=[-15, 0, 0]); m.rbox(-0.22, 0.04, -0.175, 0.44, 0.26, 0.004, c2, r=0.008, g=0.5, rot=[-15, 0, 0])
def e_console(m, c, c2): m.rbox(-0.28, 0, -0.08, 0.56, 0.18, 0.16, c, r=0.07); m.rbox(-0.16, 0.02, 0.07, 0.32, 0.12, 0.01, c2, r=0.01, g=0.4); [m.sph(s * 0.22, 0.09, 0.08, 0.025, c=[ROSA, NEON][(s > 0) * 1], g=0.8) for s in (-1, 1)]
def e_radio(m, c, c2): m.rbox(-0.22, 0, -0.09, 0.44, 0.24, 0.18, c, r=0.05); m.cyl(-0.1, 0.12, 0.09, 0.06, 0.01, c2, r=0.004, rot=[90, 0, 0], yc=True); m.rbox(0.0, 0.14, 0.09, 0.16, 0.06, 0.01, '#14121e', r=0.005); m.cap([0.14, 0.24, 0], [0.24, 0.44, 0], 0.008, '#d3d8e2')
def e_camera(m, c, c2): m.rbox(-0.16, 0, -0.07, 0.32, 0.2, 0.14, c, r=0.04); m.cyl(0, 0.1, 0.07, 0.07, 0.06, c2, r=0.015, rot=[90, 0, 0], yc=True); m.sph(0, 0.1, 0.14, 0.04, c='#3d86c8', g=0.6); m.rbox(-0.1, 0.2, -0.03, 0.08, 0.04, 0.06, '#d3d8e2', r=0.01)
def e_drone(m, c, c2): m.rbox(-0.08, 0.1, -0.08, 0.16, 0.08, 0.16, c, r=0.03); [m.cap([0, 0.14, 0], [s * 0.2, 0.16, t * 0.2], 0.012, c2) or m.tor(s * 0.2, 0.2, t * 0.2, 0.08, 0.008, '#58f0e6', g=0.9) for s in (-1, 1) for t in (-1, 1)]
def e_alto_falante(m, c, c2): r_ = None; m.rbox(-0.1, 0, -0.1, 0.2, 0.3, 0.2, c, r=0.05); m.cyl(0, 0.1, 0.1, 0.06, 0.02, c2, r=0.006, rot=[90, 0, 0], yc=True); m.cyl(0, 0.24, 0.1, 0.03, 0.02, c2, r=0.006, rot=[90, 0, 0], yc=True)
def e_fone(m, c, c2): m.cap([-0.15, 0.1, 0], [0, 0.28, 0], 0.016, c); m.cap([0.15, 0.1, 0], [0, 0.28, 0], 0.016, c); [m.sph(s * 0.16, 0.08, 0, 0.07, 0.08, 0.05, c=c2) for s in (-1, 1)]
def e_tablet(m, c, c2): m.rbox(-0.17, 0, -0.01, 0.34, 0.26, 0.02, c, r=0.02); m.rbox(-0.155, 0.015, 0.008, 0.31, 0.23, 0.004, c2, r=0.012, g=0.5)
def e_relogio(m, c, c2): m.rbox(-0.06, 0.1, -0.03, 0.12, 0.04, 0.06, c, r=0.01) if False else m.tor(0, 0.12, 0, 0.1, 0.03, c, rot=[90, 0, 0]); m.rbox(-0.06, 0.06, -0.012, 0.12, 0.12, 0.024, c2, r=0.025, g=0.6)
def e_controle(m, c, c2): m.rbox(-0.2, 0, -0.08, 0.4, 0.07, 0.16, c, r=0.05); [m.sph(s * 0.14, 0.08, 0, 0.03, c=c2, g=0.3) for s in (-1, 1)]; m.rbox(-0.14, 0.07, -0.02, 0.08, 0.02, 0.04, '#3b3f55', r=0.005); [m.sph(0.12 + dx, 0.08, dz, 0.012, c=[ROSA, AMARELO, VERDE, AZUL][k], g=0.8) for k, (dx, dz) in enumerate([(-0.02, 0), (0.02, 0), (0, -0.025), (0, 0.025)])]
def e_microscopio(m, c, c2): m.rbox(-0.12, 0, -0.1, 0.24, 0.04, 0.2, c, r=0.015); m.cap([0, 0.04, -0.06], [0, 0.34, -0.06], 0.03, c); m.cyl(0, 0.2, 0.0, 0.03, 0.24, c2, r=0.01, rot=[30, 0, 0]); m.rbox(-0.08, 0.08, 0.0, 0.16, 0.015, 0.12, '#d3d8e2', r=0.004)
def e_impressora(m, c, c2): m.rbox(-0.2, 0, -0.14, 0.4, 0.14, 0.28, c, r=0.04); m.rbox(-0.14, 0.14, -0.1, 0.28, 0.02, 0.2, '#fffaf0', r=0.003); m.rbox(-0.14, 0.02, 0.13, 0.28, 0.02, 0.02, '#14121e', r=0.005); m.sph(0.16, 0.12, 0.14, 0.012, c='#7dffb2', g=1)
ELETRONICOS = {'Celular': e_celular, 'Notebook': e_notebook, 'Console de jogos': e_console, 'Rádio': e_radio, 'Câmera de foto': e_camera, 'Drone pequeno': e_drone, 'Caixa de som': e_alto_falante, 'Fone grande': e_fone, 'Tablet': e_tablet, 'Relógio inteligente': e_relogio, 'Controle': e_controle, 'Microscópio': e_microscopio, 'Impressora': e_impressora}

# ----------------------------------------------------------------- cozinha
def k_panela(m, c, c2): m.cyl(0, 0, 0, 0.16, 0.16, c, r=0.025); m.tor(0, 0.16, 0, 0.16, 0.012, c); [m.cyl(s * 0.2, 0.1, 0, 0.03, 0.03, c2, r=0.01, rot=[0, 0, 90], yc=True) for s in (-1, 1)]
def k_frigideira(m, c, c2): m.cyl(0, 0, 0, 0.18, 0.05, c, r=0.015); m.cap([0.18, 0.05, 0], [0.42, 0.06, 0], 0.025, c2)
def k_prato(m, c, c2): m.cyl(0, 0, 0, 0.2, 0.025, c, r=0.01); m.tor(0, 0.025, 0, 0.16, 0.006, c2)
def k_copo(m, c, c2): m.tcyl(0, 0, 0, 0.07, 0.09, 0.22, '#e6f6ff', r=0.01); m.tcyl(0, 0.015, 0, 0.06, 0.08, 0.1, c, r=0.01, g=0.1)
def k_xicara(m, c, c2): m.cyl(0, 0.0, 0, 0.1, 0.12, c, r=0.03); m.tor(0.11, 0.07, 0, 0.04, 0.012, c, rot=[90, 0, 0]); m.cyl(0, 0.0, 0, 0.12, 0.012, c2, r=0.004)
def k_talher(m, c, c2): m.cap([-0.08, 0.02, 0], [-0.08, 0.34, 0], 0.012, c); m.sph(-0.08, 0.38, 0, 0.04, 0.05, 0.01, c=c); m.cap([0.0, 0.02, 0], [0.0, 0.34, 0], 0.012, c); [m.cap([0.0 + (k - 1) * 0.02, 0.34, 0], [0.0 + (k - 1) * 0.02, 0.42, 0], 0.005, c) for k in range(3)]; m.cap([0.08, 0.02, 0], [0.08, 0.34, 0], 0.012, c); m.rbox(0.07, 0.3, -0.005, 0.03, 0.12, 0.01, c, r=0.004)
def k_jarra(m, c, c2): m.tcyl(0, 0, 0, 0.1, 0.12, 0.3, '#e6f6ff', r=0.02); m.tcyl(0, 0.02, 0, 0.09, 0.11, 0.18, c, r=0.015, g=0.1); m.tor(0.13, 0.17, 0, 0.06, 0.014, c2, rot=[90, 0, 0])
def k_bule(m, c, c2): m.sph(0, 0.12, 0, 0.17, 0.13, 0.17, c=c); m.cap([0.12, 0.14, 0], [0.26, 0.24, 0], 0.025, c); m.tor(-0.17, 0.14, 0, 0.07, 0.014, c2, rot=[90, 0, 0]); m.sph(0, 0.26, 0, 0.04, c=c2)
def k_tabua(m, c, c2): m.rbox(-0.2, 0, -0.12, 0.4, 0.03, 0.24, c, r=0.012); m.tor(0.18, 0.015, 0, 0.025, 0.008, c2, rot=[90, 0, 0]); m.sph(-0.05, 0.04, 0.0, 0.05, 0.02, 0.05, c='#ff6b4a')
def k_faca(m, c, c2): m.rbox(-0.3, 0.0, -0.01, 0.34, 0.06, 0.012, '#e8eef8', r=0.005); m.rbox(0.04, 0.0, -0.02, 0.24, 0.05, 0.04, c, r=0.015)
def k_batedeira(m, c, c2): m.rbox(-0.12, 0, -0.1, 0.24, 0.06, 0.2, c, r=0.03); m.cap([-0.05, 0.06, 0], [-0.05, 0.28, 0.0], 0.04, c); m.rbox(-0.15, 0.24, -0.04, 0.2, 0.1, 0.08, c2, r=0.04); m.tcyl(0.06, 0.04, 0, 0.1, 0.06, 0.14, '#d3d8e2', r=0.02)
def k_liquidificador(m, c, c2): m.cyl(0, 0, 0, 0.1, 0.08, c, r=0.02); m.tcyl(0, 0.08, 0, 0.06, 0.1, 0.28, '#e6f6ff', r=0.02); m.tcyl(0, 0.09, 0, 0.05, 0.09, 0.14, c2, r=0.015, g=0.1); m.cyl(0, 0.36, 0, 0.1, 0.03, c, r=0.01)
def k_torradeira(m, c, c2): m.rbox(-0.14, 0, -0.1, 0.28, 0.18, 0.2, c, r=0.05); [m.rbox(-0.1 + k * 0.12, 0.17, -0.05, 0.08, 0.01, 0.1, '#14121e', r=0.003) for k in range(2)]; m.rbox(0.1, 0.06, 0.1, 0.03, 0.06, 0.02, c2, r=0.005)
COZINHA = {'Panela': k_panela, 'Frigideira': k_frigideira, 'Prato': k_prato, 'Copo': k_copo, 'Xícara': k_xicara, 'Talheres': k_talher, 'Jarra': k_jarra, 'Bule': k_bule, 'Tábua de corte': k_tabua, 'Faca': k_faca, 'Batedeira': k_batedeira, 'Liquidificador': k_liquidificador, 'Torradeira': k_torradeira}

# ----------------------------------------------------------------- papelaria
def p_caderno(m, c, c2): m.rbox(-0.14, 0, -0.2, 0.28, 0.07, 0.4, c, r=0.015); m.rbox(-0.12, 0.07, -0.18, 0.24, 0.006, 0.36, '#fffaf0', r=0.002) ; m.tor(-0.13, 0.04, 0, 0.012, 0.004, '#d3d8e2', rot=[0, 0, 90]) if False else [m.sph(-0.14, 0.035, -0.15 + k * 0.1, 0.012, c='#d3d8e2') for k in range(4)]
def p_lapis(m, c, c2): m.cap([-0.24, 0.03, 0], [0.18, 0.03, 0], 0.024, c); m.tcyl(0.24, 0.03, 0, 0.024, 0.0001 + 0.002, 0.07, '#f2c88a', r=0.0, rot=[0, 0, -90], yc=True); m.sph(-0.26, 0.03, 0, 0.026, c=c2)
def p_caneta(m, c, c2): m.cap([-0.2, 0.03, 0], [0.16, 0.03, 0], 0.02, c); m.cap([0.16, 0.03, 0], [0.24, 0.03, 0], 0.012, '#d3d8e2'); m.rbox(-0.2, 0.05, -0.006, 0.14, 0.01, 0.012, c2, r=0.002)
def p_regua(m, c, c2): m.rbox(-0.3, 0, -0.04, 0.6, 0.012, 0.08, c, r=0.004); [m.rbox(-0.28 + k * 0.05, 0.012, 0.02, 0.004, 0.004, 0.02 + 0.01 * (k % 2), '#14121e', r=0.0) for k in range(12)]
def p_borracha(m, c, c2): m.rbox(-0.1, 0, -0.06, 0.2, 0.08, 0.12, c, r=0.03); m.rbox(-0.1, 0.0, -0.06, 0.08, 0.08, 0.12, c2, r=0.03)
def p_mochila(m, c, c2): ac_mochila_ = None; m.rbox(-0.16, 0, -0.1, 0.32, 0.36, 0.2, c, r=0.08); m.rbox(-0.12, 0.06, 0.095, 0.24, 0.14, 0.02, c2, r=0.03)
def p_estojo(m, c, c2): m.rbox(-0.2, 0, -0.07, 0.4, 0.09, 0.14, c, r=0.045); m.rbox(-0.19, 0.04, 0.06, 0.38, 0.01, 0.02, c2, r=0.003); m.sph(0.14, 0.07, 0.075, 0.015, c=c2)
def p_apontador(m, c, c2): m.rbox(-0.08, 0, -0.06, 0.16, 0.1, 0.12, c, r=0.03); m.cyl(0.0, 0.06, 0.06, 0.02, 0.01, '#14121e', r=0.003, rot=[90, 0, 0], yc=True); m.rbox(-0.06, 0.1, -0.02, 0.1, 0.012, 0.06, c2, r=0.003)
def p_grampeador(m, c, c2): m.rbox(-0.14, 0, -0.04, 0.28, 0.04, 0.08, c, r=0.015); m.rbox(-0.14, 0.04, -0.04, 0.28, 0.04, 0.08, c2, r=0.02, rot=[0, 0, 5])
def p_marca_texto(m, c, c2): m.cap([-0.16, 0.04, 0], [0.12, 0.04, 0], 0.03, c); m.tcyl(0.18, 0.04, 0, 0.03, 0.012, 0.1, c2, r=0.006, rot=[0, 0, -90], yc=True)
def p_livro_colorir(m, c, c2): m.rbox(-0.15, 0, -0.2, 0.3, 0.04, 0.4, c, r=0.012); [m.sph(-0.04 + k * 0.05, 0.045, -0.06 + (k % 2) * 0.1, 0.02, 0.004, 0.02, c=[ROSA, AMARELO, VERDE, AZUL][k % 4]) for k in range(4)]
def p_cola(m, c, c2): m.cyl(0, 0, 0, 0.07, 0.2, c, r=0.025); m.cyl(0, 0.2, 0, 0.04, 0.05, c2, r=0.012); m.cyl(0, 0.0, 0, 0.075, 0.03, '#ffffff', r=0.008)
PAPELARIA = {'Caderno': p_caderno, 'Lápis': p_lapis, 'Caneta': p_caneta, 'Régua': p_regua, 'Borracha': p_borracha, 'Estojo': p_estojo, 'Apontador': p_apontador, 'Grampeador': p_grampeador, 'Marca-texto': p_marca_texto, 'Livro de colorir': p_livro_colorir, 'Cola': p_cola}

# ----------------------------------------------------------------- esportes
def s_bola_futebol(m, c, c2): m.sph(0, 0.2, 0, 0.2, c='#fffaf0'); [m.sph(math.sin(k * 1.256) * 0.14, 0.2 + math.cos(k * 1.256) * 0.1, 0.1, 0.05, 0.05, 0.03, c=c2) for k in range(5)]; m.sph(0, 0.2, 0.19, 0.05, 0.05, 0.02, c=c2)
def s_bola_basquete(m, c, c2): m.sph(0, 0.2, 0, 0.2, c=c); m.tor(0, 0.2, 0, 0.2, 0.008, '#3b3f55'); m.tor(0, 0.2, 0, 0.2, 0.008, '#3b3f55', rot=[90, 0, 0]); m.tor(0, 0.2, 0, 0.2, 0.008, '#3b3f55', rot=[0, 0, 90]) if False else None
def s_raquete(m, c, c2): m.tor(0, 0.3, 0, 0.14, 0.014, c, rot=[90, 0, 0]); m.cyl(0, 0, 0, 0.018, 0.16, c2, r=0.008); m.cyl(0, 0.3, 0, 0.13, 0.004, '#fffaf0', r=0.001, rot=[90, 0, 0], yc=True, g=0.0)
def s_patins(m, c, c2): m.rbox(-0.07, 0.07, -0.16, 0.14, 0.14, 0.3, c, r=0.05); m.rbox(-0.06, 0.0, -0.16, 0.12, 0.012, 0.3, c2, r=0.004); [m.cyl(0, 0.04, -0.12 + k * 0.08, 0.035, 0.03, c2, r=0.01, rot=[0, 0, 90], yc=True) for k in range(4)]
def s_skate(m, c, c2): m.rbox(-0.1, 0.06, -0.3, 0.2, 0.025, 0.6, c, r=0.012); [m.cyl(s * 0.07, 0.03, z, 0.03, 0.03, c2, r=0.01, rot=[0, 0, 90], yc=True) for s in (-1, 1) for z in (-0.2, 0.2)]
def s_bicicleta(m, c, c2): [m.tor(0, 0.16, z, 0.16, 0.012, '#3b3f55', rot=[0, 0, 90]) for z in (-0.22, 0.22)]; m.cap([0, 0.16, -0.22], [0, 0.3, -0.02], 0.012, c); m.cap([0, 0.3, -0.02], [0, 0.16, 0.22], 0.012, c); m.cap([0, 0.3, -0.02], [0, 0.34, -0.2], 0.012, c); m.cap([0, 0.16, -0.22], [0, 0.34, -0.2], 0.012, c2); m.rbox(-0.02, 0.34, -0.04, 0.04, 0.02, 0.1, '#3b3f55', r=0.008)
def s_haltere(m, c, c2): m.cap([-0.12, 0.1, 0], [0.12, 0.1, 0], 0.016, '#d3d8e2'); [m.cyl(s * 0.14, 0.1, 0, 0.09, 0.06, c, r=0.02, rot=[0, 0, 90], yc=True) for s in (-1, 1)]; [m.cyl(s * 0.2, 0.1, 0, 0.07, 0.05, c2, r=0.015, rot=[0, 0, 90], yc=True) for s in (-1, 1)]
def s_luva_boxe(m, c, c2): m.sph(0, 0.16, 0, 0.16, 0.14, 0.12, c=c); m.sph(-0.06, 0.12, 0.1, 0.06, c=c); m.rbox(-0.1, 0.0, -0.08, 0.2, 0.08, 0.16, c2, r=0.04)
def s_trofeu(m, c, c2): m.rbox(-0.1, 0, -0.1, 0.2, 0.05, 0.2, c2, r=0.02); m.cyl(0, 0.05, 0, 0.025, 0.1, c, r=0.01); m.tcyl(0, 0.15, 0, 0.04, 0.1, 0.16, c, r=0.02)
def s_arco(m, c, c2): m.tor(0, 0.28, 0, 0.22, 0.012, c, rot=[0, 90, 0]) if False else m.cap([0, 0.05, 0], [0.1, 0.28, 0], 0.014, c); m.cap([0.1, 0.28, 0], [0, 0.5, 0], 0.014, c); m.cap([0, 0.05, 0], [0, 0.5, 0], 0.004, '#fffaf0'); m.cap([-0.2, 0.28, 0], [0.18, 0.28, 0], 0.006, c2); m.tcyl(0.2, 0.28, 0, 0.0001 + 0.01, 0.014, 0.06, c2, r=0.0, rot=[0, 0, -90], yc=True)
def s_capacete(m, c, c2): m.sph(0, 0.14, 0, 0.18, 0.14, 0.2, c=c); m.rbox(-0.14, 0.12, 0.12, 0.28, 0.02, 0.1, c2, r=0.01); m.rbox(-0.03, 0.2, -0.12, 0.06, 0.08, 0.24, c2, r=0.02)
ESPORTES = {'Bola de futebol': s_bola_futebol, 'Bola de basquete': s_bola_basquete, 'Raquete': s_raquete, 'Patins': s_patins, 'Skate': s_skate, 'Bicicleta': s_bicicleta, 'Halteres': s_haltere, 'Luva de boxe': s_luva_boxe, 'Taça': s_trofeu, 'Arco e flecha': s_arco, 'Capacete': s_capacete}

# ----------------------------------------------------------------- higiene
def h_sabonete(m, c, c2): m.rbox(-0.12, 0, -0.08, 0.24, 0.07, 0.16, c, r=0.03); m.sph(0.04, 0.1, 0.0, 0.04, c=c2, g=0.05); m.sph(-0.04, 0.12, 0.03, 0.025, c=c2, g=0.05)
def h_escova(m, c, c2): m.cap([-0.2, 0.03, 0], [0.12, 0.03, 0], 0.022, c); m.rbox(0.1, 0.02, -0.03, 0.12, 0.05, 0.06, c2, r=0.015); [m.cap([0.12 + k * 0.025, 0.07, 0], [0.12 + k * 0.025, 0.1, 0], 0.006, '#ffffff') for k in range(4)]
def h_pasta(m, c, c2): m.rbox(-0.2, 0, -0.04, 0.4, 0.07, 0.08, c, r=0.03); m.cyl(0.22, 0.035, 0, 0.03, 0.04, c2, r=0.01, rot=[0, 0, 90], yc=True)
def h_shampoo(m, c, c2): m.rbox(-0.08, 0, -0.06, 0.16, 0.28, 0.12, c, r=0.05); m.cyl(0, 0.28, 0, 0.03, 0.06, c2, r=0.01); m.rbox(-0.06, 0.08, 0.058, 0.12, 0.1, 0.006, '#ffffff', r=0.003)
def h_toalha(m, c, c2): [m.rbox(-0.2, k * 0.04, -0.14, 0.4, 0.04, 0.28, c if k % 2 else c2, r=0.015) for k in range(4)]
def h_secador(m, c, c2): m.cyl(0, 0.16, 0, 0.07, 0.2, c, r=0.03, rot=[0, 0, 90], yc=True) if False else m.tcyl(0.08, 0.2, 0, 0.1, 0.07, 0.22, c, r=0.03, rot=[0, 0, 90], yc=True); m.rbox(-0.08, 0.0, -0.03, 0.06, 0.18, 0.06, c2, r=0.02)
def h_esponja(m, c, c2): m.rbox(-0.1, 0, -0.07, 0.2, 0.1, 0.14, c, r=0.04); [m.sph(-0.06 + k * 0.06, 0.1, (k % 2) * 0.04 - 0.02, 0.02, c=c2) for k in range(3)]
def h_pente(m, c, c2): m.rbox(-0.2, 0.04, -0.04, 0.4, 0.04, 0.08, c, r=0.01); [m.rbox(-0.19 + k * 0.03, 0.0, -0.02, 0.012, 0.04, 0.04, c, r=0.002) for k in range(13)]
def h_perfume(m, c, c2): m.rbox(-0.1, 0, -0.07, 0.2, 0.22, 0.14, c, r=0.05, g=0.05); m.cyl(0, 0.22, 0, 0.03, 0.06, c2, r=0.01); m.sph(0, 0.31, 0, 0.04, c=c2); m.rbox(-0.06, 0.06, 0.068, 0.12, 0.1, 0.006, '#ffffff', r=0.003)
def h_chuveirinho(m, c, c2): m.cyl(0, 0, 0, 0.02, 0.2, c, r=0.008); m.cyl(0, 0.2, 0, 0.09, 0.03, c2, r=0.01, rot=[0, 0, 0])
def h_lixeira(m, c, c2): m.tcyl(0, 0, 0, 0.1, 0.13, 0.3, c, r=0.02); m.cyl(0, 0.3, 0, 0.14, 0.03, c2, r=0.01); m.sph(0, 0.34, 0, 0.02, c=c2)
def h_balde(m, c, c2): m.tcyl(0, 0, 0, 0.1, 0.14, 0.24, c, r=0.02); m.cap([-0.14, 0.24, 0], [0, 0.4, 0], 0.01, c2); m.cap([0.14, 0.24, 0], [0, 0.4, 0], 0.01, c2)
HIGIENE = {'Sabonete': h_sabonete, 'Escova de dentes': h_escova, 'Pasta de dente': h_pasta, 'Shampoo': h_shampoo, 'Toalha': h_toalha, 'Secador': h_secador, 'Esponja': h_esponja, 'Pente': h_pente, 'Perfume': h_perfume, 'Lixeira': h_lixeira, 'Balde': h_balde}

# ----------------------------------------------------------------- roupas
def ro_camiseta(m, c, c2): m.rbox(-0.14, 0, -0.04, 0.28, 0.3, 0.08, c, r=0.04); [m.rbox(s * 0.2 - 0.06, 0.22, -0.04, 0.12, 0.1, 0.08, c, r=0.03, rot=[0, 0, s * -25]) for s in (-1, 1)]; m.tor(0, 0.3, 0.03, 0.05, 0.008, c2, rot=[90, 0, 0]) if False else m.rbox(-0.05, 0.3, -0.04, 0.1, 0.015, 0.08, c2, r=0.006)
def ro_calca(m, c, c2): m.rbox(-0.14, 0.18, -0.04, 0.28, 0.1, 0.08, c, r=0.03); [m.rbox(s * 0.07 - 0.065, 0, -0.04, 0.13, 0.22, 0.08, c, r=0.03) for s in (-1, 1)]; m.rbox(-0.14, 0.26, -0.045, 0.28, 0.025, 0.09, c2, r=0.008)
def ro_vestido(m, c, c2): m.rbox(-0.08, 0.26, -0.04, 0.16, 0.14, 0.08, c, r=0.04); m.tcyl(0, 0.0, 0, 0.18, 0.09, 0.28, c, r=0.04); m.rbox(-0.09, 0.24, -0.045, 0.18, 0.02, 0.09, c2, r=0.006)
def ro_jaqueta(m, c, c2): m.rbox(-0.15, 0, -0.05, 0.3, 0.32, 0.1, c, r=0.04); [m.rbox(s * 0.2 - 0.05, 0.1, -0.05, 0.1, 0.22, 0.1, c, r=0.04, rot=[0, 0, s * -15]) for s in (-1, 1)]; m.rbox(-0.012, 0.0, 0.05, 0.024, 0.32, 0.006, c2, r=0.002)
def ro_saia(m, c, c2): m.tcyl(0, 0.0, 0, 0.17, 0.09, 0.2, c, r=0.03); m.cyl(0, 0.2, 0, 0.09, 0.02, c2, r=0.006)
def ro_meia(m, c, c2): m.rbox(-0.05, 0.12, -0.04, 0.1, 0.24, 0.08, c, r=0.035); m.rbox(-0.05, 0.0, -0.04, 0.2, 0.12, 0.08, c, r=0.04); m.rbox(-0.055, 0.22, -0.045, 0.11, 0.03, 0.09, c2, r=0.01)
def ro_pijama(m, c, c2): ro_camiseta(m, c, c2); m.sph(0, 0.2, 0.05, 0.03, c=c2)
def ro_bota(m, c, c2): m.rbox(-0.07, 0, -0.14, 0.14, 0.06, 0.3, c2, r=0.03); m.rbox(-0.065, 0.06, -0.14, 0.13, 0.22, 0.14, c, r=0.04); m.rbox(-0.07, 0.24, -0.14, 0.14, 0.03, 0.15, c2, r=0.01)
def ro_cinto(m, c, c2): m.tor(0, 0.06, 0, 0.16, 0.025, c, rot=[90, 0, 0]); m.rbox(-0.04, 0.04, 0.14, 0.08, 0.05, 0.02, c2, r=0.008)
def ro_luva(m, c, c2): ac_luva(m, c, c2)
def ro_robe(m, c, c2): m.rbox(-0.16, 0, -0.05, 0.32, 0.4, 0.1, c, r=0.05); [m.rbox(s * 0.2 - 0.05, 0.14, -0.05, 0.1, 0.24, 0.1, c, r=0.04) for s in (-1, 1)]; m.rbox(-0.16, 0.16, 0.05, 0.32, 0.03, 0.02, c2, r=0.006)
ROUPAS = {'Camiseta': ro_camiseta, 'Calça': ro_calca, 'Vestido': ro_vestido, 'Jaqueta': ro_jaqueta, 'Saia': ro_saia, 'Meias': ro_meia, 'Pijama': ro_pijama, 'Bota': ro_bota, 'Cinto': ro_cinto, 'Roupão': ro_robe}

# ----------------------------------------------------------------- veículos de brinquedo
def v_carro(m, c, c2): m.rbox(-0.3, 0.08, -0.14, 0.6, 0.14, 0.28, c, r=0.06); m.rbox(-0.14, 0.2, -0.12, 0.3, 0.12, 0.24, c2, r=0.05); [m.cyl(x, 0.08, z, 0.08, 0.06, '#3b3f4d', r=0.02, rot=[90, 0, 0], yc=True) for x in (-0.18, 0.18) for z in (-0.15, 0.15)]; m.sph(0.3, 0.16, 0.08, 0.025, c='#fff6c8', g=1); m.sph(0.3, 0.16, -0.08, 0.025, c='#fff6c8', g=1)
def v_trem(m, c, c2): m.rbox(-0.3, 0.06, -0.1, 0.4, 0.14, 0.2, c, r=0.05); m.cyl(0.18, 0.1, 0, 0.09, 0.26, c2, r=0.03, rot=[0, 0, 90], yc=True) if False else m.cap([0.1, 0.16, 0], [0.34, 0.16, 0], 0.09, c2); m.cyl(0.06, 0.2, 0, 0.04, 0.12, '#3b3f4d', r=0.012); [m.cyl(x, 0.06, z, 0.05, 0.04, '#3b3f4d', r=0.01, rot=[90, 0, 0], yc=True) for x in (-0.2, 0.0, 0.22) for z in (-0.11, 0.11)]
def v_aviao(m, c, c2): m.cap([-0.28, 0.12, 0], [0.3, 0.12, 0], 0.06, c); m.rbox(-0.06, 0.12, -0.34, 0.16, 0.012, 0.68, c2, r=0.006); m.rbox(-0.3, 0.12, -0.12, 0.1, 0.012, 0.24, c2, r=0.006); m.rbox(-0.28, 0.12, -0.006, 0.08, 0.1, 0.012, c2, r=0.004); m.sph(0.3, 0.12, 0.0, 0.03, c='#6fe8f0')
def v_barco(m, c, c2): m.rbox(-0.28, 0, -0.1, 0.56, 0.1, 0.2, c, r=0.05); m.cyl(0, 0.1, 0, 0.012, 0.3, '#d3d8e2'); m.rbox(0.0, 0.14, -0.005, 0.2, 0.22, 0.01, c2, r=0.004, rot=[0, 0, 0]); m.sph(-0.12, 0.14, 0, 0.04, 0.03, 0.04, c=c2)
def v_foguete(m, c, c2): b_foguete(m, c, c2)
def v_onibus(m, c, c2): m.rbox(-0.3, 0.06, -0.11, 0.6, 0.2, 0.22, c, r=0.04); [m.rbox(-0.25 + k * 0.1, 0.16, 0.11, 0.07, 0.07, 0.006, '#9fd8ff', r=0.004, g=0.1) for k in range(5)]; [m.cyl(x, 0.06, z, 0.05, 0.04, '#3b3f4d', r=0.01, rot=[90, 0, 0], yc=True) for x in (-0.2, 0.2) for z in (-0.11, 0.11)]
def v_helicoptero(m, c, c2): m.sph(0, 0.14, 0, 0.14, 0.1, 0.1, c=c); m.cap([-0.1, 0.16, 0], [-0.34, 0.2, 0], 0.025, c); m.rbox(-0.3, 0.2, -0.003, 0.0001 + 0.06, 0.08, 0.006, c2, r=0.002); m.cyl(0, 0.24, 0, 0.012, 0.04, '#d3d8e2'); m.rbox(-0.3, 0.28, -0.02, 0.6, 0.008, 0.04, c2, r=0.004); m.rbox(-0.1, 0.0, -0.08, 0.2, 0.012, 0.016, '#d3d8e2', r=0.004); m.rbox(-0.1, 0.0, 0.068, 0.2, 0.012, 0.016, '#d3d8e2', r=0.004)
def v_moto(m, c, c2): [m.tor(0, 0.1, z, 0.1, 0.016, '#3b3f4d', rot=[0, 0, 90]) for z in (-0.18, 0.18)]; m.rbox(-0.04, 0.1, -0.12, 0.08, 0.1, 0.3, c, r=0.03); m.rbox(-0.05, 0.2, -0.1, 0.1, 0.03, 0.14, c2, r=0.012); m.cap([0, 0.2, 0.14], [0, 0.26, 0.14], 0.01, '#d3d8e2'); m.rbox(-0.05, 0.26, 0.12, 0.1, 0.012, 0.03, '#3b3f4d', r=0.003)
def v_submarino(m, c, c2): m.sph(0, 0.1, 0, 0.3, 0.12, 0.12, c=c); m.cyl(0.02, 0.18, 0, 0.04, 0.1, c2, r=0.012); m.cap([0.02, 0.28, 0], [0.08, 0.28, 0], 0.008, '#d3d8e2'); [m.sph(x, 0.12, 0.11, 0.025, c='#9fd8ff', g=0.4) for x in (-0.1, 0.0, 0.1)]; m.tor(-0.3, 0.1, 0, 0.05, 0.01, c2, rot=[0, 90, 0])
def v_trator(m, c, c2): m.rbox(-0.2, 0.1, -0.1, 0.4, 0.14, 0.2, c, r=0.04); m.rbox(0.04, 0.24, -0.08, 0.16, 0.12, 0.16, c2, r=0.04); [m.cyl(-0.12, 0.12, z, 0.12, 0.05, '#3b3f4d', r=0.015, rot=[90, 0, 0], yc=True) for z in (-0.13, 0.13)]; [m.cyl(0.18, 0.07, z, 0.07, 0.05, '#3b3f4d', r=0.012, rot=[90, 0, 0], yc=True) for z in (-0.13, 0.13)]
VEICULOS = {'Carrinho de brinquedo': v_carro, 'Trenzinho': v_trem, 'Avião': v_aviao, 'Barquinho': v_barco, 'Foguete': v_foguete, 'Ônibus': v_onibus, 'Helicóptero': v_helicoptero, 'Moto': v_moto, 'Submarino': v_submarino, 'Trator': v_trator}

# ----------------------------------------------------------------- pelúcias
def pe_urso(m, c, c2): b_ursinho(m, c, c2)
def pe_gato(m, c, c2): m.sph(0, 0.14, 0, 0.14, 0.16, 0.12, c=c); m.sph(0, 0.34, 0, 0.1, c=c); [m.tcyl(s * 0.07, 0.4, 0, 0.04, 0.0001 + 0.003, 0.08, c, r=0.0) for s in (-1, 1)]; m.sph(0, 0.32, 0.09, 0.025, c=c2); m.cap([0, 0.1, -0.12], [0, 0.3, -0.22], 0.025, c)
def pe_coelho(m, c, c2): m.sph(0, 0.14, 0, 0.14, 0.16, 0.12, c=c); m.sph(0, 0.34, 0, 0.1, c=c); [m.sph(s * 0.045, 0.52, 0, 0.035, 0.13, 0.02, c=c) for s in (-1, 1)]; [m.sph(s * 0.045, 0.52, 0.01, 0.018, 0.1, 0.012, c=c2) for s in (-1, 1)]
def pe_cachorro(m, c, c2): m.sph(0, 0.14, 0, 0.14, 0.14, 0.18, c=c); m.sph(0, 0.3, 0.12, 0.1, c=c); [m.sph(s * 0.09, 0.3, 0.1, 0.04, 0.09, 0.03, c=c2) for s in (-1, 1)]; m.sph(0, 0.28, 0.21, 0.03, c='#14121e')
def pe_dragao(m, c, c2): m.sph(0, 0.14, 0, 0.14, 0.14, 0.2, c=c); m.sph(0, 0.3, 0.14, 0.1, c=c); [m.tcyl(0, 0.2 + k * 0.0, -0.1 - k * 0.02, 0.0001 + 0.02, 0.0001 + 0.002, 0.0001, c2) for k in range(0)]; [m.tcyl(0, 0.24, -0.12 + k * 0.1, 0.03, 0.0001 + 0.002, 0.07, c2, r=0.0) for k in range(3)]; [m.sph(s * 0.18, 0.22, 0, 0.12, 0.08, 0.02, c=c2, rot=[0, 0, s * -30]) for s in (-1, 1)]
def pe_polvo(m, c, c2): m.sph(0, 0.26, 0, 0.17, c=c); [m.cap([math.sin(k * 0.785) * 0.09, 0.1, math.cos(k * 0.785) * 0.09], [math.sin(k * 0.785) * 0.2, 0.0, math.cos(k * 0.785) * 0.2], 0.03, c2) for k in range(8)]; [m.sph(s * 0.06, 0.28, 0.15, 0.025, c='#14121e') for s in (-1, 1)]
def pe_passaro(m, c, c2): m.sph(0, 0.14, 0, 0.14, 0.13, 0.14, c=c); m.sph(0, 0.2, 0.15, 0.04, 0.025, 0.05, c=c2); [m.sph(s * 0.04, 0.22, 0.1, 0.02, c='#14121e') for s in (-1, 1)]; [m.sph(s * 0.14, 0.13, 0, 0.1, 0.05, 0.08, c=c2, rot=[0, 0, s * -20]) for s in (-1, 1)]
def pe_peixe(m, c, c2): m.sph(0, 0.14, 0, 0.2, 0.12, 0.08, c=c); m.sph(-0.22, 0.14, 0, 0.1, 0.1, 0.02, c=c2, rot=[0, 0, 45]); m.sph(0.1, 0.18, 0.07, 0.02, c='#14121e')
def pe_panda(m, c, c2): m.sph(0, 0.14, 0, 0.14, 0.16, 0.12, c='#fffaf0'); m.sph(0, 0.34, 0, 0.1, c='#fffaf0'); [m.sph(s * 0.08, 0.42, 0, 0.04, c='#3b3f55') for s in (-1, 1)]; [m.sph(s * 0.045, 0.34, 0.09, 0.03, 0.04, 0.015, c='#3b3f55') for s in (-1, 1)]; [m.sph(s * 0.17, 0.16, 0, 0.05, c='#3b3f55') for s in (-1, 1)]
def pe_dino(m, c, c2): m.sph(0, 0.16, 0, 0.14, 0.14, 0.2, c=c); m.sph(0, 0.3, 0.16, 0.09, c=c); [m.tcyl(0, 0.26 + 0.0, -0.1 + k * 0.1, 0.03, 0.0001 + 0.002, 0.06, c2, r=0.0) for k in range(3)]; m.cap([0, 0.12, -0.18], [0, 0.1, -0.34], 0.04, c)
def pe_estrela(m, c, c2): [m.cap([0, 0.2, 0], [math.sin(k * 1.2566) * 0.2, 0.2 + math.cos(k * 1.2566) * 0.2, 0], 0.06, c) for k in range(5)]; m.sph(0, 0.2, 0.02, 0.09, c=c); [m.sph(s * 0.03, 0.22, 0.09, 0.012, c='#14121e') for s in (-1, 1)]
def pe_nuvem(m, c, c2): [m.sph(x, y, 0, r, 0.8 * r, 0.6 * r, c=c) for x, y, r in [(0, 0.2, 0.16), (-0.14, 0.14, 0.1), (0.14, 0.14, 0.1), (0.06, 0.28, 0.1)]]; [m.sph(s * 0.04, 0.2, 0.09, 0.012, c='#14121e') for s in (-1, 1)]
PELUCIAS = {'Urso de pelúcia': pe_urso, 'Gato de pelúcia': pe_gato, 'Coelho de pelúcia': pe_coelho, 'Cachorro de pelúcia': pe_cachorro, 'Dragão de pelúcia': pe_dragao, 'Polvo de pelúcia': pe_polvo, 'Passarinho de pelúcia': pe_passaro, 'Peixe de pelúcia': pe_peixe, 'Panda de pelúcia': pe_panda, 'Dinossauro de pelúcia': pe_dino, 'Estrela de pelúcia': pe_estrela, 'Nuvem de pelúcia': pe_nuvem}

# ----------------------------------------------------------------- decoração e jogos e magia
def d_globo(m, c, c2): m.cyl(0, 0, 0, 0.12, 0.03, c2, r=0.01); m.cap([0, 0.03, 0], [0, 0.08, 0], 0.018, c2); m.sph(0, 0.22, 0, 0.14, c='#6aa8ff'); m.tor(0, 0.22, 0, 0.15, 0.008, c2, rot=[0, 0, 20]); m.sph(-0.04, 0.26, 0.1, 0.05, 0.04, 0.02, c='#7bd58e'); m.sph(0.06, 0.18, 0.1, 0.04, 0.05, 0.02, c='#7bd58e')
def d_escultura(m, c, c2): m.cyl(0, 0, 0, 0.14, 0.05, c2, r=0.015); m.tor(0, 0.22, 0, 0.1, 0.035, c, rot=[90, 0, 0]); m.tor(0, 0.22, 0, 0.06, 0.03, c, rot=[0, 0, 0])
def d_moldura(m, c, c2): m.rbox(-0.2, 0.0, -0.02, 0.4, 0.32, 0.03, c, r=0.015); m.rbox(-0.17, 0.03, 0.0, 0.34, 0.26, 0.02, '#fff3d8', r=0.008); m.sph(-0.04, 0.17, 0.02, 0.07, 0.05, 0.005, c=c2); m.sph(0.07, 0.12, 0.02, 0.06, 0.04, 0.005, c='#7bd58e')
def d_vela_arom(m, c, c2): m.cyl(0, 0, 0, 0.1, 0.12, c, r=0.03); m.sph(0, 0.15, 0, 0.012, 0.03, 0.012, c='#ffb84a', g=1); m.cyl(0, 0.12, 0, 0.09, 0.012, c2, r=0.004)
def d_vaso(m, c, c2): m.sph(0, 0.15, 0, 0.14, 0.16, 0.14, c=c); m.cyl(0, 0.28, 0, 0.06, 0.1, c, r=0.02); m.tor(0, 0.15, 0, 0.142, 0.01, c2)
def d_globo_neve(m, c, c2): m.cyl(0, 0, 0, 0.14, 0.06, c, r=0.02); m.sph(0, 0.2, 0, 0.17, c='#e0f4ff', g=0.1); m.tcyl(0, 0.06, 0, 0.06, 0.0001 + 0.01, 0.14, '#4fa860', r=0.0); [m.sph(math.sin(k) * 0.1, 0.2 + math.cos(k * 2) * 0.07, math.cos(k) * 0.1, 0.01, c='#ffffff', g=0.5) for k in range(8)]
def d_ampulheta(m, c, c2): m.cyl(0, 0, 0, 0.1, 0.02, c, r=0.006); m.cyl(0, 0.3, 0, 0.1, 0.02, c, r=0.006); m.tcyl(0, 0.02, 0, 0.1, 0.01, 0.14, '#e6f6ff', r=0.005); m.tcyl(0, 0.16, 0, 0.01, 0.1, 0.14, '#e6f6ff', r=0.005); m.tcyl(0, 0.03, 0, 0.07, 0.01, 0.08, c2, r=0.003); [m.cap([s * 0.09, 0.03, 0], [s * 0.09, 0.31, 0], 0.01, c) for s in (-1, 1)]
def d_cortina(m, c, c2): m.cap([-0.3, 0.5, 0], [0.3, 0.5, 0], 0.012, c2); [m.sph(-0.24 + k * 0.1, 0.25, 0, 0.05, 0.25, 0.03, c=c) for k in range(6)]
def d_bandeira(m, c, c2): m.cap([0, 0, 0], [0, 0.5, 0], 0.012, '#d3d8e2'); m.rbox(0.01, 0.3, -0.005, 0.28, 0.18, 0.01, c, r=0.003); m.rbox(0.01, 0.34, -0.006, 0.28, 0.04, 0.012, c2, r=0.002)
def d_cesta(m, c, c2): m.tcyl(0, 0, 0, 0.12, 0.18, 0.2, c, r=0.025); m.tor(0, 0.2, 0, 0.18, 0.014, c2); m.tor(0, 0.34, 0, 0.12, 0.01, c2, rot=[0, 0, 90]) if False else m.cap([-0.18, 0.2, 0], [0, 0.4, 0], 0.01, c2); m.cap([0.18, 0.2, 0], [0, 0.4, 0], 0.01, c2)
DECORACAO = {'Globo terrestre': d_globo, 'Escultura': d_escultura, 'Porta-retrato': d_moldura, 'Vela aromática': d_vela_arom, 'Vaso decorativo': d_vaso, 'Globo de neve': d_globo_neve, 'Ampulheta': d_ampulheta, 'Cortina': d_cortina, 'Bandeirola': d_bandeira, 'Cesta': d_cesta}

def j_baralho(m, c, c2): [m.rbox(-0.1 + k * 0.012, k * 0.012, -0.14 + k * 0.004, 0.2, 0.012, 0.28, c if k % 2 else '#fffaf0', r=0.004, rot=[0, k * 6 - 15, 0]) for k in range(6)]; m.sph(0, 0.09, 0, 0.04, 0.004, 0.05, c=c2)
def j_xadrez(m, c, c2): [m.rbox(-0.2 + i * 0.1, 0, -0.2 + j * 0.1, 0.1, 0.03, 0.1, c if (i + j) % 2 else c2, r=0.004) for i in range(4) for j in range(4)]; m.cyl(-0.05, 0.03, 0.05, 0.03, 0.08, '#fffaf0', r=0.012); m.sph(-0.05, 0.13, 0.05, 0.03, c='#fffaf0'); m.cyl(0.15, 0.03, -0.05, 0.03, 0.08, '#3b3f55', r=0.012); m.sph(0.15, 0.13, -0.05, 0.03, c='#3b3f55')
def j_dominó(m, c, c2): [m.rbox(-0.12 + k * 0.1, 0, -0.08 + (k % 2) * 0.04, 0.08, 0.025, 0.16, '#fffaf0', r=0.01, rot=[0, k * 8 - 8, 0]) for k in range(3)]; m.sph(-0.08, 0.026, -0.05, 0.012, 0.004, 0.012, c=c); m.sph(0.1, 0.026, 0.0, 0.012, 0.004, 0.012, c=c2)
def j_tabuleiro(m, c, c2): m.rbox(-0.22, 0, -0.16, 0.44, 0.03, 0.32, c, r=0.01); m.rbox(-0.18, 0.03, -0.12, 0.36, 0.006, 0.24, c2, r=0.002); [m.cyl(-0.1 + k * 0.1, 0.04, -0.04 + (k % 2) * 0.1, 0.03, 0.02, [ROSA, AMARELO, VERDE, AZUL][k], r=0.008) for k in range(4)]
def j_roleta(m, c, c2): m.cyl(0, 0, 0, 0.2, 0.05, c, r=0.015); [m.tcyl(0, 0.05, 0, 0.0001 + 0.19, 0.0001 + 0.001, 0.003, [ROSA, AMARELO, VERDE, AZUL, LARANJA, ROXO][k], r=0.0, rot=[0, k * 60, 0]) for k in range(0)]; m.cyl(0, 0.05, 0, 0.17, 0.012, c2, r=0.004); m.cap([0, 0.06, 0], [0.08, 0.06, 0.06], 0.012, c); m.sph(0, 0.07, 0, 0.03, c='#ffd45e', g=0.5)
def j_cartucho(m, c, c2): m.rbox(-0.1, 0, -0.02, 0.2, 0.22, 0.04, c, r=0.015); m.rbox(-0.07, 0.1, 0.02, 0.14, 0.1, 0.004, c2, r=0.004, g=0.3); [m.rbox(-0.08 + k * 0.03, -0.0, -0.01, 0.015, 0.03, 0.02, '#ffd45e', r=0.002) for k in range(5)]
def j_fliperama(m, c, c2): m.rbox(-0.16, 0, -0.14, 0.32, 0.5, 0.28, c, r=0.04); m.rbox(-0.12, 0.28, 0.1, 0.24, 0.16, 0.04, '#14121e', r=0.01); m.rbox(-0.1, 0.3, 0.138, 0.2, 0.12, 0.006, c2, r=0.004, g=0.7); m.cap([-0.05, 0.22, 0.1], [-0.05, 0.3, 0.1], 0.01, '#d3d8e2'); m.sph(0.07, 0.22, 0.12, 0.02, c=ROSA, g=0.8)
JOGOS = {'Baralho': j_baralho, 'Xadrez': j_xadrez, 'Dominó': j_dominó, 'Tabuleiro': j_tabuleiro, 'Roleta': j_roleta, 'Cartucho de jogo': j_cartucho, 'Fliperama': j_fliperama}

def mg_varinha(m, c, c2): m.cap([-0.2, 0.0, 0], [0.18, 0.34, 0], 0.016, '#6b4a3a'); m.sph(0.2, 0.37, 0, 0.04, c=c, g=1); m.tor(0.2, 0.37, 0, 0.07, 0.008, c2, g=0.9, rot=[0, 0, 0]); [m.sph(0.2 + math.sin(k * 1.256) * 0.1, 0.37 + math.cos(k * 1.256) * 0.1, 0, 0.012, c=c2, g=1) for k in range(5)]
def mg_orbe(m, c, c2): m.cyl(0, 0, 0, 0.1, 0.04, c2, r=0.012); m.sph(0, 0.2, 0, 0.14, c=c, g=0.7); m.sph(-0.04, 0.25, 0.08, 0.04, 0.05, 0.02, c='#ffffff', g=0.5); m.sph(0.03, 0.18, 0.0, 0.04, c='#ffffff', g=0.6)
def mg_runa(m, c, c2): m.rbox(-0.12, 0, -0.04, 0.24, 0.28, 0.08, '#8a8fa6', r=0.04); m.rbox(-0.01, 0.06, 0.04, 0.02, 0.16, 0.008, c, r=0.002, g=1.0); m.rbox(-0.06, 0.14, 0.04, 0.12, 0.02, 0.008, c, r=0.002, g=1.0, rot=[0, 0, 30]); m.rbox(-0.06, 0.1, 0.04, 0.12, 0.02, 0.008, c, r=0.002, g=1.0, rot=[0, 0, -30])
def mg_cajado(m, c, c2): m.cap([0, 0.0, 0], [0, 0.6, 0], 0.016, '#6b4a3a'); m.tor(0, 0.66, 0, 0.07, 0.014, '#6b4a3a', rot=[90, 0, 0]); m.sph(0, 0.66, 0, 0.05, c=c, g=1.0); m.sph(0, 0.66, 0, 0.08, c=c2, g=0.2)
def mg_po(m, c, c2): m.tcyl(0, 0, 0, 0.1, 0.12, 0.22, '#e6f6ff', r=0.03); m.sph(0, 0.2, 0, 0.1, 0.08, 0.1, c=c, g=0.8); m.cyl(0, 0.22, 0, 0.08, 0.04, '#c98a4a', r=0.012); [m.sph(math.sin(k * 1.26) * 0.12, 0.34 + (k % 2) * 0.06, math.cos(k * 1.26) * 0.06, 0.012, c=c2, g=1) for k in range(5)]
def mg_cartola_magica(m, c, c2): ac_cartola(m, c, c2); m.sph(0, 0.34, 0, 0.03, c=c2, g=1.0); m.tor(0, 0.4, 0, 0.1, 0.008, c2, g=0.9)
def mg_pocao_grande(m, c, c2): m.sph(0, 0.2, 0, 0.2, c='#dff4ff'); m.sph(0, 0.16, 0, 0.17, 0.14, 0.17, c=c, g=0.7); m.cyl(0, 0.36, 0, 0.06, 0.13, '#dff4ff', r=0.02); m.cyl(0, 0.46, 0, 0.065, 0.06, '#c98a4a', r=0.02); [m.sph(math.sin(k * 2) * 0.06, 0.2 + k * 0.03, 0.14, 0.02, c='#ffffff', g=0.8) for k in range(3)]
def mg_chapeu_mago(m, c, c2): m.cyl(0, 0, 0, 0.22, 0.02, c, r=0.008); m.tcyl(0, 0.02, 0, 0.14, 0.0001 + 0.01, 0.4, c, r=0.01); m.tor(0, 0.06, 0, 0.14, 0.014, c2); m.sph(0.0, 0.2, 0.1, 0.025, c=c2, g=1.0)
def mg_amuleto_olho(m, c, c2): m.tor(0, 0.2, 0, 0.12, 0.02, c2, rot=[90, 0, 0]); m.sph(0, 0.2, 0, 0.1, 0.07, 0.04, c='#fffaf0'); m.sph(0, 0.2, 0.03, 0.04, c=c, g=0.8); m.sph(0, 0.2, 0.05, 0.015, c='#14121e')
def mg_tomo(m, c, c2): grimorio_ = None; m.rbox(-0.17, 0, -0.22, 0.34, 0.14, 0.44, c, r=0.03); m.rbox(-0.15, 0.02, -0.2, 0.3, 0.1, 0.4, '#fffaf0', r=0.01); m.rbox(-0.17, 0.12, -0.22, 0.34, 0.04, 0.44, c, r=0.03); m.sph(0, 0.17, 0, 0.07, 0.015, 0.07, c=c2, g=0.7)
def mg_dado_destino(m, c, c2): b_dado(m, c, c2); m.sph(0, 0.3, 0, 0.02, c=c2, g=1.0)
def mg_espelho(m, c, c2): m.tor(0, 0.24, 0, 0.17, 0.02, c2, rot=[90, 0, 0]); m.sph(0, 0.24, 0, 0.16, 0.16, 0.006, c='#cfeeff', g=0.3); m.cyl(0, 0, 0, 0.02, 0.1, c2); m.cyl(0, 0, 0, 0.09, 0.015, c2, r=0.005)
MAGIA = {'Varinha': mg_varinha, 'Orbe': mg_orbe, 'Runa': mg_runa, 'Cajado': mg_cajado, 'Pó mágico': mg_po, 'Chapéu de mago': mg_chapeu_mago, 'Amuleto do olho': mg_amuleto_olho, 'Espelho mágico': mg_espelho, 'Dado do destino': mg_dado_destino}

TERRENO_N = 0
def te_rocha(m, c, c2): [m.sph(x, 0.12, z, r, 0.7 * r, r * 0.9, c=c if k % 2 else c2, rot=[0, k * 40, 0]) for k, (x, z, r) in enumerate([(0, 0, 0.26), (0.2, 0.08, 0.16), (-0.18, 0.12, 0.13)])]
def te_tronco(m, c, c2): m.cap([-0.3, 0.1, 0], [0.3, 0.1, 0], 0.1, c); m.sph(0.3, 0.1, 0, 0.1, 0.1, 0.02, c=c2); [m.tor(0.3, 0.1, 0.0, 0.05 + k * 0.025, 0.006, c, rot=[0, 90, 0]) for k in range(0)]
def te_cerca(m, c, c2): [m.rbox(-0.3 + k * 0.15, 0, -0.02, 0.06, 0.3, 0.04, c, r=0.015) for k in range(5)]; m.rbox(-0.33, 0.08, -0.015, 0.66, 0.04, 0.03, c2, r=0.01); m.rbox(-0.33, 0.2, -0.015, 0.66, 0.04, 0.03, c2, r=0.01)
def te_placa(m, c, c2): m.cyl(0, 0, 0, 0.025, 0.4, c, r=0.01); m.rbox(-0.14, 0.3, -0.015, 0.28, 0.16, 0.03, c2, r=0.015); m.rbox(-0.1, 0.35, 0.015, 0.2, 0.012, 0.006, '#ffffff', r=0.002); m.rbox(-0.1, 0.4, 0.015, 0.14, 0.012, 0.006, '#ffffff', r=0.002)
def te_ponte(m, c, c2): m.rbox(-0.3, 0.1, -0.12, 0.6, 0.04, 0.24, c, r=0.015); [m.cyl(s * 0.28, 0, 0.0, 0.03, 0.12, c2, r=0.01) for s in (-1, 1)]; [m.cap([-0.28, 0.2, z], [0.28, 0.2, z], 0.01, c2) for z in (-0.12, 0.12)]
def te_fogueira(m, c, c2): [m.cap([math.sin(k * 1.05) * 0.16, 0.02, math.cos(k * 1.05) * 0.16], [math.sin(k * 1.05 + 3.14) * 0.04, 0.1, math.cos(k * 1.05 + 3.14) * 0.04], 0.03, c) for k in range(6)]; m.sph(0, 0.16, 0, 0.07, 0.12, 0.07, c='#ff8f3a', g=1.0); m.sph(0, 0.2, 0, 0.04, 0.08, 0.04, c='#ffe27a', g=1.0)
def te_cristal_grande(m, c, c2):
    for x, z, h in [(0, 0, 0.5), (0.14, 0.05, 0.34), (-0.12, 0.06, 0.3)]:
        m.tcyl(x, 0.0, z, 0.08, 0.06, h, c, r=0.01, g=0.6); m.tcyl(x, h, z, 0.06, 0.0001 + 0.002, 0.1, c, r=0.0, g=0.6)
    m.cyl(0, 0, 0, 0.26, 0.04, c2, r=0.015)
def te_cogumelo_gigante(m, c, c2): m.cyl(0, 0, 0, 0.1, 0.32, '#fff1dc', r=0.04); m.sph(0, 0.36, 0, 0.3, 0.16, 0.3, c=c); [m.sph(math.sin(k * 1.05) * 0.18, 0.46, math.cos(k * 1.05) * 0.18, 0.04, 0.02, 0.04, c=c2) for k in range(6)]
def te_poca(m, c, c2): m.cyl(0, 0, 0, 0.3, 0.015, c, r=0.006); m.cyl(0, 0.012, 0, 0.26, 0.008, c2, r=0.003, g=0.1)
def te_poste_luz(m, c, c2): lu_poste(m, c, c2)
def te_banco(m, c, c2): m.rbox(-0.25, 0.14, -0.08, 0.5, 0.03, 0.16, c, r=0.01); m.rbox(-0.25, 0.17, -0.1, 0.5, 0.12, 0.03, c, r=0.01); [m.rbox(s * 0.21 - 0.015, 0, -0.07, 0.03, 0.14, 0.14, c2, r=0.008) for s in (-1, 1)]
def te_portal(m, c, c2): [m.cyl(s * 0.2, 0, 0, 0.05, 0.5, c, r=0.02) for s in (-1, 1)]; m.rbox(-0.26, 0.5, -0.05, 0.52, 0.06, 0.1, c, r=0.02); m.rbox(-0.15, 0.04, -0.005, 0.3, 0.46, 0.01, c2, r=0.005, g=0.8)
TERRENO = {'Rochas': te_rocha, 'Tronco caído': te_tronco, 'Cerca': te_cerca, 'Placa': te_placa, 'Ponte pequena': te_ponte, 'Fogueira': te_fogueira, 'Cristais gigantes': te_cristal_grande, 'Cogumelo gigante': te_cogumelo_gigante, 'Poça': te_poca, 'Poste de luz': te_poste_luz, 'Banco': te_banco, 'Portal': te_portal}
