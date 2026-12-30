// Yetişkin parçaları: hoca, dede, bakkal. Ortak gövde + kişiye özel giysi, saç ve sakal.
import { RIG } from '../src/gorsel/karakter/rig.js'; import { B } from '../src/gorsel/karakter/bolge.js';
import { yardimci, DOKU } from './karakter-ortak.mjs';
import { smin, smax, yum, sinirla, karis, koni, kure, elips, kesit, gur, kivrim, boru } from './karakter-sdf.mjs';
const Y = yardimci(RIG.buyuk), { S, H, K1, KU, L1, LA, kol, bacak, AY } = Y, PI = Math.PI;
export const MB = RIG.buyuk.basM;
const yan = f => (x, y, z, n, i, t) => f(t), bol = (b, t0 = 0, t1 = 1) => (x, y, z, n, i, t) => [B[b], t ? t1 : t0];

// ---------- baş ----------
export function basB(x, y, z, kulak = true) {
  const X = Math.abs(x), v = y - MB[1], w = z - MB[2];
  let d = elips(X, v - .03, w + .013, .0965, .104, .113); d = smin(d, elips(X, v + .048, w - .018, .0815, .086, .084), .05); d = smin(d, elips(X - .043, v + .036, w - .058, .036, .031, .034), .03);
  d = smin(d, elips(X, v + .115, w - .06, .033, .023, .027), .035); d = smin(d, elips(X, v + .078, w - .084, .032, .024, .017), .024); d = smin(d, elips(X - .026, v - .034, w - .088, .036, .011, .015), .022);
  d = smax(d, -elips(X - .0415, v - .011, w - .1225, .027, .021, .02), .024); d = smin(d, koni(X, v, w, [0, .022, .096], [0, -.024, .1165], .0075, .0125), .02); d = smin(d, elips(X, v + .0285, w - .1225, .0175, .0142, .0155), .011); d = smin(d, elips(X - .014, v + .031, w - .1105, .0105, .0095, .0115), .007);
  if (kulak && X > .07) { const kx = X - .0985, ky = v - .004, kz = w + .01, ca = Math.cos(.4), sa = Math.sin(.4), a = kx * ca + kz * sa, b = -kx * sa + kz * ca, r = Math.hypot(ky / 1.4, b * 1.12 + ky * .12); let k = smax(r - .0255, Math.abs(a - .002) - .0055, .006); k = smax(k, -elips(a - .008, ky, b - .003, .007, .021, .013), .005); d = smin(d, smin(k, kure(a, ky + .029, b - .005, .009), .009), .009); }
  return d;
}
const boyunF = (x, y, z) => koni(x, y, z, [0, 1.4, -.02], [0, 1.53, -.008], .064, .057), basBoyun = (x, y, z) => smin(basB(x, y, z), smax(boyunF(x, y, z), 1.395 - y, .01), .024);
const basW = (x, y, z) => { const t = yum(1.475, 1.535, y + Math.max(0, z) * .35), u = yum(1.405, 1.465, y); return { bas: t, boyun: (1 - t) * u, gogus: (1 - t) * (1 - u) }; };
const yanak = (x, y, z) => { const X = Math.abs(x), v = y - MB[1], w = z - MB[2], g = (a, b, c, r) => Math.exp(-((X - a) ** 2 + (v - b) ** 2 + (w - c) ** 2) / r / r); return Math.min(1, .6 * g(.052, -.03, .082, .026) + .5 * g(0, -.028, .13, .018) + (X > .095 ? .5 * yum(.095, .11, X) : 0)); };

