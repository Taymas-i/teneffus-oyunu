// İç avlu: döşeme, duvarlar, revaklar, şadırvan, tebeşirler, sedir, saksılar, kilim, avlu kapısı.
import * as THREE from 'three';
import { doku } from '../ortak.js';
import { NOKTA, AVLU_KAPI, AVLU_DUVAR, DUVAR } from '../../sim/harita.js';
import { K, S, Y, P, ag, boya, ton, parlat, cubuk, blok, catiYuzu, kemerDuvar, engel, rastgeleYap, gurultu, malzemeler, zemin, TAU } from './avlu-ortak.js';

const MERMER = 0xf1ece0, KREM = 0xf0e3c6, TUGLA = 0xc4694a, KURSUN = 0x8d9aa3, AHSAP = 0x8a5a34;

export function icZemin() {
  const M = malzemeler(), c = new THREE.Color(), kenar = (x, z) => Math.min(9 - Math.abs(x), 7.2 - z);
  return zemin(M.doseme, -9.2, 9.2, -7, 7.2, 0.3, (x, z) => {
    const g = gurultu(x * 0.5 + 9, z * 0.5) * 0.14, k = (0.93 + g) * (0.78 + 0.22 * Math.min(1, Math.max(0, kenar(x, z)) / 0.7)); return c.setRGB(k, k * 0.985, k * 0.96);
  }, (x, z) => [Math.max(0, 1.15 - Math.hypot(x, z) / 2.6), 0.62 * Math.max(0, 1 - kenar(x, z) / 0.8) + 0.3 * gurultu(x * 0.8 + 3, z * 0.8)]); // ıslaklık (şadırvan çevresi), yosun (duvar dibi)
}

function sardunya(g, x, y, z, r, n, rnd, renk) {
  for (let i = 0; i < n; i++) { const t = rnd() * TAU, m = Math.sqrt(rnd()) * r, h = rnd() * r * 1.1; g.add(boya(ag(new THREE.IcosahedronGeometry(r * (0.26 + rnd() * 0.16), 0), P, x + Math.cos(t) * m, y + h, z + Math.sin(t) * m), [0x5f9440, 0x4d8238, 0x74a84c][i % 3])); }
  for (let i = 0; i < n * 0.8; i++) { const t = i * 2.4, m = r * (0.35 + rnd() * 0.75), h = r * (0.75 + rnd() * 0.85); g.add(boya(ag(new THREE.IcosahedronGeometry(r * (0.13 + rnd() * 0.07), 0), P, x + Math.cos(t) * m, y + h, z + Math.sin(t) * m), renk[i % renk.length])); }
}
function saksi(g, x, z, r, h, rnd, renk, yaprakR) {
  g.add(S(0xc0693f, x, h / 2, z, r, r * 0.72, h, 12), S(0xd07c50, x, h - 0.04, z, r * 1.12, r * 1.08, 0.09, 12), S(0x5b4028, x, h + 0.002, z, r * 0.98, r * 0.98, 0.02, 12));
  sardunya(g, x, h + 0.05, z, yaprakR, 13, rnd, renk);
}

