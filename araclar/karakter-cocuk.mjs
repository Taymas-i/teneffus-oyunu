// Çocuk parçaları. Ölçüler boy=1 içindir (takke dahil ~1.35 m).
import { RIG } from '../src/gorsel/karakter/rig.js'; import { B } from '../src/gorsel/karakter/bolge.js';
import { yardimci, DOKU } from './karakter-ortak.mjs';
import { smin, smax, yum, sinirla, karis, koni, kure, elips, kesit, gur, kivrim, boru, egim } from './karakter-sdf.mjs';
const Y = yardimci(RIG.cocuk), { S, H, K1, KU, L1, LA, kol, bacak, kolNokta, bacakNokta } = Y, PI = Math.PI;
export const M = RIG.cocuk.basM; // baş merkezi

// ---------- baş ----------
export function basSDF(x, y, z, kulak = true) {
  const X = Math.abs(x), v = y - M[1], w = z - M[2];
  let d = elips(X, v - 0.03, w + 0.014, 0.1215, 0.116, 0.128);
  d = smin(d, elips(X, v + 0.046, w - 0.02, 0.1, 0.092, 0.096), 0.055);
  d = smin(d, elips(X - 0.051, v + 0.057, w - 0.058, 0.0475, 0.044, 0.046), 0.035); // yanak
  d = smin(d, elips(X, v + 0.12, w - 0.068, 0.03, 0.0215, 0.025), 0.04); // çene
  d = smin(d, elips(X, v + 0.086, w - 0.094, 0.034, 0.024, 0.018), 0.03); // ağız kabarıklığı
  d = smax(d, -elips(X - 0.052, v - 0.004, w - 0.146, 0.036, 0.034, 0.026), 0.034); // göz çukuru
  d = smin(d, koni(X, v, w, [0, 0.006, 0.105], [0, -0.032, 0.1185], 0.006, 0.0095), 0.024); d = smin(d, elips(X, v + 0.034, w - 0.128, 0.0135, 0.0112, 0.0125), 0.011); d = smin(d, elips(X - 0.0105, v + 0.037, w - 0.118, 0.0085, 0.0078, 0.0095), 0.007);
  if (kulak && X > 0.08) { const kx = X - 0.1235, ky = v + 0.004, kz = w + 0.012, ca = Math.cos(0.42), sa = Math.sin(0.42), a = kx * ca + kz * sa, b = -kx * sa + kz * ca, r = Math.hypot(ky / 1.35, b * 1.12 + ky * .12);
    let k = Math.max(r - 0.0262, Math.abs(a) - 0.0045) ; k = smax(r - 0.0262, Math.abs(a - 0.002) - 0.006, 0.007); k = smax(k, -elips(a - 0.0085, ky + 0.001, b - 0.0035, 0.0075, 0.021, 0.0135), 0.005); k = smin(k, kure(a, ky + 0.027, b - 0.006, 0.0085), 0.009); d = smin(d, k, 0.009); }
  return d;
}
const boyunF = (x, y, z) => koni(x, y, z, [0, 0.92, -0.012], [0, 1.02, -0.004], 0.049, 0.0455);
const basBoyun = kulak => (x, y, z) => smin(basSDF(x, y, z, kulak), smax(boyunF(x, y, z), 0.925 - y, 0.01), 0.022);
const basW = (x, y, z) => { const t = yum(0.968, 1.012, y + Math.max(0, z) * .35), u = yum(0.925, 0.962, y); return { bas: t, boyun: (1 - t) * u, gogus: (1 - t) * (1 - u) }; };
const yanak = (x, y, z) => { const X = Math.abs(x), v = y - M[1], w = z - M[2], g = (a, b, c, r) => Math.exp(-((X - a) ** 2 + (v - b) ** 2 + (w - c) ** 2) / r / r); return Math.min(1, 0.95 * g(0.068, -0.05, 0.092, 0.03) + 0.5 * g(0, -0.034, 0.138, 0.016) + (X > 0.118 ? 0.55 * yum(0.118, 0.135, X) : 0) + 0.12 * g(0, -0.12, 0.09, 0.02)); };

// ---------- erkek üst: tişört ----------
const TG = kesit([[0.47, .1385, .114, -.012], [0.53, .1375, .1135, -.009], [0.60, .127, .108, -.001], [0.68, .1175, .1005, .006], [0.76, .1165, .0945, .001], [0.83, .1165, .09, -.006], [0.885, .1095, .08, -.012], [0.915, .092, .066, -.0145], [0.935, .067, .0535, -.014], [0.955, .044, .044, -.012]]);
const omuz = (x, y, z, r1, r2, son) => { const [a, u, f] = kol(x, y, z); return koni(a, u, f, [-0.022, -0.02, 0.004], [son, 0, 0], r1, r2); };
/** Kolun a0'dan sonrası (gövdeye dokunmaz): kesim mesafesi, içeride artı */
const kolSon = (x, y, z, a0, R = .078) => { const [a, u, f] = kol(x, y, z); return Math.min(a - a0, R - Math.hypot(u, f)); };
const kir = (x, y, z) => { // tişört kıvrımları
  const t = Math.atan2(x, z), a = kol(x, y, z)[0], et = yum(0.68, 0.5, y), n = gur(x * 14, y * 9, z * 14);
  let d = et * 0.0042 * kivrim(t * 5 + n * 1.6 + Math.sin(y * 22) * .5) + yum(0.75, 0.6, y) * yum(0.045, 0.1, Math.abs(x)) * 0.0028 * kivrim(y * 105 + n * 2.5 + Math.abs(t) * 2.2);
  const kp = Math.exp(-((Math.abs(x) - 0.1) ** 2 + (y - 0.83) ** 2) / 0.0032); d += kp * 0.0034 * kivrim((y * 0.72 + Math.abs(x) * 0.7) * 150 + n * 2); if (a > 0.02 && kolSon(x, y, z, .0) > 0) d += yum(0.02, 0.06, a) * 0.0024 * kivrim(a * 120 + Math.atan2(z - S[2], y - .8) * 1.5 + n * 2);
  return d + n * 0.0012; };
