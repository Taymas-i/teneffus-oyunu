// Dış avlu: toprak, duvarlar, taş kaleler, çınar, bakkal, çeşme, bank, bisiklet, çalı, odun, kasalar, demir kapı.
import * as THREE from 'three';
import { NOKTA, DIS_DUVAR, DUVAR } from '../../sim/harita.js';
import { K, S, Y, P, ag, boya, ton, parlat, cubuk, blok, catiYuzu, kemerDuvar, engel, rastgeleYap, gurultu, malzemeler, zemin, yaprakGeo, TAU } from './avlu-ortak.js';
import { aski } from './avlu-ic.js';

const TOPRAK = new THREE.Color(0.92, 0.9, 0.86), ACIK = new THREE.Color(1.16, 1.15, 1.14), KOYU = new THREE.Color(0.66, 0.62, 0.56);
const yum = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const KAPI = { x0: -3.2, x1: -0.8 }; // z=29 demir kapı aralığı

/** 0: çıplak toprak, 1: otlu */
export function otluk(x, z) {
  const kenar = Math.min(15 - Math.abs(x), z - 7.2, 29 - z), s = NOKTA.saha;
  let o = (1 - yum(0.2, 2.6, kenar + gurultu(x * 0.8, z * 0.8) * 1.6 - 0.8)) * 0.95; o = Math.max(o, yum(0.62, 0.8, gurultu(x * 0.45 + 40, z * 0.45)) * 0.7);
  const saha = Math.max(Math.abs(x - s.x) / (s.yariBoy + 0.9), Math.abs(z - s.z) / (s.yariEn + 0.6)); o *= yum(0.85, 1.12, saha + gurultu(x, z) * 0.12);
  o *= yum(1.6, 3, Math.hypot(x * 0.9, (z - 7) * 0.5) + 0.2); if (x > 9.5 && z < 13) o *= yum(10, 14.5, z + gurultu(x, z)); if (z > 24) o *= yum(1, 2.4, Math.abs(x + 2)); return o;
}
export function disZemin() {
  const c = new THREE.Color(), s = NOKTA.saha, a = NOKTA.cinar;
  return zemin(malzemeler().toprak, -15.2, 15.2, 7.2, 29.2, 0.4, (x, z) => {
    const e = Math.max(Math.abs(x - s.x) / s.yariBoy, Math.abs(z - s.z) / s.yariEn) + gurultu(x * 0.7, z * 0.7) * 0.25;
    c.copy(TOPRAK).lerp(ACIK, 1 - yum(0.7, 1.15, e)); // aşınmış saha
    for (const kx of [s.x - s.yariBoy, s.x + s.yariBoy]) c.lerp(KOYU, 0.35 * (1 - yum(0.4, 1.7, Math.hypot(x - kx, (z - s.z) * 0.8)))); // kale önü eşelenmiş
    c.lerp(KOYU, 0.45 * (1 - yum(1, 3.4, Math.hypot(x - a.x, z - a.z))));
    const kenar = Math.min(15 - Math.abs(x), z - 7.2, 29 - z); return c.multiplyScalar((0.9 + gurultu(x * 0.6 + 7, z * 0.6 + 3) * 0.16) * (0.82 + 0.18 * yum(0, 0.7, kenar)));
  }, (x, z) => { const u = Math.max(Math.abs(x - s.x) / s.yariBoy, Math.abs(z - s.z) / s.yariEn); return [otluk(x, z), 0.18 + 0.5 * yum(0.8, 1.3, u) * gurultu(x * 0.9, z * 0.9 + 4) + 0.35 * (1 - yum(1, 3, Math.hypot(x - a.x, z - a.z)))]; });
}

