// Avlu yardımcıları: palet malzemesi (tek malzemede yüzlerce renk), dokular, dünya ölçekli UV, çatı, kemer, yaprak.
import * as THREE from 'three';
import { doku, kutu, silindir, kure, pahGeo } from '../ortak.js';
import { TUR, paletMal, dunyaMal, desenMal, zeminMal, dosemeMal, yaprakMal, suMal } from './malzeme.js';
import { ENGEL } from '../../sim/harita.js';

export function rastgeleYap(t) { return () => { t = (t + 0x6d2b79f5) | 0; let a = Math.imul(t ^ (t >>> 15), 1 | t); a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a; return ((a ^ (a >>> 14)) >>> 0) / 4294967296; }; }
export const engel = (ad, i = 0) => ENGEL.filter(e => e.ad === ad)[i];
export const TAU = Math.PI * 2;

/** 0-1 arası yumuşak gürültü */
export function gurultu(x, z) {
  const h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
}

// ---- palet: her renk 32x32 karelik bir dokuda bir kare; yanındaki tür dokusu o rengin neyden yapıldığını söyler (ahşap, mermer, kumaş...).
// sabitle() hepsini tek çizimde birleştirir, paletMal gerçek dokuyu türe göre bindirir.
const N = 32, tuval = document.createElement('canvas'), turTuval = document.createElement('canvas'); tuval.width = tuval.height = turTuval.width = turTuval.height = N * 2;
const pc = tuval.getContext('2d'), tc = turTuval.getContext('2d'), renkler = new Map();
const pd = new THREE.CanvasTexture(tuval), td = new THREE.CanvasTexture(turTuval); pd.colorSpace = THREE.SRGBColorSpace; for (const t of [pd, td]) { t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; }
export const P = paletMal(pd, td, N);
/** Türün pürüzlülük ve metal değeri; 8 = pirinç/altın */
export const TUR_OZ = { [TUR.siva]: [.9, 0], [TUR.ahsap]: [.62, 0], [TUR.mermer]: [.5, 0], [TUR.kumas]: [.95, 0], [TUR.metal]: [.45, .55], [TUR.eski]: [.85, 0], [TUR.boya]: [.5, 0], [TUR.sir]: [.16, 0], 8: [.3, .85] };
const KUMAS = new Set([0xb23a35, 0x2f7f78, 0xe0a83e, 0x3f6f9f, 0xd98c8c, 0x5d8f52, 0xf0d9a0, 0xf6f2e8, 0xe57b73, 0x7fb1d8, 0xf4c95d, 0x8fc49a, 0xc79ad0, 0xfbf3df, 0xd9453a]), TOPRAKTAN = new Set([0xc0693f, 0xd07c50, 0xc4694a, 0xb4563a, 0xa84f34, 0xc9694f]);
/** Renkten malzeme türü tahmini: kahve tonları ahşap, soluk açıklar mermer, koyu griler demir, altın sarıları pirinç */
export function turBul(renk) {
  if (KUMAS.has(renk)) return TUR.kumas; if (TOPRAKTAN.has(renk)) return TUR.siva;
  const { h, s, l } = new THREE.Color(renk).getHSL({}, THREE.SRGBColorSpace), d = h * 360;
  if (s < 0.17 && l > 0.6 || l > 0.8 && s < 0.5) return TUR.mermer; if (l < 0.36 && s < 0.2 || s < 0.16) return TUR.metal;
  if (d > 37 && d < 49 && s > 0.45 && l > 0.42 && l < 0.6) return 8;
  if (d > 12 && d < 46 && l < 0.7 && s < 0.68) return TUR.ahsap; if (d > 20 && d < 60 && l >= 0.66) return TUR.siva;
  return TUR.boya;
}
function kare(renk, tur) {
  const ad = renk + ':' + (tur ?? '');
  if (!renkler.has(ad)) {
    const i = renkler.size % (N * N), x = (i % N) * 2, y = Math.floor(i / N) * 2, t = tur ?? turBul(renk), [k, m] = TUR_OZ[t]; renkler.set(ad, i);
    pc.fillStyle = '#' + renk.toString(16).padStart(6, '0'); pc.fillRect(x, y, 2, 2); tc.fillStyle = `rgb(${(t === 8 ? TUR.metal : t) * 32},${k * 255},${m * 255})`; tc.fillRect(x, y, 2, 2); pd.needsUpdate = td.needsUpdate = true;
  }
  const i = renkler.get(ad); return [((i % N) + 0.5) / N, 1 - (Math.floor(i / N) + 0.5) / N];
}
export function boya(n, renk, tur) {
  const [u, v] = kare(renk, tur), a = new Float32Array(n.geometry.attributes.position.count * 2);
  for (let i = 0; i < a.length; i += 2) { a[i] = u; a[i + 1] = v; }
  n.geometry.setAttribute('uv', new THREE.BufferAttribute(a, 2)); return n;
}
/** Rengi k oranında (0.9-1.1) kademeli açar/koyultur */
export function ton(renk, k) { k = Math.round(k * 25) / 25; const f = s => Math.max(0, Math.min(255, Math.round(((renk >> s) & 255) * k))); return (f(16) << 16) | (f(8) << 8) | f(0); }
/** Kenarı pahlı renkli kutu; uzak mahallede pah kapatılır */
export const ayar = { pah: true };
export function K(r, x, y, z, gx, gy, gz) { const m = Math.min(gx, gy, gz); if (!ayar.pah || m < 0.045) return boya(kutu(P, x, y, z, gx, gy, gz), r); return boya(ag(pahGeo(gx, gy, gz), P, x, y, z), r); }
export const S = (r, ...a) => boya(silindir(P, ...a), r);
export const Y = (r, ...a) => boya(kure(P, ...a), r);
export const parlat = n => n; // parlaklık artık rengin türünden gelir
/** İki nokta arası çubuk */
export function cubuk(renk, a, b, r = 0.02, n = 6, r2 = r) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), f = B.clone().sub(A);
  const m = S(renk, 0, 0, 0, r2, r, f.length(), n); m.position.copy(A).addScaledVector(f, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), f.normalize()); return m;
}
export function ag(geo, m, x = 0, y = 0, z = 0) { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.castShadow = n.receiveShadow = true; return n; }
/** UV'yi dünya konumundan üretir (dönmemiş cisimler için); ol = dokunun metre karşılığı */
export function dunyaUv(n, ol) {
  if (n.geometry.index) n.geometry = n.geometry.toNonIndexed();
  const g = n.geometry, p = g.attributes.position, q = g.attributes.normal, a = new Float32Array(p.count * 2), o = n.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + o.x, y = p.getY(i) + o.y, z = p.getZ(i) + o.z, nx = Math.abs(q.getX(i)), ny = Math.abs(q.getY(i)), nz = Math.abs(q.getZ(i));
    const [u, v] = nx > ny && nx > nz ? [z, y] : ny > nz ? [x, z] : [x, y]; a[i * 2] = u / ol; a[i * 2 + 1] = v / ol;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(a, 2)); return n;
}
/** Uç koordinatlarıyla kutu; kaplama dünya konumundan gelir */
export const blok = (m, x0, x1, y0, y1, z0, z1) => ag(pahGeo(x1 - x0, y1 - y0, z1 - z0, 0.035), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);

