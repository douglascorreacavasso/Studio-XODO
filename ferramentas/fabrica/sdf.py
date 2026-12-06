# -*- coding: utf-8 -*-
"""Renderizador de modelos por campos de distância (SDF), feito para a fábrica de objetos do XODÓ.

Um MODELO é uma lista de peças (dicionários). Os mesmos dados servem para:
  1) desenhar a prévia bonita (cantos arredondados de verdade, luz suave, brilho neon);
  2) virar peças da Oficina (Studio) e partes do corpo no jogo XODÓ.

Peça:  {k, p:[x,y,z], s:[...], r, rot:[rx,ry,rz graus], c:'#hex', g:0..1 (brilho), n:'nome', j:'grupo'}
  k = 'rbox'  s=[meia-largura, meia-altura, meia-profundidade], r = raio da quina
      'cyl'   s=[raio, meia-altura],              r = raio da borda (eixo vertical)
      'tcyl'  s=[raio_baixo, raio_cima, meia-altura], r = borda
      'sph'   s=[rx, ry, rz]
      'cap'   s=[raio], a=[x,y,z], b=[x,y,z]  (cápsula entre dois pontos)
      'tor'   s=[raio_maior, raio_tubo]       (eixo vertical)
Unidades: 1.0 = altura de referência do objeto (y para cima, o chão é y=0).
"""
import math
import numpy as np
from PIL import Image

def hex_rgb(c):
    c = c.lstrip('#')
    return np.array([int(c[i:i + 2], 16) / 255.0 for i in (0, 2, 4)])

def rotm(rot):
    rx, ry, rz = [math.radians(a) for a in rot]
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Ry @ Rx @ Rz  # local -> mundo

class Peca:
    def __init__(s, d, pose=None):
        s.d = d; s.k = d['k']; s.c = np.array(d.get('p', [0, 0, 0]), float)
        s.r = float(d.get('r', 0.02)); s.cor = hex_rgb(d.get('c', '#cccccc')); s.g = float(d.get('g', 0))
        s.S = [float(x) for x in d.get('s', [0.1])]
        rot = d.get('rot', [0, 0, 0])
        s.cx, s.cy, s.cz = float(s.c[0]), float(s.c[1]), float(s.c[2])
        s.M = rotm(rot); s.Mi = s.M.T; s.M32 = [[float(v) for v in row] for row in s.M]; s.rot0 = not any(rot)
        if s.k == 'cap':
            a = np.array(d['a'], float); b = np.array(d['b'], float); s.a, s.b = a, b
            s.ba = [float(v) for v in (b - a)]; s.baba = float(sum(v * v for v in s.ba)) + 1e-12; s.a = [float(v) for v in a]; s.b = [float(v) for v in b]; s.ac, s.bc = a, b
        s.rr = float(s.S[0]) if s.k == 'cap' else 0
    def raio_limite(s):
        k = s.k
        if k == 'rbox': return float(np.linalg.norm(s.S[:3]))
        if k == 'cyl': return float(math.hypot(s.S[0], s.S[1]))
        if k == 'tcyl': return float(math.hypot(max(s.S[0], s.S[1]), s.S[2]))
        if k == 'sph': return float(max(s.S[:3]))
        if k == 'cap': return float(max(np.linalg.norm(s.ac - s.c), np.linalg.norm(s.bc - s.c)) + s.S[0])
        if k == 'tor': return float(s.S[0] + s.S[1])
        return 1.0
    def local(s, x, y, z):
        x = x - s.cx; y = y - s.cy; z = z - s.cz
        if s.rot0: return x, y, z
        M = s.M32
        return (M[0][0] * x + M[1][0] * y + M[2][0] * z, M[0][1] * x + M[1][1] * y + M[2][1] * z, M[0][2] * x + M[1][2] * y + M[2][2] * z)
    def dist(s, P):
        """P: (N,3). Devolve a distância com sinal até a peça."""
        return s.dxyz(P[:, 0], P[:, 1], P[:, 2])
    def dxyz(s, x, y, z):
        k = s.k
        if k == 'cap':
            px = x - s.a[0]; py = y - s.a[1]; pz = z - s.a[2]
            h = np.clip((px * s.ba[0] + py * s.ba[1] + pz * s.ba[2]) / s.baba, 0, 1)
            px = px - h * s.ba[0]; py = py - h * s.ba[1]; pz = pz - h * s.ba[2]
            return np.sqrt(px * px + py * py + pz * pz) - s.S[0]
        qx, qy, qz = s.local(x, y, z)
        if k == 'rbox':
            r = min(s.r, min(s.S[:3]) * 0.999); S = s.S
            wx = np.abs(qx) - (S[0] - r); wy = np.abs(qy) - (S[1] - r); wz = np.abs(qz) - (S[2] - r)
            ax = np.maximum(wx, 0); ay = np.maximum(wy, 0); az = np.maximum(wz, 0)
            return np.sqrt(ax * ax + ay * ay + az * az) + np.minimum(np.maximum(np.maximum(wx, wy), wz), 0) - r
        if k == 'sph':
            sx, sy, sz = s.S[:3]; m = min(sx, sy, sz)
            if sx == sy == sz: return np.sqrt(qx * qx + qy * qy + qz * qz) - sx
            return (np.sqrt((qx / sx) ** 2 + (qy / sy) ** 2 + (qz / sz) ** 2) - 1) * m
        if k == 'cyl':
            R, H = s.S[0], s.S[1]; r = min(s.r, R * 0.999, H * 0.999)
            dx = np.sqrt(qx * qx + qz * qz) - (R - r); dy = np.abs(qy) - (H - r)
            ax = np.maximum(dx, 0); ay = np.maximum(dy, 0)
            return np.sqrt(ax * ax + ay * ay) + np.minimum(np.maximum(dx, dy), 0) - r
        if k == 'tcyl':
            r1, r2, h = s.S[0], s.S[1], s.S[2]; r = min(s.r, r1 * .99, r2 * .99, h * .99)
            r1 -= r; r2 -= r; h -= r
            qr = np.sqrt(qx * qx + qz * qz)
            k1x, k1y = r2, h; k2x, k2y = r2 - r1, 2 * h
            cax = qr - np.minimum(qr, np.where(qy < 0, r1, r2)); cay = np.abs(qy) - h
            t = np.clip(((k1x - qr) * k2x + (k1y - qy) * k2y) / (k2x * k2x + k2y * k2y), 0, 1)
            cbx = qr - k1x + k2x * t; cby = qy - k1y + k2y * t
            sg = np.where((cbx < 0) & (cay < 0), -1.0, 1.0)
            return sg * np.sqrt(np.minimum(cax * cax + cay * cay, cbx * cbx + cby * cby)) - r
        if k == 'tor':
            qq = np.sqrt(qx * qx + qz * qz) - s.S[0]
            return np.sqrt(qq * qq + qy * qy) - s.S[1]
        raise ValueError(k)