export function icSabit(g) {
  const M = malzemeler(), rnd = rastgeleYap(77), D = DUVAR, dz = 7;
  // duvarlar
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -9 - D : 9, x1 = s < 0 ? -9 : 9 + D;
    g.add(blok(M.tas, x0, x1, -0.3, 3.24, -7, dz + D)); // revak çatısını taşıdığı için çatıya dek
    const a = s < 0 ? -9.2 : 2.35, b = s < 0 ? -2.35 : 9.2; g.add(blok(M.tas, a, b, -0.3, AVLU_DUVAR, dz - D / 2, dz + D / 2));
    // kiremit harpuşta
    const ha = s < 0 ? -6.4 : 2.35, hb = s < 0 ? -2.35 : 6.4;
    g.add(catiYuzu(M.kiremit, [hb, AVLU_DUVAR, dz + 0.32], [ha, AVLU_DUVAR, dz + 0.32], [ha, AVLU_DUVAR + 0.2, dz], [hb, AVLU_DUVAR + 0.2, dz], 1.6, 0.05));
    g.add(catiYuzu(M.kiremit, [ha, AVLU_DUVAR, dz - 0.32], [hb, AVLU_DUVAR, dz - 0.32], [hb, AVLU_DUVAR + 0.2, dz], [ha, AVLU_DUVAR + 0.2, dz], 1.6, 0.05));
    // revak
    for (const z of [-3.6, 0, 3.6]) {
      const x = s * 6.9;
      g.add(K(0xd9d0bb, x, 0.07, z, 0.4, 0.14, 0.4), S(MERMER, x, 0.18, z, 0.17, 0.2, 0.08, 14), S(ton(MERMER, z ? 1 : 0.96), x, 1.02, z, 0.145, 0.165, 1.62, 14), S(0xc9a24c, x, 1.8, z, 0.16, 0.16, 0.035, 14));
      g.add(ag(new THREE.CylinderGeometry(0.3, 0.17, 0.2, 4, 1).rotateY(Math.PI / 4), P, x, 1.93, z)); boya(g.children.at(-1), 0xe4dbc6); g.add(K(MERMER, x, 2.06, z, 0.44, 0.07, 0.44));
    }
    for (const [z0, z1] of [[-6.9, -3.6], [-3.6, 0], [0, 3.6], [3.6, 6.8]]) {
      const L = z1 - z0, k = kemerDuvar(P, KREM, L, L / 2 - 0.2, 2.09, 0.86, 3.24, 0.3, TUGLA, 0xf3e8cf); k.rotation.y = Math.PI / 2; k.position.set(s * 6.9, 0, (z0 + z1) / 2); g.add(k);
      // gergi demiri
      g.add(cubuk(0x4d4a45, [s * 6.9, 2.15, z0 + 0.2], [s * 6.9, 2.15, z1 - 0.2], 0.014, 5));
    }
    g.add(K(0xdccaa4, s * 6.9, 3.27, -0.05, 0.42, 0.07, 13.7));
    // tavan (ahşap) ve kirişler, beşik çatı
    g.add(K(0xb98a58, s * 8, 3.21, 0.1, 2.2, 0.04, 13.5)); for (let z = -6; z <= 6.5; z += 1.2) g.add(K(0x8f6238, s * 8, 3.13, z, 2.15, 0.12, 0.12));
    const xi = s * 6.42, xd = s * 9.6, xm = s * 8, z0 = -6.7, z1 = 7.5;
    g.add(catiYuzu(M.kiremit, [xi, 3.26, z0], [xi, 3.26, z1], [xm, 3.86, z1], [xm, 3.86, z0]), catiYuzu(M.kiremit, [xd, 3.26, z0], [xd, 3.26, z1], [xm, 3.86, z1], [xm, 3.86, z0]));
    const m = cubuk(0xb4563a, [xm, 3.95, z0], [xm, 3.95, z1], 0.09, 8); g.add(m);
    for (const z of [z0 + 0.12, z1 - 0.12]) { const sh = new THREE.Shape(); sh.moveTo(-1.5, 0); sh.lineTo(1.5, 0); sh.lineTo(0, 0.56); g.add(boya(ag(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }), P, xm, 3.27, z - 0.05), KREM)); }
    // z=7 duvarı ile çatı arası dolgu
    g.add(K(KREM, s * 7.9, 2.92, 7, 2.2, 0.64, 0.3));
  }
  // avlu kapısı
  for (const s of [-1, 1]) {
    g.add(K(0xe8dcc0, s * 2.1, 1.75, dz, 0.56, 3.5, 0.5), K(0xd2c4a2, s * 2.1, 0.15, dz, 0.6, 0.3, 0.54), K(0xf3ead3, s * 2.1, 2.05, dz, 0.6, 0.09, 0.54));
    // duvara yaslı açık kapı kanatları (dış yüz)
    const kx = s * 3.28; for (let i = 0; i < 6; i++) g.add(K(ton(0x7a4a2a, 0.92 + rnd() * 0.16), kx - 0.65 + i * 0.26, 1.12, dz + 0.25, 0.25, 2.1, 0.06));
    for (const y of [0.4, 1.15, 1.9]) g.add(K(0x4a4038, kx, y, dz + 0.29, 1.56, 0.07, 0.025)); g.add(Y(0xb9923f, kx - s * 0.62, 1.15, dz + 0.32, 0.05, 8));
  }
  const kk = kemerDuvar(P, 0xe8dcc0, 3.64, AVLU_KAPI, 2.08, 1.0, 3.5, 0.5, TUGLA, 0xf6ecd4); kk.position.z = dz; g.add(kk);
  g.add(K(0xf3ead3, 0, 3.55, dz, 5.0, 0.1, 0.66));
  g.add(catiYuzu(M.kiremit, [2.6, 3.6, dz + 0.48], [-2.6, 3.6, dz + 0.48], [-2.3, 3.95, dz], [2.3, 3.95, dz], 1.6, 0.06), catiYuzu(M.kiremit, [-2.6, 3.6, dz - 0.48], [2.6, 3.6, dz - 0.48], [2.3, 3.95, dz], [-2.3, 3.95, dz], 1.6, 0.06));
  sadirvanSabit(g);
  // sedir
  const e = engel('sedir'), ex = (e.x0 + e.x1) / 2, ez = (e.z0 + e.z1) / 2, L = e.z1 - e.z0;
  g.add(K(AHSAP, ex, 0.3, ez, 0.8, 0.09, L)); for (const z of [e.z0 + 0.1, ez, e.z1 - 0.1]) g.add(K(0x6f4526, ex, 0.13, z, 0.72, 0.26, 0.1));
  for (let i = 0; i < 3; i++) g.add(K([0xb23a35, 0x2f7f78, 0xb23a35][i], ex, 0.42, e.z0 + (i + 0.5) * L / 3, 0.78, 0.14, L / 3 - 0.03), K(0xf0d9a0, ex, 0.493, e.z0 + (i + 0.5) * L / 3, 0.5, 0.01, L / 3 - 0.35), K([0xb23a35, 0x2f7f78, 0xb23a35][i], ex, 0.5, e.z0 + (i + 0.5) * L / 3, 0.3, 0.012, L / 3 - 0.6));
  for (let i = 0; i < 4; i++) { const y = K([0xe0a83e, 0x3f6f9f, 0xd98c8c, 0x5d8f52][i], e.x0 + 0.1, 0.68, e.z0 + (i + 0.5) * L / 4, 0.15, 0.36, 0.6); y.rotation.z = 0.2; g.add(y); }
  // saksılar
  const s0 = engel('saksi', 0), s1 = engel('saksi', 1);
  for (const [s, renk] of [[s0, [0xe23b3b, 0xf05a4a, 0xd42c3c]], [s1, [0xf08fb0, 0xe85f8f, 0xffffff]]]) {
    const x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2; saksi(g, x - 0.08, z - 0.06, 0.26, 0.55, rnd, renk, 0.32);
    g.add(K(0xd9b13c, x + 0.27, 0.14, z + 0.27, 0.2, 0.28, 0.2), K(0x2f7a4a, x + 0.27, 0.15, z + 0.27, 0.206, 0.12, 0.206)); sardunya(g, x + 0.27, 0.3, z + 0.27, 0.12, 7, rnd, renk);
  }
  // revaktan sarkan saksılar (baş üstü)
  for (const [x, z] of [[-7.4, 1.8], [7.4, -1.8], [7.4, 5.2]]) { g.add(S(0xc0693f, x, 2.42, z, 0.15, 0.1, 0.18, 10), cubuk(0x5a5148, [x, 2.5, z], [x, 3.1, z], 0.008, 4)); sardunya(g, x, 2.48, z, 0.18, 9, rnd, [0xe23b3b, 0xf4a7bd]); }
  // kilim direği ve ipi, duvar askısı
  const p = engel('perde'), pz = (p.z0 + p.z1) / 2;
  g.add(cubuk(0x8a6238, [p.x1 - 0.03, 0, pz], [p.x1 - 0.03, 1.78, pz], 0.032, 7), cubuk(0xe9ddc2, [-9, 1.71, pz], [p.x1 - 0.03, 1.7, pz], 0.011, 5));
  for (const t of [0.12, 0.5, 0.88]) g.add(K([0xd8432f, 0x3f7fb5, 0xf0c040][Math.round(t * 2)], p.x0 + t * 1.7, 1.7, pz, 0.025, 0.08, 0.05));
  aski(g, -8.96, 5, 1);
  // revak duvarında küçük nişler/pencereler ve çıplak ampuller
  for (const s of [-1, 1]) for (const z of [-1.8, 1.8]) { g.add(cubuk(0x333333, [s * 8, 2.75, z + 1.8], [s * 8, 3.1, z + 1.8], 0.008, 4), Y(0xfff2c4, s * 8, 2.7, z + 1.8, 0.055, 8)); }
  for (const z of [-1.4, 2, 5]) { g.add(K(0xe8dcc0, 8.98, 1.55, z, 0.08, 1.0, 0.8), K(0x4d6b74, 8.95, 1.55, z, 0.05, 0.8, 0.6), K(0xe8dcc0, 8.93, 1.55, z, 0.04, 0.8, 0.04), K(0xe8dcc0, 8.93, 1.55, z, 0.04, 0.04, 0.6)); }
}
/** Duvara çakılı askı tahtası; yon: +1 yüzü +X'e bakar */
export function aski(g, x, z, yon) { g.add(K(0x7f5430, x + yon * 0.01, 1.32, z, 0.05, 0.13, 1.0)); for (const d of [-0.36, -0.12, 0.12, 0.36]) g.add(cubuk(0xc9a24c, [x + yon * 0.03, 1.31, z + d], [x + yon * 0.12, 1.36, z + d], 0.013, 5)); }