/** Eğik çatı yüzü: A,B saçak uçları, C (B üstü), D (A üstü) mahya. Kalınlıklı. */
export function catiYuzu(m, A, B, C, D, ol = 1.6, kal = 0.08) {
  const v = [A, B, C, D].map(p => new THREE.Vector3(...p)), u = v[1].clone().sub(v[0]).normalize(), or = v[0].clone();
  const nor = u.clone().cross(v[3].clone().sub(v[0])).normalize(); const ters = nor.y < 0; if (ters) nor.negate();
  const uv = p => { const f = p.clone().sub(or), a = f.dot(u); return [a / ol, f.addScaledVector(u, -a).length() / ol]; };
  const ust = v.map(p => p.clone().addScaledVector(nor, kal)), pos = [], uvs = [];
  const uc = (a, b, c, ua, ub, uc2) => { for (const [p, q] of [[a, ua], [b, ub], [c, uc2]]) { pos.push(p.x, p.y, p.z); uvs.push(...q); } };
  const w = v.map(uv);
  const dort = (a, b, c, d, wa, wb, wc, wd, t) => t ? (uc(a, c, b, wa, wc, wb), uc(a, d, c, wa, wd, wc)) : (uc(a, b, c, wa, wb, wc), uc(a, c, d, wa, wc, wd));
  dort(...ust, ...w, ters); dort(...v, ...w, !ters);
  const ke = [w[0], w[1], [w[1][0], w[1][1] + 0.05], [w[0][0], w[0][1] + 0.05]];
  for (const [i, j] of [[0, 1], [1, 2], [3, 0]]) dort(v[i], v[j], ust[j], ust[i], ...ke, ters);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals();
  return ag(g, m);
}

