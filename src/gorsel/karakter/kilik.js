// Değişen kılık parçaları: takke, yelek, terlik. Desenler tuvale çizilir; çocuğun üstünde ve yerde aynı parça kullanılır.
import * as THREE from 'three';
import { COCUKLAR } from '../../sozlesme.js';
import { RIG } from './rig.js';
import { kumasMal, onbellek, parca, parcaGeo, plastikMal, ton } from './model.js';
export { takkeYap, yelekYap, terlikYap } from './esya.js';

export const TERLIK_TABAN = 0.017;
const K2 = [0xb9c4cc, 0xe76f9b, 0xf4e3b0, 0xf2efe6, 0x8a7a5c, 0x4d8f86, 0xf4d8a0, 0x7b4fc9, 0xd9b26a, 0xffffff]; // takkenin ikinci rengi
const css = r => '#' + r.toString(16).padStart(6, '0');
function tuval(g, y, ciz) { const c = document.createElement('canvas'); c.width = g; c.height = y; ciz(c.getContext('2d'), g, y); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
const dokunus = (u, v) => onbellek('kabart' + u + ',' + v, () => { const t = kumasMal().normalMap.clone(); t.repeat.set(u, v); t.needsUpdate = true; return t; });

// ---------- başlık: 6 numara örgü takke, 1 ve 4 hasır şapka, diğerleri siperlikli kep ----------
const HASIR = { 1: 0xe58fb0, 4: 0x6b7a45 }; // kurdele rengi
export const baslikTuru = id => id === 6 ? 'takke' : HASIR[id] ? 'hasir' : 'kep';
/** Orijin alt orta, siperlik +Z */
export const takkeGeo = (id = 6) => id === 6 ? orguGeo() : onbellek('baslikGeo' + id, () => { const r = COCUKLAR[id].takke, h = HASIR[id]; return parcaGeo([parca(baslikTuru(id))], h ? { takke: [id === 4 ? 0xe6cf9a : 0xf0d489, 0xc49a56], kemer: [h] } : { takke: [r, ton(r, r === 0xffffff ? 0x3f7fd0 : 0x15101a, r === 0xffffff ? .9 : .32)], kemer: [r === 0xffffff || r === 0xf2efe6 ? COCUKLAR[id].yelek : 0xfaf4e6] }, true); });
export const takkeMal = id => id === 6 ? orguMal(6) : kumasMal();

/** Orijin alt orta; yarıçap ~0.14, yükseklik ~0.1. u çevre, v alttan tepeye */
export const orguGeo = () => onbellek('takkeGeo', () => {
  const pr = [[.127, .012], [.128, .002], [.133, 0], [.1355, .008], [.1355, .022], [.135, .038], [.1325, .054], [.126, .069], [.112, .0815], [.09, .0905], [.06, .096], [.03, .098], [.0, .0985]], g = new THREE.LatheGeometry(pr.map(p => new THREE.Vector2(...p)), 32), p = g.attributes.position, uv = g.attributes.uv, n = pr.length; let L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(pr[i][0] - pr[i - 1][0], pr[i][1] - pr[i - 1][1]));
  const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const j = i % n; uv.setY(i, Math.max(0, (L[j] - L[2]) / (L[n - 1] - L[2]))); const k = j === 0 ? .45 : j === 1 ? .7 : 1; c.set([k, k, k], i * 3); p.setZ(i, p.getZ(i) * 1.05); } g.computeVertexNormals(); // dikişteki normaller eşitlensin
  const N = g.attributes.normal; for (let j = 0; j < n; j++) { const a = j, b = p.count - n + j, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const q of [a, b]) N.setXYZ(q, x / l, y / l, z / l); } for (let i = n - 1; i < p.count; i += n) N.setXYZ(i, 0, 1, 0);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
});
export const orguMal = id => onbellek('takkeMal' + id, () => {
  const r = css(COCUKLAR[id].takke), r2 = css(K2[id]), koyu = css(ton(COCUKLAR[id].takke, 0x40301f, .22));
  const map = tuval(512, 128, (x, G, Y) => { // y=0 tepe
    const dol = (c, a, b, g, h) => { x.fillStyle = c; x.fillRect(a, b, g, h); }, seri = (n, f) => { for (let i = 0; i < n; i++) f((i + .5) * G / n, i); }, elmas = (c, a, b, s, t = s) => { x.fillStyle = c; x.beginPath(); x.moveTo(a, b - t); x.lineTo(a + s, b); x.lineTo(a, b + t); x.lineTo(a - s, b); x.fill(); };
    dol(r, 0, 0, G, Y); x.globalAlpha = .1; for (let i = 0; i < 64; i++) dol('#000', i * 8, 0, 2, Y); x.globalAlpha = 1; dol(koyu, 0, Y - 9, G, 9);
    if (id === 0) { seri(32, a => elmas(r2, a, 84, 5, 7)); seri(32, a => elmas(r2, a + 8, 68, 3)); dol(r2, 0, 100, G, 3); dol(r2, 0, 50, G, 3); }
    if (id === 1) { dol(r2, 0, 72, G, 30); seri(14, a => { for (let k = 0; k < 5; k++) { x.fillStyle = '#fff'; x.beginPath(); x.arc(a + Math.cos(k * 1.257) * 6, 87 + Math.sin(k * 1.257) * 6, 4, 0, 7); x.fill(); } x.fillStyle = r; x.beginPath(); x.arc(a, 87, 3.5, 0, 7); x.fill(); }); }
    if (id === 2) { dol(r2, 0, 66, G, 38); seri(32, (a, i) => { dol(r, i * 16, 66 + (i % 2) * 19, 16, 19); }); }
    if (id === 3) { dol(r2, 0, 88, G, 12); dol(r2, 0, 58, G, 8); }
    if (id === 4) { dol(r2, 0, 92, G, 12); dol(r2, 0, 26, G, 5); }
    if (id === 5) seri(16, (a, i) => { if (i % 2) dol(r2, a - 16, 24, 32, 95); });
    if (id === 6) { seri(8, a => dol(r2, a - 5, 0, 10, 119)); dol(r2, 0, 104, G, 6); }
    if (id === 7) { dol(r2, 0, 80, G, 18); seri(28, a => elmas(r2, a, 62, 7, 9)); seri(28, a => elmas('#fff', a, 89, 4)); }
    if (id === 8) { dol(r2, 0, 74, G, 10); seri(24, a => elmas(r2, a, 100, 8, 9)); }
    if (id === 9) for (let j = 0; j < 4; j++) seri(24, a => { x.fillStyle = r2; x.beginPath(); x.arc(a + (j % 2) * 10, 30 + j * 24, 4.5, 0, 7); x.fill(); });
  });
  return new THREE.MeshStandardMaterial({ vertexColors: true, map, normalMap: dokunus(20, 3.4), normalScale: new THREE.Vector2(.7, .7), roughness: .95, side: THREE.DoubleSide });
});
/** Takkenin baştaki yeri (baş kemiği uzayında) */
export function takkeOturt(m, sac) { const R = RIG.cocuk, b = R.poz[5], M = R.basM, k = sac === 'ortu' ? 1.045 : 1; m.position.set(0, M[1] + .062 - b[1] + (sac === 'ortu' ? .008 : 0), M[2] - .012 - b[2]); m.rotation.x = -.1; m.scale.set(k, k * 1.02, k); }