// ---------- gövde ----------
const GB = kesit([[.76, .16, .125, -.015], [.84, .168, .132, -.014], [.92, .168, .132, -.006], [1.02, .163, .126, .004], [1.12, .168, .126, .006], [1.22, .176, .125, .0], [1.3, .17, .113, -.01], [1.355, .148, .093, -.02], [1.395, .104, .076, -.023], [1.43, .066, .062, -.02], [1.45, .06, .058, -.018]]);
const gob = k => (x, y, z) => k ? smin(GB(x, y, z), elips(x, y - 1.02, z - .045, .135, .135, .1 + k), .06) : GB(x, y, z);
const kolF = (x, y, z, sis = 0) => { const [a, u, f] = kol(x, y, z), t = sinirla(a, -.035, KU + .02), r = a < K1 ? karis(.0635, .0585, yum(.05, K1, a)) : karis(.0585, .05, yum(K1, KU, a)); return Math.hypot(a - t, u + .02 * yum(.06, -.04, a), f) - r - sis; };
const kolSon = (x, y, z, a0, R = .115) => { const [a, u, f] = kol(x, y, z); return Math.min(a - a0, R - Math.hypot(u, f)); };
const kir = (x, y, z, guc = 1) => { const t = Math.atan2(x, z), [a, u, f] = kol(x, y, z), n = gur(x * 9, y * 6, z * 9); let d = guc * (yum(1.05, .9, y) * .004 * kivrim(t * 6 + n * 2) + Math.exp(-((Math.abs(x) - .15) ** 2 + (y - 1.24) ** 2) / .006) * .005 * kivrim((y * .72 + Math.abs(x) * .7) * 95 + n * 2)) + n * .0018; if (a > .02 && Math.hypot(u, f) < .1) d += yum(.02, .09, a) * (.003 + .005 * Math.exp(-((a - K1) ** 2) / .004) + .003 * yum(KU - .1, KU - .04, a)) * kivrim(a * 85 + Math.atan2(f, u) * 1.4 + n * 2.2); return d; };
/** Gömlek: kolUcu = kesim, etek = alt uç */
const gomlek = (g, kolUcu, etek, ic = 0) => (x, y, z) => { let d = smin(gob(g)(x, y, z), kolF(x, y, z), .055) - kir(x, y, z, ic ? .5 : 1) + ic * Math.max(yum(1.445, 1.4, y), yum(.078, .09, Math.hypot(x, z + .02))); d = smax(d, etek - y, .006); d = smax(d, kolSon(x, y, z, kolUcu), .005); if (!ic) d = smax(d, -smax(d + .012, -kolSon(x, y, z, kolUcu - .02), .01), .004); if (Math.abs(x) < .016 && z > 0) d -= .0018; return smax(d, -koni(x, y, z, [0, 1.42, -.012], [0, 1.53, .006], .066, .085), .005); };
const yakaB = (x, y, z) => { const t = Math.atan2(x, z + .014), r = Math.hypot(x, z + .014), h = y - (1.438 - .014 * Math.cos(t)), uc = yum(.55, 0, Math.abs(t)); // gömlek yakası: öne doğru iki sivri uç
  let d = Math.max(Math.abs(r - .0705 - Math.max(0, -h) * .75) - .0072, Math.abs(h + .004 + .012 * uc) - .017 - .012 * uc); return smax(d, .009 * yum(.02, -.02, h) - Math.abs(x) - (z < 0 ? 1 : 0), .003) * .8; };
/** Önü açık hırka/cübbe */
const HU = kesit([[.33, .245, .2, -.012], [.45, .232, .19, -.012], [.62, .213, .172, -.013], [.78, .197, .156, -.013], [.9, .187, .149, -.007], [1.02, .181, .143, .004], [1.12, .184, .142, .006], [1.22, .191, .141, 0], [1.3, .185, .129, -.01], [1.355, .163, .109, -.02], [1.395, .119, .092, -.023], [1.43, .082, .077, -.02], [1.46, .074, .072, -.018]]);
const hirka = ({ g, alt, ac, genis, taban }) => { const G = genis ? HU : (x, y, z) => gob(g)(x, y, z) - .0165, dis = (x, y, z) => smin(G(x, y, z), kolF(x, y, z, .011), .055), ucu = KU - .03;
  const kes = (x, y, z) => { const X = Math.abs(x), on = z > -.02; return Math.max(alt - y, kolSon(x, y, z, ucu, .13), on ? ac + .55 * Math.max(0, y - 1.12) * (g ? .3 : .22) + (genis ? .05 * yum(.9, .4, y) : 0) - X : -1, -koni(x, y, z, [0, 1.415, -.014], [0, 1.53, .006], .079, .1)); };
  const f = (x, y, z) => { const t = Math.atan2(x, z), n = gur(x * 8, y * 5, z * 8); let d = dis(x, y, z) - kir(x, y, z, .7) - (genis ? yum(.95, .5, y) * .01 * Math.sin(t * 7 + n * 1.4) : 0); const c = kes(x, y, z), kol2 = kolSon(x, y, z, 0, .13) > 0 && z !== 9 && Math.hypot(kol(x, y, z)[1], kol(x, y, z)[2]) < .1 && kol(x, y, z)[0] > .06;
    let k = smax(d - (c > -.03 && !kol2 ? .0028 : 0) + (kol2 ? -.0025 * Math.exp(-(((kol(x, y, z)[0] - ucu + .034) / .005) ** 2)) : 0), -(d + .013), .004); if (kol2) k = smax(d, -smax(d + .0085, ucu - .012 - kol(x, y, z)[0], .004), .003); return smax(k, c, .006); };
  return { f, kes }; };