/** Basık sivri kemer eğrisi: a yarı açıklık, h yükselme; soldan sağa noktalar */
export function kemerNokta(a, h, n = 7) {
  const c = 0.35 * a, R = a + c, b = Math.acos(c / R), s = h / Math.sqrt(R * R - c * c), p = [];
  for (let i = 0; i <= n; i++) { const t = b * i / n; p.push([-(-c + R * Math.cos(t)), R * Math.sin(t) * s]); }
  return [...p, ...p.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
}
/** Kemerli perde duvar; yerel x boyunca, z kalınlık ortası 0. y0 kemer başlangıcı, ust duvar tepesi */
export function kemerDuvar(m, renk, L, a, y0, h, ust, kal, renkA, renkB) {
  const g = new THREE.Group(), nk = kemerNokta(a, h), s = new THREE.Shape();
  s.moveTo(-L / 2, y0); s.lineTo(-L / 2, ust); s.lineTo(L / 2, ust); s.lineTo(L / 2, y0); for (const [x, y] of [...nk].reverse()) s.lineTo(x, y0 + y);
  const d = ag(new THREE.ExtrudeGeometry(s, { depth: kal, bevelEnabled: false }).translate(0, 0, -kal / 2), m); g.add(renk == null ? dunyaUv(d, 2.4) : boya(d, renk));
  const dis = kemerNokta(a + 0.2, h + 0.2);
  for (let i = 0; i < nk.length - 1; i++) {
    const t = new THREE.Shape(); t.moveTo(nk[i][0], y0 + nk[i][1] - 0.012); t.lineTo(dis[i][0], y0 + dis[i][1]); t.lineTo(dis[i + 1][0], y0 + dis[i + 1][1]); t.lineTo(nk[i + 1][0], y0 + nk[i + 1][1] - 0.012);
    g.add(boya(ag(new THREE.ExtrudeGeometry(t, { depth: kal + 0.05, bevelEnabled: false }).translate(0, 0, -kal / 2 - 0.025), P), i % 2 ? renkA : renkB));
  }
  return g;
}

/** Yaprak demeti kartları. kumeler: {x,y,z,rx,ry,rz,n,b(boy)} */
export function yaprakGeo(kumeler, renkler, rnd) {
  const pos = [], nor = [], uv = [], col = [], R = renkler.map(r => new THREE.Color(r)), yn = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Vector3(), f = new THREE.Vector3(), c = new THREE.Color();
  for (const k of kumeler) for (let i = 0; i < k.n; i++) {
    const h = 1 - 2 * (i + 0.5) / k.n, t = i * 2.39996 + rnd(), s = Math.sqrt(1 - h * h); yn.set(Math.cos(t) * s, h, Math.sin(t) * s);
    const r = 0.75 + rnd() * 0.32, m = [k.x + yn.x * k.rx * r, k.y + yn.y * k.ry * r, k.z + yn.z * k.rz * r], b = k.b * (0.75 + rnd() * 0.5) / 2;
    f.set(yn.x + (rnd() - 0.5) * 0.9, yn.y + (rnd() - 0.5) * 0.9 + 0.15, yn.z + (rnd() - 0.5) * 0.9).normalize();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), f); const w = rnd() * TAU; c.copy(R[Math.floor(rnd() * R.length)]).multiplyScalar(0.72 + 0.34 * (h * 0.5 + 0.5) + rnd() * 0.12);
    yn.y += 0.35; yn.normalize();
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      e.set((x * Math.cos(w) - y * Math.sin(w)) * b, (x * Math.sin(w) + y * Math.cos(w)) * b, 0).applyQuaternion(q);
      pos.push(m[0] + e.x, m[1] + e.y, m[2] + e.z); nor.push(yn.x, yn.y, yn.z); uv.push((x + 1) / 2, (y + 1) / 2); col.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry(); for (const [a, d, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(a, new THREE.Float32BufferAttribute(d, n)); return g;
}

// ---- dokular
const benek = (c, G, H, r, n, renk, b = 3) => { for (let i = 0; i < n; i++) { c.fillStyle = renk(r()); const s = 1 + r() * b; c.fillRect(r() * G, r() * H, s, s); } };

let _d;
export function malzemeler() {
  if (_d) return _d;
  const kilim = doku(512, 512, (c, G) => {
    c.fillStyle = '#a92f2a'; c.fillRect(0, 0, G, G);
    const bant = (y, h, a, b) => { c.fillStyle = a; c.fillRect(0, y, G, h); c.fillStyle = b; for (let x = 0; x < G; x += 32) { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + 16, y + 3); c.lineTo(x + 32, y + h); c.fill(); } };
    bant(0, 26, '#f0e2c0', '#22405f'); bant(486, 26, '#22405f', '#f0e2c0'); bant(46, 20, '#e0a43a', '#7c211f'); bant(446, 20, '#7c211f', '#e0a43a');
    const baklava = (x, y, R, renk) => { c.fillStyle = renk; const n = 7; for (let i = -n; i <= n; i++) { const w = (1 - Math.abs(i) / (n + 1)) * R; c.fillRect(x - w, y + i * R / n - R / n / 2, 2 * w, R / n + 1); } };
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const x = 85 + i * 171, y = 165 + j * 182; baklava(x, y, 84, '#22405f'); baklava(x, y, 66, '#f0e2c0'); baklava(x, y, 48, '#2f7f72'); baklava(x, y, 28, '#e0a43a'); baklava(x, y, 12, '#a92f2a'); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) baklava(i * 171, 74 + j * 182, 20, '#e0a43a');
    c.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < G; y += 4) c.fillRect(0, y, G, 1.5); c.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < G; x += 4) c.fillRect(x, 0, 1.5, G);
  });
  const su = doku(64, 256, (c, G, H) => { const r = rastgeleYap(9); c.fillStyle = 'rgba(190,226,240,.5)'; c.fillRect(0, 0, G, H); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.6})`; c.fillRect(r() * G, r() * H, 2 + r() * 5, 12 + r() * 50); } }, [1, 1]);
  const tabela = doku(1024, 192, (c, G, H) => {
    c.fillStyle = '#1f5f8f'; c.fillRect(0, 0, G, H); c.strokeStyle = '#f6e7b8'; c.lineWidth = 10; c.strokeRect(14, 14, G - 28, H - 28); c.fillStyle = '#fff4d2'; c.font = '900 128px "Arial Black",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '26px'; c.shadowColor = '#0d3350'; c.shadowOffsetX = 6; c.shadowOffsetY = 6; c.fillText('BAKKAL', G / 2 + 12, H / 2 + 6);
    c.shadowColor = 'transparent'; const r = rastgeleYap(2); benek(c, G, H, r, 260, v => v < 0.5 ? 'rgba(120,70,30,.35)' : 'rgba(255,255,255,.2)', 5);
  });
  return _d = {
    doseme: dosemeMal(), toprak: zeminMal(),
    tas: dunyaMal('duvar-tasi', { ol: 2.3, renk: [1.55, 1.52, 1.46], kir: [.7, 1, .5] }), moloz: dunyaMal('moloz-tas', { ol: 2.5, renk: [1.75, 1.72, 1.7], kir: [.7, 1, .4], doygun: .82 }),
    kiremit: dunyaMal('kiremit', { ol: 1.6, renk: [2.1, 1.85, 1.75], uvli: true, kir: [1, 0, 0], doygun: .84 }), kabuk: dunyaMal('cinar-kabugu', { ol: 1.5, renk: [3.6, 3.5, 3.1], kir: [1, .6, 0], normal: 1.3 }),
    yaprak: yaprakMal(), cali: yaprakMal({ salinim: .015 }), kilim: desenMal(kilim, { tur: TUR.kumas, kaba: .95, side: THREE.DoubleSide }), tabela: desenMal(tabela, { tur: TUR.ahsap, kaba: .55 }),
    su: new THREE.MeshStandardMaterial({ map: su, transparent: true, opacity: 0.8, roughness: 0.06, depthWrite: false, side: THREE.DoubleSide }), suDoku: su, yuzey: suMal(),
  };
}

/** Köşe renkli zemin ızgarası */
export function zemin(m, x0, x1, z0, z1, adim, renkF, payF) {
  const nx = Math.round((x1 - x0) / adim), nz = Math.round((z1 - z0) / adim), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  renklendir(g, renkF, payF); const n = new THREE.Mesh(g, m); n.receiveShadow = true; return n;
}
/** renkF: ton çarpanı, payF(x, z) -> [birinci, ikinci] katman payı */
export function renklendir(g, renkF, payF) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3), u = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = renkF(x, z); c.set([r.r, r.g, r.b], i * 3); u.set(payF(x, z), i * 2); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('pay', new THREE.BufferAttribute(u, 2));
}
