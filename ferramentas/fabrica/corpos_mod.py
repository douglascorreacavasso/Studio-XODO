# -*- coding: utf-8 -*-
"""Corpos MODULARES: parte de baixo (como se move) × parte de cima (o que faz).
Cada módulo de baixo devolve a altura do 'encaixe'; o de cima é montado em y=0 e subido até lá.
É assim que o bichinho evolui: troca as rodas por pernas, ganha garra, depois braços, etc."""
import math
from modelo import *
import corpos as C

def _k(m, i): return len(m.pecas)

# ------------- módulos de baixo: (construtor, altura do encaixe, nome, locomoção)
def lo_duas_rodas(m, v):
    for s in (-1, 1): C.roda(m, s * 0.3, 0.2, 0, 0.2, 0.12, f'rodaP{s}')
    m.rbox(-0.22, 0.16, -0.2, 0.44, 0.22, 0.4, '$1', r=0.1); return 0.38
def lo_quatro_rodas(m, v):
    m.rbox(-0.28, 0.14, -0.4, 0.56, 0.18, 0.8, '$1', r=0.08)
    for s in (-1, 1):
        for zz in (-0.28, 0.28): C.roda(m, s * 0.36, 0.15, zz, 0.15, 0.12, f'rodaP{s}{zz}')
    return 0.32
def lo_esteiras(m, v):
    for s in (-1, 1): C.esteira_lado(m, s * 0.36, -0.46, 0.46, 0.0, 0.26, 0.2)
    m.rbox(-0.3, 0.1, -0.4, 0.6, 0.2, 0.8, '$1', r=0.08); return 0.3
def lo_seis_rodas(m, v):
    m.rbox(-0.28, 0.2, -0.5, 0.56, 0.16, 1.0, '$1', r=0.07)
    for s in (-1, 1):
        for zz in (-0.42, 0, 0.42): C.roda(m, s * 0.4, 0.15, zz, 0.15, 0.12, f'rodaP{s}{zz}')
    return 0.36
def lo_duas_pernas(m, v):
    for s in (-1, 1):
        j = f'perna_p{s}'; m.grupo(j, [s * 0.14, 0.44, 0], 'perna', s); C.membro(m, [s * 0.14, 0.44, 0], [s * 0.16, 0.24, 0.02], [s * 0.14, 0.05, 0], 0.055, '$2', j, pe='pe')
    m.rbox(-0.24, 0.42, -0.18, 0.48, 0.16, 0.36, '$1', r=0.07); return 0.58
def lo_quatro_pernas(m, v):
    m.rbox(-0.24, 0.34, -0.4, 0.48, 0.2, 0.8, '$1', r=0.09); C._quadrupede(m, v, 2, 0.56, 0.36, 'cao'); return 0.54
def lo_seis_pernas(m, v):
    m.rbox(-0.2, 0.22, -0.5, 0.4, 0.18, 1.0, '$1', r=0.08); C._quadrupede(m, v, 3, 0.7, 0.26, 'aranha'); return 0.4
def lo_oito_pernas(m, v):
    m.sph(0, 0.4, 0, 0.3, 0.14, 0.36, c='$1'); C._quadrupede(m, v, 4, 0.6, 0.4, 'aranha'); return 0.52
def lo_bola(m, v):
    m.sph(0, 0.3, 0, 0.3, c='$1'); m.tor(0, 0.3, 0, 0.3, 0.01, '$2', g=0.5); m.tor(0, 0.3, 0, 0.3, 0.01, '$2', rot=[90, 0, 0], g=0.5); return 0.58
def lo_disco(m, v):
    m.cyl(0, 0.08, 0, 0.5, 0.14, '$1', r=0.06); m.tor(0, 0.12, 0, 0.5, 0.012, NEON, g=1); return 0.22
def lo_mola(m, v):
    m.cyl(0, 0, 0, 0.12, 0.03, PRETO)
    for k in range(5): m.tor(0, 0.06 + k * 0.06, 0, 0.08, 0.013, METAL)
    m.cyl(0, 0.36, 0, 0.22, 0.08, '$1'); return 0.44
def lo_helices(m, v):
    m.cyl(0, 0.0, 0, 0.18, 0.12, '$1'); 
    for k in range(4):
        a = math.radians(45 + k * 90); dx, dz = math.sin(a) * 0.42, math.cos(a) * 0.42
        m.cap([0, 0.08, 0], [dx, 0.1, dz], 0.02, '$2'); m.cyl(dx, 0.1, dz, 0.045, 0.03, PRETO); m.tor(dx, 0.17, dz, 0.15, 0.01, NEON, g=0.9)
    return 0.26
def lo_trilho(m, v):
    m.rbox(-0.5, 0.0, -0.16, 1.0, 0.1, 0.32, '$2', r=0.04); m.rbox(-0.5, 0.1, -0.1, 1.0, 0.02, 0.2, NEON, r=0.01, g=0.7)
    m.rbox(-0.2, 0.12, -0.2, 0.4, 0.2, 0.4, '$1', r=0.08); return 0.32

