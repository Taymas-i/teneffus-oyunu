// İskelet tanımı: hem çevrimdışı araçlar (araclar/karakter-*.mjs) hem oyun okur. Three.js'e bağlı değildir.
// Dinlenme pozu T: her kemiğin dinlenme dönüşü birimdir, eksenler dünya eksenleridir (+Z ileri, +X sol).
// Örme (bind) pozu kolları BAG derece indirilmiş, bacakları azıcık açık haldedir; kumaş o halde modellenir.
export const KEMIK = ['kalca', 'bel', 'gogus1', 'gogus', 'boyun', 'bas',
  'koprucukL', 'ustkolL', 'onkolL', 'elL', 'parmakL', 'basparmakL', 'koprucukR', 'ustkolR', 'onkolR', 'elR', 'parmakR', 'basparmakR',
  'uylukL', 'baldirL', 'ayakL', 'burunL', 'uylukR', 'baldirR', 'ayakR', 'burunR', 'etekO', 'etekA', 'sacU', 'ortuO', 'ortuA', 'yelekL', 'yelekR', 'yelekA']; // etekO/etekA: eteğin önü ve arkası, oyunda bacaklardan hesaplanır
// sacU, ortuO/A (örtü ucu), yelekL/R/A: yayla sallanan kemikler; kliplerde yoktur
export const YAKALANAN = 28;
export const NO = Object.fromEntries(KEMIK.map((k, i) => [k, i]));
export const ATA = ['', 'kalca', 'bel', 'gogus1', 'gogus', 'boyun', 'gogus', 'koprucukL', 'ustkolL', 'onkolL', 'elL', 'elL', 'gogus', 'koprucukR', 'ustkolR', 'onkolR', 'elR', 'elR',
  'kalca', 'uylukL', 'baldirL', 'ayakL', 'kalca', 'uylukR', 'baldirR', 'ayakR', 'kalca', 'kalca', 'bas', 'gogus', 'gogus', 'gogus', 'gogus', 'gogus'].map(a => a ? KEMIK.indexOf(a) : -1);
export const BAG_KOL = 50 * Math.PI / 180, BAG_BACAK = 4 * Math.PI / 180;

function kur({ kalca, bacak, govde, omuz, kol, el, basM }) {
  const k = bacak, p = { // T pozu eklem konumları
    kalca: [0, 0.917 * k, -0.05 * k], uylukL: [kalca, 0.932 * k, 0.001 * k], baldirL: [kalca, 0.532 * k, -0.001 * k], ayakL: [kalca, 0.104 * k, -0.036 * k], burunL: [kalca, 0.015 * k + 0.008, 0.113 * k],
    bel: govde.bel, gogus1: govde.gogus1, gogus: govde.gogus, boyun: govde.boyun, bas: govde.bas,
    koprucukL: omuz.k, ustkolL: omuz.o, onkolL: [omuz.o[0] + kol[0], omuz.o[1], omuz.o[2] - 0.003], elL: [omuz.o[0] + kol[0] + kol[1], omuz.o[1], omuz.o[2]],
  };
  p.etekO = p.etekA = [0, 0.94 * k, -0.01 * k];
  const G = govde.gogus, gk = kalca / .062; p.sacU = [0, basM[1] + .03, basM[2]]; p.ortuO = [0, G[1] + .115 * gk, .06 * gk]; p.ortuA = [0, G[1] + .11 * gk, -.06 * gk]; p.yelekL = [.075 * gk, G[1] + .02, .08 * gk]; p.yelekA = [0, G[1] - .05, -.08 * gk];
  p.parmakL = [p.elL[0] + 0.056 * el, p.elL[1] - 0.001, p.elL[2] + 0.002]; p.basparmakL = [p.elL[0] + 0.018 * el, p.elL[1] - 0.004, p.elL[2] + 0.022 * el];
  for (const a of Object.keys(p)) if (a.endsWith('L')) p[a.slice(0, -1) + 'R'] = [-p[a][0], p[a][1], p[a][2]];
  const poz = KEMIK.map(a => p[a]);
  return { poz, yerel: poz.map((v, i) => ATA[i] < 0 ? v : v.map((x, j) => x - poz[ATA[i]][j])), bacak: k, el, basM, L1: 0.4 * k, L2: Math.hypot(0.428, 0.035) * k, K1: kol[0], K2: kol[1], kalcaY: 0.917 * k };
}
export const RIG = {
  cocuk: kur({ kalca: 0.062, bacak: 0.59, el: 1, kol: [0.158, 0.15], basM: [0, 1.135, 0.008],
    govde: { bel: [0, 0.633, -0.012], gogus1: [0, 0.72, -0.004], gogus: [0, 0.818, -0.006], boyun: [0, 0.938, -0.01], bas: [0, 0.99, -0.004] }, omuz: { k: [0.014, 0.922, 0.035], o: [0.114, 0.914, -0.024] } }),
  buyuk: kur({ kalca: 0.088, bacak: 0.945, el: 1.55, kol: [0.262, 0.25], basM: [0, 1.63, 0.012],
    govde: { bel: [0, 0.99, -0.014], gogus1: [0, 1.11, 0], gogus: [0, 1.245, -0.006], boyun: [0, 1.425, -0.014], bas: [0, 1.5, -0.002] }, omuz: { k: [0.02, 1.38, 0.06], o: [0.182, 1.37, -0.045] } }),
};
/** Örme pozunda eklem konumu (sol taraf ve orta kemikler; sağ taraf x'in tersi) */
export function bagPoz(rig) {
  const c = Math.cos(BAG_KOL), s = Math.sin(BAG_KOL), cb = Math.cos(BAG_BACAK), sb = Math.sin(BAG_BACAK), T = rig.poz, S = T[NO.ustkolL], H = T[NO.uylukL];
  return KEMIK.map((ad, i) => { const y = ad.endsWith('R') ? -1 : 1, [px, py, pz] = T[i], x = px * y;
    if (/ustkol|onkol|el[LR]|parmak/.test(ad)) { const dx = x - S[0], dy = py - S[1]; return [y * (S[0] + dx * c + dy * s), S[1] - dx * s + dy * c, pz]; }
    if (/uyluk|baldir|ayak|burun/.test(ad)) { const d = H[1] - (/ayak|burun/.test(ad) ? T[NO.ayakL][1] : py), k = /burun/.test(ad) ? py - T[NO.ayakL][1] : 0; return [y * (H[0] + d * sb), H[1] - d * cb + k, pz]; }
    return [px, py, pz]; });
}
/** Örme pozunda kemiğin dünya dönüşü: Z ekseni etrafında açı */
export const bagAci = ad => { const y = ad.endsWith('R') ? 1 : -1; return /ustkol|onkol|el[LR]|parmak/.test(ad) ? y * BAG_KOL : /uyluk|baldir/.test(ad) ? -y * BAG_BACAK : 0; };