const tSade = (x, y, z) => smin(TG(x, y, z), omuz(x, y, z, 0.037, 0.0565, 0.12), 0.042);
const ETEK_E = 0.492, etekUc = (x, z) => ETEK_E + 0.004 * Math.sin(Math.atan2(x, z) * 3 + 1);
const tisortF = (x, y, z) => { const [a] = kol(x, y, z), eu = etekUc(x, z); let d = tSade(x, y, z) - kir(x, y, z); const b1 = Math.abs(y - eu - 0.0075) < 0.0075 ? 0.0013 : 0, b2 = Math.abs(a - 0.1075) < 0.0075 && kolSon(x, y, z, 0) > 0 ? 0.0013 : 0; d -= b1 + b2;
  let k = smax(d, eu - y, 0.004); k = smax(k, kolSon(x, y, z, .115), 0.004); // etek ve kol ağzı kesimi
  k = smax(k, -smax(d + 0.0135, y - eu - 0.014, 0.008), 0.003); k = smax(k, -smax(d + 0.0105, -kolSon(x, y, z, .099), 0.008), 0.003);
  return smax(k, -koni(x, y, z, [0, 0.94, -0.006], [0, 1.03, 0.0], 0.0545, 0.075), 0.004); };
const yakaYol = Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 2 * PI, a = Math.sin(t) * 0.0575, b = Math.cos(t) * 0.0535; return [a, 0.9435 - 0.0105 * Math.cos(t) - 0.002, -0.008 + b]; });
const yakaF = (x, y, z) => { const t = Math.atan2(x, z + 0.008), a = Math.sin(t) * 0.0565, b = Math.cos(t) * 0.0535, dy = y - (0.941 - 0.011 * Math.cos(t)), dr = Math.hypot(x, z + .008) - Math.hypot(a, b); return Math.hypot(dr * 1.15 + dy * .35, dy * .72) - 0.0088 - 0.0004 * Math.sin(t * 60); };

// ---------- pantolon ----------
const PB = LA - 0.02; // paça ucu
const bacakG = (x, y, z, r0, r1, r2) => { const [a, d, f] = bacak(x, y, z); const r = a < L1 ? karis(r0, r1, yum(-0.02, L1, a)) : karis(r1, r2, yum(L1, LA, a)), t = sinirla(a, -0.01, LA); return Math.hypot(a - t, d * 1.02, f + 0.006 * yum(.1, .4, a)) - r; };
const KAL = kesit([[0.455, .07, .072, -.012], [0.49, .104, .094, -.014], [0.53, .115, .099, -.012], [0.6, .109, .094, -.002], [0.64, .1, .088, .002]]);
const pantolonF = (x, y, z) => { const [a, d, f] = bacak(x, y, z), n = gur(x * 13 + 5, y * 11, z * 13), t = Math.atan2(d, f);
  let k = smin(bacakG(x, y, z, 0.0655, 0.0565, 0.0535), KAL(x, y, z), 0.03);
  k -= yum(.3, .44, a) * 0.0042 * kivrim(a * 165 + Math.sin(t + 1) * 1.7 + n * 1.6) + Math.exp(-((a - L1) ** 2) / 0.0024) * karis(.0045, .0015, yum(-.02, .03, f)) * kivrim(a * 130 + t * .8 + n * 2) + Math.exp(-((a - 0.02) ** 2) / .003) * .0035 * kivrim((a * .8 + d) * 110 + n * 2) + n * .0014;
  if (Math.abs(a - PB + 0.007) < 0.007) k -= 0.0014; k += .016 * yum(.48, .53, y);
  k = smax(k, a - PB, 0.004); return smax(k, -smax(k + 0.0105, PB - 0.02 - a, 0.008), 0.003); };
const govBacW = (x, y, z) => { const dk = KAL(x, y, z), [a] = bacak(x, y, z), b = yum(-0.045, 0.045, a) * yum(0.62, 0.55, y), sol = yum(-0.022, 0.022, x), w = Y.bacakW(Math.abs(x) + 1e-6, y, z), o = { kalca: 1 - b }; for (const k in w) { const c = k.slice(0, -1); o[c + 'L'] = b * w[k] * sol; o[c + 'R'] = b * w[k] * (1 - sol); } return o; };