const HOCA = hirka({ g: 0, alt: .40, ac: .042, genis: true }), DEDE = hirka({ g: .03, alt: .82, ac: .055 });
// ---------- pantolon, ayakkabı ----------
const PB = LA - .025, KB = kesit([[.72, .11, .1, -.015], [.78, .146, .122, -.016], [.86, .158, .127, -.014], [.96, .15, .12, -.004], [1.02, .14, .112, .0]]);
const pant = (x, y, z) => { const [a, d, f] = bacak(x, y, z), n = gur(x * 9 + 5, y * 8, z * 9), t = Math.atan2(d, f), r = a < L1 ? karis(.089, .076, yum(-.02, L1, a)) : karis(.077, .07, yum(L1, LA, a)); let k = smin(Math.hypot(a - sinirla(a, -.01, LA), d, f + .008 * yum(.2, .7, a)) - r, KB(x, y, z), .045);
  k -= yum(.5, .74, a) * .0055 * kivrim(a * 105 + Math.sin(t + 1) * 1.7 + n * 1.6) + Math.exp(-((a - L1) ** 2) / .006) * .0045 * kivrim(a * 80 + t * .8 + n * 2) + n * .002; k += .022 * yum(.72, .81, y); k = smax(k, a - PB, .005); return smax(k, -smax(k + .013, PB - .025 - a, .01), .004); };
const govBacW = (x, y, z) => { const [a] = bacak(x, y, z), b = yum(-.07, .07, a) * yum(.98, .88, y), sol = yum(-.035, .035, x), w = Y.bacakW(Math.abs(x) + 1e-6, y, z), o = { kalca: 1 - b }; for (const k in w) { const c = k.slice(0, -1); o[c + 'L'] = b * w[k] * sol; o[c + 'R'] = b * w[k] * (1 - sol); } return o; };
const ayakW = (x, y, z) => { const w = Y.bacakW(x, y, z), b = yum(.07, .125, z - AY[2]); w.burunL = w.ayakL * b; w.ayakL *= 1 - b; return w; };
const corap = (x, y, z) => smax(Y.ayak(x, y, z) - .001 * gur(x * 25, y * 20, z * 25), y - .2, .01), ayakkabi = (x, y, z) => { let d = Y.ayak(x, y, z) - .0075; const Z = z - AY[2]; d -= .0035 * yum(.024, .02, y); d = smax(d, y - .098 - .02 * yum(.02, -.05, Z), .008); d = smax(d, .0005 - y, .004); d = smax(d, -smax(Y.ayak(x, y, z) - .001, .07 - y, .004), .003); return d; };
// ---------- eller ----------
const elF = (x, y, z) => { const [a, u, f] = kol(x, y, z); return smin(Math.hypot(a - sinirla(a, KU - .08, KU), u, f) - .031, Y.el(x, y, z), .018); }, onkolF = (x, y, z) => { const [a, u, f] = kol(x, y, z), r = a < K1 ? .05 : karis(.0475, .0305, yum(K1 + .02, KU, a)) + .005 * Math.exp(-((a - K1 - .07) ** 2) / .003); return smin(Math.hypot(a - sinirla(a, .1, KU), u, f) - r, Y.el(x, y, z), .018); };
// ---------- saç, sakal ----------
const cizgi = (x, w, on, arka) => karis(arka, on, yum(-.05, .055, w)), kc = (x, v, w) => Math.abs(x) > .08 ? .034 - Math.hypot((v - .004) / 1.25, w + .006) : -1;
const sacB = kel => (x, y, z) => { const v = y - MB[1], w = z - MB[2]; let d = elips(x, v - .03, w + .013, .0965 + .0095, .104 + .01, .113 + .0095); if (!kel) d = smax(d, v - .095, .012); d = smin(d, elips(x, v + .035, w + .045, .079, .062, .072), .035); if (d > .05) return d; d -= .0022 * kivrim(Math.atan2(x, w) * 16 + v * 30 + gur(x * 30, y * 30, z * 30) * 2);
  d = smax(d, cizgi(x, w, kel ? .2 : .07, -.062) - v, .012); if (kel) d = smax(d, -elips(x, v - .125, w - .03, .082, .072, .13), .015); return smax(smax(d, kc(x, v, w), .006), -(basB(x, y, z, false) + .003), .002); };
