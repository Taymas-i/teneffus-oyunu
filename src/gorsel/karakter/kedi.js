// Avlu kedisi, tekir, ~0.33 m. { grup, guncelle(dt, c) }. poz: normal (hız varsa yürür, hızlıysa koşar) | otur | uyu
// Patiler yere hızla eş adımlanır; bacaklar iki kemikli çözümle patiye uzanır.
import * as THREE from 'three';
import { mergeGeometries } from '../../../lib/BufferGeometryUtils.js';
import { karis, onbellek, parca, parcaGeo, sinirla, yumusak } from './model.js'; import { KEMIK, NO } from './rig.js'; import { KEDI } from './kedi-rig.js';

const RENK = { sac: [0xc48a50, 0x5e3a22], sakal: [0xfaf1e4, 0xe2c8a4], dudak: [0xd9776a], ten: [0xe9a99a, 0xc98474] };
const kurk = () => onbellek('m:kedi', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })), parlak = () => onbellek('m:kediGoz', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .12 }));
function boya(g, r) { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const c = new THREE.Color(r), d = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < d.length; i += 3) c.toArray(d, i); g.setAttribute('color', new THREE.BufferAttribute(d, 3)); return g; }
const kubbe = (a, b, c) => new THREE.SphereGeometry(1, 18, 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(a, b, c);
/** Gözler, baş kemiğine göre; orijin göz hizası */
const gozGeo = () => onbellek('kediGoz', () => mergeGeometries([1, -1].flatMap(s => [[.0135, .0135, .008, 0, 0, 0, 0x1a100a], [.0118, .0118, .0085, 0, 0, .0004, 0xb7cf52], [.0045, .0098, .0055, 0, 0, .0042, 0x0d0b06], [.003, .003, .002, .0042, .0048, .0082, 0xffffff]].map(([a, b, c, x, y, z, r]) => boya(kubbe(a, b, c).translate(x, y, z).applyMatrix4(new THREE.Matrix4().makeRotationY(s * .36).setPosition(s * .0225, 0, .068)), r)))));
const biyikGeo = () => onbellek('kediBiyik', () => mergeGeometries([1, -1].flatMap(s => [.16, 0, -.16].map(e => boya(new THREE.CylinderGeometry(.0002, .0006, .05, 3).rotateZ(-s * Math.PI / 2).translate(s * .025, 0, 0).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, s * .45, s * e)).setPosition(s * .016, -.002 + e * .02, .078)), 0xffffff)))));

const P = k => KEDI[k].slice(1), aci = (a, b) => Math.atan2(P(b)[2] - P(a)[2], P(b)[1] - P(a)[1]), boy = (a, b) => Math.hypot(P(b)[2] - P(a)[2], P(b)[1] - P(a)[1]);
const ON = { a: boy('ustkolL', 'onkolL'), b: boy('onkolL', 'elL'), fa: aci('ustkolL', 'onkolL'), fb: aci('onkolL', 'elL') }, AR = { a: boy('uylukL', 'baldirL'), b: boy('baldirL', 'ayakL'), c: boy('ayakL', 'burunL'), fa: aci('uylukL', 'baldirL'), fb: aci('baldirL', 'ayakL'), fc: aci('ayakL', 'burunL') };
// ky/kz kalça yeri · e/b/g/n/h kalça, bel, göğüs, boyun, baş eğimi · by gövdenin yana kıvrımı · oz/oy ön pati · az/ay arka pati · tp topuk açısı · q/qk kuyruk kökü, q1 ilk boğum, kıvrımı, qy yana sarma · goz açıklık · ac bacak arası
const D = { normal: { ky: .212, kz: -.115, e: 0, b: 0, g: 0, n: 0, h: 0, by: 0, oz: .1, oy: .022, az: -.128, ay: .016, tp: AR.fc, q: .75, q1: .16, qk: .16, qy: 0, goz: 1, ac: 0 },
  otur: { ky: .083, kz: -.1, e: -.66, b: -.1, g: .14, n: .14, h: .42, by: 0, oz: .062, oy: .022, az: .0, ay: .016, tp: 1.72, q: 0, q1: .62, qk: .02, qy: .78, goz: 1, ac: .012 },
  uyu: { ky: .064, kz: -.1, e: -.07, b: 0, g: .1, n: 1.12, h: -.78, by: .3, oz: .19, oy: .016, az: -.03, ay: .016, tp: 1.66, q: -.62, q1: .66, qk: .02, qy: .78, goz: .07, ac: .014 } };
