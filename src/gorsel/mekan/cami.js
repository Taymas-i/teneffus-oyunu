// Cami: dış kabuk, minare, son cemaat yeri. İç mekân cami-ic.js, dokular cami-doku.js.
// Ölçüler sim/harita.js ile birebir: iç x -7..7, z -24..-10.2; ön duvar z=-10; sütunlar z=-7.
import * as THREE from 'three';
import { ENGEL, CAMI_KAPI, CAMI_YUKSEK as H } from '../../sim/harita.js';
import { malzemeler, takim, zar, K, S, Y, yatay, kemer, kalip, uvOtur, uvOlcek, uvDunya } from './cami-doku.js';
import { icYap } from './cami-ic.js';
import { ruzgar, TUR } from './malzeme.js';

export const MZ = -17.1;       // kubbe merkezi z
export const KUBBE_R = 6;      // iç kubbe yarıçapı
const C = { mermer: 0xf4efe4, siva: 0xfbf5e8, turkuaz: 0x27a7a2, altin: 0xe0ac3e, koyu: 0x4a3524, ahsap: 0xa56a35, acik: 0xc58d50, dis: 0xd9c9a4 };
const yer = (x, y, z, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z);

/** Duvar: yerelde +Z içeriye bakar. pencere: {x, tur:'kemer'|'yuvarlak'} */
function duvar(T, M, { dis, ic, pencereler, kapi }, mat) {
  const delik = p => p.tur === 'yuvarlak' ? new THREE.Path().absarc(p.x, 4.98, .38, 0, Math.PI * 2) : kemer(new THREE.Path(), p.x, 1, 1.9, 3.35, .75);
  const govde = noktalar => { const s = new THREE.Shape(noktalar.map(n => new THREE.Vector2(...n))); for (const p of pencereler) s.holes.push(delik(p)); return s; };
  T.ekle(uvDunya(kalip(govde(dis), -.2, 0, 9).applyMatrix4(mat)), M.tas);
  T.r(kalip(govde(ic), 0, .2, 9), C.siva, true, mat);
  for (const p of pencereler) {
    const c = new THREE.Shape(); if (p.tur === 'yuvarlak') { c.absarc(p.x, 4.98, .5, 0, Math.PI * 2); } else kemer(c, p.x, 1.26, 1.78, 3.35, .9); c.holes.push(delik(p));
    T.r(kalip(c, -.26, .25, 9), C.mermer, true, mat);
    const s = new THREE.Shape(); if (p.tur === 'yuvarlak') s.absarc(p.x, 4.98, .38, 0, Math.PI * 2); else kemer(s, p.x, 1, 1.9, 3.35, .75);
    const g = uvOtur(new THREE.ShapeGeometry(s, 9)); if (p.tur === 'yuvarlak') { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .15 + u.getX(i) * .7, .325 + u.getY(i) * .35); }
    T.ekle(g, M.cam, true, mat).userData.cam = true;
    if (p.tur !== 'yuvarlak') T.r(K(p.x, 1.78, -.28, 1.4, .1, .16), C.mermer, true, mat);
  }
}

function alem(T, x, y, z, b) {
  T.r(S(x, y + b * .3, z, .025 * b, .05 * b, b * .7, 6), C.altin);
  for (const [h, r] of [[.12, .15], [.36, .11], [.54, .075]]) T.r(new THREE.SphereGeometry(r * b, 10, 7).translate(x, y + h * b, z), C.altin);
  T.r(new THREE.TorusGeometry(.13 * b, .028 * b, 5, 14, Math.PI * 1.55).rotateZ(Math.PI * .72).translate(x, y + b * .8, z), C.altin); // hilal
}
const kursunKubbe = (T, M, x, y, z, r, h, n = 28) => T.ekle(uvOlcek(Y(x, y, z, r, h, n, Math.max(6, Math.round(n / 3))), Math.round(r * 5.4), Math.max(1, Math.round(r))), M.kursun);

