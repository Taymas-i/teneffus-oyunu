// Parçaları tek iskeletli gövdeye çevirir: bölge renkleri + kapanma gölgesi köşe rengine işlenir.
import * as THREE from 'three';
import { ATA, KEMIK, NO, RIG, bagAci, bagPoz } from './rig.js';
import { BOLGE } from './bolge.js';
import { PARCA } from './yukle.js';

export const karis = (a, b, t) => a + (b - a) * t;
export const sinirla = (v, a, b) => Math.min(b, Math.max(a, v));
export const yumusak = (a, b, v) => { const t = sinirla((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** İki rengi karıştırır (0 = a, 1 = b) */
export const ton = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const bellek = new Map();
export function onbellek(ad, yap) { if (!bellek.has(ad)) bellek.set(ad, yap()); return bellek.get(ad); }

// ---------- dokular: ince dokuma (kabartma + hafif melanj) ----------
let dokuma = null;
function dokumaYap() {
  if (dokuma) return dokuma;
  const n = 128, ip = 16, H = new Float32Array(n * n), R = new Uint8Array(n * n * 4), N = new Uint8Array(n * n * 4); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, cz = Array.from({ length: ip * 2 }, () => r());
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * ip, v = y / n * ip, i = Math.floor(u), j = Math.floor(v), ust = (i + j) % 2, a = Math.sin((u - i) * Math.PI), b = Math.sin((v - j) * Math.PI); H[y * n + x] = ust ? a * (0.6 + 0.4 * b) : b * (0.6 + 0.4 * a) * 0.94; const k = (0.95 + 0.05 * H[y * n + x]) * (0.955 + 0.045 * cz[ust ? i : ip + j]) * (0.985 + r() * 0.015); R.set([k * 255, k * 255, k * 255, 255], (y * n + x) * 4); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const h = (a, b) => H[(b + n) % n * n + (a + n) % n], dx = (h(x - 1, y) - h(x + 1, y)) * 0.9, dy = (h(x, y - 1) - h(x, y + 1)) * 0.9, l = Math.hypot(dx, dy, 1); N.set([(dx / l * .5 + .5) * 255, (dy / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], (y * n + x) * 4); }
  const t = (d, renk) => { const q = new THREE.DataTexture(d, n, n); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.magFilter = THREE.LinearFilter; q.minFilter = THREE.LinearMipmapLinearFilter; q.generateMipmaps = true; q.anisotropy = 4; if (renk) q.colorSpace = THREE.SRGBColorSpace; q.needsUpdate = true; return q; };
  return dokuma = { renk: t(R, true), kabart: t(N) };
}
export const kumasMal = () => onbellek('m:kumas', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, map: dokumaYap().renk, normalMap: dokumaYap().kabart, normalScale: new THREE.Vector2(0.28, 0.28) }));
export const tenMal = () => onbellek('m:ten', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }));
export const yuzMal = () => onbellek('m:yuz', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }));
export const plastikMal = () => onbellek('m:plastik', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }));

// ---------- geometri ----------
const c1 = new THREE.Color(), c2 = new THREE.Color(), koyuTen = new THREE.Color(0.6, 0.36, 0.28), koyuK = new THREE.Color(0.36, 0.34, 0.42);
/** renk: {bölge: [taban, ton]}. Gölgelenen yer kararmak yerine sıcak koyuya kayar. */
export function parcaGeo(liste, renk, sabitKemik) {
  let nv = 0, ni = 0; for (const p of liste) { nv += p.nv; ni += p.ni; }
  const g = new THREE.BufferGeometry(), pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4), col = new Float32Array(nv * 3), ix = new Uint16Array(ni); let o = 0, q = 0;
  for (const p of liste) {
    pos.set(p.pos, o * 3); nor.set(p.nor, o * 3); uv.set(p.uv, o * 2); si.set(p.si, o * 4); sw.set(p.sw, o * 4);
    for (let i = 0; i < p.nv; i++) { const b = BOLGE[p.bo[i]], r = renk[b] || [0xff00ff, 0xff00ff], a = p.ao[i] / 255, cilt = b === 'ten' || b === 'kapak', k = 1 - Math.min(1, (1 - a) * (cilt ? .95 : 1.25)), g = cilt ? koyuTen : koyuK; c1.set(r[0]).lerp(c2.set(r[1] ?? r[0]), p.to[i] / 255); const t = 0.3 + 0.7 * k; col[(o + i) * 3] = c1.r * karis(g.r * .75, 1, t); col[(o + i) * 3 + 1] = c1.g * karis(g.g * .75, 1, t); col[(o + i) * 3 + 2] = c1.b * karis(g.b * .75, 1, t); }
    for (let i = 0; i < p.ni; i++) ix[q + i] = p.ix[i] + o; o += p.nv; q += p.ni;
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (!sabitKemik) { g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); }
  g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
export const parca = ad => { const p = PARCA[ad]; if (!p) throw new Error('Karakter parçası yok: ' + ad); return p; };

// ---------- iskelet ----------
const ters = {};
function terslikler(ad) { return ters[ad] ||= (() => { const P = bagPoz(RIG[ad]); return KEMIK.map((k, i) => { const y = k.endsWith('R') ? -1 : 1; return new THREE.Matrix4().makeRotationZ(bagAci(k)).setPosition(...P[i]).invert(); }); })(); }
export function iskeletYap(rigAd) {
  const R = RIG[rigAd], kemik = KEMIK.map((k, i) => { const b = new THREE.Bone(); b.name = k; b.position.set(...R.yerel[i]); return b; });
  kemik.forEach((b, i) => { if (ATA[i] >= 0) kemik[ATA[i]].add(b); }); return { kemik, iskelet: new THREE.Skeleton(kemik, terslikler(rigAd)), R };
}
const birim = new THREE.Matrix4();
export function deriliMesh(geo, mal, sk) { const m = new THREE.SkinnedMesh(geo, mal); m.castShadow = m.receiveShadow = true; m.bind(sk, birim); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .75, 0), 1.35); return m; }
/** Baş kemiğine katı bağlı parça: köşeler model uzayından baş uzayına */
export function basaTasi(geo, R) { const b = R.poz[NO.bas]; geo.translate(-b[0], -b[1], -b[2]); return geo; }