def caixa_modelo(pecas):
    lo = np.full(3, 1e9); hi = np.full(3, -1e9)
    for p in pecas:
        if p.k == 'cap':
            for e in (p.ac, p.bc):
                lo = np.minimum(lo, e - p.S[0]); hi = np.maximum(hi, e + p.S[0])
        else:
            r = p.raio_limite(); lo = np.minimum(lo, p.c - r); hi = np.maximum(hi, p.c + r)
    return lo, hi

def camera(yaw, pitch):
    ya, pi_ = math.radians(yaw), math.radians(pitch)
    d = np.array([-math.sin(ya) * math.cos(pi_), -math.sin(pi_), -math.cos(ya) * math.cos(pi_)])  # direção do olhar
    d /= np.linalg.norm(d)
    right = np.cross(d, [0, 1, 0]); right /= np.linalg.norm(right)
    up = np.cross(right, d)
    return d, right, up

LUZ = np.array([-0.55, 0.85, 0.45]); LUZ /= np.linalg.norm(LUZ)
LUZ2 = np.array([0.7, 0.35, -0.3]); LUZ2 /= np.linalg.norm(LUZ2)

def desenhar(modelo, tam=192, ss=2, yaw=38, pitch=24, chao=True, margem=1.12, halo=True, fundo=None, pose=None):
    """Devolve imagem PIL RGBA (fundo transparente, a menos que `fundo` seja uma cor)."""
    pecas = [Peca(d) for d in modelo]
    if not pecas: return Image.new('RGBA', (tam, tam), (0, 0, 0, 0))
    lo, hi = caixa_modelo(pecas)
    ctr = (lo + hi) / 2; R = float(np.linalg.norm(hi - lo) / 2) * 1.02
    d, right, up = camera(yaw, pitch)
    # enquadra pela projeção da caixa
    pts = np.array([[x, y, z] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])])
    pu = (pts - ctr) @ right; pv = (pts - ctr) @ up
    meio_u = (pu.max() + pu.min()) / 2; meio_v = (pv.max() + pv.min()) / 2
    S = max(pu.max() - pu.min(), pv.max() - pv.min()) / 2 * margem + 0.02
    if chao: S *= 1.04
    N = tam * ss
    xs = (np.arange(N) + 0.5) / N * 2 - 1
    U, V = np.meshgrid(xs, -xs)  # V cresce para cima
    O = ctr + right * (meio_u + U.reshape(-1, 1) * S) + up * (meio_v + V.reshape(-1, 1) * S) - d * (R * 3.0)
    O = np.asarray(O, np.float32).reshape(-1, 3); d = d.astype(np.float32); ctr = ctr.astype(np.float32)
    hit = np.zeros(N * N, bool)
    mind = np.full(N * N, 9.0, np.float32)
    brilhantes = [p for p in pecas if p.g > 0]
    # recorta raios pela esfera que envolve o modelo
    oc = O - ctr; bb = (oc @ d); cc = (oc * oc).sum(1) - (R * 1.05) ** 2
    disc = bb * bb - cc
    dentro = disc > 0
    t = np.where(dentro, -bb - np.sqrt(np.maximum(disc, 0)), 0.0).astype(np.float32)
    tfim = np.where(dentro, -bb + np.sqrt(np.maximum(disc, 0)), 0.0)
    if halo and brilhantes:  # o halo precisa de raios que passam perto, mesmo sem bater
        pass
    idx = np.where(dentro)[0]
    for it in range(60):
        if idx.size == 0: break
        Pa = O[idx] + d * t[idx, None]
        Px = np.ascontiguousarray(Pa[:, 0]); Py = np.ascontiguousarray(Pa[:, 1]); Pz = np.ascontiguousarray(Pa[:, 2])
        dm = np.full(idx.size, 1e9, np.float32)
        dg = np.full(idx.size, 1e9, np.float32) if (halo and brilhantes) else None
        for p in pecas:
            di = p.dxyz(Px, Py, Pz)
            dm = np.minimum(dm, di)
            if dg is not None and p.g > 0: dg = np.minimum(dg, di)
        if dg is not None: mind[idx] = np.minimum(mind[idx], dg)
        t[idx] += dm * 0.97
        ach = dm < 0.0012
        hit[idx[ach]] = True
        sai = (t[idx] > tfim[idx]) | ach
        idx = idx[~sai]
    Ph = O[hit] + d * t[hit, None]
    # chão: plano y=0 para o que não bateu
    img = np.zeros((N * N, 4), float)
    if hit.any():
        def f(Q):
            m = np.full(Q.shape[0], 1e9)
            for p in pecas: m = np.minimum(m, p.dist(Q))
            return m
        e = 0.0015
        k1 = np.array([1, -1, -1]); k2 = np.array([-1, -1, 1]); k3 = np.array([-1, 1, -1]); k4 = np.array([1, 1, 1])
        Nn = k1 * f(Ph + k1 * e)[:, None] + k2 * f(Ph + k2 * e)[:, None] + k3 * f(Ph + k3 * e)[:, None] + k4 * f(Ph + k4 * e)[:, None]
        Nn /= (np.linalg.norm(Nn, axis=1, keepdims=True) + 1e-9)
        # cor pela peça mais próxima
        dd = np.stack([p.dist(Ph) for p in pecas], axis=1)
        ar = np.argmin(dd, axis=1)
        base = np.array([p.cor for p in pecas])[ar]
        glow = np.array([p.g for p in pecas])[ar]
        # AO barato
        ao = np.ones(Ph.shape[0])
        for i, h in enumerate((0.03, 0.07, 0.14)):
            ao -= np.clip(h - f(Ph + Nn * h), 0, None) * (1.3 / (1 + i))
        ao = np.clip(ao, 0.45, 1.0)
        # sombra suave da luz principal
        sh = np.ones(Ph.shape[0]); tt = np.full(Ph.shape[0], 0.03)
        for _ in range(18):
            hh = f(Ph + Nn * 0.004 + LUZ * tt[:, None]); sh = np.minimum(sh, np.clip(7 * hh / tt, 0, 1)); tt += np.clip(hh, 0.012, 0.15)
        sh = 0.55 + 0.45 * sh
        dif = np.clip(Nn @ LUZ, 0, 1)[:, None]; dif2 = np.clip(Nn @ LUZ2, 0, 1)[:, None]
        hemi = (0.5 + 0.5 * Nn[:, 1])[:, None]
        rim = np.clip(1 + (Nn @ d), 0, 1)[:, None] ** 3
        amb = np.array([0.66, 0.66, 0.76]) * hemi + np.array([0.34, 0.28, 0.26]) * (1 - hemi)
        luz = amb * ao[:, None] + (dif * sh[:, None]) * np.array([0.52, 0.48, 0.42]) + dif2 * np.array([0.18, 0.2, 0.32])
        spec = (np.clip((Nn @ (LUZ - d) / np.linalg.norm(LUZ - d)), 0, 1) ** 40)[:, None] * 0.22 * sh[:, None]
        col = base * luz + spec + rim * 0.10 * np.array([0.8, 0.85, 1.0])
        col = np.where(glow[:, None] > 0, base * (0.55 + 0.9 * glow[:, None]) + (0.35 * glow[:, None]) * np.array([1, 1, 1]) * np.clip(dif, 0.2, 1) * 0.5 + rim * 0.15, col)
        col = np.clip(col, 0, 1.2)
        # leve "tone map"
        col = np.clip(col, 0, 1) ** 0.92
        img[hit, :3] = col; img[hit, 3] = 1.0
    # chão (sombra suave) para quem não bateu
    nh = ~hit
    if chao and nh.any():
        Q = O[nh]; tn = (0 - Q[:, 1]) / d[1]  # onde o raio cruza y=0
        ok = tn > 0
        G = Q + d * tn[:, None]
        rg = np.hypot(G[:, 0] - ctr[0], G[:, 2] - ctr[2])
        alvo = np.full(G.shape[0], 0.0)
        # sombra de contato: pelo SDF perto do chão
        idxg = np.where(ok)[0]
        if idxg.size:
            Gp = G[idxg]
            m = np.full(idxg.size, 1e9)
            for p in pecas: m = np.minimum(m, p.dist(Gp + np.array([0, 0.01, 0])))
            ao_ch = np.clip(1 - m / 0.35, 0, 1) ** 2 * 0.55
            # sombra projetada da luz
            sh2 = np.ones(idxg.size); tt = np.full(idxg.size, 0.03)
            for _ in range(16):
                hh = np.full(idxg.size, 1e9)
                Qs = Gp + np.array([0, 0.005, 0]) + LUZ * tt[:, None]
                for p in pecas: hh = np.minimum(hh, p.dist(Qs))
                sh2 = np.minimum(sh2, np.clip(6 * hh / tt, 0, 1)); tt += np.clip(hh, 0.02, 0.2)
            fade = np.clip((1.45 * R - rg[idxg]) / (0.75 * R), 0, 1)
            alvo[idxg] = np.clip(ao_ch + (1 - sh2) * 0.35, 0, 0.7) * fade
        sub = np.zeros((G.shape[0], 4)); sub[:, 0] = 0.12; sub[:, 1] = 0.08; sub[:, 2] = 0.22; sub[:, 3] = alvo
        img[nh] = sub
    # halo neon (nos pixels que não são a própria peça brilhante)
    if halo and brilhantes:
        gl = np.exp(-np.clip(mind, 0, 1) / 0.035) * 0.55
        cg = np.zeros(3); wsum = 0
        for p in brilhantes: cg += p.cor * p.g; wsum += p.g
        cg = cg / max(wsum, 1e-6)
        a = img[:, 3:4]; add = gl[:, None] * (1 - 0.6 * a)
        img[:, :3] = np.where(a > 0, img[:, :3] + add * cg * 0.55, cg)
        img[:, 3] = np.clip(np.maximum(img[:, 3], gl * 0.9), 0, 1)
    im = img.reshape(N, N, 4)
    # pré-multiplicação correta na redução
    rgb = im[..., :3] * im[..., 3:4]; a = im[..., 3:4]
    if ss > 1:
        rgb = rgb.reshape(tam, ss, tam, ss, 3).mean((1, 3)); a = a.reshape(tam, ss, tam, ss, 1).mean((1, 3))
    rgb = np.where(a > 1e-4, rgb / np.maximum(a, 1e-4), 0)
    out = np.concatenate([rgb, a], axis=2)
    im2 = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8), 'RGBA')
    if fundo:
        bg = Image.new('RGBA', im2.size, fundo); bg.alpha_composite(im2); return bg
    return im2