function minare(T, M, x, z) {
  const tas = g => T.ekle(uvDunya(g), M.tas), n = 14;
  tas(K(x, 2.75, z, 2.4, 5.5, 2.4)); T.r(K(x, 5.55, z, 2.56, .18, 2.56), C.mermer); T.r(K(x, .3, z, 2.52, .6, 2.52), C.dis);
  tas(new THREE.CylinderGeometry(.86, 1.62, 1.5, 4).rotateY(Math.PI / 4).translate(x, 6.35, z).toNonIndexed());
  tas(S(x, 10.3, z, .68, .78, 7, n)); T.r(S(x, 7.15, z, .86, .92, .22, n), C.mermer); T.r(S(x, 10.4, z, .76, .76, .14, n), C.turkuaz);
  for (let i = 0; i < 3; i++) T.r(S(x, 13.55 + i * .22, z, .92 + i * .2, .76 + i * .2, .22, n), i % 2 ? C.dis : C.mermer); // şerefe altı
  T.r(S(x, 14.25, z, 1.36, 1.36, .12, n), C.mermer);
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2; T.r(K(0, 0, 0, .5, .62, .05), i % 2 ? C.mermer : C.siva, true, yer(x + Math.sin(a) * 1.26, 14.6, z + Math.cos(a) * 1.26, a)); }
  T.r(S(x, 14.95, z, 1.34, 1.34, .08, n), C.mermer);
  tas(S(x, 15.3, z, .56, .6, 2.1, n)); T.r(K(x, 14.95, z + .57, .42, 1.2, .08), C.koyu); T.r(S(x, 16.4, z, .74, .62, .2, n), C.mermer); T.r(S(x, 16.0, z, .6, .6, .12, n), C.turkuaz);
  T.ekle(uvOlcek(S(x, 17.6, z, .02, .74, 2.2, n), 8, 2), M.kursun); alem(T, x, 18.65, z, .95);
}

function govde(T, M) {
  const p = (xs, tur) => xs.map(x => ({ x, tur })), yan = [-4.6, -1.5, 1.6, 4.7], dort = (a, b, h) => [[a, 0], [b, 0], [b, h], [a, h]];
  duvar(T, M, { dis: dort(-7.4, 7.4, H), ic: dort(-7.2, 7.2, H), pencereler: [...p([-5.7, -2.5, 2.5, 5.7]), ...p([-2.6, 0, 2.6], 'yuvarlak')] }, yer(0, 0, -24.2));
  for (const s of [-1, 1]) // yan duvarlar: yerel x, dünya z'ye döner
    duvar(T, M, { dis: dort(-7.1, 7.1, H), ic: s < 0 ? dort(-6.9, 6.9, H) : dort(-6.9, 6.9, H), pencereler: [...p(yan.map(v => v * s)), ...p([-2.6, 0, 2.6], 'yuvarlak')] }, yer(s * 7.2, 0, MZ, -s * Math.PI / 2));
  // ön duvar (kapılı)
  const w = CAMI_KAPI, kapi = ust => { const s = ust; s.push([w, 0], [w, 2.45], [w * .62, 2.7], [0, 2.8], [-w * .62, 2.7], [-w, 2.45], [-w, 0]); return s; };
  duvar(T, M, { dis: kapi([[-9.4, 0], [-9.4, 4.5], [-7.4, 4.5], [-7.4, H], [7.4, H], [7.4, 4.5], [9.4, 4.5], [9.4, 0]]), ic: kapi([[-7.2, 0], [-7.2, H], [7.2, H], [7.2, 0]]), pencereler: [...p([-5.7, 5.7]), ...p([-2.6, 0, 2.6], 'yuvarlak')] }, yer(0, 0, -10, Math.PI));
  for (const s of [-1, 1]) T.ekle(uvDunya(K(s * 8.3, 2.25, -10.1, 2.2, 4.5, .2)), M.tas);
  // kapı söveleri: mermer çerçeve + turkuaz şerit
  const cer = (a, b, h, z0, z1, renk) => { const s = new THREE.Shape(); s.moveTo(-b, 0); s.lineTo(-b, h); s.lineTo(b, h); s.lineTo(b, 0); s.lineTo(a, 0); s.lineTo(a, 2.45); s.lineTo(a * .62, 2.7); s.lineTo(0, 2.8); s.lineTo(-a * .62, 2.7); s.lineTo(-a, 2.45); s.lineTo(-a, 0); s.closePath(); T.r(kalip(s, z0, z1), renk); };
  cer(w, 1.62, 3.2, -9.82, -9.68, C.mermer); T.r(K(0, 3.28, -9.72, 3.5, .16, .26), C.mermer); T.r(K(0, 3.05, -9.66, 2.9, .09, .04), C.turkuaz); T.r(K(0, 0, -10, w * 2, .012, .42), C.mermer, false);
  T.ekle(new THREE.CircleGeometry(.42, 28).translate(0, 3.85, -9.785), M.madalyon, false);
  // subasman ve saçak (dış)
  for (const s of [-1, 1]) { T.r(K(s * 7.43, .28, -17.2, .1, .56, 14.5), C.dis); }
  T.r(K(0, .28, -24.43, 14.9, .56, .1), C.dis);
  T.r(K(0, H + .12, -24.45, 15.2, .24, .3), C.mermer); T.r(K(0, H + .12, -9.75, 15.2, .24, .3), C.mermer);
  for (const s of [-1, 1]) T.r(K(s * 7.45, H + .12, MZ, .3, .24, 14.4), C.mermer);
  // çatı döşemesi (kubbe deliği açık) ve sekizgen kasnak
  const cati = new THREE.Shape([[-7.5, -7.4], [7.5, -7.4], [7.5, 7.4], [-7.5, 7.4]].map(n => new THREE.Vector2(...n))); cati.holes.push(new THREE.Path().absarc(0, 0, KUBBE_R + .02, 0, Math.PI * 2));
  T.ekle(uvDunya(kalip(cati, 0, .28, 24).rotateX(-Math.PI / 2).translate(0, H + .1, MZ)), M.kursun);
  T.ekle(uvDunya(new THREE.CylinderGeometry(6.85, 6.85, 1, 8, 1, true).rotateY(Math.PI / 8).translate(0, H + .85, MZ).toNonIndexed()), M.tas);
  const sekiz = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2; sekiz[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 7.05, Math.sin(a) * 7.05); } sekiz.closePath(); sekiz.holes.push(new THREE.Path().absarc(0, 0, 6.2, 0, Math.PI * 2));
  T.r(kalip(sekiz, 0, .2, 20).rotateX(-Math.PI / 2).translate(0, H + 1.32, MZ), C.mermer); // ortası açık: içeriden kubbe görünür
  for (let i = 0; i < 8; i++) for (const k of [-1, 1]) { // kasnak pencereleri
    const m = yer(0, 0, MZ, i * Math.PI / 4), s = new THREE.Shape(), c = new THREE.Shape(); kemer(s, k * 1.25, .5, H + .5, H + .88, .28); kemer(c, k * 1.25, .7, H + .42, H + .88, .38); 
    T.ekle(uvOtur(new THREE.ShapeGeometry(s, 5)).translate(0, 0, 6.375), M.cam, false, m); T.r(new THREE.ShapeGeometry(c, 5).translate(0, 0, 6.35), C.mermer, false, m);
  }
  kursunKubbe(T, M, 0, H + 1.5, MZ, 6.45, 4.3, 48); alem(T, 0, H + 5.75, MZ, 1.7);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { // köşe kulecikleri
    const x = sx * 6.65, z = MZ + sz * 6.55; T.ekle(uvDunya(S(x, H + 1, z, .5, .56, 1.3, 8).toNonIndexed()), M.tas); T.r(S(x, H + 1.68, z, .64, .54, .14, 8), C.mermer); kursunKubbe(T, M, x, H + 1.74, z, .56, .66, 14); alem(T, x, H + 2.36, z, .55);
  }
}

