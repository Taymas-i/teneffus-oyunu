// Yetişkinler: hoca, banktaki dede, bakkal. Çocuklarla aynı iskelet ve hareket sistemi, yetişkin oranı.
import * as THREE from 'three';
import { NO } from './rig.js';
import { deriliMesh, iskeletYap, kumasMal, onbellek, parca, parcaGeo, plastikMal, tenMal, ton } from './model.js';
import { MASKE, Oynatici } from './hareket.js';
import { Yuz } from './yuz.js';
import { orguGeo, orguMal } from './kilik.js';

const renkler = r => ({ ...r, ten: [r.ten, ton(r.ten, 0xe0503a, .4)], sac: [r.sac, ton(r.sac, 0xffffff, r.sacAcik ?? .22)], sakal: [r.sakal, ton(r.sakal, 0xffffff, r.sacAcik ?? .3)], corap: [r.corap || 0x8a8478], hirka: [r.hirka, ton(r.hirka, 0x4a3520, .3)], gomlek: [r.gomlek, ton(r.gomlek, 0x7a6a55, .3)], pantolon: [r.pantolon], ayakkabi: [r.ayakkabi, ton(r.ayakkabi, 0x000000, .55)], onluk: [r.onluk, r.serit], takke: [r.takke], gozluk: [r.gozluk], baston: [0x6b4226],
  dudak: [ton(r.ten, 0x6a2016, .55), ton(r.ten, 0xc05a50, .45)], agizici: [0x4a1416, 0x7a2a28], dis: [0xf7f1e2], dil: [0xd87872, 0xc06060], gozak: [0xf4f2ec, 0xb9bfc9], iris: [r.iris, ton(r.iris, 0x0a0503, .78)], bebek: [0x0a0605], parlak: [0xffffff], kirpik: [0x2c1d16], kas: [r.kas], kapak: [r.ten, ton(r.ten, 0x9a4a34, .5)] });
const POZLAR = { el: { klip: 'b_el', maske: MASKE.SAGKOL }, kas: { klip: 'b_kas' } };

function yetiskin({ ad, renk: r, ten, kumas, olcek = 1, tohum, pozlar = POZLAR, takke, huy = {} }) {
  const grup = new THREE.Group(), ic = new THREE.Group(), { kemik, iskelet, R } = iskeletYap('buyuk'), renk = renkler(r); grup.name = ad; grup.add(ic); ic.scale.setScalar(olcek); ic.add(kemik[0]);
  const ek = (l, ek, m) => { const n = deriliMesh(onbellek(ad + ek, () => parcaGeo(l.map(parca), renk)), m, iskelet); ic.add(n); return n; }; ek(ten, 'ten', tenMal()); ek(kumas.concat('corap_b'), 'kumas', kumasMal()); const ayakkabi = ek(['ayakkabi_b'], 'ayakkabi', plastikMal());
  if (takke !== undefined) { const t = new THREE.Mesh(orguGeo(), orguMal(takke)), b = R.poz[NO.bas], M = R.basM; t.castShadow = t.receiveShadow = true; t.position.set(0, M[1] + .066 - b[1], M[2] - .011 - b[2]); t.rotation.x = -.08; t.scale.set(.83, .87, .85); kemik[NO.bas].add(t); }
  const yuz = new Yuz('yuz_b', ad, renk, R, kemik[NO.bas], tohum, { gul: .25, ...huy }), oyn = new Oynatici({ R, kemik, ic, olcek, huy: 'duz', tohum, pozlar, buyuk: true, basOlcek: 1.06 });
  return { grup, ic, guncelle(dt, c = {}) { grup.position.set(c.x || 0, c.y || 0, c.z || 0); grup.rotation.y = c.yon || 0; ayakkabi.visible = !((c.z ?? 0) < -10.2); const s = oyn.seyrek(dt, c); if (!s) return; oyn.guncelle(s, c); yuz.guncelle(s, c, c.poz || 'normal', oyn); } };
}
/** Hoca, ~1.78 m. poz: normal | el | kas (kaşını kaldırır, eller belde). Camide çorapla gezer. */
export const hocaYap = () => yetiskin({ ad: 'Hoca', tohum: 3, takke: 0, ten: ['bas_b', 'el_b', 'sac_h', 'sakal', 'biyik_h'], kumas: ['gomlek_h', 'yaka_b', 'hirka_h', 'pant_b'], huy: { gul: .45 }, renk: { ten: 0xe0ab82, sac: 0x8d8780, sakal: 0xaaa59c, kas: 0x6f6961, hirka: 0xc9ad7c, gomlek: 0xf6f3ea, pantolon: 0x5f584e, ayakkabi: 0x4a3324, iris: 0x5a3a20 } });
/** Bankta oturan dede. Orijin yerde, kalçanın altında; oturma yüksekliği 0.45 m, ayaklar +Z'de. */
export function dedeYap() {
  const O = { klip: 'b_otur' }, k = yetiskin({ ad: 'Dede', tohum: 5, ten: ['bas_b', 'el_b', 'sac_kel', 'biyik_h', 'gozluk_b'], kumas: ['gomlek_d', 'yaka_b', 'hirka_d', 'pant_b', 'kasket'], pozlar: { normal: O, el: { klip: 'b_otur' }, kas: O }, huy: { gul: .5 }, renk: { ten: 0xe2b08c, sac: 0xe8e6e0, sakal: 0xf0eee8, kas: 0xd9d6ce, hirka: 0x6b7a5a, gomlek: 0xe9e4d6, pantolon: 0x8a7c68, ayakkabi: 0x2e2620, takke: 0x6a5f55, gozluk: 0x4a3a2a, iris: 0x4a6a80 } });
  const b = new THREE.Mesh(onbellek('baston', () => parcaGeo([parca('baston')], { baston: [0x6b4226] }, true)), plastikMal()); b.castShadow = true; b.position.set(0, 0, .44); k.ic.add(b);
  return { grup: k.grup, guncelle(dt, c = {}) { k.guncelle(dt, { ...c, vx: 0, vz: 0, comel: false, anim: null, poz: 'normal' }); } };
}
/** Bakkal: önlüklü, bıyıklı. poz: normal | el | kas */
export const bakkalciYap = () => yetiskin({ ad: 'Bakkal', tohum: 7, olcek: .97, ten: ['bas_b', 'kol_b', 'sac_kel', 'biyik_k'], kumas: ['gomlek_k', 'yaka_b', 'pant_b', 'onluk', 'aski'], huy: { gul: .5 }, renk: { ten: 0xd49b70, sac: 0x2a1d15, sakal: 0x2a1d15, sacAcik: .07, kas: 0x2a1d15, gomlek: 0x8fb4d6, pantolon: 0x4a4038, ayakkabi: 0x3a2a20, onluk: 0xf3efe4, serit: 0x2f6f9f, iris: 0x3a2414 } });
