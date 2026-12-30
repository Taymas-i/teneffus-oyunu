// Çocuk: tek iskeletli, tek parça gövde. Değişmeyen ipuçları (boy, ten, saç, gözlük, koşu huyu) ve takas edilen kılık.
// Önce yukle.js içindeki karakterHazir beklenmeli.
import * as THREE from 'three';
import { COCUKLAR, asilKilik } from '../../sozlesme.js';
import { BAG_KOL, KEMIK, NO } from './rig.js';
import { yumusak, deriliMesh, iskeletYap, kumasMal, onbellek, parca, parcaGeo, tenMal, ton } from './model.js';
import { MASKE, Oynatici, kameraIzle } from './hareket.js';
import { Yuz } from './yuz.js';
import { TERLIK_TABAN, takkeGeo, takkeMal, takkeOturt, terlikGeo, terlikMal, yelekGeo, yelekMal } from './kilik.js';

const IRIS = [0x6b4022, 0x4f7a4a, 0x3d2413, 0x4a7ea0, 0x5a3a20, 0x3f7f86, 0x3a2414, 0x6a4a86, 0x46301c, 0x7a5228], CORAP = [0xf4f1ea, 0xf3d9e2, 0xe3e0d2, 0xcfdcf0, 0xe9e2d0, 0xffffff, 0xd8d0c2, 0xe7dcf6, 0xc9cdd4, 0xffffff];
const SAC = ['dagin', , 'gur', 'yan', 'fir', , 'kivir', , 'dalga'], EN = [1, 1, 1.05, .97, 1, 1, .98, 1, .98, 1.02], BAS = 1.07; // en: gövde kalınlığı (değişmez ipucu)
export const cocukRenk = id => { const c = COCUKLAR[id], kiz = c.sac === 'ortu', kir = ton(c.ten, 0x6a2016, .6), sacT = ton(c.sacRenk, 0xc08a60, [.2, 0, .07, .24, .12, 0, .1, 0, .06][id] || .1); return { ten: [c.ten, ton(c.ten, 0xe0503a, .42)], tisort: [c.tisort, ton(c.tisort, kiz ? c.sacRenk : 0x5a5048, kiz ? .55 : .24)], pantolon: [c.pantolon, ton(c.pantolon, 0x101014, .35)], corap: [CORAP[id]], sac: [c.sacRenk, sacT], ortu: [c.sacRenk, ton(c.sacRenk, 0x8a3050, .38)], gozluk: [id === 5 ? 0xb0486a : id === 3 ? 0x26262e : 0x4a2f1c], dikis: [id === 6 ? 0xf2efe6 : kiz ? ton(c.tisort, c.sacRenk, .7) : ton(c.pantolon, 0xe8c890, id === 0 ? .55 : .3)], paca: [ton(c.pantolon, 0xffffff, .28), ton(c.pantolon, 0xffffff, .1)], cil: [ton(c.ten, 0x9a5226, .5)], dugme: [ton(c.tisort, 0x4a5a80, .55)],
  dudak: [kir, ton(c.ten, 0xd05a50, .55)], agizici: [0x4a1416, 0x7a2a28], dis: [0xfffaf0], dil: [0xe0807c, 0xc86464], gozak: [0xf7f7f4, 0xb9c1cf], iris: [IRIS[id], ton(IRIS[id], 0x0a0503, .78)], bebek: [0x0a0605], parlak: [0xffffff], kirpik: [0x20130e], kas: [kiz ? ton(c.ten, 0x3a2018, .8) : ton(c.sacRenk, 0x000000, .15)], kapak: [c.ten, ton(c.ten, 0xa04a34, .5)] }; };