// ---------- kız üst: uzun kollu tunik, şalvar, başörtüsü ----------
const KE = 0.335, KG = kesit([[0.3, .158, .146, -.004], [0.37, .154, .139, -.004], [0.46, .1455, .127, -.006], [0.54, .134, .114, -.004], [0.62, .1165, .1005, .002], [0.69, .107, .0925, .004], [0.77, .1125, .092, 0], [0.84, .1125, .0885, -.006], [0.885, .106, .078, -.012], [0.915, .09, .065, -.0145], [0.935, .065, .053, -.014], [0.955, .044, .044, -.012]]);
const kKol = (x, y, z, sis = 0) => { const [a, u, f] = kol(x, y, z), t = sinirla(a, -0.022, KU + .02), r = a < K1 ? karis(0.0415, 0.0435, yum(-.03, .07, a)) - .002 * yum(.09, K1, a) : karis(0.0415, 0.0405, yum(K1, KU, a)); return Math.hypot(a - t, u + 0.02 * yum(0.05, -.03, a), f) - r - sis; };
const kSade = (x, y, z) => smin(KG(x, y, z), kKol(x, y, z), 0.04);
const tunikF = (x, y, z) => { const [a, u, f] = kol(x, y, z), t = Math.atan2(x, z), n = gur(x * 11, y * 7, z * 11), eu = KE + 0.005 * Math.sin(t * 2 + .6), et = yum(0.64, 0.38, y);
  let k = kSade(x, y, z); k -= et * 0.0085 * Math.sin(t * 9 + n * 1.3 + Math.sin(t * 2) * .8) + yum(.56, .7, y) * yum(.8, .66, y) * .002 * kivrim(t * 8 + n * 2) + n * .0012;
  if (a > 0.03 && Math.hypot(u, f) < .075) k -= yum(.03, .08, a) * (.0026 + .0028 * Math.exp(-((a - K1) ** 2) / .0016) + .002 * yum(KU - .07, KU - .03, a)) * kivrim(a * 135 + Math.atan2(f, u) * 1.4 + n * 2.2);
  const man = KU - 0.012; if (kolSon(x, y, z, 0) > 0) k += .0042 * Math.exp(-(((a - man + .0245) / .0045) ** 2)) - .0012 * yum(man - .02, man - .012, a); if (y < 0.70 && y > .686) k += 0; if (y - eu < 0.016) k -= 0.0014;
  k = smax(k, eu - y, 0.005); k = smax(k, kolSon(x, y, z, man), 0.004); k = smax(k, -smax(k + 0.012, y - eu - 0.035, 0.012), 0.003); return smax(k, -koni(x, y, z, [0, 0.95, -0.006], [0, 1.03, 0], .048, .07), .004); };
const tunikUst = Y.ustW(KG, kKol), tunikW = (x, y, z) => { if (y < 0.56 && kol(x, y, z)[0] < .05 || y < .4) return Y.etekW(x, y, z, 0.565, 0.41, .06, .92); return tunikUst(x, y, z); };
const SB = LA - 0.035, salvarF = (x, y, z) => { const [a, d, f] = bacak(x, y, z), n = gur(x * 13 + 5, y * 9, z * 13), t = Math.atan2(d, f), r = karis(0.0615, 0.062, yum(0, .34, a)) - 0.031 * yum(SB - .075, SB - .012, a) ** 1.5;
  let k = Math.hypot(a - sinirla(a, -.01, LA), d, f + .004) - r; k = smin(k, KAL(x, y, z), .03); k -= yum(.12, .3, a) * yum(SB, SB - .03, a) * .0042 * Math.sin(t * 9 + n * 1.5) + n * .002; if (a > SB - .012) k = Math.min(k, 1); k += .018 * yum(.35, .42, y); return smax(k, a - SB, .004); };
const lastikF = (x, y, z) => { const [a, d, f] = bacak(x, y, z), t = Math.atan2(d, f); return Math.hypot(Math.max(0, Math.abs(a - SB + .002) - .008), Math.hypot(d, f + .004) - .0345 - .0012 * Math.sin(t * 22)) - .0042; };
const corapF = (x, y, z) => { const [a] = bacak(x, y, z); let d = Y.ayak(x, y, z); d -= yum(.09, .075, y) * 0 + .0012 * gur(x * 30, y * 24, z * 30); return smax(d, y - 0.135, .008); };