const sakalF = (x, y, z) => { const X = Math.abs(x), v = y - MB[1], w = z - MB[2]; let d = basB(x, y, z, false) - .0105; d = smin(d, elips(x, v + .125, w - .062, .05, .044, .034), .03); if (d > .04) return d; d -= .0028 * kivrim(x * 210 + Math.sin(v * 40) * 1.2 + gur(x * 30, y * 20, z * 30) * 2);
  const ust = karis(-.045, .012, yum(.045, .085, X)); d = smax(d, v - ust, .012); d = smax(d, -.022 - w + (v + .1) * -.2, .014); d = smax(d, -elips(x, v + .0725, w - .115, .031, .0165, .045), .007); return smax(smax(d, kc(x, v, w), .006), -(basB(x, y, z, false) + .001), .002); };
const biyik = (k, sark) => (x, y, z) => { const X = Math.abs(x), v = y - MB[1], w = z - MB[2]; let d = Math.min(koni(X, v, w, [.0045, -.0535, .1125], [.022, -.057, .1075], .0085 * k, .0085 * k), koni(X, v, w, [.022, -.057, .1075], [.039 * k, -.066 - sark, .088], .0085 * k, .0032)); return d - .0014 * kivrim(X * 330 + v * 60); };
const kasket = (x, y, z) => { const v = y - MB[1] - .062, w = z - MB[2] + .012, V = v * Math.cos(.05) + w * Math.sin(.05) * 0 - w * .06; let d = elips(x, V - .032, w - .004, .1275, .052, .142); d = smin(d, Math.max(Math.abs(Math.hypot(x / 1, w / 1.12) - .104) - .006, Math.abs(V - .002) - .016), .012); d -= .0014 * kivrim(Math.atan2(x, w) * 8); d = smax(d, -smax(Math.hypot(x, w / 1.12) - .0985, V - .02, .01), .005);
  const s = Math.max(Math.abs(V + .006 + (w - .1) * .32 + x * x * 1.6) - .0042, Math.hypot(x / .088, (w - .1) / .068) * .07 - .07, .085 - w); d = smin(d, s, .006); return smin(d, kure(x, V - .083, w - .004, .008), .006); };
const onlukF = (x, y, z) => { const G = (a, b, c) => gob(.045)(a, b, c) - .012, t = Math.atan2(x, z), alt = .56, d0 = karis(HO(x, y, z), G(x, y, z), yum(.82, 1.0, y)), d = d0 - (y < .95 ? .006 * Math.sin(t * 8) * yum(.95, .7, y) : 0); const en = y > 1.08 ? karis(1.35, .62, yum(1.08, 1.15, y)) : 1.35; const kes = Math.max(alt - y, y - 1.27, (Math.abs(t) - en) * .16); return smax(smax(d, -(d + .009), .003), kes, .006); };
const HO = kesit([[.5, .212, .192, .012], [.7, .2, .18, .012], [.86, .188, .168, .016], [.95, .183, .164, .02], [1.05, .18, .16, .02]]);
const askiF = (x, y, z) => { const X = Math.abs(x), d = smin(gob(.045)(x, y, z), kolF(x, y, z), .055) - .013; let b = Math.abs(X - karis(.095, .062, yum(1.22, 1.42, y))) - .011; return smax(smax(smax(d, -(d + .0105), .002), b, .003), Math.max(1.24 - y, -.03 - z), .003); };
const kemerF = (x, y, z) => { const d = smin(gob(.045)(x, y, z), GB(x, y, z), .02) - .012; return smax(smax(d, -(d + .01), .003), Math.abs(y - 1.075 + .02 * Math.cos(Math.atan2(x, z))) - .013, .003); };