// Yüz farkları: baş yüzeyinde yumuşak bükme. goz: göz büyüklüğü, ara: göz aralığı (m), bz/bx: burun çıkıntısı/genişliği, cene: çene genişliği, uzun: çene boyu, yan: yanak, agiz: ağız genişliği, kas: kaş kalınlığı, kasY: kaş yeri
const YUZ = [{ goz: .04, cene: -.03, kas: .15 }, { goz: .12, bz: -.004, agiz: -.1 }, { goz: -.05, bz: .005, bx: .3, cene: .07, yan: .003, kas: .55, agiz: .15 }, { goz: .1, bz: -.003, cene: -.08, uzun: -.004, kas: -.3, agiz: -.12 }, { goz: -.12, bz: .004, cene: .05, uzun: .006, kas: .5, kasY: -.004, ara: .002 },
  { goz: .02, bz: .001, agiz: .1, ara: -.002, kas: .1 }, { goz: .06, bx: .35, bz: .002, yan: .006, cene: .06, agiz: .22, kas: .25 }, { goz: .18, bz: -.005, bx: -.12, agiz: -.2, kas: -.25 }, { goz: -.04, bz: .007, cene: -.06, uzun: .011, kas: .35, agiz: .05 }, { goz: .08, bx: .15, yan: .004, agiz: .18, kasY: .003 }];
const G = (a, r) => Math.exp(-a / r / r), tut = [0, 0, 0];
function buk(k, M, kiz, x, y, z) {
  let X = Math.abs(x), s = x < 0 ? -1 : 1, v = y - M[1], w = z - M[2]; const on = yumusak(.0, .06, w); if (v < -.17) { tut[0] = x; tut[1] = y; tut[2] = z; return tut; }
  if (k.kas || k.kasY) { const g = on * G((v - .05) ** 2, .011) * G((X - .052) ** 2, .036); v += (v - .052) * (k.kas || 0) * g + (k.kasY || 0) * g; } const dx = X - .052, dy = v - .003, ge = on * G(dx * dx + dy * dy, .036); X += dx * (k.goz || 0) * ge + (k.ara || 0) * ge; v += dy * (k.goz || 0) * ge;
  const gb = G(X * X, .021) * G((v + .026) ** 2, .026) * yumusak(.085, .115, w); w += (k.bz || 0) * gb; X *= 1 + (k.bx || 0) * gb; const gy = on * G((X - .062) ** 2 + (v + .055) ** 2, .03); X += (k.yan || 0) * gy * .6; w += (k.yan || 0) * gy * .5; X *= 1 + (k.agiz || 0) * on * G((v + .0835) ** 2, .018) * G(X * X, .035);
  if (!kiz) { const j = yumusak(-.02, -.1, v) * yumusak(-.05, .0, w); X *= 1 + (k.cene || 0) * j; v -= (k.uzun || 0) * yumusak(-.06, -.125, v) * on; } tut[0] = X * s; tut[1] = v + M[1]; tut[2] = w + M[2]; return tut;
}
function yuzBuk(geo, id, kiz, M, kay = [0, 0, 0], morf) {
  const p = geo.attributes.position, k = YUZ[id]; for (let i = 0; i < p.count; i++) { const a = p.getX(i) + kay[0], b = p.getY(i) + kay[1], c = p.getZ(i) + kay[2]; if (b < M[1] - .17) continue; const [x, y, z] = buk(k, M, kiz, a, b, c); p.setXYZ(i, x - kay[0], y - kay[1], z - kay[2]); if (morf) for (const m of morf) { const dx = m.getX(i), dy = m.getY(i), dz = m.getZ(i); if (!dx && !dy && !dz) continue; const q = buk(k, M, kiz, a + dx, b + dy, c + dz); m.setXYZ(i, q[0] - x, q[1] - y, q[2] - z); } } return geo;
}
const EK = [['dikis_p', 'paca'], ['dikis_t'], ['kargo', 'dikis_p'], ['paca', 'yaka_p', 'dugmeler'], ['kargo', 'dikis_p'], [], ['serit'], ['dikis_t'], ['dikis_p', 'yaka_p', 'dugmeler'], []], ORTU = [, 1, , , , 0, , 2, , 1], CIL = [3, 9];

