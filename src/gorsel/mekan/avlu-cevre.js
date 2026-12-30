// Avlu dışı: geniş zemin, tepeler, mahalle evleri, kavaklar, direkler, bulutlar, ot demetleri.
import * as THREE from 'three';
import { ayar, K, S, P, ag, boya, ton, parlat, cubuk, catiYuzu, rastgeleYap, gurultu, malzemeler, renklendir, yaprakGeo, TAU } from './avlu-ortak.js';
import { otluk } from './avlu-dis.js';
import { otMal, dokulenMal, TUR } from './malzeme.js';
import { NOKTA } from '../../sim/harita.js';

const kisitli = (x, z) => Math.abs(x) < 16 && z > -31 && z < 30.5;
const yol = (x, z) => Math.hypot(x, z - 4) > 54 ? 0 : 1 - Math.min(1, Math.max(0, Math.min(Math.abs(z - 32.5 - Math.sin(x * 0.1) * 0.6), Math.abs(x + 18.6), Math.abs(x - 18.8)) - 1.1) / 1.2);
const tepe = (x, z) => { const r = Math.hypot(x, z - 4), k = Math.min(1, Math.max(0, (r - 56) / 48)); return k * k * (3 - 2 * k) * (3 + 26 * gurultu(x * 0.021 + 3, z * 0.021 + 7) ** 1.4 + 3 * gurultu(x * 0.07, z * 0.07)); };
export function cevreZemin() {
  const g = new THREE.RingGeometry(0.01, 130, 96, 60).rotateX(-Math.PI / 2), c = new THREE.Color();
  renklendir(g, (x, z) => { const k = 0.86 + gurultu(x * 0.13, z * 0.13) * 0.3; return c.setRGB(k, k, k * 0.96); }, (x, z) => [1.05 - yol(x, z) * 1.1 - gurultu(x * 0.3 + 5, z * 0.3) * (Math.hypot(x, z) > 45 ? 0 : 0.25), 0.25]);
  // ufukta tepeler
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, tepe(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const n = new THREE.Mesh(g, malzemeler().toprak); n.position.y = -0.03; n.receiveShadow = true; return n;
}
function pencere(g, x, y, z, yon, panjur) { // yon: +1 / -1 z yüzü
  g.add(K(0xf7f1e2, x, y, z + yon * 0.03, 1.0, 1.25, 0.1), parlat(K(0x56737c, x, y, z + yon * 0.06, 0.8, 1.05, 0.08)), K(0xf7f1e2, x, y, z + yon * 0.09, 0.05, 1.05, 0.05), K(0xf7f1e2, x, y + 0.15, z + yon * 0.09, 0.8, 0.05, 0.05), K(0xe5dcc6, x, y - 0.66, z + yon * 0.1, 1.15, 0.08, 0.24));
  if (panjur) for (const s of [-1, 1]) g.add(K(panjur, x + s * 0.75, y, z + yon * 0.05, 0.45, 1.2, 0.06));
}
function ev(kok, rnd, { x, z, aci, w, d, kat, renk, panjur, kirma, cikma }) {
  const M = malzemeler(), g = new THREE.Group(), kh = 2.8, H = kat * kh; g.position.set(x, -0.03, z); g.rotation.y = aci;
  g.add(K(0xb7a88c, 0, 0.25, 0, w + 0.1, 0.5, d + 0.1), K(renk, 0, kh / 2, 0, w, kh, d)); const uw = w + (cikma ? 0.1 : 0), ud = d + (cikma ? 0.9 : 0), uz = cikma ? 0.45 : 0;
  if (kat > 1) { g.add(K(cikma ? ton(renk, 1.04) : renk, 0, kh * 1.5, uz, uw, kh, ud), K(0x9a6b42, 0, kh, uz, uw + 0.12, 0.14, ud + 0.12)); if (cikma) for (let i = 0; i < 4; i++) g.add(cubuk(0x7f5430, [-w / 2 + 0.4 + i * (w - 0.8) / 3, kh - 0.8, d / 2], [-w / 2 + 0.4 + i * (w - 0.8) / 3, kh - 0.05, d / 2 + 0.8], 0.07, 5)); }
  const zz = kat > 1 ? uz + ud / 2 : d / 2, za = kat > 1 ? uz - ud / 2 : -d / 2, n = w > 7 ? 3 : 2;
  g.add(K(0xe8dcc0, 0, 1.1, d / 2 + 0.03, 1.25, 2.3, 0.1), K(panjur || 0x7a4a2a, 0, 1.05, d / 2 + 0.07, 1.0, 2.1, 0.1), K(0xc9bda2, 0, 0.12, d / 2 + 0.5, 1.6, 0.25, 0.9));
  for (const s of [-1, 1]) { pencere(g, s * w * 0.31, 1.65, d / 2, 1, panjur); pencere(g, s * w * 0.28, 1.65, -d / 2, -1, panjur); }
  if (kat > 1) for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * w / n; pencere(g, X, kh + 1.5, zz, 1, panjur); pencere(g, X, kh + 1.5, za, -1, panjur); }
  for (const s of [-1, 1]) for (let k = 0; k < kat; k++) { const q = new THREE.Group(); q.rotation.y = s * Math.PI / 2; q.position.set(s * (k ? uw : w) / 2, k * kh, 0); pencere(q, 0.2 * s, 1.6, 0, 1, panjur); g.add(q); }
  // çatı
  const a = uw / 2 + 0.45, b = ud / 2 + 0.45, h = 1.35 + d * 0.06, m = kirma ? Math.max(0.3, a - b * 0.95) : a, T = H + h, c = (p) => [p[0], p[1], p[2] + uz];
  g.add(K(0x9a6b42, 0, H + 0.02, uz, 2 * a - 0.1, 0.09, 2 * b - 0.1));
  for (const s of [-1, 1]) { g.add(catiYuzu(M.kiremit, c([-a, H, s * b]), c([a, H, s * b]), c([m, T, 0]), c([-m, T, 0]), 2.2, 0.08)); if (kirma) g.add(catiYuzu(M.kiremit, c([s * a, H, -b]), c([s * a, H, b]), c([s * m, T, 0]), c([s * m, T, 0]), 2.2, 0.08)); else { const sh = new THREE.Shape(); sh.moveTo(-ud / 2, 0); sh.lineTo(ud / 2, 0); sh.lineTo(0, h * 0.86); const u = boya(ag(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), P, s * uw / 2 - 0.06, H + 0.05, uz), ton(renk, 0.96)); u.rotation.y = Math.PI / 2; g.add(u); } }
  g.add(cubuk(0xa84f34, [-m, T + 0.07, uz], [m, T + 0.07, uz], 0.11, 6), K(0xb98f74, w * 0.22, T - 0.1, uz - b * 0.35, 0.6, 1.5, 0.5), K(0x8a6a55, w * 0.22, T + 0.68, uz - b * 0.35, 0.72, 0.1, 0.62));
  // anten / çanak
  const ax = -w * 0.2, ay = T - 0.05; g.add(cubuk(0x6b6b6b, [ax, ay, uz], [ax, ay + 1.7, uz], 0.025, 4), cubuk(0x6b6b6b, [ax - 0.55, ay + 1.6, uz], [ax + 0.55, ay + 1.6, uz], 0.018, 4)); for (let i = 0; i < 5; i++) g.add(cubuk(0x6b6b6b, [ax - 0.5 + i * 0.25, ay + 1.6, uz - 0.32 + i * 0.03], [ax - 0.5 + i * 0.25, ay + 1.6, uz + 0.32 - i * 0.03], 0.013, 3));
  if (rnd() < 0.7) { const q = boya(ag(new THREE.SphereGeometry(0.55, 12, 4, 0, TAU, 0, 0.9), P, w * 0.36, H + 0.75, uz + b * 0.55), 0xe6e6e0); q.rotation.set(-2.1, 0.5, 0); g.add(q, cubuk(0x777777, [w * 0.36, H + 0.2, uz + b * 0.5], [w * 0.36, H + 0.8, uz + b * 0.5], 0.03, 4)); }
  kok.add(g);
}
function camasir(g, a, b, rnd, y = 2.3) {
  const r = [0xf6f2e8, 0xe57b73, 0x7fb1d8, 0xf4c95d, 0xffffff, 0x8fc49a, 0xc79ad0]; for (const p of [a, b]) g.add(cubuk(0x7f6a50, [p[0], -0.03, p[1]], [p[0], y + 0.1, p[1]], 0.05, 5)); const n = 9, L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  g.add(cubuk(0xe8e2d2, [a[0], y, a[1]], [b[0], y, b[1]], 0.015, 3));
  for (let i = 0; i < n; i++) { const u = (i + 0.7) / (n + 0.4), h = 0.5 + rnd() * 0.65, k = K(r[Math.floor(rnd() * 7)], a[0] + (b[0] - a[0]) * u, y - h / 2, a[1] + (b[1] - a[1]) * u, L / n * (0.55 + rnd() * 0.3), h, 0.03); k.rotation.y = t; k.rotation.z = 0; g.add(k); }
}
export function cevreSabit(g) {
  const rnd = rastgeleYap(2003), PI = Math.PI; ayar.pah = false;
  const evler = [
    { x: -25, z: 6, aci: PI / 2, w: 7.5, d: 6.5, kat: 2, renk: 0xf0d9a8, panjur: 0x4d7d6a, cikma: 1, kirma: 1 }, { x: -24.5, z: 18.5, aci: PI / 2, w: 7, d: 6, kat: 1, renk: 0xf5efe0, panjur: 0x3f74a3 }, { x: -26, z: 30, aci: PI / 2 + 0.2, w: 8, d: 6.5, kat: 2, renk: 0xe2a58c, kirma: 1 },
    { x: 25.5, z: 4, aci: -PI / 2, w: 8, d: 6.5, kat: 2, renk: 0xbcd3cf, panjur: 0xf3ecd9, kirma: 1 }, { x: 25, z: 17, aci: -PI / 2, w: 7.5, d: 6.5, kat: 2, renk: 0xf3e3bd, panjur: 0x8a4b32, cikma: 1 }, { x: 26, z: 29.5, aci: -PI / 2 - 0.15, w: 7, d: 6, kat: 1, renk: 0xecc0a8, panjur: 0x5b7f52 },
    { x: -13, z: 41, aci: PI, w: 8, d: 6.5, kat: 2, renk: 0xf6f0de, panjur: 0x7a4a2a, cikma: 1, kirma: 1 }, { x: 0.5, z: 42.5, aci: PI, w: 7, d: 6, kat: 1, renk: 0xe9c98c, panjur: 0x3f74a3 }, { x: 12.5, z: 41, aci: PI - 0.08, w: 8.5, d: 7, kat: 2, renk: 0xd8a3a0, panjur: 0xf3ecd9, kirma: 1 },
    { x: -15, z: -38, aci: 0.1, w: 8, d: 6.5, kat: 2, renk: 0xf3e6c8, panjur: 0x4d7d6a, kirma: 1 }, { x: 4, z: -41, aci: 0, w: 7.5, d: 6, kat: 1, renk: 0xdfb795 }, { x: 18, z: -37, aci: -0.15, w: 8, d: 6.5, kat: 2, renk: 0xcfdcc4, panjur: 0x7a4a2a, cikma: 1 },
  ];
  for (const e of evler) ev(g, rnd, e);
  camasir(g, [-21, 11], [-21, 15], rnd); camasir(g, [-7.5, 37], [-3.2, 38], rnd); camasir(g, [20.6, 21.5], [20.6, 26], rnd); camasir(g, [5, 38], [8, 37.5], rnd);
  // elektrik direkleri
  const dr = [[-30, 34.6], [-10, 34.6], [10, 34.6], [30, 34.6]]; dr.forEach(([x, z], i) => { g.add(cubuk(0x7a6248, [x, 0, z], [x, 7.2, z], 0.13, 6, 0.09), ...[6.85, 6.35].map(h => K(0xe9e4d6, x, h, z + 0.17, 0.11, 0.16, 0.13))); /* çapraz kol yok: uzaktan haça benziyordu */ if (i) for (const d of [6.85, 6.35]) { const [a] = dr[i - 1]; for (let k = 0; k < 8; k++) { const y = u => d - 3.2 * u * (1 - u); g.add(cubuk(0x3a3a3a, [a + 20 * k / 8, y(k / 8), z + 0.22], [a + 20 * (k + 1) / 8, y((k + 1) / 8), z + 0.22], 0.018, 3)); } } });
  // bahçe çitleri
  for (const [x0, z0, x1, z1] of [[-20.6, 23, -20.6, 26], [21, 9, 21, 12.5], [-4, 37, -4, 39]]) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.28); for (let i = 0; i <= n; i++) g.add(K(ton(0xd9c7a2, 0.9 + rnd() * 0.15), x0 + (x1 - x0) * i / n, 0.5, z0 + (z1 - z0) * i / n, 0.09, 1.0 + rnd() * 0.1, 0.09)); }
  // kavaklar ve meyve ağaçları
  const k = []; for (let i = 0; i < 90; i++) { const t = rnd() * TAU, R = 56 + rnd() * 46, x = Math.sin(t) * R, z = 4 + Math.cos(t) * R, b = 1.6 + rnd() * 1.6; k.push({ x, y: tepe(x, z) + b * 0.8, z, rx: b, ry: b * (0.9 + rnd() * 0.5), rz: b, n: 30, b: b * 1.4 }); } // uzak ağaçlık
  const kv = (x, z, h) => { g.add(cubuk(0xb0a58c, [x, 0, z], [x, h * 0.4, z], 0.16, 6)); for (let i = 0; i < 5; i++) { const u = i / 4, r = 1.05 * Math.sin(0.5 + u * 2.3) + 0.12; const q = { x: x + (rnd() - 0.5) * 0.2, y: h * (0.24 + u * 0.66), z, rx: r, ry: h * 0.15, rz: r, n: 70, b: 1.0 }; k.push(q); } g.add(boya(ag(new THREE.IcosahedronGeometry(1, 2).scale(0.85, h * 0.4, 0.85), P, x, h * 0.55, z), 0x46622a)); };
  for (const [x, z, h] of [[-20.5, 34, 12], [-19, 36.5, 13.5], [-22.5, 36.5, 11.5], [21, 35.5, 13], [23, 36.8, 11.5], [19.6, 37.6, 12], [-21.5, -4, 12.5], [-23.5, -6, 11], [-22, -9, 13], [22, -5, 12], [23.5, -8, 13.5], [-8, -36, 13], [-5.5, -37.5, 11.5], [11, -37, 12.5]]) kv(x, z, h);
  for (const [x, z] of [[-20.5, 25], [20.8, 11], [6.5, 37.5], [-6, 40], [-19.8, -18], [20.5, -17], [21.5, 24]]) { g.add(cubuk(0x7f5f40, [x, 0, z], [x, 2, z], 0.16, 6)); for (let i = 0; i < 4; i++) { const t = i / 3 * TAU, m = i < 3 ? 0.8 : 0, q = { x: x + Math.sin(t) * m, y: i < 3 ? 2.6 : 3.4, z: z + Math.cos(t) * m, rx: 1.1, ry: 0.9, rz: 1.1, n: 60, b: 0.95 }; k.push(q); g.add(boya(ag(new THREE.IcosahedronGeometry(1, 1).scale(0.9, 0.75, 0.9), P, q.x, q.y, q.z), 0x3d5824)); } }
  ayar.pah = true; return new THREE.Mesh(yaprakGeo(k, [0xffffff, 0xdfeccb, 0xf3ecc0], rnd), malzemeler().yaprak);
}