// başörtüsü: başı saran kabuk + çene altı + omza inen dökümlü parça
const yuzAc = (x, y, z) => { const v = y - M[1] + 0.022, X = x / (v < 0 ? .086 + .1 * Math.max(-.1, v) * .35 : .086), V = v / (v > 0 ? .093 : .102); return (Math.hypot(X, V) - 1) * .088; };
const ortuBas = (x, y, z) => { const v = y - M[1], w = z - M[2]; let d = elips(x, v - .029, w + .017, .1345, .129, .143); d = smin(d, elips(x, v + .05, w - .01, .1265, .108, .1215), .06); return d; };
const PEL = kesit([[0.77, .185, .15, -.012], [0.80, .172, .143, -.012], [0.85, .151, .127, -.013], [0.895, .127, .108, -.012], [0.935, .099, .0935, -.006], [0.97, .086, .088, -.002], [1.01, .088, .092, .002], [1.05, .096, .1, .002]]);
const ortuUc = (x, z) => { const t = Math.atan2(x, z); return .826 - .032 * Math.max(0, Math.cos(t)) ** 3 - .05 * Math.max(0, -Math.cos(t)) ** 2.4 + .018 * Math.abs(Math.sin(t)) ** 3 + .004 * Math.sin(t * 5 + 1); };
const ortuKalin = tur => (x, y, z) => { const t = Math.atan2(x, z + .01), n = gur(x * 9 + 3, y * 7, z * 9); let g = ortuBas(x, y, z), p = PEL(x, y, z);
  p -= yum(.98, .86, y) * (.0062 * Math.sin(t * 8 + Math.sin(t * 3 + 1) * 1.1 + y * 14 + n * 1.2)) + yum(.90, .97, y) * yum(1.04, .97, y) * .004 * kivrim(y * 150 + t * 2.2 + n * 2);
  g -= yum(.02, -.09, z - M[2]) * .0032 * kivrim((y - M[1]) * 62 + Math.abs(x) * 26 + n * 1.6) + yum(-.02, -.1, y - M[1]) * .003 * kivrim(t * 9 + y * 60 + n * 2); let d = smin(g, p, .03);
  // çapraz sarılan kat: sol şakaktan sağ omza
  if (tur === 1) { // çene altında düğüm, iki uç göğse iner
    const X = Math.abs(x), u = Math.hypot(x, y - .93); d = smin(d, Math.min(koni(X, y, z, [.108, M[1] - .05, .05], [.05, .985, .092], .01, .0135), koni(X, y, z, [.05, .985, .092], [.012, .934, .104], .0135, .011)), .012);
    const yp = (cx, cy, cz, r) => elips(x - cx, y - cy, z - cz, r, r * 1.05, r * .55), uc = s => { let e = 1; for (let i = 0; i < 6; i++) { const t = i / 5; e = smin(e, yp(s * (.012 + .034 * t), .918 - .078 * t, .111 + .012 * Math.sin(t * 2.2), .0125 + .0105 * t), .016); } return e - .0016 * kivrim((x * s - .3 * (.93 - y)) * 420); };
    d = smin(d, Math.min(uc(1), uc(-1)), .004); return smin(d, elips(x, y - .932, z - .113, .0165, .0145, .0125) - .001 * kivrim(x * 500 + u * 60), .003); }
  if (tur === 2) { // yanda, omuz önünde düğüm
    const D0 = [.066, .925, .088]; d = smin(d, Math.min(koni(x, y, z, [-.11, M[1] - .04, .05], [-.03, .99, .098], .011, .016), koni(x, y, z, [-.03, .99, .098], D0, .016, .0125)), .014); const uc = (a, b) => koni(x, y, z * 1.0, D0, a, .009, b) ; d = smin(d, Math.min(uc([.05, .85, .118], .019), uc([.098, .857, .1], .0175)) - .0014 * kivrim(x * 330 + y * 90), .006); return smin(d, elips(x - D0[0], y - D0[1], z - D0[2] - .01, .0155, .015, .013) - .0009 * kivrim((x + y) * 420), .003); }
  const A = [.112, M[1] - .03, .05], C = [.03, 1.0, .095], D = [-.085, .925, .07]; d = smin(d, Math.min(koni(x, y, z, A, C, .012, .017), koni(x, y, z, C, D, .017, .02)), .016); return d; };
const ortuT = tur => { const KL = ortuKalin(tur); return (x, y, z) => { let d = smin(KL(x, y, z), basSDF(x, y, z, false) - .0085, .008); const ac = yuzAc(x, y, z), on = z - M[2] - .008; d -= on > 0 ? .0036 * Math.exp(-((ac - .0065) ** 2) / .00005) : 0; const uc = ortuUc(x, z); if (y - uc < .013) d -= .0012;
  let k = smax(d, -smax(d + .0115, Math.min(y - uc - .025, 1), .01), .003); // etek altı boş
  k = smax(k, uc - y, .004); k = smax(k, -smax(ac, -on, .012), .006); // yüz açıklığı
  return smax(k, -(basSDF(x, y, z, false) - .001), .002); }; }, ortuF = ortuT(0);
const ortuW = (x, y, z) => { const t = yum(.945, 1.018, y + Math.max(0, z) * .25), a = yum(.10, .175, Math.abs(x)) * yum(.93, .87, y), Yn = x >= 0 ? 'L' : 'R', o = { bas: t, boyun: (1 - t) * yum(.93, .98, y) * .7 }; const k = 1 - o.bas - o.boyun; o['koprucuk' + Yn] = k * a * .5; o['ustkol' + Yn] = k * a * .3; const u = .75 * yum(.925, .835, y) * (1 - a), on = yum(-.03, .03, z); o.gogus = k * (1 - a * .8) * (1 - u); o.ortuO = k * (1 - a * .8) * u * on; o.ortuA = k * (1 - a * .8) * u * (1 - on); return o; };