function gozlukB() { const l = [], z0 = MB[2] + .1215, y0 = MB[1] + .008; for (const s of [1, -1]) { l.push(boru(Array.from({ length: 20 }, (_, i) => { const t = i / 20 * 2 * PI, a = Math.cos(t) * .0265, b = Math.sin(t) * .0225; return [s * (.0425 + a), y0 + b, z0 - (.0425 + a) ** 2 * 3.4 + .006]; }), .0023, 5, true)); const d = .069; l.push(boru([[s * d, y0 + .004, z0 - d * d * 3.4 + .006], [s * .093, y0 + .008, z0 - .06], [s * .1, y0 + .01, MB[2]], [s * .102, y0 - .004, MB[2] - .02]], .002, 5)); } l.push(boru([[.0165, y0 + .003, z0 + .0045], [0, y0 + .007, z0 + .008], [-.0165, y0 + .003, z0 + .0045]], .002, 5)); return topla(l); }
const topla = l => { const V = [], N = [], F = []; for (const b of l) { const o = V.length / 3; V.push(...b.V); N.push(...b.N); F.push(...b.F.map(i => i + o)); } return { V, N, F }; };
const baston = () => topla([boru([[0, 0, 0], [0, .3, 0], [0, .6, 0], [0, .78, 0], [0, .83, -.006], [0, .862, -.028], [0, .868, -.058], [0, .85, -.084], [0, .82, -.093]], u => .0115 + .003 * u, 9)]);

