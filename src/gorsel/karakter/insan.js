// Karakterlerin ortak altyapısı: köşe renkli geometri yardımcıları ve kod ile oynayan iki ayaklı iskelet.
// İskelet +Z'ye bakar. Sol taraf +X (i=0, s=+1), sağ taraf -X (i=1, s=-1).
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from '../../../lib/BufferGeometryUtils.js';

export const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 });
export const MATCIFT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide });
export const MATPARLAK = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12 });

// ---------- geometri ----------
const bellek = new Map();
export function onbellek(ad, yap) { if (!bellek.has(ad)) bellek.set(ad, yap()); return bellek.get(ad); }
export const karis = (a, b, t) => a + (b - a) * t;
export const sinirla = (v, a, b) => Math.min(b, Math.max(a, v));
export const yumusak = (a, b, v) => { const t = sinirla((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** İki rengi karıştırır (t=0 a, t=1 b), sayı döner */
export function ton(a, b, t) { return new THREE.Color(a).lerp(new THREE.Color(b), t).getHex(); }

/** Geometriyi boyar; renk sayı ya da (ucgenNo, x, y, z) => sayı. İndekssiz döner. */
export function boya(geo, renk) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv');
  const p = g.attributes.position, d = new Float32Array(p.count * 3), c = new THREE.Color(), f = typeof renk === 'function';
  if (!f) c.set(renk);
  for (let i = 0; i < p.count; i += 3) {
    if (f) c.set(renk(i / 3, (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3));
    for (let k = 0; k < 3; k++) c.toArray(d, (i + k) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(d, 3)); return g;
}
export const birlestir = parcalar => mergeGeometries(parcalar);
export function koy(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  return g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
}
export const elips = (rx, ry, rz, n = 12, m = 8) => new THREE.SphereGeometry(1, n, m).scale(rx, ry, rz);
/** +Z'ye bakan yarım elips (arkası boş) */
export const kubbe = (rx, ry, rz, n = 12, m = 3) => new THREE.SphereGeometry(1, n, m, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(rx, ry, rz);
/** profil: [[yarıçap, y], ...] aşağıdan yukarı. bas: açının başlangıcı (0 = +Z) */
export const torna = (profil, n = 16, sz = 1, bas = 0, uzun = Math.PI * 2) =>
  new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), n, bas, uzun).scale(1, 1, sz);
/** Orijinden aşağı h kadar uzanan, iki ucu yuvarlak uzuv */
export function uzuv(rUst, rAlt, h, n = 10, orta = 0) {
  const p = []; for (let i = 0; i <= 2; i++) { const a = i / 2 * Math.PI / 2; p.push([rAlt * Math.sin(a), -h - rAlt * Math.cos(a)]); }
  if (orta) p.push([orta, -h * 0.55]);
  for (let i = 0; i <= 2; i++) { const a = i / 2 * Math.PI / 2; p.push([rUst * Math.cos(a), rUst * Math.sin(a)]); }
  return torna(p, n);
}
/** (u,v) 0..1 yüzeyi */
export function yuzey(nu, nv, f) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i) + 0.5, p.getY(i) + 0.5));
  g.computeVertexNormals(); return g;
}
/** Kafa elipsi E={rx,ry,rz} üstünde yöne göre şişen kabuk: saç, örtü, sakal. f(x,y,z birim yön) => çarpan */
export function kabuk(E, n, m, f) {
  let g = new THREE.SphereGeometry(1, n, m); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = f(x, y, z); p.setXYZ(i, x * E.rx * k, y * E.ry * k, z * E.rz * k); }
  g.computeVertexNormals(); return g;
}
/** Düz (xy) geometriyi yüzün üstüne yapıştırır */
export function yapistir(g, E, x, y, pay = 0.004) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) + x, b = p.getY(i) + y, k = 1 - (a / E.rx) ** 2 - (b / E.ry) ** 2;
    p.setXYZ(i, a, b, p.getZ(i) + E.rz * Math.sqrt(Math.max(0, k)) + pay);
  }
  return g;
}
/** Göz çifti; orijin göz hizası. Döner {geo, y}. */
export function gozler(E, { x = 0.075, y = 0.0, en = 0.034, boy = 0.046, renk = 0x3b2314 } = {}) {
  const l = [];
  for (const s of [1, -1]) {
    const aci = Math.asin(s * x / E.rx), z = E.rz * Math.cos(aci);
    const kat = (g, r) => { l.push(koy(boya(g, r), s * x, 0, z, 0, aci * 0.85, 0)); };
    kat(koy(kubbe(en, boy, 0.012, 14, 3), 0, 0, 0), 0xffffff);
    kat(koy(kubbe(en * 0.76, boy * 0.8, 0.010, 12, 3), -s * en * 0.12, -boy * 0.06, 0.006), renk);
    kat(koy(kubbe(en * 0.42, boy * 0.46, 0.008, 10, 2), -s * en * 0.12, -boy * 0.08, 0.011), 0x0c0806);
    kat(koy(kubbe(en * 0.24, boy * 0.22, 0.006, 8, 2), en * 0.2, boy * 0.32, 0.0155), 0xffffff);
    kat(koy(kubbe(en * 0.12, boy * 0.1, 0.005, 6, 2), -en * 0.3, -boy * 0.4, 0.015), 0xffffff);
  }
  return { geo: birlestir(l), y };
}
export function agizGeo(E, y, en = 0.04, pay = 0.005) {
  const yari = (r, ic) => { const g = new THREE.CircleGeometry(r, 12, Math.PI, Math.PI); if (ic) g.scale(1, 0.5, 1).translate(0, -r * 0.75, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (p.getX(i) / en) ** 2 * en * 0.5); return g; };
  const a = boya(yapistir(yari(en), E, 0, y, pay), 0x7a2a26), b = boya(yapistir(yari(en * 0.6, 1), E, 0, y, pay + 0.002), 0xe2817c);
  return birlestir([a, b]).translate(0, -y, 0);
}
export function kasGeo(E, y, renk, { x = 0.078, en = 0.036, kalin = 0.008, egim = 0.12 } = {}) {
  return birlestir([1, -1].map(s => boya(yapistir(koy(elips(en, kalin, 0.006, 8, 6), 0, 0, 0, 0, 0, -s * egim), E, s * x, y, 0.004), renk)));
}
export function gozlukGeo(E, y, renk, r = 0.05, x = 0.075) {
  const l = [], z = E.rz * Math.sqrt(1 - (x / E.rx) ** 2) + 0.02;
  for (const s of [1, -1]) {
    l.push(koy(new THREE.TorusGeometry(r, 0.0055, 5, 18), s * x, y, z, 0, s * 0.18, 0));
    const x1 = x + r * 0.95, a = new THREE.Vector3(s * x1, y + 0.008, z - 0.012), b = new THREE.Vector3(s * (E.rx + 0.006), y + 0.012, 0.0), d = b.clone().sub(a);
    const c = new THREE.CylinderGeometry(0.005, 0.005, d.length(), 5); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    l.push(c.translate(...a.add(b).multiplyScalar(0.5).toArray()));
  }
  l.push(koy(new THREE.CylinderGeometry(0.005, 0.005, 2 * (x - r) + 0.01, 5), 0, y + 0.008, z + 0.006, 0, 0, Math.PI / 2));
  return birlestir(l.map(g => boya(g, renk)));
}