/** Ot demetleri (rüzgârda sallanır), çiçekler, dökülmüş yapraklar ve çakıllar. Hepsi örnekli. */
export function otlar() {
  const rnd = rastgeleYap(404), pos = [], col = [], nor = [], Y = [], o = new THREE.Object3D(), c = new THREE.Color(), s = NOKTA.saha, a = NOKTA.cinar;
  for (let i = 0; i < 9; i++) { // her sap iki boğumlu, ucu eğik
    const t = i / 9 * TAU + rnd() * 0.7, e = 0.03 + rnd() * 0.1, h = 0.09 + rnd() * 0.13, w = 0.005 + rnd() * 0.004, r = rnd() * 0.05, bx = Math.sin(t) * r, bz = Math.cos(t) * r, px = Math.cos(t) * w, pz = -Math.sin(t) * w, sx = Math.sin(t), sz = Math.cos(t);
    const A = [bx - px, 0, bz - pz], B = [bx + px, 0, bz + pz], m = [bx + sx * e * 0.35, h * 0.62, bz + sz * e * 0.35], C = [m[0] + px * 0.8, m[1], m[2] + pz * 0.8], D = [m[0] - px * 0.8, m[1], m[2] - pz * 0.8], U = [bx + sx * e, h, bz + sz * e];
    for (const [p, k] of [[A, 0.4], [B, 0.4], [C, 0.85], [A, 0.4], [C, 0.85], [D, 0.85], [D, 0.85], [C, 0.85], [U, 1.25]]) { pos.push(...p); col.push(k, k, k * 0.92); nor.push(sx * 0.25, 1, sz * 0.25); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  for (let i = 0; i < 16000 && Y.length < 2300; i++) { const x = -15 + rnd() * 30, z = 7.25 + rnd() * 21.7; if (rnd() < otluk(x, z) * 1.15 - 0.12) Y.push([x, -0.005, z, 0.6 + rnd() * 0.75]); }
  for (let i = 0; i < 150; i++) { const q = rnd() < 0.5 ? -1 : 1; Y.push(rnd() < 0.6 ? [q * (8.95 - rnd() * 0.1), -0.01, -6.5 + rnd() * 13, 0.3 + rnd() * 0.4] : [q * (2.5 + rnd() * 6), -0.01, 6.75 - rnd() * 0.08, 0.3 + rnd() * 0.4]); }
  for (let i = 0; i < 6000 && Y.length < 4300; i++) { const x = (rnd() - 0.5) * 66, z = -30 + rnd() * 72; if (kisitli(x, z) && !(Math.abs(x) > 9.7 && z < 6.6)) continue; if (yol(x, z) > 0.25) continue; Y.push([x, -0.035, z, 1.2 + rnd() * 1.5]); }
  const n = new THREE.InstancedMesh(g, otMal(), Y.length);
  Y.forEach(([x, y, z, k], i) => { o.position.set(x, y, z); o.rotation.set(0, rnd() * TAU, 0); o.scale.set(k, k * (0.8 + rnd() * 0.5), k); o.updateMatrix(); n.setMatrixAt(i, o.matrix); n.setColorAt(i, c.setHSL(0.185 + rnd() * 0.07, 0.5 + rnd() * 0.15, 0.2 + rnd() * 0.12)); }); n.receiveShadow = true;
  // papatya ve gelincikler
  const cg = new THREE.CircleGeometry(0.03, 7).rotateX(-Math.PI / 2), C = Y.filter((y, i) => i % 13 === 0 && (y[2] > 7.3 || y[3] > 1)), f = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), C.length);
  C.forEach(([x, , z, k], i) => { o.position.set(x + 0.05, 0.1 * k + 0.06, z); o.rotation.set((rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.7); o.scale.setScalar(0.7 + k * 0.4); o.updateMatrix(); f.setMatrixAt(i, o.matrix); f.setColorAt(i, c.setHex([0xffffff, 0xffffff, 0xf6d04a, 0xe5442f][i % 4])); });
  // dökülmüş yapraklar: çınarın altında çok, avlularda duvar diplerine sürüklenmiş; 8 çeşit tek ağda kart kart
  const lp = [], ln = [], lu = [], L = []; for (let i = 0; i < 430; i++) { const t = rnd() * TAU, r = 0.8 + Math.pow(rnd(), 0.7) * 6; L.push([a.x + Math.sin(t) * r, a.z + Math.cos(t) * r]); }
  for (let i = 0; i < 330; i++) { const w = rnd(); L.push(w < 0.4 ? [(rnd() < 0.5 ? -1 : 1) * (14.9 - rnd() ** 2 * 1.6), 7.4 + rnd() * 21.4] : w < 0.6 ? [-14.8 + rnd() * 29.6, 28.9 - rnd() ** 2 * 1.4] : w < 0.85 ? [(rnd() < 0.5 ? -1 : 1) * (8.9 - rnd() ** 2 * 1.8), -6.6 + rnd() * 13] : [-8.8 + rnd() * 17.6, 6.7 - rnd() ** 2 * 3]); }
  const e = new THREE.Vector3(), q = new THREE.Quaternion(), eu = new THREE.Euler();
  for (const [x, z] of L) {
    if (x < -14.95 || z < 7.25 && Math.abs(x) > 8.95 || Math.hypot(x, z) < 1.8 || Math.max(Math.abs(x - s.x) / s.yariBoy, Math.abs(z - s.z) / s.yariEn) < 0.8 && rnd() < 0.85) continue;
    const k = 0.05 + rnd() * 0.055, h = 0.012 + rnd() * 0.03, m = Math.floor(rnd() * 8), u0 = (m % 4) / 4, v0 = Math.floor(m / 4) / 2; q.setFromEuler(eu.set((rnd() - 0.5) * 0.5, rnd() * TAU, (rnd() - 0.5) * 0.5));
    for (const [X, Z] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { e.set(X * k, 0, Z * k).applyQuaternion(q); lp.push(x + e.x, Math.max(0.006, h + e.y), z + e.z); ln.push(0, 1, 0); lu.push(u0 + (X + 1) / 8, v0 + (Z + 1) / 4); }
  }
  const lg = new THREE.BufferGeometry(); for (const [k, d, b] of [['position', lp, 3], ['normal', ln, 3], ['uv', lu, 2]]) lg.setAttribute(k, new THREE.Float32BufferAttribute(d, b)); const l = new THREE.Mesh(lg, dokulenMal()); l.receiveShadow = true;
  // çakıllar
  const tg = new THREE.IcosahedronGeometry(1, 1), tp = tg.attributes.position, tm = new Map(); for (let i = 0; i < tp.count; i++) { const k = [tp.getX(i), tp.getY(i), tp.getZ(i)].map(v => v.toFixed(2)).join(); if (!tm.has(k)) tm.set(k, 0.8 + rnd() * 0.35); tp.setXYZ(i, tp.getX(i) * tm.get(k), tp.getY(i) * tm.get(k) * 0.6, tp.getZ(i) * tm.get(k)); } tg.computeVertexNormals();
  const T = []; for (let i = 0; i < 2600 && T.length < 420; i++) { const x = -14.8 + rnd() * 29.6, z = 7.4 + rnd() * 21.4, u = Math.max(Math.abs(x - s.x) / s.yariBoy, Math.abs(z - s.z) / s.yariEn); if (u < 0.95 ? rnd() < 0.05 : rnd() < 0.5) T.push([x, z, 0.008 + rnd() ** 3 * 0.035]); }
  const t = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ roughness: 0.9 }), T.length); T.forEach(([x, z, k], i) => { o.position.set(x, k * 0.25, z); o.rotation.set(rnd(), rnd() * TAU, rnd()); o.scale.set(k, k, k * (0.8 + rnd() * 0.5)); o.updateMatrix(); t.setMatrixAt(i, o.matrix); t.setColorAt(i, c.setHSL(0.09 + rnd() * 0.04, 0.14, 0.42 + rnd() * 0.25)); }); t.receiveShadow = true;
  for (const y of [n, f, l, t]) y.userData.pisme = false; // ışık pişirmesine girmez
  return [n, f, l, t];
}