/** Köşenin kemik ağırlıklarını w'ye doğru k kadar çeker, en büyük dördünü tutar */
function bagla(geo, i, w, k) { if (!w || k <= 0) return; const si = geo.attributes.skinIndex.array, sw = geo.attributes.skinWeight.array, t = w.map(v => v * k); for (let b = 0; b < 4; b++) t[si[i * 4 + b]] += sw[i * 4 + b] / 255 * (1 - k); const s = [...t].map((v, b) => [v, b]).sort((a, b) => b[0] - a[0]).slice(0, 4), top = s.reduce((a, b) => a + b[0], 0); let kal = 255; for (let b = 3; b >= 0; b--) { const v = b ? Math.round(s[b][0] / top * 255) : kal; sw[i * 4 + b] = v; kal -= v; si[i * 4 + b] = s[b][1]; } }
/** Yeleğin örttüğü üst giysi köşeleri: her köşe için yeleğe uzaklık ve yakın yelek köşelerinin kemik ağırlıkları */
const ortulen = kiz => onbellek('ortulen' + kiz, () => {
  const a = parca(kiz ? 'tunik' : 'tisort'), y = parca(kiz ? 'yelek_k' : 'yelek_e'), D = new Float32Array(a.nv), W = []; for (let i = 0; i < a.nv; i++) { const X = a.pos[i * 3], Y = a.pos[i * 3 + 1], Z = a.pos[i * 3 + 2], e = [9, 9, 9], n = [0, 0, 0];
    for (let j = 0; j < y.nv; j++) { const d = (y.pos[j * 3] - X) ** 2 + (y.pos[j * 3 + 1] - Y) ** 2 + (y.pos[j * 3 + 2] - Z) ** 2; if (d < e[2]) { let k = 2; while (k && d < e[k - 1]) { e[k] = e[k - 1]; n[k] = n[k - 1]; k--; } e[k] = d; n[k] = j; } }
    D[i] = Math.sqrt(e[0]); const w = W[i] = D[i] < .06 ? new Float32Array(KEMIK.length) : null; if (!w) continue; let t = 0; for (let k = 0; k < 3; k++) { const q = 1 / (e[k] + 1e-5); t += q; for (let b = 0; b < 4; b++) w[y.si[n[k] * 4 + b]] += q * y.sw[n[k] * 4 + b] / 255; } for (let b = 0; b < w.length; b++) w[b] /= t; } return { D, W };
});
/** Yelek giyiliyken altında kalan tişört içeri çekilir ve yelekle aynı kemiklere bağlanır: hiçbir pozda yelekten taşmaz */
function icCek(geo, S, kiz) {
  const p = geo.attributes.position, n = geo.attributes.normal, bas = p.count, c = Math.cos(BAG_KOL), s = Math.sin(BAG_KOL), alt = kiz ? .515 : .528; let ust = 0; for (const a of [kiz ? 'tunik' : 'tisort']) ust += parca(a).nv;
  for (let i = 0; i < Math.min(ust, bas); i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), X = Math.abs(x), a = (X - S[0]) * c - (y - S[1]) * s, u = (X - S[0]) * s + (y - S[1]) * c, kol = a > 0 && Math.abs(u) < .075 ? yumusak(.012, -.004, a) : 1, on = z > -.02 ? yumusak(.036, .05, X - .23 * Math.max(0, y - .8)) : 1, k = .0145 * kol * on * yumusak(alt, alt + .03, y) * yumusak(.93, .9, y) * yumusak(.115, .1, X * yumusak(.86, .9, y)), o = ortulen(kiz), ks = Math.max(k, .009 * yumusak(.024, .012, o.D[i]) * yumusak(.84, .87, y)); bagla(geo, i, o.W[i], yumusak(.05, .014, o.D[i])); if (ks > 0) p.setXYZ(i, x - n.getX(i) * ks, y - n.getY(i) * ks, z - n.getZ(i) * ks); } return geo;
}

export const POZLAR = { otur: { klip: 'otur' }, say: { klip: 'say' }, nisan: { klip: 'nisan' }, sevin: { klip: 'sevin', cesit: ['sevin', 'sevin2', 'sevin3'] }, uzul: { klip: 'uzul', cesit: ['uzul', 'uzul2', 'uzul3'] }, el: { klip: 'el', maske: MASKE.SAGKOL } };