const AYAK = [0xe23d3d, 0x2b6cb0, 0xf4a21d, 0x3aa76d, 0x7b4fc9, 0xe76f9b, 0x2a9d8f, 0x3a3f4a, 0xffffff, 0x8a5a33, 0x58b4e0, 0xffd166];
/** Tek ayakkabı; burun -Z'ye bakar */
function ayakkabiYap(T, z, m, renk, tur) {
  m.scale(new THREE.Vector3(1.22, 1.22, 1.22));
  const taban = renk2 => T.r(S(0, .012, 0, .05, .05, .026, 10).scale(1, 1, 2.3), renk2, false, m);
  if (tur < .55) { taban(renk); T.r(new THREE.TorusGeometry(.047, .016, 4, 7, Math.PI).scale(1, .95, 2.6).translate(0, .02, -.03), z > .5 ? 0xffffff : 0x2f3540, false, m); } // terlik
  else { taban(0xf6f3ea); T.r(Y(0, .02, -.03, .05, .06, 8, 3).scale(1, 1, 1.7), renk, false, m); T.r(S(0, .055, .045, .042, .047, .075, 8).scale(1, 1, 1.4), renk, false, m); T.r(S(0, .094, .045, .03, .03, .004, 8).scale(1, 1, 1.4), 0x2b2320, false, m); T.r(K(0, .078, -.03, .05, .012, .05), 0xffffff, false, m); }
}