function duvarlar(g) {
  const M = malzemeler(), H = DIS_DUVAR, D = DUVAR, C = 0xd6cab0, x9 = 9 + D;
  const d = (x0, x1, z0, z1) => { g.add(blok(M.moloz, x0, x1, -0.3, H, z0, z1)); const uz = x1 - x0 > z1 - z0, L = uz ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(L / 0.9)); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n, k = ton(C, 0.92 + gurultu(i * 3.7, x0 + z0) * 0.14); g.add(uz ? K(k, x0 + a * L, H + 0.039, (z0 + z1) / 2, L / n - 0.015, 0.09, D + 0.12) : K(k, (x0 + x1) / 2, H + 0.035, z0 + a * L, D + 0.12, 0.09, L / n - 0.015)); } };
  d(-15 - D, -15, 7 + D / 2, 29); d(15, 15 + D, 7 + D / 2, 29);
  d(-15 - D, -x9, 7 - D / 2, 7 + D / 2); d(x9, 15 + D, 7 - D / 2, 7 + D / 2);
  d(-15 - D, KAPI.x0 - 0.4, 29, 29 + D); d(KAPI.x1 + 0.4, 15 + D, 29, 29 + D);
  // demir bahçe kapısı
  for (const x of [KAPI.x0 - 0.2, KAPI.x1 + 0.2]) g.add(blok(M.moloz, x - 0.24, x + 0.24, 0, 2.25, 28.98, 29.44), K(0xe0d6bf, x, 2.3, 29.21, 0.6, 0.1, 0.58), Y(0xd6cab0, x, 2.48, 29.21, 0.16, 10));
  const Z = 29.2, R = 0x3f6b5a, xo = (KAPI.x0 + KAPI.x1) / 2;
  for (const s of [-1, 1]) {
    const a = xo + s * 0.02, b = xo + s * 1.18, q = (u, y) => [a + (b - a) * u, y, Z];
    g.add(cubuk(R, q(0, 0.08), q(0, 2.05), 0.03), cubuk(R, q(1, 0.08), q(1, 1.75), 0.03), cubuk(R, q(0, 0.12), q(1, 0.12), 0.025), cubuk(R, q(0, 0.85), q(1, 0.85), 0.025), cubuk(R, q(0, 1.5), q(1, 1.4), 0.02));
    g.add(K(0x4a7a67, (a + b) / 2, 0.48, Z, 1.12, 0.68, 0.025), K(0x5b8c78, (a + b) / 2, 0.48, Z, 0.8, 0.42, 0.045));
    for (let i = 1; i < 8; i++) { const u = i / 8, y = 2.0 - 0.28 * u * u; g.add(cubuk(R, q(u, 0.85), q(u, y), 0.013, 5), boya(ag(new THREE.ConeGeometry(0.03, 0.1, 4), P, q(u, 0)[0], y + 0.04, Z), 0xc9a24c)); }
  }
  g.add(K(0x2f2f2f, xo, 1.02, Z - 0.04, 0.16, 0.12, 0.06), K(0xb8902f, xo, 0.93, Z - 0.07, 0.08, 0.09, 0.03));
}

export function tas(renk, x, z, r, rnd, basik = 0.75) {
  const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position, m = new Map();
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); if (!m.has(k)) m.set(k, 0.82 + rnd() * 0.3); const f = m.get(k); p.setXYZ(i, p.getX(i) * f, Math.max(-r * 0.55, p.getY(i) * f) * basik, p.getZ(i) * f); }
  g.computeVertexNormals(); const n = boya(ag(g, P, x, r * 0.5 * basik, z), renk); n.rotation.y = rnd() * TAU; return n;
}