// ---------- yelek ----------
const yelekF = (sade, alt) => (x, y, z) => { const X = Math.abs(x), d = sade(x, y, z) - .0125 - .0035 * yum(.7, .55, y) - .0035 * yum(.84, .88, y), on = z > -.02;
  const kes = Math.max(alt - y + (on ? -.0 : .0), kolSon(x, y, z, karis(.026, -.002, yum(.84, .93, y)), .083), on ? .03 + 1.05 * Math.max(0, y - .80) * (y > .8 ? .22 : 0) + .012 * yum(.56, .5, y) - X : -1, X - karis(.2, .106, yum(.83, .9, y)));
  const kenar = kes > -.0085 ? .0022 : 0; let k = smax(d - kenar, -(d + .0085), .003); k = smax(k, kes, .004); return smax(k, -koni(x, y, z, [0, .93, -.008], [0, 1.05, 0], .064, .08), .004); };
const yelekKenar = (sade, alt) => (x, y, z) => { const X = Math.abs(x), on = z > -.02; return Math.max(alt - y, kolSon(x, y, z, karis(.026, -.002, yum(.84, .93, y)), .083), on ? .03 + 1.05 * Math.max(0, y - .80) * (y > .8 ? .22 : 0) + .012 * yum(.56, .5, y) - X : -1, X - karis(.2, .106, yum(.83, .9, y)), -(koni(x, y, z, [0, .93, -.008], [0, 1.05, 0], .064, .08))); };
/** Yelek omzu kolla az kalkar */
const yelekW = f => (x, y, z) => { const w = f(x, y, z), o = {}; for (const k in w) { const t = /ustkol|onkol/.test(k) ? .55 : 1; o[k] = (o[k] || 0) + w[k] * t; o.gogus = (o.gogus || 0) + w[k] * (1 - t); } const g = z > 0 ? .8 * yum(.86, .6, y) * yum(.115, .07, Math.abs(x)) : .72 * yum(.74, .52, y) * yum(.005, -.06, z); for (const k in o) o[k] *= 1 - g; const e = z > 0 ? (x > 0 ? 'yelekL' : 'yelekR') : 'yelekA'; o[e] = (o[e] || 0) + g; return o; };
const yelekUV = (x, y, z) => [Math.atan2(x, -z) / PI * 60, (y - .48) / .48 * 120]; // -60..60, 0..120: desen dokusu

// ---------- terlik ----------
export const TERLIK_TABAN = .017;
const AY = Y.AY, tabanIz = (X, Z) => { const ic = Z > 0 ? -.004 : 0, u = sinirla(Z, -.014, .088), t = (u + .014) / .102, r = karis(.0365, .0435, yum(0, .7, t)) - .004 * Math.exp(-((t - .38) ** 2) / .02); return Math.hypot(X - ic, Z - u) - r; };
const terlikTaban = (x, y, z) => { const X = Math.abs(x) - AY[0], Z = z - AY[2], d = tabanIz(X, Z), v = Math.abs(y + TERLIK_TABAN / 2 - .002) - TERLIK_TABAN / 2 - .002, oy = Math.abs(y + .0075) < .0018 ? .0016 : 0; let k = smax(d + oy, v, .005); return smax(k, -smax(d + .006, .0008 - y, .003), .002); };
const terlikBant = (x, y, z) => { const X = Math.abs(x) - AY[0], Z = z - AY[2], d = Y.ayak(x, y, z), g = Math.max(d - .0085, .0015 - d), ic = smax(g, Math.max(Z - .083 + (y > .02 ? (y - .02) * .35 : 0), .026 + (y - .01) * .25 - Z), .004); return smax(ic, -.004 - y, .003); };

// ---------- gözlük ----------
function gozluk() { const l = [], z0 = M[2] + .1315, y0 = M[1] - .005; for (const s of [1, -1]) { l.push(boru(Array.from({ length: 22 }, (_, i) => { const t = i / 22 * 2 * PI, a = Math.cos(t) * .0325, b = Math.sin(t) * .0305; return [s * (.0525 + a), y0 + b, z0 - (.0525 + a) ** 2 * 3.1 + .006]; }), .0027, 6, true)); const d = (.0525 + .0325); l.push(boru([[s * d, y0 + .006, z0 - d * d * 3.1 + .006], [s * .112, y0 + .008, z0 - .06], [s * .1235, y0 + .008, M[2] - .004], [s * .126, y0 - .006, M[2] - .024]], .0024, 5)); }
  l.push(boru([[.02, y0 + .004, z0 + .0045], [0, y0 + .0085, z0 + .008], [-.02, y0 + .004, z0 + .0045]], .0024, 5)); const V = [], N = [], F = []; for (const b of l) { const o = V.length / 3; V.push(...b.V); N.push(...b.N); F.push(...b.F.map(i => i + o)); } return { V, N, F }; }