/** @returns {{grup: THREE.Group, guncelle(dt, c): void, kilikGiy(kilik): void}} */
export function cocukYap(id) {
  const c = COCUKLAR[id], kiz = c.sac === 'ortu', grup = new THREE.Group(), ic = new THREE.Group(), olcek = c.boy * .985, { kemik, iskelet, R } = iskeletYap('cocuk'), renk = cocukRenk(id), sac = 'sac_' + SAC[id];
  grup.name = c.ad; grup.add(ic); ic.scale.set(olcek * EN[id], olcek, olcek * EN[id]); ic.add(kemik[0]);
  const kumas = y => onbellek('kumas' + id + !!y, () => (y ? g => icCek(g, R.poz[NO.ustkolL], kiz) : g => g)(parcaGeo((kiz ? ['tunik', 'salvar', 'lastik', 'ortu' + ORTU[id], 'corap'] : ['tisort', ...(EK[id].includes('yaka_p') ? [] : ['yaka']), 'pantolon', 'corap']).concat(EK[id]).map(parca), renk)));
  const ten = t => onbellek('ten' + id + t, () => yuzBuk(parcaGeo((kiz ? ['bas_k', 'el_k'] : ['bas_e', 'kol_e', sac + (t ? 't' : '')]).concat(c.gozluk ? ['gozluk'] : [], CIL.includes(id) ? ['cil'] : []).map(parca), renk), id, kiz, R.basM));
  const ek = (g, m) => { const n = deriliMesh(g, m, iskelet); ic.add(n); return n; }, mTen = ek(ten(false), tenMal()); kameraIzle(mTen); const mKumas = ek(kumas(true), kumasMal());
  const yelek = ek(yelekGeo(kiz), yelekMal(id)), terlik = ek(terlikGeo(id), terlikMal()), takke = new THREE.Mesh(takkeGeo(id), takkeMal(id)); takke.castShadow = takke.receiveShadow = true; takkeOturt(takke, c.sac); kemik[NO.bas].add(takke);
  const yuz = new Yuz(kiz ? 'yuz_k' : 'yuz_e', 'c' + id, renk, R, kemik[NO.bas], id, { buk: (g, morf) => yuzBuk(g, id, kiz, R.basM, R.poz[NO.bas], morf), gul: [.2, .3, .1, .15, .2, .25, .3, .3, .05, .2][id] });
  const oyn = new Oynatici({ R, kemik, ic, olcek, huy: c.kosu, tohum: id, pozlar: POZLAR, basOlcek: BAS }), giyili = {}; let taban = 0;
  function kilikGiy(k) {
    if (k.takke !== giyili.takke) { takke.visible = k.takke >= 0; if (takke.visible) { takke.material = takkeMal(k.takke); takke.geometry = takkeGeo(k.takke); } if (!kiz) mTen.geometry = ten(takke.visible); giyili.takke = k.takke; }
    if (k.yelek !== giyili.yelek) { yelek.visible = k.yelek >= 0; mKumas.geometry = kumas(yelek.visible); if (yelek.visible) yelek.material = yelekMal(k.yelek); giyili.yelek = k.yelek; }
    if (k.terlik !== giyili.terlik) { terlik.visible = k.terlik >= 0; if (terlik.visible) terlik.geometry = terlikGeo(k.terlik); giyili.terlik = k.terlik; }
  }
  kilikGiy(asilKilik(id));
  return { grup, kilikGiy, oyn, guncelle(dt, d) {
    if (d.kilik) kilikGiy(d.kilik); if ((d.z ?? 0) < -10.2) terlik.visible = false; else terlik.visible = giyili.terlik >= 0; // camide ayakkabı olmaz
    taban += ((terlik.visible ? TERLIK_TABAN * olcek : 0) - taban) * (1 - Math.exp(-dt * 12)); grup.position.set(d.x || 0, d.y || 0, d.z || 0); grup.rotation.y = d.yon || 0; ic.position.y = taban;
    const s = oyn.seyrek(dt, d); if (!s) return; oyn.guncelle(s, d); yuz.guncelle(s, d, d.poz || 'normal', oyn);
  } };
}