function sadirvanSabit(g) {
  const uc = (r, i) => [Math.sin(i * TAU / 8) * r, Math.cos(i * TAU / 8) * r];
  g.add(S(0xd8cfba, 0, 0.05, 0, 1.68, 1.7, 0.1, 8), S(0xb9b7ab, 0, 0.106, 0, 1.2, 1.2, 0.012, 8));
  g.add(boya(ag(new THREE.TorusGeometry(1.2, 0.055, 5, 8).rotateX(Math.PI / 2), P, 0, 0.11, 0), 0xf3eee2));
  g.add(S(0xe0d8c5, 0, 0.17, 0, 0.88, 0.92, 0.14, 8), S(MERMER, 0, 0.68, 0, 0.82, 0.82, 0.9, 8), S(0xf8f4ea, 0, 1.16, 0, 0.94, 0.86, 0.09, 8), S(0xe5dcc8, 0, 1.24, 0, 0.86, 0.9, 0.08, 8));
  // tunç kafes ve üst kubbecik
  g.add(S(0x8d7a45, 0, 1.4, 0, 0.7, 0.74, 0.26, 8)); for (let i = 0; i < 24; i++) { const t = i / 24 * TAU; g.add(cubuk(0xc2a558, [Math.sin(t) * 0.77, 1.28, Math.cos(t) * 0.77], [Math.sin(t) * 0.72, 1.54, Math.cos(t) * 0.72], 0.012, 4)); }
  g.add(boya(ag(new THREE.SphereGeometry(0.76, 16, 6, 0, TAU, 0, Math.PI / 2).scale(1, 0.42, 1), P, 0, 1.53, 0), 0xe9e2d0));
  for (let i = 0; i < 8; i++) {
    const [x, z] = uc(1.52, i), t = (i + 0.5) * TAU / 8, sn = Math.sin(t), cs = Math.cos(t), yz = (n) => { n.rotation.y = t; return n; };
    g.add(S(0xe6dec9, x, 0.17, z, 0.085, 0.11, 0.14, 10), S(MERMER, x, 1.18, z, 0.058, 0.066, 1.9, 10), S(0xe6dec9, x, 2.14, z, 0.12, 0.065, 0.12, 8));
    const ap = 0.82 * Math.cos(Math.PI / 8);
    g.add(yz(K(0xddd3bd, sn * ap, 0.68, cs * ap, 0.44, 0.7, 0.03)), yz(K(0xfaf6ec, sn * (ap + 0.012), 0.68, cs * (ap + 0.012), 0.35, 0.6, 0.03)));
    g.add(yz(boya(ag(new THREE.CircleGeometry(0.1, 8).translate(0, 0, 0.032), P, sn * ap, 0.86, cs * ap), 0xc7a24a)));
    // musluk
    g.add(parlat(cubuk(0xcfa644, [sn * ap, 0.72, cs * ap], [sn * 0.92, 0.72, cs * 0.92], 0.024, 7)), parlat(cubuk(0xcfa644, [sn * 0.91, 0.735, cs * 0.91], [sn * 0.92, 0.66, cs * 0.92], 0.02, 7)), parlat(yz(K(0xcfa644, sn * 0.87, 0.775, cs * 0.87, 0.1, 0.02, 0.025))));
    // mermer tabure
    g.add(S(0xeae3d2, sn * 1.4, 0.24, cs * 1.4, 0.13, 0.1, 0.28, 10), S(0xa87443, sn * 1.4, 0.395, cs * 1.4, 0.14, 0.14, 0.03, 10));
    // kiriş + dilimli kurşun külah
    const [x2, z2] = uc(1.52, i + 1); g.add(cubuk(0xb98a58, [x, 2.24, z], [x2, 2.24, z2], 0.07, 4));
    const A = uc(2.1, i), B = uc(2.1, i + 1), C = uc(1.1, i + 1), E = uc(1.1, i), F = uc(0.1, i + 1), G = uc(0.1, i);
    const r = i % 2 ? KURSUN : ton(KURSUN, 1.06);
    g.add(boya(catiYuzu(P, [A[0], 2.22, A[1]], [B[0], 2.22, B[1]], [C[0], 2.5, C[1]], [E[0], 2.5, E[1]], 1, 0.05), r), boya(catiYuzu(P, [E[0], 2.5, E[1]], [C[0], 2.5, C[1]], [F[0], 3.0, F[1]], [G[0], 3.0, G[1]], 1, 0.05), r));
    // saçak altı: ahşap kaplama
    const alt = (p, y) => [p[0] * 0.985, y - 0.03, p[1] * 0.985]; g.add(boya(catiYuzu(P, alt(A, 2.22), alt(B, 2.22), alt(C, 2.5), alt(E, 2.5), 1, 0.012), 0xa9773f), boya(catiYuzu(P, alt(E, 2.5), alt(C, 2.5), alt(F, 3.0), alt(G, 3.0), 1, 0.012), 0xa9773f));
    g.add(cubuk(0x76838c, [A[0], 2.28, A[1]], [E[0], 2.56, E[1]], 0.03, 5), cubuk(0x76838c, [E[0], 2.56, E[1]], [G[0], 3.05, G[1]], 0.03, 5), cubuk(0xa87443, [A[0], 2.23, A[1]], [B[0], 2.23, B[1]], 0.045, 4));
  }
  g.add(parlat(Y(0xd0a840, 0, 3.12, 0, 0.09, 10)), parlat(S(0xd0a840, 0, 3.24, 0, 0.015, 0.03, 0.18, 6)), parlat(Y(0xd0a840, 0, 3.34, 0, 0.045, 8)));
}