function bakkal(g) {
  const M = malzemeler(), e = engel('bakkal'), rnd = rastgeleYap(19), { x0, x1, z0, z1 } = e, zo = (z0 + z1) / 2, L = z1 - z0, YES = 0x6fae9a, KRM = 0xf3e6c4;
  g.add(K(0xb59a72, (x0 + x1) / 2 + 0.02, 0.05, zo, x1 - x0 - 0.06, 0.1, L)); // taban
  g.add(K(0xe9dcb8, x1 - 0.06, 1.4, zo, 0.1, 2.7, L)); // arka
  for (const z of [z0 + 0.05, z1 - 0.05]) { for (let i = 0; i < 8; i++) g.add(K(ton(YES, 0.94 + rnd() * 0.12), x0 + 0.2 + i * 0.29, 1.4, z, 0.28, 2.7, 0.1)); g.add(K(KRM, x0 + 0.08, 1.4, z, 0.14, 2.8, 0.14)); }
  g.add(K(KRM, x0 + 0.08, 2.52, zo, 0.12, 0.2, L));
  g.add(catiYuzu(M.kiremit, [x0 - 0.2, 2.78, z1 + 0.15], [x0 - 0.2, 2.78, z0 - 0.15], [x1 + 0.1, 3.08, z0 - 0.15], [x1 + 0.1, 3.08, z1 + 0.15], 1.6, 0.07), K(0xe9dcb8, x1 - 0.06, 2.9, zo, 0.1, 0.3, L - 0.02));
  // tabela
  const t = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.5), M.tabela); t.rotation.y = -Math.PI / 2; t.position.set(x0 - 0.225, 2.86, zo); t.castShadow = false; g.add(t, K(0x7a4a2a, x0 - 0.18, 2.86, zo, 0.07, 0.56, 3.08));
  // çizgili tente
  const n = 13; for (let i = 0; i < n; i++) { const a = z0 + i * L / n, b = a + L / n, r = i % 2 ? 0xfbf3df : 0xd9453a; g.add(boya(catiYuzu(P, [x0 - 1.15, 2.08, b], [x0 - 1.15, 2.08, a], [x0, 2.46, a], [x0, 2.46, b], 1, 0.02), r)); const sh = new THREE.Shape(); sh.moveTo(-L / n / 2, 0); sh.lineTo(L / n / 2, 0); sh.quadraticCurveTo(L / n / 2, -0.16, 0, -0.17); sh.quadraticCurveTo(-L / n / 2, -0.16, -L / n / 2, 0); const f = boya(ag(new THREE.ExtrudeGeometry(sh, { depth: 0.015, bevelEnabled: false, curveSegments: 4 }), P, x0 - 1.15, 2.1, (a + b) / 2), r); f.rotation.y = Math.PI / 2; g.add(f); }
  for (const z of [z0 + 0.1, z1 - 0.1]) g.add(cubuk(0x5a5a58, [x0 + 0.02, 1.75, z], [x0 - 1.12, 2.06, z], 0.014, 5));
  // tezgâh
  const tz0 = z0 + 0.72, tz1 = z1 - 1.2, tl = tz1 - tz0, tm = (tz0 + tz1) / 2; g.add(K(0x9c6b3f, x0 + 0.3, 0.5, tm, 0.48, 0.82, tl), K(0xc99a63, x0 + 0.28, 0.94, tm, 0.6, 0.06, tl + 0.06));
  for (let i = 0; i < 4; i++) g.add(K(0xb98452, x0 + 0.05, 0.5, tz0 + (i + 0.5) * tl / 4, 0.03, 0.6, tl / 4 - 0.12));
  const SEKER = [0xe84f5f, 0xf6b93b, 0x6cc070, 0xf28cb8, 0x5aa9e6, 0xf4f0e0, 0xb0703c];
  const kavanoz = (x, y, z, i, k = 1) => g.add(parlat(S(SEKER[i % 7], x, y + 0.085 * k, z, 0.078 * k, 0.078 * k, 0.17 * k, 10)), parlat(S(0xdfeff2, x, y + 0.195 * k, z, 0.07 * k, 0.08 * k, 0.05 * k, 10)), S([0xc93c34, 0x2f6fa8, 0xe6e0d0][i % 3], x, y + 0.24 * k, z, 0.066 * k, 0.066 * k, 0.05 * k, 10));
  for (let i = 0; i < 6; i++) kavanoz(x0 + 0.2, 0.97, tz0 + 0.16 + i * 0.22, i); 
  g.add(K(0x4f7f8a, x0 + 0.28, 1.04, tz1 - 0.48, 0.24, 0.14, 0.24), S(0xd8d8d0, x0 + 0.28, 1.14, tz1 - 0.48, 0.15, 0.11, 0.04, 10)); // terazi
  for (let i = 0; i < 6; i++) g.add(K(SEKER[(i * 2) % 7], x0 + 0.12 + (i % 2) * 0.17, 0.995, tz1 - 0.24 + Math.floor(i / 2) * 0.1, 0.15, 0.05, 0.08));
  // raflar
  for (let r = 0; r < 4; r++) { const y = 0.95 + r * 0.42; g.add(K(0x8a5a34, x1 - 0.28, y, zo, 0.34, 0.035, L - 0.2)); for (let i = 0; i < 15; i++) { const z = z0 + 0.25 + i * 0.28; if (r % 2) kavanoz(x1 - 0.32, y + 0.02, z, i * 3 + r, 1.15); else { const h = 0.16 + rnd() * 0.16; g.add(K(SEKER[Math.floor(rnd() * 7)], x1 - 0.3, y + 0.02 + h / 2, z, 0.18, h, 0.2), K(0xfbf3df, x1 - 0.395, y + 0.02 + h * 0.55, z, 0.01, h * 0.35, 0.15)); } } }
  // tenteden sarkan balon/top filesi
  for (let i = 0; i < 4; i++) { const r = 0.12; g.add(Y([0xe84f5f, 0xf6b93b, 0x5aa9e6, 0xffffff][i], x0 - 0.12, 2.0 - (i % 2) * 0.2, z0 + 0.3 + i * 0.2, r, 10)); }
  // gazoz kasaları
  for (let i = 0; i < 2; i++) { const y = 0.02 + i * 0.3, z = z0 + 0.36; g.add(K([0xd8392f, 0xe0a62c][i], x0 + 0.24, y + 0.13, z, 0.42, 0.24, 0.52)); g.add(K(0x7a1f1a, x0 + 0.025, y + 0.15, z, 0.012, 0.08, 0.3)); if (i) for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) g.add(parlat(S([0x2f7a3a, 0xc8741e, 0xe9e4d2][(a + b) % 3], x0 + 0.11 + a * 0.13, y + 0.3, z - 0.19 + b * 0.125, 0.016, 0.04, 0.2, 6)), S(0xd8b23c, x0 + 0.11 + a * 0.13, y + 0.405, z - 0.19 + b * 0.125, 0.02, 0.02, 0.018, 6)); }
  // dondurma dolabı
  const dz = z1 - 0.62; g.add(parlat(K(0xfafafa, x0 + 0.34, 0.5, dz, 0.62, 0.86, 0.96)), parlat(K(0x2f8fd0, x0 + 0.026, 0.5, dz, 0.02, 0.34, 0.9)), K(0xf25c7a, x0 + 0.014, 0.52, dz - 0.25, 0.014, 0.18, 0.1), K(0xffd166, x0 + 0.014, 0.52, dz, 0.014, 0.18, 0.1), K(0x7fd0a0, x0 + 0.014, 0.52, dz + 0.25, 0.014, 0.18, 0.1), parlat(K(0xbfe3ee, x0 + 0.34, 0.945, dz - 0.23, 0.54, 0.03, 0.44)), parlat(K(0xa8d6e6, x0 + 0.34, 0.955, dz + 0.23, 0.54, 0.03, 0.44)));
  for (const s of [-0.25, 0, 0.25]) g.add(K(0xd9a86a, x0 + 0.014, 0.4, dz + s, 0.014, 0.08, 0.03));
}