const e1 = new THREE.Euler();

export function kediYap() {
  const grup = new THREE.Group(); grup.name = 'Kedi'; const K = {}, kemik = KEMIK.map(k => { const b = new THREE.Bone(); b.name = k; if (KEDI[k]) K[k] = b; return b; }), ters = KEMIK.map(k => new THREE.Matrix4().makeTranslation(...(KEDI[k] ? P(k) : [0, 0, 0]).map(v => -v)));
  for (const k in KEDI) { const a = KEDI[k][0], p = P(k), o = a ? P(a) : [0, 0, 0]; K[k].position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); if (a) K[a].add(K[k]); } grup.add(K.kalca); kemik.forEach((b, i) => { if (!KEDI[KEMIK[i]]) K.kalca.add(b); });
  const m = new THREE.SkinnedMesh(onbellek('kedi', () => parcaGeo([parca('kedi')], RENK)), kurk()); m.castShadow = m.receiveShadow = true; m.bind(new THREE.Skeleton(kemik, ters), new THREE.Matrix4()); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .15, 0), .6); grup.add(m);
  const M = g => { const n = new THREE.Mesh(g, parlak()); K.bas.add(n); return n; }, goz = M(gozGeo()); goz.position.y = .0215; M(biyikGeo());
  let p = null, t = Math.random() * 9, faz = 0, hiz = 0, kirp = 2, dn = 0, yonO = null, bak = 0, bakH = 0, bakS = 0; const kl = [0, 0, 0, 0];
  /** Bacağı patiye uzatır. A: kök eklem (y, z), T: hedef, ust: atanın eğimi */
  const coz = (Ay, Az, Ty, Tz, L, yon, ust) => { const d = sinirla(Math.hypot(Ty - Ay, Tz - Az), Math.abs(L.a - L.b) + .004, L.a + L.b - .0008), f = Math.atan2(Tz - Az, Ty - Ay), a1 = f + yon * Math.acos(sinirla((L.a ** 2 + d * d - L.b ** 2) / (2 * L.a * d), -1, 1)), a2 = Math.atan2(Az + d * Math.sin(f) - Az - L.a * Math.sin(a1), Ay + d * Math.cos(f) - Ay - L.a * Math.cos(a1)), t1 = a1 - L.fa, t2 = a2 - L.fb; return [t1 - ust, t2 - t1, t2]; };
  const don = (b, x, y = 0, z = 0, sira = 'YXZ') => b.quaternion.setFromEuler(e1.set(x, y, z, sira));
  return { grup, guncelle(dt, c = {}) {
    t += dt; const h = D[c.poz] || D.normal, k = 1 - Math.exp(-dt * 6); if (!p) p = { ...h }; else for (const a in h) p[a] += (h[a] - p[a]) * k;
    const yon = c.yon || 0; if (yonO === null) yonO = yon; const dy = Math.atan2(Math.sin(yon - yonO), Math.cos(yon - yonO)) / Math.max(dt, 1e-3); yonO = yon; dn += (sinirla(dy, -6, 6) - dn) * (1 - Math.exp(-dt * 8));
    grup.position.set(c.x || 0, c.y || 0, c.z || 0); grup.rotation.y = yon; const v = Math.hypot(c.vx || 0, c.vz || 0); hiz += (v - hiz) * (1 - Math.exp(-dt * 12));
    const W = (h === D.normal ? 1 : 0) * yumusak(.03, .35, hiz), kos = yumusak(1.4, 2.6, hiz), dongu = .2 + .13 * Math.min(hiz, 3.4), duty = karis(.64, .42, kos); faz = (faz + hiz * dt / dongu) % 1; const F = faz * Math.PI * 2, nf = Math.sin(t * (h === D.uyu ? 1.7 : 2.7));
    // gövde
    const e = p.e + W * kos * .05 * Math.sin(F * 2 + .6), b = p.b - W * kos * .05 * Math.sin(F * 2 + .6), g = p.g, ky = p.ky + W * (-.006 + .006 * Math.sin(F * 2) * (1 + kos)) + nf * .0012, sal = W * Math.sin(F) * .07;
    K.kalca.position.set(0, ky, p.kz); don(K.kalca, e, sal, W * Math.sin(F) * .04); don(K.bel, b, -sal + p.by + sinirla(dn * .05, -.22, .22)); K.bel.scale.setScalar(1 + nf * .012); don(K.gogus, g, -sal * .8 + p.by + sinirla(dn * .05, -.22, .22)); K.gogus.scale.setScalar(1 / (1 + nf * .012));
    if ((bakS -= dt) < 0) { bakS = 1.2 + Math.random() * 3.4; bakH = h === D.uyu ? 0 : (Math.random() - .5) * 1.5 * (1 - W * .7); } bak += (bakH - bak) * (1 - Math.exp(-dt * 7)); don(K.boyun, p.n + W * .1, bak * .4 + p.by * .7 + dn * .04); don(K.bas, p.h - W * .1 - W * Math.sin(F * 2) * .03 + (h === D.uyu ? nf * .02 : Math.sin(t * .8) * .04), bak * .6 + p.by * .7, h === D.uyu ? .16 * (p.by / .3) : 0);
    // bacaklar: sol arka 0, sol ön .25, sağ arka .5, sağ ön .75 (yürüyüş); koşarken çaprazlar birlikte
    const gE = e + b, Gy = ky, Gz = p.kz, y1 = P('bel')[1] - P('kalca')[1], z1 = P('bel')[2] - P('kalca')[2], y2 = P('gogus')[1] - P('bel')[1], z2 = P('gogus')[2] - P('bel')[2], R = (y, z, a) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)], a1 = R(y1, z1, e), a2 = R(y2, z2, gE), gy = Gy + a1[0] + a2[0], gz = Gz + a1[1] + a2[1];
    for (const [i, y, s] of [[0, 'L', 1], [1, 'R', -1]]) {
      const adim = f0 => { const u = (faz + f0) % 1, n = W; return u < duty ? [karis(.5, -.5, u / duty) * dongu * duty * n, 0, 0] : (() => { const q = (u - duty) / (1 - duty); return [karis(-.5, .5, yumusak(0, 1, q)) * dongu * duty * n, Math.sin(q * Math.PI) * (.03 + .02 * kos) * n, Math.sin(q * Math.PI)]; })(); };
      const o = adim((i ? .5 : 0) + karis(.25, .5, kos)), r = adim(i ? .5 : 0);
      { const G = R(P('ustkolL')[1] - P('gogus')[1], P('ustkolL')[2] - P('gogus')[2], gE + g), w = coz(gy + G[0], gz + G[1], p.oy + o[1], p.oz + o[0], ON, 1, gE + g); don(K['ustkol' + y], w[0], 0, s * p.ac * 3); don(K['onkol' + y], w[1]); don(K['el' + y], -w[2] + o[2] * W * .9); }
      { const G = R(P('uylukL')[1] - P('kalca')[1], P('uylukL')[2] - P('kalca')[2], e), tp = p.tp + r[2] * W * .45, Ty = p.ay + r[1] - AR.c * Math.cos(tp), Tz = p.az + r[0] - AR.c * Math.sin(tp), w = coz(Gy + G[0], Gz + G[1], Ty, Tz, AR, -1, e); don(K['uyluk' + y], w[0], s * p.ac * 14, s * p.ac * 4); don(K['baldir' + y], w[1]); const tt = tp - AR.fc; don(K['ayak' + y], tt - w[2]); don(K['burun' + y], -tt + r[2] * W * .6); }
    }
    // kuyruk: dalga, dönüşte savrulma
    const dal = h === D.uyu ? .06 : .2; ['sacU', 'ortuO', 'ortuA', 'yelekA'].forEach((a, i) => { kl[i] += (-dn * .09 - kl[i]) * (1 - Math.exp(-dt * (9 - i * 1.8))); don(K[a], (i ? (i === 1 ? p.q1 : p.qk) * (1 + W * .6) : p.q * (1 - W * kos * .5)) + Math.sin(t * 1.5 - i * .9) * .05, p.qy * (i ? 1 : .2) + Math.sin(t * 1.25 - i * .8) * dal * (i ? 1 : .5) + kl[i], 0, 'XYZ'); });
    if ((kirp -= dt) < -.14) kirp = 2 + Math.random() * 3.5; goz.scale.y = Math.min(p.goz, kirp < 0 ? .07 : 1);
  } };
}