/** Elle çizilmiş tebeşir: misket dairesi + güneş, ev, kelebek, çiçek */
export function tebesir() {
  const G = 1536, EN = 5, { x: mx, z: mz, r: mr } = NOKTA.misket, r = rastgeleYap(41), o = G / EN;
  const d = doku(G, G, c => {
    c.clearRect(0, 0, G, G); const X = x => (x - mx + EN / 2) * o, Z = z => (z - mz + EN / 2) * o;
    const ciz = (nk, renk = '255,253,245', kal = 0.036) => { for (let i = 0; i < nk.length - 1; i++) { const [a, b] = nk[i], [e, f] = nk[i + 1], n = Math.max(1, Math.hypot(e - a, f - b) * o / 1.6); for (let j = 0; j < n; j++) { const t = j / n, bas = 0.65 + 0.35 * Math.sin((i + t) * 1.3); for (let k = 0; k < 8; k++) { c.fillStyle = `rgba(${renk},${(0.5 + r() * 0.5) * bas})`; const s = 1.4 + r() * 3; c.fillRect(X(a + (e - a) * t + (r() - 0.5) * kal), Z(b + (f - b) * t + (r() - 0.5) * kal), s, s); } } } };
    const cember = (x, z, R, titrek = 0.02, bas = 0, son = TAU, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = bas + (son - bas) * i / n, k = R + Math.sin(t * 3 + x) * titrek + Math.sin(t * 7.3) * titrek * 0.4; return [x + Math.cos(t) * k, z + Math.sin(t) * k]; });
    ciz(cember(mx, mz, mr, 0.018, 0.3, 0.3 + TAU * 1.04, 70), undefined, 0.055); ciz(cember(mx, mz, mr - 0.008, 0.02, 2, 5.2, 40), undefined, 0.035);
    ciz([[mx - 0.09, mz], [mx + 0.09, mz + 0.01]]); ciz([[mx, mz - 0.09], [mx - 0.01, mz + 0.09]]);
    ciz([[mx - 1.55, mz + 1.42], [mx + 0.3, mz + 1.5], [mx + 1.5, mz + 1.4]], undefined, 0.035); // atış çizgisi
    // güneş
    let sx = 5.75, sz = 1.75; ciz(cember(sx, sz, 0.2, 0.012, 0, 6.6, 26), '255,226,110'); for (let i = 0; i < 9; i++) { const t = i / 9 * TAU + 0.2; ciz([[sx + Math.cos(t) * 0.27, sz + Math.sin(t) * 0.27], [sx + Math.cos(t) * (0.38 + r() * 0.08), sz + Math.sin(t) * (0.38 + r() * 0.08)]], '255,226,110'); }
    ciz([[sx - 0.07, sz - 0.05], [sx - 0.06, sz - 0.03]], '255,226,110'); ciz([[sx + 0.07, sz - 0.05], [sx + 0.06, sz - 0.03]], '255,226,110'); ciz(cember(sx, sz, 0.1, 0, 0.5, 2.6, 8), '255,226,110');
    // ev
    let hx = 2.05, hz = 4.3; ciz([[hx, hz], [hx + 0.02, hz + 0.5], [hx + 0.62, hz + 0.52], [hx + 0.6, hz - 0.01], [hx, hz]]); ciz([[hx - 0.07, hz + 0.02], [hx + 0.3, hz - 0.36], [hx + 0.68, hz + 0.02]], '255,170,150'); ciz([[hx + 0.24, hz + 0.51], [hx + 0.24, hz + 0.24], [hx + 0.39, hz + 0.24], [hx + 0.39, hz + 0.51]]); ciz([[hx + 0.48, hz - 0.17], [hx + 0.48, hz - 0.36]]); ciz(cember(hx + 0.52, hz - 0.45, 0.05, 0.01, 0, 5, 9)); ciz(cember(hx + 0.6, hz - 0.58, 0.07, 0.01, 0, 5, 9));
    // kelebek
    let kx = 5.85, kz = 5.5; for (const s of [-1, 1]) { ciz(cember(kx + s * 0.15, kz - 0.1, 0.14, 0.02, 0, 6.5, 18), '255,180,215'); ciz(cember(kx + s * 0.11, kz + 0.12, 0.09, 0.015, 0, 6.5, 14), '170,215,255'); ciz([[kx, kz - 0.18], [kx + s * 0.08, kz - 0.33]]); } ciz([[kx, kz - 0.2], [kx, kz + 0.2]], undefined, 0.035);
    // çiçek ve seksek kırıntısı
    let cx = 2.15, cz = 2.15; for (let i = 0; i < 5; i++) { const t = i / 5 * TAU; ciz(cember(cx + Math.cos(t) * 0.1, cz + Math.sin(t) * 0.1, 0.06, 0.008, 0, 6.5, 10), '190,225,255'); } ciz([[cx, cz + 0.17], [cx + 0.02, cz + 0.42]], '190,240,170'); ciz([[cx + 0.01, cz + 0.34], [cx + 0.11, cz + 0.26]], '190,240,170');
  });
  const m = new THREE.MeshStandardMaterial({ map: d, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const n = new THREE.Mesh(new THREE.PlaneGeometry(EN, EN).rotateX(-Math.PI / 2), m); n.position.set(mx, 0.006, mz); n.receiveShadow = true; n.renderOrder = 1; return n;
}

/** Hafif sallanan kilim */
export function kilimYap() {
  const p = engel('perde'), en = 1.6, y1 = 1.7, y0 = 0.25, g = new THREE.PlaneGeometry(en, y1 - y0, 12, 10).translate(0, -(y1 - y0) / 2, 0), n = new THREE.Mesh(g, malzemeler().kilim);
  n.position.set((p.x0 + p.x1) / 2 - 0.05, y1, (p.z0 + p.z1) / 2 + 0.015); n.castShadow = n.receiveShadow = true; const a = g.attributes.position;
  const guncelle = t => { for (let i = 0; i < a.count; i++) { const x = a.getX(i), k = -a.getY(i) / 1.45; a.setZ(i, k * k * (0.04 * Math.sin(t * 1.1) + 0.012 * Math.sin(t * 2.3 + x * 3)) + 0.022 * Math.sin(x * 9 + t * 0.7) * k); } a.needsUpdate = true; g.computeVertexNormals(); };
  guncelle(0); return { n, guncelle };
}
