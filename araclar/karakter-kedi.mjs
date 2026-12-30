// Avlunun tekir kedisi: tek parça gövde, çizgili kürk.
import { KEDI, KUYRUK_UC } from '../src/gorsel/karakter/kedi-rig.js'; import { B } from '../src/gorsel/karakter/bolge.js';
import { smin, smax, yum, sinirla, karis, koni, elips, gur } from './karakter-sdf.mjs';
const J = k => KEDI[k].slice(1), abs = Math.abs;
const kafa = (x, y, z) => { // baş merkezi (0, .3, .212)
  const X = abs(x), v = y - .3, w = z - .212; let d = elips(X, v, w, .054, .046, .05); d = smin(d, elips(X - .026, v + .014, w - .022, .026, .021, .024), .02); d = smin(d, elips(X - .009, v + .017, w - .048, .0155, .0125, .0135), .012); d = smin(d, elips(X, v + .029, w - .04, .014, .009, .013), .008); d = smin(d, elips(X, v - .002, w - .04, .013, .012, .017), .014);
  { const a = -.26, ex = X - .034, ey = v - .036, ez = w + .008, p = ex * Math.cos(a) - ey * Math.sin(a) * -1, q = ey * Math.cos(a) + ex * Math.sin(a) * -1; const h = sinirla(q / .046, 0, 1), r = karis(.0215, .003, h); let k = Math.max(Math.hypot(p, ez * 1.5) - r, -q - .012, q - .046) * .8; k = smax(k, -(Math.hypot(p, (ez - .0125) * 1.25) - r * .78), .003); d = smin(d, k, .009); } // kulak
  return smax(d, -elips(X - .0225, v - .006, w - .0455, .0135, .0125, .009), .006); };
const govde = (x, y, z) => { const c = (a, b, r1, r2, e = 1) => koni(x * e, y, z, a, b, r1, r2);
  let d = c([0, .203, -.115], [0, .2, -.02], .054, .053, 1.08); d = smin(d, c([0, .2, -.02], [0, .2, .085], .053, .058, 1.08), .03); d = smin(d, c([0, .212, .095], [0, .288, .19], .046, .036), .04); return d; };
const bacaklar = (x, y, z) => { const X = abs(x), k = (a, b, r1, r2) => koni(X, y, z, a, b, r1, r2);
  let on = k(J('ustkolL'), J('onkolL'), .03, .0205); on = smin(on, k(J('onkolL'), J('elL'), .0185, .0145), .012); on = smin(on, elips(X - .035, y - .0135, z - .109, .0185, .0145, .025), .01);
  let ar = elips(X - .035, y - .168, z + .1, .03, .058, .05); ar = smin(ar, k(J('uylukL'), J('baldirL'), .036, .025), .02); ar = smin(ar, k(J('baldirL'), J('ayakL'), .0225, .0125), .012); ar = smin(ar, k(J('ayakL'), J('burunL'), .0125, .0125), .008); ar = smin(ar, elips(X - .04, y - .0135, z + .118, .0185, .0145, .026), .01);
  for (const [cx, cz] of [[.035, .131], [.04, -.095]]) { const p = Math.hypot(abs(X - cx) - .006, z - cz) - .0022; if (cz > 0) on = smax(on, -Math.max(p, y - .024), .003); else ar = smax(ar, -Math.max(p, y - .024), .003); } return [on, ar]; };
const KY = ['sacU', 'ortuO', 'ortuA', 'yelekA'].map(J).concat([KUYRUK_UC]);
const kuyruk = (x, y, z) => { let d = koni(x, y, z, [0, .215, -.13], KY[0], .024, .018); for (let i = 0; i < 4; i++) d = smin(d, koni(x, y, z, KY[i], KY[i + 1], .0165 - i * .0006, .0159 - i * .0006), .006); return d; };
export const kediF = (x, y, z) => { const [on, ar] = bacaklar(x, y, z); return smin(smin(smin(smin(govde(x, y, z), kafa(x, y, z), .022), on, .022), ar, .024), kuyruk(x, y, z), .014) - .0009 * gur(x * 60, y * 60, z * 45); };
// ağırlık: en yakın kemik parçaları
const PAR = [['kalca', J('kalca'), J('bel'), .05], ['bel', J('bel'), J('gogus'), .05], ['gogus', J('gogus'), [0, .225, .12], .055], ['boyun', [0, .245, .15], [0, .27, .172], .038], ['bas', [0, .3, .2], [0, .3, .225], .05],
  ...['L', 'R'].flatMap(y => [['ustkol', 'onkol', .024], ['onkol', 'el', .017], ['el', null, .016], ['uyluk', 'baldir', .036], ['baldir', 'ayak', .018], ['ayak', 'burun', .013], ['burun', null, .016]].map(([a, b, r]) => { const p = J(a + y), q = b ? J(b + y) : [p[0], .012, p[2] + .025]; return [a + y, p, q, r]; })),
  ...[0, 1, 2, 3].map(i => [['sacU', 'ortuO', 'ortuA', 'yelekA'][i], KY[i], KY[i + 1], .016])];
const agirlik = (x, y, z) => { const o = {}; let t = 0; for (const [k, a, b, r] of PAR) { const d = Math.max(0, koni(x, y, z, a, b, r, r)), w = 1 / (d + .003) ** 3; o[k] = w; t += w; } for (const k in o) o[k] = o[k] / t < .03 ? 0 : o[k] / t; return o; };
const bolge = (x, y, z, n) => { const X = abs(x), v = y - .3, w = z - .212, g = gur(x * 28, y * 24, z * 28);
  if (z > .14 && y > .25) { // baş
    if (X < .0062 && abs(v + .0085) < .0048 && w > .052) return [B.dudak, .2]; if (v > .04 && X > .02 && n[2] > .45 && X < .05) return [B.ten, .4]; if (v < -.006 && w > .034 && X < .025 || v < -.03) return [B.sakal, 0]; if (X < .008 && w > .03 && v < .015) return [B.sakal, .3];
    const al = v > .02 && w > -.02 ? yum(.35, .8, Math.sin(X * 330 + .6)) : 0, ya = X > .035 && v < .02 ? yum(.3, .8, Math.sin(v * 260 + X * 60)) : 0, en = w < -.02 ? yum(.2, .8, Math.sin(v * 170)) : 0; return [B.sac, Math.max(al, ya, en * .8)]; }
  if (y < .042 && (z > .06 || z < -.08 && z > -.16)) return [B.sakal, .1 * (1 - n[1])]; if (z < -.19) return [B.sac, z < -.375 ? 1 : yum(.1, .7, Math.sin(z * 125 + g))]; if (z > .1 && n[2] > .35 && y > .15) return [B.sakal, 0]; if (n[1] < -.62 && y > .12 && X < .035) return [B.sakal, .25];
  if (y < .15) return [B.sac, yum(.25, .85, Math.sin(y * 210 + g)) * .85]; const sirt = yum(.012, .004, X) * yum(.22, .24, y); return [B.sac, Math.max(sirt, yum(.1, .75, Math.sin(z * 118 + (y - .2) * 16 + g * 1.5)) * yum(.15, .19, y))]; };
export const kediParcalari = () => [{ ad: 'kedi', f: kediF, kutu: [-.085, -.006, -.46, .085, .4, .3], h: .0034, ucgen: 7600, agirlik, bolge, aoF: kediF, aoOlcek: .6, yumusat: 3 }];