function meyveKasalari(g) {
  const e = engel('kasa'), rnd = rastgeleYap(88), ks = (x, y, z, renk) => {
    g.add(K(0xb98c56, x, y + 0.03, z, 0.48, 0.03, 0.38)); for (const s of [-1, 1]) for (const h of [0.08, 0.19]) g.add(K(ton(0xd0a469, 0.92 + rnd() * 0.16), x, y + h, z + s * 0.19, 0.48, 0.085, 0.018), K(ton(0xd0a469, 0.92 + rnd() * 0.16), x + s * 0.235, y + h, z, 0.018, 0.085, 0.38));
    if (renk) for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) g.add(Y(ton(renk, 0.9 + rnd() * 0.2), x - 0.18 + a * 0.09, y + 0.2 + rnd() * 0.04, z - 0.13 + b * 0.087, 0.05, 7));
  };
  const x = e.x0 + 0.26, X = e.x1 - 0.25, z = e.z0 + 0.2, Z = e.z1 - 0.2;
  ks(x, 0, z); ks(x, 0.26, z); ks(x, 0.52, z, 0xe8892b); ks(X, 0, z); ks(X, 0.26, z, 0xd23a2f); ks(x, 0, Z); ks(x, 0.26, Z, 0x86b84a); ks(X, 0, Z, 0xf0c23a);
  g.add(Y(0x3f7a35, X - 0.05, 0.75, z - 0.02, 0.17, 12)); // karpuz kasanın üstünde
}