export function buyukParcalari() {
  const tum = (...f) => (x, y, z) => Math.min(...f.map(g => g(x, y, z))), gm = gomlek(0, KU - .015, .84, .009), gd = gomlek(.03, KU - .015, .8, .011), gk = gomlek(.045, .2, .84), ust = g => Y.ustW(gob(g), kolF, .045), kSag = [-.17, 1.38, -.17, .17, 1.8, .18];
  const hW = (x, y, z) => y < .92 && kol(x, y, z)[0] < .1 || y < .7 ? Y.etekW(x, y, z, .92, .66, .09, .92) : ust(0)(x, y, z), gW = (x, y, z) => [Math.abs(Math.atan2(x, z)) * .17 * DOKU, (y - Math.abs(z) * .6) * DOKU], uv = (x, y, z) => kol(x, y, z)[0] > .06 && Math.hypot(kol(x, y, z)[1], kol(x, y, z)[2]) < .1 ? Y.uvKol(x, y, z) : gW(x, y, z);
  const e = Y.kolNokta(KU, 0, 0), elK = [0, e[1] - .2, -.14, e[0] + .2, S[1] + .1, .12], hk = [-.52, .34, -.24, .52, 1.52, .24], gut = [-.55, .78, -.2, .55, 1.5, .24], bek = Y.tek, tel = b => (x, y, z) => [B[b], sinirla(.5 + .5 * gur(x * 70, y * 28, z * 70), 0, 1)];
  const basG = tum(basBoyun, sakalF, gm);
  return [
    { ad: 'bas_b', f: basBoyun, kutu: [-.14, 1.38, -.15, .14, 1.79, .17], h: .0034, ucgen: 2300, agirlik: basW, bolge: (x, y, z) => [B.ten, yanak(x, y, z)], aoF: tum(basBoyun, gm) },
    { ad: 'el_b', f: elF, kutu: elK, h: .0036, ucgen: 520, agirlik: Y.elW, bolge: (x, y, z) => [B.ten, .35 * yum(.09, .15, kol(x, y, z)[0] - KU)], aoF: tum(elF, gm), ayna: true },
    { ad: 'kol_b', f: onkolF, kutu: elK, h: .0036, ucgen: 700, agirlik: Y.elW, bolge: (x, y, z) => [B.ten, .35 * yum(.09, .15, kol(x, y, z)[0] - KU)], aoF: tum(onkolF, gk), ayna: true },
    ...[['gomlek_h', gm, 0, 1500], ['gomlek_d', gd, .03, 1500], ['gomlek_k', gk, .045, 1900]].map(([ad, f, g, n]) => ({ ad, f, kutu: gut, h: .0048, ucgen: n, agirlik: ust(g), bolge: bek('gomlek'), uv, aoF: tum(f, basBoyun, pant) })),
    { ad: 'yaka_b', f: yakaB, kutu: [-.12, 1.36, -.12, .12, 1.48, .12], h: .0024, ucgen: 800, agirlik: () => ({ gogus: .85, boyun: .15 }), bolge: () => [B.gomlek, .25], uv: gW, aoF: tum(yakaB, gm, basBoyun) },
    { ad: 'hirka_h', f: HOCA.f, kutu: hk, h: .0048, ucgen: 3900, agirlik: hW, bol: (x, y, z) => HOCA.kes(x, y, z) + .027, bolge: bol('hirka'), uv, aoF: tum(HOCA.f, gm) },
    { ad: 'hirka_d', f: DEDE.f, kutu: gut, h: .005, ucgen: 2800, agirlik: ust(.03), bol: (x, y, z) => DEDE.kes(x, y, z) + .027, bolge: bol('hirka'), uv, aoF: tum(DEDE.f, gd) },
    { ad: 'pant_b', f: pant, kutu: [-.3, .06, -.17, .3, 1.04, .17], h: .0052, ucgen: 1700, agirlik: govBacW, bolge: bek('pantolon'), uv: Y.uvBacak, aoF: tum(pant, ayakkabi) },
    { ad: 'corap_b', f: corap, kutu: [0, -.01, -.14, .27, .22, .2], h: .0046, ucgen: 200, agirlik: ayakW, bolge: bek('corap'), uv: (x, y, z) => [z * DOKU, x * DOKU + y * DOKU], aoF: tum(corap, pant), ayna: true },
    { ad: 'ayakkabi_b', f: ayakkabi, kutu: [0, -.01, -.14, .27, .16, .22], h: .0034, ucgen: 480, agirlik: ayakW, bol: (x, y, z) => .0205 - y, bolge: bol('ayakkabi'), aoF: tum(ayakkabi, pant), ayna: true },
    { ad: 'sac_h', f: sacB(false), kutu: kSag, h: .0038, ucgen: 1100, agirlik: () => 'bas', bolge: tel('sac'), aoF: tum(sacB(false), basBoyun) },
    { ad: 'sac_kel', f: sacB(true), kutu: kSag, h: .0038, ucgen: 900, agirlik: () => 'bas', bolge: tel('sac'), aoF: tum(sacB(true), basBoyun) },
    { ad: 'sakal', f: sakalF, kutu: kSag, h: .0036, ucgen: 1500, agirlik: () => 'bas', bolge: tel('sakal'), aoF: basG },
    { ad: 'biyik_h', f: biyik(1, .004), kutu: kSag, h: .0026, ucgen: 320, agirlik: () => 'bas', bolge: tel('sakal'), aoF: tum(biyik(1, .004), basBoyun) },
    { ad: 'biyik_k', f: biyik(1.32, .002), kutu: kSag, h: .0026, ucgen: 360, agirlik: () => 'bas', bolge: tel('sakal'), aoF: tum(biyik(1.32, .002), basBoyun) },
    { ad: 'kasket', f: kasket, kutu: [-.17, 1.62, -.2, .17, 1.8, .22], h: .0036, ucgen: 1100, agirlik: () => 'bas', bolge: bek('takke'), uv: (x, y, z) => [x * DOKU, z * DOKU], aoF: tum(kasket, basBoyun) },
    { ad: 'onluk', f: onlukF, kutu: [-.26, .54, -.05, .26, 1.3, .28], h: .0046, ucgen: 1500, agirlik: (x, y, z) => y < .92 ? Y.etekW(x, y, z, .92, .7, .09, .9) : Y.govdeW(y), bol: (x, y, z) => .635 - y, bolge: bol('onluk'), uv: gW, aoF: tum(onlukF, gk) },
    { ad: 'aski', f: tum(askiF, kemerF), kutu: [-.24, 1.0, -.2, .24, 1.5, .24], h: .0032, ucgen: 1500, agirlik: ust(.045), bolge: () => [B.onluk, .0], uv: gW, aoF: tum(askiF, gk) },
    { ad: 'gozluk_b', ...gozlukB(), agirlik: () => 'bas', yumusat: 0, bolge: bek('gozluk') },
    { ad: 'baston', ...baston(), agirlik: () => 'kalca', yumusat: 0, bolge: bek('baston') },
  ];
}