/** Etek: adım atınca alt ucu öne arkaya açılan biçim (morph). ust: belin y'si, boy: uzunluk */
export function etekAcilir(g, ust, boy, z = 0.8, x = 0.14) {
  const p = g.attributes.position, a = p.array.slice();
  for (let i = 0; i < p.count; i++) { const t = sinirla((ust - p.getY(i)) / boy, 0, 1); a[i * 3] *= 1 + x * t; a[i * 3 + 2] *= 1 + z * t; }
  g.morphAttributes.position = [new THREE.BufferAttribute(a, 3)]; return g;
}

// ---------- hareket huyları ----------
// yuru/kos: bir döngüdeki yol (m), gen: bacak açısı, zip: zıplama, yalpa: gövde yatması, ac: bacak açıklığı,
// eg: öne eğilme, kol: kol salınımı, dir: dirsek bükümü (koşarken), yan: kolun yana açılması
export const HUY = {
  duz:   { yuru: 1.05, kos: 1.75, gen: 1.0,  zip: 0.07, yalpa: 0.03, ac: 0.0,  eg: 0.2,  kol: 0.95, dir: 1.55, yan: 0.02 },
  seke:  { yuru: 1.10, kos: 2.05, gen: 0.95, zip: 0.2,  yalpa: 0.05, ac: 0.02, eg: 0.04, kol: 1.35, dir: 0.45, yan: 0.09 },
  yalpa: { yuru: 1.00, kos: 1.70, gen: 0.9,  zip: 0.05, yalpa: 0.2,  ac: 0.13, eg: 0.08, kol: 0.55, dir: 0.75, yan: 0.14 },
  kucuk: { yuru: 0.70, kos: 1.02, gen: 0.58, zip: 0.025, yalpa: 0.03, ac: 0.0, eg: 0.32, kol: 0.28, dir: 2.1, yan: 0.0 },
};
export const HAREKETSIZ = new Set(['otur', 'nisan', 'say']);