function cesme(g) {
  const M = malzemeler(), e = engel('cesme'), z = (e.z0 + e.z1) / 2, x = e.x0;
  g.add(blok(M.tas, x, x + 0.28, 0, 1.95, e.z0, e.z1)); g.add(K(0xe6dcc6, x + 0.2, 2.0, z, 0.44, 0.12, 1.68), K(0xd6cab0, x + 0.18, 2.09, z, 0.32, 0.08, 1.5));
  for (const s of [-1, 1]) g.add(K(0xe6dcc6, x + 0.2, 1, z + s * 0.68, 0.34, 1.9, 0.22));
  const k = kemerDuvar(P, 0xefe6d0, 1.14, 0.42, 1.12, 0.42, 1.92, 0.12, 0xc4694a, 0xf6ecd4); k.rotation.y = Math.PI / 2; k.position.set(x + 0.32, 0, z); g.add(k);
  g.add(K(0xdcd2bb, x + 0.3, 0.9, z, 0.04, 1.2, 1.14), K(0xf4eee0, x + 0.33, 1.02, z, 0.03, 0.34, 0.34), boya(ag(new THREE.CircleGeometry(0.1, 8).rotateY(Math.PI / 2), P, x + 0.35, 1.02, z), 0xc7a24a));
  g.add(parlat(cubuk(0xc79c3c, [x + 0.33, 0.95, z], [x + 0.52, 0.95, z], 0.026, 8)), parlat(cubuk(0xc79c3c, [x + 0.51, 0.965, z], [x + 0.52, 0.88, z], 0.022, 8)), parlat(K(0xc79c3c, x + 0.46, 1.01, z, 0.025, 0.02, 0.12)));
  // yalak
  const y = 0.5, a = x + 0.28, b = e.x1; g.add(K(0xd2c7ae, (a + b) / 2, 0.11, z, b - a - 0.04, 0.22, 1.5), K(0xeae1cc, b - 0.05, y - 0.13, z, 0.1, 0.3, 1.56), K(0xeae1cc, (a + b) / 2, y - 0.13, z - 0.73, b - a, 0.3, 0.1), K(0xeae1cc, (a + b) / 2, y - 0.13, z + 0.73, b - a, 0.3, 0.1), Object.assign(ag(new THREE.PlaneGeometry(b - a - 0.1, 1.38).rotateX(-Math.PI / 2), M.yuzey, (a + b) / 2 - 0.03, 0.41, z), { castShadow: false }));
  g.add(parlat(S(0xc9ccd0, x + 0.42, 0.56, z + 0.62, 0.045, 0.035, 0.1, 10))); // zincirli tas
}

function bank(g, e) {
  const x = (e.x0 + e.x1) / 2, L = e.x1 - e.x0, z = (e.z0 + e.z1) / 2, r = 0x3f8a6a;
  for (let i = 0; i < 3; i++) g.add(K(ton(r, 0.95 + i * 0.05), x, 0.46, e.z0 + 0.09 + i * 0.16, L, 0.04, 0.14)); for (let i = 0; i < 2; i++) { const b = K(ton(r, 1 + i * 0.05), x, 0.68 + i * 0.17, e.z1 - 0.04 + i * 0.03, L, 0.13, 0.035); b.rotation.x = 0.18; g.add(b); }
  for (const s of [-1, 1]) { const X = x + s * (L / 2 - 0.22); g.add(K(0x3b3a38, X, 0.22, e.z0 + 0.08, 0.05, 0.44, 0.05), K(0x3b3a38, X, 0.22, e.z1 - 0.12, 0.05, 0.44, 0.05), cubuk(0x3b3a38, [X, 0.42, e.z1 - 0.12], [X, 0.94, e.z1 - 0.005], 0.022), K(0x3b3a38, X, 0.42, z, 0.05, 0.03, 0.5)); }
}