function cemaat(T, M) {
  const z = zar(42), sec = a => a[Math.floor(z() * a.length)];
  T.ekle(uvDunya(yatay(-9, 9, -10, -7, 0)), M.zemin, false);
  for (const s of [-1, 1]) T.ekle(uvDunya(K(s * 9.2, 2.25, -8.395, .42, 4.5, 3.19)), M.tas); // yan duvar, avlu duvarından 1 cm taşar
  // sütunlar ve sivri kemerler
  const X = ENGEL.filter(e => e.ad === 'sutun' && e.z === -7).map(e => e.x).sort((a, b) => a - b);
  for (const x of X) {
    T.r(K(x, .1, -7, .56, .2, .56), C.dis); T.r(S(x, .25, -7, .22, .26, .1, 14), C.mermer); T.r(S(x, 1.35, -7, .18, .21, 2.2, 14), 0xe9e2d6); T.r(S(x, .34, -7, .225, .225, .05, 14), C.altin); T.r(S(x, 2.42, -7, .205, .205, .05, 14), C.altin);
    T.r(new THREE.CylinderGeometry(.36, .25, .26, 4).rotateY(Math.PI / 4).translate(x, 2.56, -7).toNonIndexed(), C.mermer); T.r(K(x, 2.72, -7, .54, .08, .46), C.mermer);
  }
  const s = new THREE.Shape(); s.moveTo(-9, 4.5); s.lineTo(-9, 2.76); const uc = [-9.27, ...X, 9.27], taslar = [];
  for (let i = 0; i < uc.length - 1; i++) { const a = uc[i] + .27, b = uc[i + 1] - .27, o = (a + b) / 2, h = Math.min(1.28, (b - a) * .46); s.lineTo(a, 2.76); s.quadraticCurveTo(a, 2.76 + h * .68, o, 2.76 + h); s.quadraticCurveTo(b, 2.76 + h * .68, b, 2.76); taslar.push([a, b, o, h]); }
  s.lineTo(9, 4.5); s.closePath(); T.ekle(uvDunya(kalip(s, -7.2, -6.8, 8)), M.tas);
  for (const [a, b, o, h] of taslar) { // kemer yüzü: kırmızı-beyaz almaşık taşlar
    const n = b - a > 2 ? 14 : 8, q = (t, d) => { const u = t < .5 ? t * 2 : (1 - t) * 2, x0 = a - d, xh = (1 - u) ** 2 * x0 + 2 * u * (1 - u) * x0 + u * u * o, y = 2.76 + 2 * u * (1 - u) * (h + d) * .68 + u * u * (h + d); return [t < .5 ? xh : 2 * o - xh, y]; };
    for (let i = 0; i < n; i++) { const p = new THREE.Shape([q(i / n, 0), q((i + 1) / n, 0), q((i + 1) / n, .2), q(i / n, .2)].map(v => new THREE.Vector2(...v))); T.r(kalip(p, -6.82, -6.76), i % 2 ? C.mermer : 0xc9694f, false); }
  }
  for (const x of X) T.ekle(new THREE.CircleGeometry(.24, 20).translate(x, 3.75, -6.785), M.madalyon, false);
  // tavan, saçak, kubbecikler
  T.r(K(0, 4.46, -8.4, 18, .08, 2.8), C.siva); T.ekle(uvDunya(K(0, 4.6, -8.27, 19.1, .2, 3.06)), M.kursun); T.r(K(0, 4.55, -6.68, 19.2, .22, .2), C.mermer); T.r(K(0, 4.36, -6.78, 18.2, .09, .05), C.turkuaz, false);
  const goz = X.slice(1).map((x, i) => (x + X[i]) / 2);
  for (const x of goz) {
    const r = x === 0 ? 1.3 : 1.08; T.ekle(uvDunya(S(x, 4.85, -8.3, r + .08, r + .1, .34, 16)), M.tas); kursunKubbe(T, M, x, 5.02, -8.3, r, r * .72, 20); alem(T, x, 5.0 + r * .72, -8.3, .5);
    T.ekle(new THREE.CircleGeometry(r * .78, 32).rotateX(Math.PI / 2).translate(x, 4.41, -8.4), M.madalyon, false);
    T.r(S(x, 4.05, -8.4, .012, .012, .7, 5), C.koyu, false); T.r(S(x, 3.72, -8.4, .05, .15, .1, 6), C.altin, false); T.ekle(S(x, 3.57, -8.4, .13, .09, .22, 6), M.lamba, false); // fener
  }
  // ayakkabılıklar (raflar ahşap, ayakkabılar boyalı/plastik)
  const ayakkabi = (...a) => { a[0].tur = TUR.boya; ayakkabiYap(...a); a[0].tur = null; };
  for (const e of ENGEL.filter(e => e.ad === 'ayakkabilik')) {
    const o = (e.x0 + e.x1) / 2, g = e.x1 - e.x0, zo = (e.z0 + e.z1) / 2, dr = e.z1 - e.z0;
    for (let i = 0; i < 4; i++) T.r(K(o, .06 + i * .39, zo, g, .04, dr), C.acik);
    for (let i = 0; i <= 3; i++) T.r(K(e.x0 + .02 + i * (g - .04) / 3, .62, zo, .04, 1.24, dr - .01), C.ahsap); T.r(K(o, .62, e.z0 + .01, g - .02, 1.2, .02), 0x8a5a2f);
    for (let i = 0; i < 4; i++) for (let x = e.x0 + .2; x < e.x1 - .12; x += .27 + z() * .06) {
      if (z() < (i === 3 ? .5 : .1)) continue; const r = sec(AYAK), t = z(), v = z(), d = (z() - .5) * .3, y = .085 + i * .39; if (i < 3 && Math.abs(((x - e.x0) / (g / 3) + .5) % 1 - .5) < .12) continue;
      const kay = z() < .2; ayakkabi(T, v, yer(x - .066, y, zo + .06, d), r, t); if (!kay) ayakkabi(T, v, yer(x + .066, y, zo + .06 + (z() - .5) * .05, d * .5 - .05), r, t);
    }
    for (let i = 0; i < 6; i++) { // aceleyle çıkarılmış olanlar yerde
      const x = e.x0 + .3 + i * .52, r = sec(AYAK), t = z(), v = z(), zz = -9.02 + z() * .3, d = z() * 6; ayakkabi(T, v, yer(x, .002, zz, d), r, t); if (i !== 2) ayakkabi(T, v, yer(x + .14 + z() * .08, .002, zz + (z() - .3) * .16, d + z() * 1.4 - .7), r, t);
    }
    // askılık
    const ax = Math.sign(o) * 3.7; T.r(K(ax, 2.12, -9.77, 2, .16, .05), C.ahsap); T.r(K(ax, 2.23, -9.72, 2.06, .04, .16), C.acik);
    T.tur = TUR.kumas; for (let i = 0; i < 6; i++) {
      const x = ax - .83 + i * .333, rr = sec(AYAK.slice(0, 7)); T.r(K(x, 2.09, -9.7, .025, .025, .1), C.altin, false);
      if (i % 3 === 0) { T.r(new THREE.CapsuleGeometry(.13, .14, 3, 8).scale(1, 1, .6).translate(x, 1.8, -9.66), rr); T.r(K(x, 1.74, -9.575, .17, .13, .03), 0xf6e3b0, false); T.r(new THREE.TorusGeometry(.045, .012, 4, 8).translate(x, 2.03, -9.67), rr, false); } // çanta
      else if (i % 3 === 1) { const y = new THREE.Shape([[-.05, 0], [-.13, -.04], [-.12, -.14], [-.14, -.44], [.14, -.44], [.12, -.14], [.13, -.04], [.05, 0], [0, -.09]].map(n => new THREE.Vector2(...n))); T.r(kalip(y, 0, .05).translate(x, 2.08, -9.74), rr); } // yelek
      else if (z() < .8) T.r(Y(x, 1.98, -9.68, .085, .09, 12, 4), sec([0xffffff, 0xffd166, 0x3d8b4f, 0x4b5fc4]), false); // takke
    }
    T.tur = null;
  }
}

export function camiYap() {
  const M = malzemeler(), T = takim(); govde(T, M); minare(T, M, 8.6, -23.25); cemaat(T, M); const ic = icYap(T, M, { yer, C, MZ, R: KUBBE_R });
  const grup = T.bitir(); grup.name = 'cami'; grup.userData.pisir = true; for (const n of grup.children) if (n.material === M.leke || n.material === M.golge) n.receiveShadow = false;
  grup.add(...ic.ekler); for (const n of grup.children) if ([M.leke, M.golge, M.cam].includes(n.material)) n.userData.pisme = false; // ışık pişirmede cam ve lekeler ışığı kesmez
  return { grup, guncelle(dt, t) { ruzgar.value = t; ic.guncelle(dt, t); } };
}