const V = () => new THREE.Vector3(), T = V(), U = V(), P = V(), A = V(), B = V(), N = V(), Y = V(), Z = V(), M4 = new THREE.Matrix4();

/**
 * o.olcu: {L1,L2 bacak, ayak, taban (terlik kalınlığı), kalcaX, omuzX, omuzY, K1,K2 kol, boyun}
 * o.geo: {govde, uyluk, baldir, ayak, ustKol, onKol: geometri ya da [sol, sağ], kafa, goz, kas, agiz, etek?}
 * o.pozlar: {ad: (h, ins) => void} hedef duruşu değiştirir
 */
export class Insan {
  constructor(o) {
    Object.assign(this, { o, olcu: o.olcu, huy: HUY[o.kosu || 'duz'], t: (o.tohum || 0) * 1.7, faz: 0, hiz: 0, yon: 1, kirp: 1 + (o.tohum || 0) * 0.37 % 2, poz: 'normal', pozT: 0, p: null, sutT: 9 });
    const g = o.geo, L = this.olcu, G = (ata, x = 0, y = 0, z = 0) => { const n = new THREE.Group(); n.position.set(x, y, z); n.rotation.order = 'YXZ'; ata.add(n); return n; };
    const M = (ata, geo, mat = MAT) => { const n = new THREE.Mesh(geo, mat); n.castShadow = n.receiveShadow = true; ata.add(n); return n; };
    const taraf = (x, i) => Array.isArray(x) ? x[i] : x;
    this.mesh = M; this.grup = new THREE.Group(); this.ic = G(this.grup); this.ic.scale.setScalar(o.olcek || 1);
    this.kalca = G(this.ic); this.govde = G(this.kalca); M(this.govde, g.govde, MATCIFT);
    if (g.etek) { this.etek = M(this.kalca, g.etek, MATCIFT); }
    this.kafa = G(this.govde, 0, L.boyun, 0); M(this.kafa, g.kafa);
    this.goz = M(this.kafa, g.goz.geo, MATPARLAK); this.goz.position.y = g.goz.y; this.goz.castShadow = false;
    this.kas = M(this.kafa, g.kas); this.kas.castShadow = false;
    this.agiz = M(this.kafa, g.agiz.geo, MATCIFT); this.agiz.position.y = g.agiz.y; this.agiz.castShadow = false;
    this.kol = []; this.bacak = [];
    for (const [i, s] of [[0, 1], [1, -1]]) {
      const omuz = G(this.govde, s * L.omuzX, L.omuzY, 0), dirsek = G(omuz, 0, -L.K1, 0); M(omuz, taraf(g.ustKol, i)); M(dirsek, taraf(g.onKol, i)); this.kol.push({ omuz, dirsek, s });
      const uyluk = G(this.kalca, s * L.kalcaX, 0, 0), diz = G(uyluk, 0, -L.L1, 0), ayak = G(diz, 0, -L.L2, 0); M(uyluk, taraf(g.uyluk, i)); M(diz, taraf(g.baldir, i)); M(ayak, taraf(g.ayak, i)); this.bacak.push({ uyluk, diz, ayak, s });
    }
  }
  /** Ayakta duruş */
  normal() {
    const L = this.olcu, h = { kw: 0, ky: 0, kz: 0, gx: 0, gy: 0, gz: 0, hx: 0, hy: 0, hz: 0, kas: 0, ag: 0.5, gk: 1, ey: 1, ez: 1, cok: 0 };
    for (const i of [0, 1]) {
      const s = i ? -1 : 1;
      Object.assign(h, { ['bx' + i]: 0, ['by' + i]: s * 0.1, ['bz' + i]: s * 0.045, ['dx' + i]: 0.02, ['dy' + i]: 0, ['f' + i]: 0,
        ['ex' + i]: s * (L.omuzX + L.K1 * 0.32), ['ey' + i]: L.omuzY - (L.K1 + L.K2) * 0.94, ['ez' + i]: L.K1 * 0.2, ['px' + i]: s * 0.3, ['py' + i]: 0, ['pz' + i]: -1 });
    }
    return h;
  }
  guncelle(dt, c) {
    const L = this.olcu, H = this.huy, o = this.o; this.t += dt; const t = this.t;
    this.grup.position.set(c.x || 0, c.y || 0, c.z || 0); this.grup.rotation.y = c.yon || 0;
    // poz geçişi; şut kendiliğinden biter
    let poz = c.poz || 'normal';
    if (poz !== this.sonPoz) { if (poz === 'sut') this.sutT = 0; this.pozT = 0; this.sonPoz = poz; }
    this.pozT += dt; this.sutT += dt; if (poz === 'sut' && this.sutT > 0.36) poz = 'normal';
    this.poz = poz; const comel = !!c.comel && poz !== 'otur' && poz !== 'nisan';
    const h = this.normal(); if (comel) this.comelt(h); o.pozlar?.[poz]?.(h, this, t);
    const hizli = poz === 'sut' ? 38 : poz === 'sevin' ? 17 : 11, k = 1 - Math.exp(-dt * hizli);
    if (!this.p) this.p = h; else for (const a in h) this.p[a] += (h[a] - this.p[a]) * k;
    const q = { ...this.p };
    // hız
    const vx = c.vx || 0, vz = c.vz || 0, v = Math.hypot(vx, vz); this.hiz += (v - this.hiz) * (1 - Math.exp(-dt * 11));
    if (v > 0.2) this.yon = vx * Math.sin(c.yon || 0) + vz * Math.cos(c.yon || 0) < -0.1 * v ? -1 : 1;
    const olc = o.olcek || 1, hz = this.hiz, kos = yumusak(2.5, 4.4, hz), yur = yumusak(0.05, 1.3, hz);
    this.faz += this.yon * hz / (karis(H.yuru, H.kos, kos) * olc * (o.adimOlcek || 1)) * Math.PI * 2 * dt;
    if (hz < 0.05) this.faz = 0;
    const bw = this.bw = karis(this.bw ?? 0, HAREKETSIZ.has(poz) ? 0 : 1, 1 - Math.exp(-dt * 14)), kw = this.kw = karis(this.kw ?? 1, poz === 'normal' ? 1 : 0, 1 - Math.exp(-dt * 14));
    const W = yur * bw, KW = yur * kw * (1 - q.cok * 0.5), dusuk = 1 - q.cok * 0.68, S = o.genOlcek || 1;
    const gen = karis(0.48, 0.92, kos) * H.gen * W * dusuk * S; this.gen = gen;
    for (const i of [0, 1]) {
      const s = i ? -1 : 1, f = this.faz + (i ? Math.PI : 0), sn = Math.sin(f), cs = Math.cos(f);
      q['bx' + i] += -gen * sn - 0.12 * kos * W * (o.genOlcek ? 0 : 1);
      q['dx' + i] += (0.1 + karis(0.8, 1.55, kos) * H.gen * S * Math.max(0, cs) ** 1.3) * W * dusuk;
      q['bz' + i] += s * H.ac * W; q['by' + i] += s * H.ac * 1.6 * W;
      q['f' + i] += (0.55 * kos + 0.25) * Math.max(0, -Math.sin(f - 0.5)) * W * H.gen * S - 0.2 * Math.max(0, sn) * W;
      // kol: bacağın tersine
      const a = karis(0.42, 0.95, kos) * H.kol * sn * S - 0.1 * kos, e = karis(0.3, H.dir, kos) + 0.25 * Math.max(0, -sn), yan = s * (0.05 + H.yan * karis(0.5, 1, kos));
      const X = s * L.omuzX + yan * (L.K1 + L.K2) * 2 - (H.dir > 2 ? s * 0.05 * kos : 0), E1 = L.omuzY - L.K1 * Math.cos(a) - L.K2 * Math.cos(a - e), Z1 = -L.K1 * Math.sin(a) - L.K2 * Math.sin(a - e);
      const w = KW * (1 - q.cok * 0.4);
      q['ex' + i] = karis(q['ex' + i], X, w); q['ey' + i] = karis(q['ey' + i], E1, w); q['ez' + i] = karis(q['ez' + i], Z1, w);
      q['px' + i] = karis(q['px' + i], s * (0.25 + H.yan * 5), w); q['py' + i] = karis(q['py' + i], Math.sin(a), w); q['pz' + i] = karis(q['pz' + i], -Math.cos(a), w);
    }
    // gövde
    const sf = Math.sin(this.faz), nefes = Math.sin(t * 2.1);
    q.gx += H.eg * karis(0.25, 1, kos) * W; q.gy += sf * 0.13 * W * H.gen; q.gz += sf * H.yalpa * W; q.hx -= H.eg * 0.65 * kos * W; q.hz -= sf * H.yalpa * 0.55 * W; q.hy -= sf * 0.1 * W * H.gen;
    q.hx += nefes * 0.012; q.hy += Math.sin(t * 0.55 + (o.tohum || 0)) * 0.12 * (1 - yur) * (poz === 'normal' ? 1 : 0.2);
    // yere basma: en uzun bacağa göre kalça yüksekliği
    const taban = L.ayak + (this.ciplak ? 0 : L.taban || 0); let y = 0;
    for (const i of [0, 1]) y = Math.max(y, L.L1 * Math.cos(q['bx' + i]) * Math.cos(q['bz' + i]) + L.L2 * Math.cos(q['bx' + i] + q['dx' + i]) * Math.cos(q['bz' + i]));
    y += taban + H.zip * sf * sf * W * karis(0.35, 1, kos) * dusuk * (o.genOlcek ? 0.3 : 1);
    if (poz === 'sevin') this.zip = 0.17 * Math.abs(Math.sin(this.pozT * 5.6)); else this.zip = (this.zip || 0) * Math.exp(-dt * 14);
    y += this.zip;
    const kk = sinirla(c.kikir || 0, 0, 1), sars = Math.sin(t * 31) * kk;
    this.kalca.position.set(sf * H.yalpa * 0.16 * W, karis(y, q.ky, q.kw) - kk * 0.004, q.kz);
    this.govde.rotation.set(q.gx + kk * 0.09 + sars * 0.012, q.gy, q.gz + Math.sin(t * 15) * kk * 0.02); this.govde.scale.set(1, 1 + nefes * 0.006, 1 + nefes * 0.008);
    this.kafa.rotation.set(q.hx + kk * 0.1 + sars * 0.03, q.hy, q.hz);
    for (const { uyluk, diz, ayak, s } of this.bacak) {
      const i = s > 0 ? 0 : 1; uyluk.rotation.set(q['bx' + i], q['by' + i], q['bz' + i]); diz.rotation.set(q['dx' + i], q['dy' + i], 0);
      ayak.rotation.set(q['f' + i] - q['bx' + i] - q['dx' + i], 0, 0);
    }
    for (const kol of this.kol) { const i = kol.s > 0 ? 0 : 1; kol.omuz.position.y = L.omuzY + (sars * 0.5 + 0.5) * kk * 0.028; T.set(q['ex' + i], q['ey' + i], q['ez' + i]).sub(kol.omuz.position); P.set(q['px' + i], q['py' + i], q['pz' + i]); this.kolCoz(kol); }
    if (this.etek) { const e = o.etekAc ?? 0.6; const il = Math.max(0, -q.bx0, -q.bx1) * (1 - q.cok), ge = Math.max(0, q.bx0, q.bx1) * (1 - q.cok); this.etek.scale.set(1 + q.cok * 0.12, q.ey, q.ez); this.etek.morphTargetInfluences[0] = Math.min(1.45, (il + ge) * e); this.etek.rotation.set(q.gx * 0.25 - (il - ge) * 0.22, q.gy * 0.4, q.gz * 0.5); }
    // yüz
    this.kirp -= dt; if (this.kirp < -0.13) this.kirp = 1.6 + ((Math.sin(t * 91.7) + 1) * 1.7);
    const kapak = this.kirp < 0 ? Math.abs(this.kirp + 0.065) / 0.065 : 1;
    this.goz.scale.y = Math.max(0.07, Math.min(kapak, q.gk, 1 - kk * 0.6)); this.kas.position.y = q.kas + kk * 0.008;
    this.agiz.scale.y = c.konus ? 0.35 + 0.75 * Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3 + 1)) : karis(q.ag, 1, kk); this.agiz.scale.x = c.konus ? 0.85 : 1;
  }
  comelt(h) {
    const L = this.olcu;
    for (const i of [0, 1]) { const s = i ? -1 : 1; h['bx' + i] = -1.22; h['dx' + i] = 2.4; h['by' + i] = s * 0.42; h['bz' + i] = 0; h['f' + i] = 0.15; h['ex' + i] = s * L.omuzX * 0.85; h['ey' + i] = L.omuzY - L.K1 * 1.05; h['ez' + i] = L.K1 * 1.35; h['px' + i] = s; h['pz' + i] = -0.5; }
    h.gx = 0.5; h.hx = -0.36; h.kz = -0.06; h.cok = 1; h.ey = 0.6; h.ez = 1.04;
  }
  // İki kemikli kol çözümü: T = omuza göre el hedefi, P = dirseğin baktığı yön
  kolCoz({ omuz, dirsek }) {
    const { K1, K2 } = this.olcu, d = sinirla(T.length(), Math.abs(K1 - K2) + 0.03, (K1 + K2) * 0.998); U.copy(T).normalize();
    P.addScaledVector(U, -P.dot(U)); if (P.lengthSq() < 1e-6) P.set(0, 0, -1); P.normalize();
    const a = Math.acos(sinirla((K1 * K1 + d * d - K2 * K2) / (2 * K1 * d), -1, 1));
    A.copy(U).multiplyScalar(Math.cos(a)).addScaledVector(P, Math.sin(a)); B.copy(U).multiplyScalar(d).addScaledVector(A, -K1).normalize();
    N.crossVectors(U, P).normalize(); Y.copy(A).negate(); Z.crossVectors(N, Y); omuz.quaternion.setFromRotationMatrix(M4.makeBasis(N, Y, Z));
    dirsek.rotation.set(-Math.acos(sinirla(A.dot(B), -1, 1)), 0, 0);
  }
}