function bisiklet(renk, r2) { // yerel: uzunluk z, dik y
  const g = new THREE.Group(), R = 0.24, zo = 0.34, sy = 0x2a2a2c, gr = 0xc9cdd2, orta = [0, 0.24, -0.02], sele = [0, 0.6, -0.12], bas = [0, 0.62, 0.24];
  for (const z of [-zo, zo]) { g.add(boya(ag(new THREE.TorusGeometry(R - 0.02, 0.022, 5, 18).rotateY(Math.PI / 2), P, 0, R, z), sy), S(gr, 0, R, z, 0.025, 0.025, 0.06, 6)); g.children.at(-1).rotation.z = Math.PI / 2; for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI; g.add(cubuk(gr, [0, R - Math.sin(t) * 0.2, z - Math.cos(t) * 0.2], [0, R + Math.sin(t) * 0.2, z + Math.cos(t) * 0.2], 0.004, 3)); } }
  for (const [a, b] of [[orta, sele], [orta, bas], [[0, 0.56, -0.1], bas], [orta, [0, R, -zo]], [[0, 0.52, -0.1], [0, R, -zo]], [[0, 0.68, 0.22], [0, R, zo]]]) g.add(cubuk(renk, a, b, 0.017, 6));
  g.add(cubuk(gr, sele, [0, 0.68, -0.14], 0.013), K(sy, 0, 0.7, -0.15, 0.09, 0.045, 0.2), cubuk(gr, [0, 0.68, 0.22], [0, 0.78, 0.2], 0.014), cubuk(gr, [-0.2, 0.8, 0.15], [0.2, 0.8, 0.15], 0.013), cubuk(gr, [0, 0.78, 0.2], [0, 0.8, 0.15], 0.013));
  for (const s of [-1, 1]) g.add(cubuk(r2, [s * 0.2, 0.8, 0.15], [s * 0.13, 0.8, 0.15], 0.02), K(sy, s * 0.09, 0.24 + s * 0.09, -0.02 + s * 0.03, 0.08, 0.02, 0.05));
  g.add(S(gr, 0.03, 0.24, -0.02, 0.06, 0.06, 0.012, 10)); g.children.at(-1).rotation.z = Math.PI / 2; return g;
}

function odun(g) {
  const e = engel('odun'), rnd = rastgeleYap(64), L = e.x1 - e.x0, z = (e.z0 + e.z1) / 2; let y = 0.1;
  for (let s = 0; s < 7; s++) { const n = 12 - (s > 4 ? s - 4 : 0) - (s % 2), a = 0.21; for (let i = 0; i < n; i++) { const r = 0.092 + rnd() * 0.016, x = e.x0 + L / 2 + (i - (n - 1) / 2) * a + (rnd() - 0.5) * 0.015, u = 0.4 + rnd() * 0.045, k = 0.88 + rnd() * 0.24; g.add(cubuk(ton(0x8a6442, k), [x, y, z - u], [x, y, z + u], r, 7)); for (const d of [-1, 1]) { const c = boya(ag(new THREE.CircleGeometry(r * 0.88, 7), P, x, y, z + d * (u + 0.004)), ton(0xe0bd84, k)); if (d < 0) c.rotation.y = Math.PI; g.add(c); } } y += 0.178; }
  for (const s of [0, 1]) g.add(cubuk(0x6d4c30, [s ? e.x1 - 0.03 : e.x0 + 0.03, 0, z], [s ? e.x1 - 0.03 : e.x0 + 0.03, 1.2, z], 0.035, 6));
}