// ---------- dikiş, cep, paça, çil: yüzeye oturan ince parçalar ----------
const yuzeye = (f, p, pay = 0) => { let [x, y, z] = p; for (let i = 0; i < 14; i++) { const g = egim(f, x, y, z).slice(0, 3), d = f(x, y, z) - pay; x -= g[0] * d * .85; y -= g[1] * d * .85; z -= g[2] * d * .85; } return [x, y, z]; };
const birlesik = l => { const V = [], N = [], F = []; for (const b of l) { const o = V.length / 3; V.push(...b.V); N.push(...b.N); F.push(...b.F.map(i => i + o)); } return { V, N, F }; };
const cizgiler = (f, yollar, r, pay = 0, n = 4) => birlesik(yollar.map(([yol, kapali]) => boru(yol.map(p => yuzeye(f, p, pay)), r, n, !!kapali)));
const ara = (A, C, n) => Array.from({ length: n + 1 }, (_, i) => A.map((v, j) => v + (C[j] - v) * i / n)), iki = l => l.concat(l.map(([y, k]) => [y.map(([a, b, c]) => [-a, b, c]), k]));
const bacakYan = (a, aci) => { const [x, y, z] = bacakNokta(a, Math.sin(aci) * .06, Math.cos(aci) * .06); return [x, y, z]; };
const pacaF = (x, y, z) => { const [a, d, f] = bacak(x, y, z), t = Math.atan2(d, f), q = Math.hypot(d * 1.02, f + .006); return smax(Math.abs(q - .0605 - .0006 * Math.sin(t * 5)) - .0042, Math.abs(a - PB + .0155) - .0165, .005); };
const kargoF = (x, y, z) => { const [a, d, f] = bacak(x, y, z), s = pantolonF(x, y, z), u = a - .195, k = Math.max(Math.abs(u) - .036, Math.abs(f + .004) - .03, .02 - d); let g = smax(smax(s - .0085, -(s + .003), .003), k, .005); return smin(g, smax(smax(s - .012, -(s + .003), .003), Math.max(Math.abs(a - .165) - .0095, Math.abs(f + .004) - .0325, .02 - d), .004), .001); };
const polo = (x, y, z) => { const t = Math.atan2(x, z + .008), r = Math.hypot(x, z + .008), h = y - (.944 - .012 * Math.cos(t)), uc = yum(.6, 0, Math.abs(t)); return smax(Math.max(Math.abs(r - .0565 - Math.max(0, -h) * .8) - .0062, Math.abs(h + .003 + .008 * uc) - .0125 - .008 * uc), .0045 + .32 * Math.max(0, -h) - Math.abs(x) - (z < 0 ? 1 : 0), .003) * .8; };