BAIXO = {
 'rodas2': ('Duas rodas', lo_duas_rodas, 'rodas'), 'rodas4': ('Quatro rodas', lo_quatro_rodas, 'rodas'), 'rodas6': ('Seis rodas', lo_seis_rodas, 'rodas'),
 'esteiras': ('Esteiras', lo_esteiras, 'esteira'), 'pernas2': ('Duas pernas', lo_duas_pernas, 'pernas'), 'pernas4': ('Quatro pernas', lo_quatro_pernas, 'pernas'),
 'pernas6': ('Seis pernas', lo_seis_pernas, 'pernas'), 'pernas8': ('Oito pernas', lo_oito_pernas, 'pernas'), 'bola': ('Bola rolante', lo_bola, 'rolar'),
 'disco': ('Disco flutuante', lo_disco, 'flutuar'), 'mola': ('Mola saltadora', lo_mola, 'salto'), 'helices': ('Hélices', lo_helices, 'voo'), 'trilho': ('Trilho', lo_trilho, 'trilho'),
}

# ------------- módulos de cima (montados em y=0, base centrada)
def up_cabeca(m, v):
    m.cyl(0, 0, 0, 0.1, 0.1, METAL); C.cabeca(m, 0, 0.08, 0.02, 0.5, 0.38, 0.38, antena=True); return 0.5
def up_garra(m, v):
    m.rbox(-0.22, 0, -0.18, 0.44, 0.32, 0.36, '$1', r=0.1); C.luz_peito(m, 0, 0.2, 0.185)
    C.cabeca(m, 0, 0.34, 0.02, 0.46, 0.34, 0.34, antena=True)
    m.grupo('braco_u', [0.25, 0.24, 0.1], 'braco', 1); m.sph(0.25, 0.24, 0.1, 0.06, c=METAL, j='braco_u')
    m.cap([0.25, 0.24, 0.1], [0.3, 0.1, 0.4], 0.045, '$2', j='braco_u'); m.grupo('garra_u', [0.3, 0.1, 0.42], 'garra'); C.mao_garra(m, 0.3, 0.1, 0.43, 0.06, j='garra_u')
    return 0.72
def up_bracos(m, v):
    m.rbox(-0.24, 0, -0.18, 0.48, 0.38, 0.36, '$1', r=0.12); C.luz_peito(m, 0, 0.24, 0.185); m.rbox(-0.25, 0.04, -0.19, 0.5, 0.07, 0.38, '$2', r=0.02)
    C.cabeca(m, 0, 0.4, 0.0, 0.5, 0.36, 0.36)
    for s in (-1, 1):
        j = f'braco_u{s}'; m.grupo(j, [s * 0.3, 0.32, 0], 'braco', s); m.sph(s * 0.3, 0.32, 0, 0.065, c='$2', j=j)
        m.cap([s * 0.3, 0.32, 0], [s * 0.36, 0.12, 0.1], 0.045, '$1', j=j); C.mao(m, s * 0.36, 0.08, 0.1, 0.05, j=j, col='$2')
    return 0.8
def up_duas_garras(m, v):
    m.rbox(-0.26, 0, -0.18, 0.52, 0.32, 0.36, '$1', r=0.1); C.cabeca(m, 0, 0.34, 0.0, 0.46, 0.34, 0.34, antena=True)
    for s in (-1, 1):
        j = f'braco_u{s}'; m.grupo(j, [s * 0.32, 0.24, 0], 'braco', s); m.sph(s * 0.32, 0.24, 0, 0.065, c=METAL, j=j)
        m.cap([s * 0.32, 0.24, 0], [s * 0.44, 0.2, 0.34], 0.045, '$2', j=j); C.mao_garra(m, s * 0.44, 0.2, 0.36, 0.06, j=j, dedos=3, aberta=0.7)
    return 0.72
def up_torso(m, v):
    C.tronco_rb(m, 0, 0, 0, 0.5, 0.5, 0.3); C.cabeca(m, 0, 0.5, 0, 0.5, 0.38, 0.36)
    m.cyl(0, 0.46, 0, 0.07, 0.07, METAL)
    for s in (-1, 1):
        j = f'braco_u{s}'; m.grupo(j, [s * 0.32, 0.42, 0], 'braco', s); m.sph(s * 0.32, 0.42, 0, 0.075, c='$2', j=j)
        m.cap([s * 0.32, 0.42, 0], [s * 0.38, 0.2, 0.04], 0.05, '$1', j=j); m.sph(s * 0.38, 0.18, 0.04, 0.052, c=METAL, j=j); m.cap([s * 0.38, 0.18, 0.04], [s * 0.36, -0.04, 0.12], 0.045, '$1', j=j); C.mao(m, s * 0.36, -0.08, 0.12, 0.055, j=j, col='$2')
    return 0.9