const YESIL = [0xffffff, 0xe4f0d0, 0xf6e9b4, 0xd2e2c8]; // yaprak fotoğrafının üstüne ton
function cinar(kok) {
  const M = malzemeler(), { x, z, r } = NOKTA.cinar, rnd = rastgeleYap(12), g = new THREE.Group(), n = 22;
  // gövde: kıvrımlı, dipte genişleyen
  const H = [[0, 1.32], [0.18, 1.06], [0.5, 0.9], [1.1, 0.84], [2, 0.8], [3, 0.8], [3.7, 0.9]], pos = [], uv = [], ix = [];
  H.forEach(([y, k], j) => { for (let i = 0; i <= n; i++) { const t = i / n * TAU, d = 1 + 0.09 * Math.sin(t * 5 + y) * (j < 3 ? 1.7 : 0.8) + 0.05 * Math.sin(t * 3 + y * 1.4), R = r * k * d * 0.98; pos.push(Math.sin(t) * R + 0.06 * Math.sin(y), y, Math.cos(t) * R); uv.push(i / n * 3, y / 1.6); } });
  for (let j = 0; j < H.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const gv = new THREE.BufferGeometry(); gv.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gv.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gv.setIndex(ix); gv.computeVertexNormals(); g.add(ag(gv, M.kabuk));
  const dal = (a, b, r1, r2) => { const c = cubuk(0, a, b, r1, 8, r2); c.material = M.kabuk; const u = c.geometry.attributes.uv, q = new THREE.CylinderGeometry(1, 1, 1, 8).attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, q.getX(i) * 2, q.getY(i) * 1.5); g.add(c, Object.assign(ag(new THREE.IcosahedronGeometry(r2 * 1.02, 1), M.kabuk, ...b))); };
  const kum = [];
  for (let i = 0; i < 6; i++) { const t = i / 6 * TAU + 0.3, m = 1.9 + rnd() * 0.7, y = 4.7 + rnd() * 0.7, a = [Math.sin(t) * 0.25, 3.35, Math.cos(t) * 0.25], b = [Math.sin(t) * m, y, Math.cos(t) * m]; dal(a, b, 0.33, 0.2); for (const d of [-0.42, 0.35]) { const w = t + d, u = 3.4 + rnd() * 0.8, c = [Math.sin(w) * u, y + 0.8 + rnd() * 0.7, Math.cos(w) * u]; dal(b, c, 0.18, 0.09); kum.push({ x: c[0], y: c[1] + 0.15, z: c[2], rx: 1.55 + rnd() * 0.3, ry: 1.0 + rnd() * 0.25, rz: 1.55 + rnd() * 0.3 }); } }
  dal([0, 3.4, 0], [0.2, 6.3, 0.1], 0.38, 0.2);
  for (let i = 0; i < 7; i++) { const t = i / 7 * TAU, u = 1.9 + rnd() * 0.6; kum.push({ x: Math.sin(t) * u, y: 7 + rnd() * 0.5, z: Math.cos(t) * u, rx: 1.6, ry: 1.15, rz: 1.6 }); } kum.push({ x: 0, y: 8.1, z: 0, rx: 1.7, ry: 1, rz: 1.7 });
  g.position.set(x, 0, z); kok.add(g);
  // taç: üç parça, ayrı ayrı salınır
  const tac = [0, 1, 2].map(j => {
    const k = kum.filter((_, i) => i % 3 === j).map(q => ({ ...q, y: q.y - 3.5, n: 125, b: 0.95 })), m = new THREE.Mesh(yaprakGeo(k, YESIL, rnd), M.yaprak); m.position.set(x, 3.5, z); m.castShadow = m.receiveShadow = true; return m;
  });
  const ic = new THREE.Group(); for (const q of kum) { const c = boya(ag(new THREE.IcosahedronGeometry(1, 1).scale(q.rx * 0.6, q.ry * 0.58, q.rz * 0.6), P, x + q.x, q.y, z + q.z), ton(0x3f5a22, 0.9 + rnd() * 0.2)); c.castShadow = false; ic.add(c); } kok.add(ic);
  return tac;
}

export function disSabit(g) {
  const rnd = rastgeleYap(50), s = NOKTA.saha;
  duvarlar(g); bakkal(g); meyveKasalari(g); cesme(g); bank(g, engel('bank', 0)); bank(g, engel('bank', 1)); odun(g); aski(g, -14.96, 19.4, 1);
  // taş kaleler
  for (const x of [s.x - s.yariBoy, s.x + s.yariBoy]) for (const k of [-1, 1]) g.add(tas(k > 0 ? 0xcfc6b4 : 0xb9b1a2, x, s.z + k * s.kaleYari, 0.15, rnd, 0.95));
  const b = engel('bisiklet'); [[0xd8392f, 0xf6b93b], [0x2f6fb5, 0x222222], [0x2f9a62, 0xe76f9b]].forEach(([a, c], i) => { const n = bisiklet(a, c); n.position.set(b.x0 + 0.42 + (i % 2) * 0.08, 0, b.z0 + 0.6 + i * 1.15); n.rotation.set(0, i === 1 ? Math.PI : 0, 0); const d = new THREE.Group(); d.add(n); n.rotation.z = i === 1 ? -0.3 : 0.3; g.add(d); });
  const cl = [0, 1, 2].map(i => engel('cali', i)), k = [];
  for (const c of cl) for (let i = 0; i < 5; i++) { const t = i / 4 * TAU, m = i < 4 ? c.r * 0.42 : 0, q = { x: c.x + Math.sin(t) * m, y: i < 4 ? 0.42 : 0.72, z: c.z + Math.cos(t) * m, rx: c.r * 0.5, ry: i < 4 ? 0.42 : 0.42, rz: c.r * 0.5, n: 80, b: 0.42 }; k.push(q); g.add(boya(ag(new THREE.IcosahedronGeometry(1, 1).scale(q.rx * 0.88, q.ry * 0.88, q.rz * 0.88), P, q.x, q.y, q.z), 0x35501f)); }
  const cali = new THREE.Mesh(yaprakGeo(k, [0xe9f2d8, 0xcfe0bd, 0xffffff], rnd), malzemeler().cali); cali.castShadow = cali.receiveShadow = true;
  return { tac: cinar(g), cali };
}