export function cocukParcalari() {
  const tum = (...f) => (x, y, z) => Math.min(...f.map(g => g(x, y, z)));
  const bE = basBoyun(true), bK = basBoyun(false), govE = tum(tisortF, pantolonF, bE), govK = tum(tunikF, salvarF, ortuF, bK), kolE = (x, y, z) => { const [a, u, f] = kol(x, y, z), r = a < K1 ? karis(.036, .0325, yum(0, K1, a)) : karis(.0325, .0205, yum(K1 + .02, KU, a)) + .0035 * Math.exp(-((a - K1 - .045) ** 2) / .0012); return smin(Math.hypot(a - sinirla(a, .05, KU), u, f) - r, Y.el(x, y, z), .012); };
  const elK = (x, y, z) => { const a = kol(x, y, z)[0]; return smin(Math.hypot(a - sinirla(a, KU - .05, KU), kol(x, y, z)[1], kol(x, y, z)[2]) - .021, Y.el(x, y, z), .012); };
  const elBol = (x, y, z) => [B.ten, .4 * yum(.055, .095, kol(x, y, z)[0] - KU) + .3 * Math.exp(-((kol(x, y, z)[0] - K1) ** 2) / .0006) * (kol(x, y, z)[1] > 0 ? 1 : 0)];
  const y1 = yelekF(tSade, .512), y2 = yelekF((x, y, z) => kSade(x, y, z) - yum(.6, .5, y) * .004, .5);
  const eS = kolNokta(KU, 0, 0), kolKut = [0, eS[1] - .13, -.09, eS[0] + .13, S[1] + .06, .08];
  const yBol = (x, y, z, n, i, t) => [B.yelek, t], yKen = kf => (x, y, z) => kf(x, y, z) + .0088 + .03 * yum(.872, .884, y) * yum(-.05, -.035, z); // omuz askısı tümüyle biye rengi
  return [
    { ad: 'bas_e', f: bE, kutu: [-.17, .92, -.16, .17, 1.31, .18], h: .0034, ucgen: 2000, agirlik: basW, bolge: (x, y, z) => [B.ten, yanak(x, y, z)], aoF: tum(bE, tisortF, yakaF) },
    { ad: 'bas_k', f: bK, kutu: [-.17, .92, -.16, .17, 1.31, .18], h: .0034, ucgen: 1300, agirlik: basW, bolge: (x, y, z) => [B.ten, yanak(x, y, z)], aoF: govK },
    { ad: 'kol_e', f: kolE, kutu: kolKut, h: .0026, ucgen: 680, agirlik: Y.elW, bolge: elBol, aoF: tum(kolE, tisortF), ayna: true },
    { ad: 'el_k', f: elK, kutu: kolKut, h: .0026, ucgen: 500, agirlik: Y.elW, bolge: elBol, aoF: tum(elK, tunikF), ayna: true },
    { ad: 'tisort', f: tisortF, kutu: [-.27, .46, -.16, .27, 1.01, .16], h: .003, ucgen: 1900, agirlik: Y.ustW(TG, (x, y, z) => omuz(x, y, z, .037, .0565, .12)), bol: (x, y, z) => Math.max(etekUc(x, z) + .0155 - y, kolSon(x, y, z, .0995)), bolge: (x, y, z, n, i, t) => [B.tisort, t], uv: (x, y, z) => kol(x, y, z)[0] > .03 ? Y.uvKol(x, y, z) : Y.uvGovde(x, y, z), aoF: tum(govE, kolE) },
    { ad: 'yaka', f: yakaF, kutu: [-.09, .9, -.09, .09, .98, .08], h: .003, ucgen: 340, agirlik: (x, y, z) => ({ gogus: .8, boyun: .2 }), bolge: () => [B.tisort, .8], uv: (x, y, z) => [Math.abs(Math.atan2(x, z)) * .06 * DOKU, y * DOKU], aoF: tum(tisortF, bE) },
    { ad: 'pantolon', f: pantolonF, kutu: [-.2, .03, -.13, .2, .66, .13], h: .0032, ucgen: 1500, agirlik: govBacW, bol: (x, y, z) => bacak(x, y, z)[0] - PB + .0155, bolge: (x, y, z, n, i, t) => [B.pantolon, t], uv: Y.uvBacak, aoF: govE },
    { ad: 'corap', f: corapF, kutu: [0, -.01, -.1, .17, .15, .13], h: .0032, ucgen: 220, agirlik: (x, y, z) => { const w = Y.bacakW(x, y, z), b = yum(.055, .095, z - AY[2]); w.burunL = w.ayakL * b; w.ayakL *= 1 - b; return w; }, bolge: Y.tek('corap'), uv: (x, y, z) => [z * DOKU, x * DOKU + y * DOKU], aoF: tum(corapF, pantolonF), ayna: true },
    { ad: 'tunik', f: tunikF, kutu: [-.33, .3, -.19, .33, 1.01, .18], h: .003, ucgen: 2800, agirlik: tunikW, bol: (x, y, z) => Math.max(kolSon(x, y, z, KU - .0365), KE + .005 * Math.sin(Math.atan2(x, z) * 2 + .6) + .0175 - y), bolge: (x, y, z, n, i, t) => [B.tisort, t], uv: (x, y, z) => kol(x, y, z)[0] > .03 && y > .5 ? Y.uvKol(x, y, z) : Y.uvGovde(x, y, z), aoF: tum(govK, elK) },
    { ad: 'salvar', f: salvarF, kutu: [-.2, .05, -.13, .2, .66, .13], h: .0046, ucgen: 1300, agirlik: govBacW, bolge: Y.tek('pantolon'), uv: Y.uvBacak, aoF: govK },
    { ad: 'lastik', f: lastikF, kutu: [0, .04, -.08, .18, .16, .06], h: .003, ucgen: 300, agirlik: Y.bacakW, bolge: () => [B.pantolon, .8], uv: Y.uvBacak, aoF: tum(lastikF, salvarF), ayna: true },
    ...[0, 1, 2].map(tur => ({ ad: 'ortu' + tur, f: ortuT(tur), kutu: [-.21, .74, -.19, .21, 1.33, .18], h: .0034, ucgen: tur ? 3000 : 2500, agirlik: ortuW, yumusat: 3, bol: (x, y, z) => ortuUc(x, z) + .0135 - y, bolge: (x, y, z, n, i, t) => [B.ortu, t], uv: (x, y, z) => [Math.abs(Math.atan2(x, z)) * .11 * DOKU, (y - Math.abs(z) * .5) * DOKU], aoF: tum(ortuT(tur), bK, tunikF) })),
    { ad: 'yelek_e', f: y1, kutu: [-.21, .48, -.17, .21, 1.01, .17], h: .0032, ucgen: 850, agirlik: yelekW(Y.ustW(TG, (x, y, z) => omuz(x, y, z, .037, .0565, .12))), bol: yKen(yelekKenar(tSade, .512)), bolge: yBol, uv: yelekUV, aoF: tum(y1, tisortF, yakaF) },
    { ad: 'yelek_k', f: (x, y, z) => smax(y2(x, y, z), y - ortuUc(x, z) - .042, .003), kutu: [-.21, .47, -.17, .21, 1.01, .17], h: .0032, ucgen: 850, agirlik: yelekW(tunikUst), bol: yKen(yelekKenar(kSade, .5)), bolge: yBol, uv: yelekUV, aoF: tum(y2, tunikF, ortuF) },
    { ad: 'terlik_t', f: terlikTaban, kutu: [0, -.03, -.09, .18, .02, .15], h: .0028, ucgen: 170, agirlik: (x, y, z) => { const b = yum(.055, .095, z - AY[2]); return { ayakL: 1 - b, burunL: b }; }, bol: (x, y, z) => y + .0075, bolge: (x, y, z, n, i, t) => [B.taban, t], aoF: terlikTaban, ayna: true },
    { ad: 'terlik_b', f: terlikBant, kutu: [0, -.03, -.09, .18, .09, .15], h: .002, ucgen: 220, agirlik: (x, y, z) => { const b = yum(.055, .095, z - AY[2]); return { ayakL: 1 - b, burunL: b }; }, bol: (x, y, z) => .0065 - Math.abs(z - AY[2] - .0545 + .1 * (y - .03)), bolge: (x, y, z, n, i, t) => [B.terlik, t], uv: (x, y, z) => [x * DOKU, z * DOKU], aoF: tum(terlikBant, corapF), ayna: true },
    { ad: 'dikis_p', ...cizgiler(pantolonF, iki([[ara([.04, .60, .1], [.115, .545, .06], 7)], [ara([.03, .575, -.1], [.09, .575, -.09], 4).concat(ara([.09, .57, -.09], [.088, .515, -.1], 3), ara([.085, .508, -.1], [.06, .497, -.11], 2), ara([.055, .5, -.11], [.03, .51, -.11], 2), ara([.03, .517, -.11], [.03, .565, -.1], 3)), true], [Array.from({ length: 15 }, (_, i) => bacakYan(.03 + i / 14 * (PB - .05), PI / 2))]]), .00135), agirlik: govBacW, yumusat: 0, bolge: Y.tek('dikis') },
    { ad: 'serit', ...cizgiler(pantolonF, iki([[Array.from({ length: 15 }, (_, i) => bacakYan(.0 + i / 14 * (PB - .012), PI / 2 - .13))], [Array.from({ length: 15 }, (_, i) => bacakYan(.0 + i / 14 * (PB - .012), PI / 2 + .13))]]), .0036, -.0014, 6), agirlik: govBacW, yumusat: 0, bolge: Y.tek('dikis') },
    { ad: 'paca', f: pacaF, kutu: [0, .03, -.11, .19, .14, .08], h: .0028, ucgen: 420, agirlik: Y.bacakW, bolge: Y.tek('paca'), uv: Y.uvBacak, aoF: tum(pacaF, corapF, pantolonF), ayna: true },
    { ad: 'kargo', f: kargoF, kutu: [.05, .2, -.09, .22, .5, .09], h: .0026, ucgen: 420, agirlik: Y.bacakW, bolge: (x, y, z) => [B.pantolon, .15], uv: Y.uvBacak, aoF: tum(kargoF, pantolonF), ayna: true },
    { ad: 'yaka_p', f: polo, kutu: [-.09, .9, -.09, .09, .98, .1], h: .0022, ucgen: 620, agirlik: () => ({ gogus: .8, boyun: .2 }), bolge: () => [B.tisort, .75], uv: (x, y, z) => [Math.abs(Math.atan2(x, z)) * .06 * DOKU, y * DOKU], aoF: tum(tisortF, bE, polo) },
    { ad: 'dugmeler', ...birlesik([.9, .872, .844].map(y => { const p = yuzeye(tisortF, [0, y, .1], .001); return boru([[p[0], p[1], p[2] - .002], [p[0], p[1], p[2] + .0016], [p[0], p[1], p[2] + .0022]], u => u > .9 ? .0012 : .0046, 8); }).concat(cizgiler(tisortF, [[ara([.0105, .92, .08], [.0105, .825, .1], 6)], [ara([-.0105, .92, .08], [-.0105, .825, .1], 6)], [ara([-.0105, .825, .1], [.0105, .825, .1], 2)]], .0012))), agirlik: () => ({ gogus: 1 }), yumusat: 0, bolge: (x, y, z) => [B.dugme, 0] },
    { ad: 'dikis_t', ...cizgiler(tunikF, iki([[ara([.045, .56, .13], [.1, .545, .1], 4).concat(ara([.1, .535, .1], [.106, .475, .1], 3), ara([.1, .465, .11], [.05, .475, .14], 4), ara([.046, .485, .14], [.044, .55, .13], 3)), true]]), .0013), agirlik: tunikW, yumusat: 0, bolge: Y.tek('dikis') },
    { ad: 'cil', ...birlesik([[.035, -.032], [.047, -.041], [.058, -.033], [.066, -.045], [.041, -.05], [.054, -.052], [.075, -.036], [.013, -.028], [.024, -.04]].flatMap(([a, b], i) => [1, -1].map(s => { const f = (x, y, z) => basSDF(x, y, z, false), c0 = yuzeye(f, [s * (a + (s > 0 ? .002 : 0)), M[1] + b - (s > 0 ? .003 * (i % 2) : 0), M[2] + .12], .0011), g = egim(f, ...c0, .003).slice(0, 3), r = .0017 + .0007 * (i % 3) / 2, u = [g[2], 0, -g[0]], l = Math.hypot(...u) || 1, U = u.map(v => v / l), W = [g[1] * U[2] - g[2] * U[1], g[2] * U[0] - g[0] * U[2], g[0] * U[1] - g[1] * U[0]], V = [...c0], N = [...g], F = []; for (let k = 0; k < 6; k++) { const q = k / 6 * 2 * PI; for (let j = 0; j < 3; j++) V.push(c0[j] + (U[j] * Math.cos(q) + W[j] * Math.sin(q)) * r); N.push(...g); F.push(0, k + 1, (k + 1) % 6 + 1); } return { V, N, F }; }))), agirlik: () => 'bas', yumusat: 0, bolge: Y.tek('cil') },
    { ad: 'gozluk', ...gozluk(), agirlik: () => 'bas', yumusat: 0, bolge: Y.tek('gozluk') },
  ];
}