// ---------- yelek ----------
/** uv: x -60..60 (0 = sırt ortası), y 0..120 */
export const yelekMal = id => onbellek('yelekMal' + id, () => {
  const R = COCUKLAR[id].yelek, r = css(R), koyu = css(ton(R, 0x20140c, .35)), acik = css(ton(R, 0xfff6df, .75));
  const map = tuval(512, 512, (x, G) => { // u=0 sol kenar: önün açıklığı
    const dol = (c, a, b, g, h) => { x.fillStyle = c; x.fillRect(a, b, g, h); }, Y = v => G - v / 120 * G; dol(r, 0, 0, G, G);
    const cep = (a, v, g, h) => { x.strokeStyle = koyu; x.lineWidth = 3; x.strokeRect(a - g / 2, Y(v), g, h); x.setLineDash([5, 4]); x.strokeStyle = acik; x.lineWidth = 1.5; x.strokeRect(a - g / 2 + 4, Y(v) + 5, g - 8, h - 9); x.setLineDash([]); };
    if (id === 0) { dol('#fff3e0', 0, Y(74), G, 58); dol(koyu, 0, Y(75), G, 4); dol(koyu, 0, Y(60), G, 4); }
    if (id === 1) for (let i = 0; i < 26; i++) for (let j = 0; j < 3; j++) { x.fillStyle = '#ffd166'; x.beginPath(); x.arc((i + (j % 2) * .5) * G / 26, Y(16 + j * 7), 5, 0, 7); x.fill(); }
    if (id === 2) { dol(koyu, 0, 0, G, Y(82)); dol(acik, 0, Y(82), G, 4); }
    if (id === 3) for (let i = 0; i < 22; i++) dol(acik, (i + .4) * G / 22, 0, 5, G);
    if (id === 4) { dol(koyu, G / 2 - 2, 0, 4, G); dol(koyu, 0, Y(88), G, 4); }
    if (id === 5) { x.strokeStyle = acik; x.lineWidth = 4; for (let i = -14; i < 28; i++) for (const s of [1, -1]) { x.beginPath(); x.moveTo(i * G / 14, 0); x.lineTo(i * G / 14 + s * G * .7, G); x.stroke(); } }
    if (id === 6) for (let i = 0; i < 6; i++) dol('#e8f1f7', 0, Y(22 + i * 14), G, 16);
    if (id === 7) { x.fillStyle = '#7b4fc9'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 22 : 52; x.lineTo(G / 2 + Math.cos(a) * q, Y(70) + Math.sin(a) * q); } x.fill(); }
    if (id === 8) for (let i = 0; i < 16; i++) { x.globalAlpha = .4; dol(koyu, i * G / 16, 0, G / 32, G); dol(koyu, 0, i * G / 16, G, G / 32); x.globalAlpha = 1; dol(acik, (i + .75) * G / 16, 0, 2, G); dol(acik, 0, (i + .75) * G / 16, G, 2); }
    if (id === 9) { for (let i = 0; i < 30; i++) for (let j = 0; j < 2; j++) { x.fillStyle = acik; x.beginPath(); x.arc((i + j * .5) * G / 30, Y(84 + j * 7), 4.5, 0, 7); x.fill(); } dol(acik, 0, Y(78), G, 4); }
    for (const a of [G * .115, G * .885]) cep(a, 32, 58, 62);
  });
  map.repeat.set(1 / 120, 1 / 120); map.offset.set(.5, 0); return new THREE.MeshStandardMaterial({ vertexColors: true, map, normalMap: dokunus(.15, .15), normalScale: new THREE.Vector2(.45, .45), roughness: .95 });
});
export const yelekGeo = (kiz, sabit) => onbellek('yelekGeo' + !!kiz + !!sabit, () => parcaGeo([parca(kiz ? 'yelek_k' : 'yelek_e')], { yelek: [0xffffff, 0xa89c94] }, sabit));

// ---------- terlik ----------
export const terlikGeo = (id, sabit) => onbellek('terlikGeo' + id + !!sabit, () => { const r = COCUKLAR[id].terlik, acik = r === 0xffffff ? 0xe58fb0 : id % 3 === 1 ? 0xffe08a : 0xf7f2e6; return parcaGeo([parca('terlik_t'), parca('terlik_b')], { terlik: [r, acik], taban: [ton(r, 0x1a120c, .5), ton(r, 0xffffff, .28)] }, sabit); });
export const terlikMal = plastikMal;