def up_multi(m, v):
    m.sph(0, 0.16, 0, 0.26, 0.16, 0.26, c='$1'); m.tela(0, 0.2, 0.25, 0.3, 0.16)
    for k in range(4):
        a = math.radians(k * 90 + 45); dx, dz = math.sin(a), math.cos(a)
        j = f'braco_m{k}'; m.grupo(j, [dx * 0.24, 0.2, dz * 0.24], 'braco', 1 if k % 2 else -1)
        m.cap([dx * 0.24, 0.2, dz * 0.24], [dx * 0.5, 0.4, dz * 0.5], 0.03, '$2', j=j); m.cap([dx * 0.5, 0.4, dz * 0.5], [dx * 0.62, 0.18, dz * 0.62], 0.025, '$1', j=j)
        C.mao_garra(m, dx * 0.62, 0.18, dz * 0.62, 0.04, j=j)
    return 0.5
def up_canhao(m, v):
    m.rbox(-0.22, 0, -0.2, 0.44, 0.3, 0.4, '$1', r=0.1); C.cabeca(m, 0, 0.32, 0.0, 0.46, 0.32, 0.34, visor=True, chifres=True)
    for s in (-1, 1): m.cyl(s * 0.3, 0.1, 0.1, 0.06, 0.38, PRETO, rot=[90, 0, 0], yc=True); m.sph(s * 0.3, 0.1, 0.3, 0.045, c=ROSA, g=1)
    return 0.66
def up_guindaste(m, v):
    m.cyl(0, 0, 0, 0.2, 0.08, '$2'); m.rbox(-0.1, 0.08, -0.1, 0.2, 0.3, 0.2, '$1', r=0.06); C.cabeca(m, 0, 0.36, 0, 0.34, 0.26, 0.26)
    m.cap([0, 0.3, 0], [0, 0.6, 0.45], 0.04, '$2'); m.cap([0, 0.6, 0.45], [0, 0.3, 0.5], 0.012, METAL); C.mao_garra(m, 0, 0.3, 0.5, 0.06, dedos=3, aberta=0.6)
    return 0.7
def up_asas(m, v):
    m.rbox(-0.2, 0, -0.16, 0.4, 0.28, 0.32, '$1', r=0.1); C.cabeca(m, 0, 0.3, 0.0, 0.42, 0.32, 0.32, antena=True)
    for s in (-1, 1):
        j = f'braco_a{s}'; m.grupo(j, [s * 0.2, 0.24, -0.04], 'braco', s); m.rbox(s * 0.2 + (0 if s > 0 else -0.5), 0.22, -0.2, 0.5, 0.02, 0.3, '#cfe9ff', r=0.01, rot=[0, 0, s * -10], j=j, g=0.2)
    return 0.64
def up_sensor(m, v):
    m.cyl(0, 0, 0, 0.14, 0.12, '$2'); m.sph(0, 0.2, 0, 0.18, c='$1'); m.sph(0, 0.2, 0.15, 0.08, 0.08, 0.05, c='#17152a'); m.sph(0, 0.2, 0.19, 0.04, 0.04, 0.03, c=NEON, g=1)
    m.tor(0, 0.2, 0, 0.18, 0.01, '$2', g=0.8); return 0.4

CIMA = {
 'cabeca': ('Cabeça', up_cabeca), 'garra': ('Garra', up_garra), 'bracos': ('Braços', up_bracos), 'garras2': ('Duas garras', up_duas_garras),
 'torso': ('Torso', up_torso), 'multi': ('Multibraços', up_multi), 'canhao': ('Canhões', up_canhao), 'guindaste': ('Guindaste', up_guindaste),
 'asas': ('Asas', up_asas), 'sensor': ('Olho sensor', up_sensor),
}

# combinações com sentido de jogo (evita absurdos como asas sobre trilho)
INCOMPAT = {('trilho', 'asas'), ('trilho', 'torso'), ('helices', 'guindaste'), ('mola', 'guindaste'), ('mola', 'torso'), ('bola', 'guindaste'), ('bola', 'canhao'),
            ('disco', 'guindaste'), ('helices', 'torso'), ('mola', 'multi'), ('bola', 'multi'), ('rodas2', 'guindaste'), ('rodas2', 'multi')}

def combinar(baixo, cima):
    m = ModeloCorpo(f'{BAIXO[baixo][0]} + {CIMA[cima][0]}', 'corpo')
    h = BAIXO[baixo][1](m, {}); n0 = len(m.pecas)
    CIMA[cima][1](m, {}); deslocar(m, n0, 0, h, 0)
    fase = {'cabeca': 1, 'sensor': 0, 'garra': 3, 'bracos': 4, 'garras2': 5, 'torso': 7, 'multi': 7, 'canhao': 6, 'guindaste': 5, 'asas': 6}[cima]
    fase += {'rodas2': 0, 'rodas4': 0, 'rodas6': 1, 'esteiras': 1, 'trilho': 0, 'bola': 0, 'mola': 1, 'disco': 2, 'pernas2': 2, 'pernas4': 2, 'pernas6': 3, 'pernas8': 3, 'helices': 3}[baixo]
    m.meta = dict(chave=f'mod_{baixo}_{cima}', fase=min(fase, 9), desc=f'{BAIXO[baixo][0]} embaixo, {CIMA[cima][0].lower()} em cima.', loco=BAIXO[baixo][2], modular=[baixo, cima])
    return m

def todas():
    out = []
    for b in BAIXO:
        for c in CIMA:
            if (b, c) in INCOMPAT: continue
            out.append((b, c))
    return out
