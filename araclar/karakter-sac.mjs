// Saç modelleri (her erkek çocuğun ayrı), siperlikli kep ve hasır şapka.
import { B } from '../src/gorsel/karakter/bolge.js'; import { basSDF, M } from './karakter-cocuk.mjs';
import { smin, smax, yum, sinirla, karis, koni, elips, gur, kivrim, boru } from './karakter-sdf.mjs';
const PI = Math.PI, rs = s => () => { s = s * 16807 % 2147483647; return s / 2147483647; }, birim = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
/** Alın çizgisi: bu değerin üstü saç */
const cizgi = (x, z, on, arka, sak = 0) => { const w = z - M[2] + .014, X = Math.abs(x); return karis(arka, on, yum(-.055, .062, w)) - sak * Math.exp(-((w - .03) ** 2) / .0004) * yum(.085, .115, X); };
const yer = (d, k) => [M[0] + d[0] * (.1215 + k), M[1] + .03 + d[1] * (.116 + k), M[2] - .014 + d[2] * (.128 + k)];

/** Tutam: {a, c: baş küresinde başlangıç ve bitiş yönü, r, h: [kök, orta, uç] yüksekliği, dal: yana dalga, faz, kiv: yay, uc: uç inceliği} */
function tutam({ a, c, r, h = [.004, .012, .006], dal = 0, faz = 0, kiv = 0, uc = .2, n = 7 }) {
  a = birim(a); c = birim(c); const yan = birim([a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]]), p = [], R = [];
  for (let i = 0; i <= n; i++) { const u = i / n, k = kiv * Math.sin(PI * u) + dal * Math.sin(faz + u * PI * 3.2) * yum(0, .35, u), d = birim(a.map((v, j) => v * (1 - u) + c[j] * u + yan[j] * k)), yk = u < .5 ? karis(h[0], h[1], yum(0, .5, u)) : karis(h[1], h[2], yum(.5, 1, u)); p.push(yer(d, yk)); R.push(r * (.6 + .4 * yum(0, .4, u)) * karis(1, uc, yum(.5, 1, u) ** 1.3)); }
  const o = [0, 1, 2].map(j => (Math.min(...p.map(q => q[j])) + Math.max(...p.map(q => q[j]))) / 2); return { p, R, o, S: Math.max(...p.map((q, i) => Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]) + R[i])), ton: Math.abs(Math.sin(a[0] * 91.7 + c[0] * 47.3 + c[2] * 73.1 + r * 9000)) };
}
const tutamD = (t, x, y, z) => { let d = 1; for (let i = 0; i < t.p.length - 1; i++) d = Math.min(d, koni(x, y, z, t.p[i], t.p[i + 1], t.R[i], t.R[i + 1])); return d; };
const tutamlarF = (T, d, x, y, z, k) => { for (const t of T) { if (Math.hypot(x - t.o[0], y - t.o[1], z - t.o[2]) - t.S > .02) continue; d = smin(d, tutamD(t, x, y, z), k); } return d; };

const LISTE = {
  dagin() { // Yusuf: dağınık, perçemli
    const l = [], r = rs(41), T = [.14, .9, -.3];
    for (let i = 0; i < 25; i++) { const a = i / 25 * 2 * PI + r() * .16, X = Math.sin(a), w = Math.cos(a); if (w > .5) continue; const yan = Math.abs(X) > .75; l.push(tutam({ a: [T[0] + X * .55, .62, T[2] + w * .55], c: [X, (yan && w > -.2 ? .04 : -.62) + r() * .2, w * 1.02], r: .0195 + r() * .005, h: [.004, .0095, .004 + r() * .006], kiv: (r() - .5) * .3, uc: .22 })); }
    for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI + r() * .3, X = Math.sin(a), w = Math.cos(a); l.push(tutam({ a: [T[0] + X * .08, 1, T[2] + w * .1], c: [X * 1.0 + .1, .42 + r() * .28, w * .95], r: .0215 + r() * .005, h: [.007, .021 + r() * .006, .012 + r() * .014], kiv: .25 + (r() - .5) * .5, uc: .12 })); }
    for (let i = 0; i < 8; i++) { const u = i / 7; l.push(tutam({ a: [-.18 + u * .42, .92, .3], c: [-.72 + u * 1.32 + (r() - .5) * .1, .2 + [.02, .1, -.04, .12, .0, .14, .04, .16][i], .84], r: .0185 + r() * .003, h: [.01, .022, .008 + (i % 3) * .005], kiv: -.22 + u * .1, uc: .1 })); }
    for (let i = 0; i < 5; i++) l.push(tutam({ a: [T[0] + (r() - .5) * .3, 1, T[2] + (r() - .5) * .3], c: [T[0] + (r() - .5) * 1.1, .95, T[2] + (r() - .7) * .9], r: .012, h: [.012, .026, .038], uc: .08, n: 4 })); return l; },
  yan() { // Emre: yana taralı, ayrık solda
    const l = [], r = rs(77), px = .44;
    for (let i = 0; i < 12; i++) { const u = i / 11, z = .72 - u * 1.35, on = u < .35; l.push(tutam({ a: [px, .8, z], c: [-1, (on ? .3 : .06) - u * .22 + r() * .06, z * .95 + (on ? .1 : -.12)], r: .0205 + r() * .003, h: [.007, on ? .027 : .018, .0055], kiv: on ? -.24 : -.06, uc: .3 })); }
    for (let i = 0; i < 9; i++) { const u = i / 8, z = .62 - u * 1.3; l.push(tutam({ a: [px + .06, .78, z], c: [1, .04 - u * .3 + (u < .15 ? .22 : 0), z * .95 - .04], r: .0165, h: [.004, .008, .0035], uc: .35 })); }
    for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * .3, X = Math.sin(a), w = Math.cos(a); l.push(tutam({ a: [X * .4, .6, w * .8], c: [X * .95, -.72 + r() * .08, w], r: .0195, h: [.004, .0095, .004], uc: .35 })); } return l; },
  dalga() { // Bilal: dalgalı, kulak üstüne inen
    const l = [], r = rs(19);
    for (let i = 0; i < 21; i++) { const a = i / 21 * 2 * PI + .1, X = Math.sin(a), w = Math.cos(a); if (w > .62) continue; l.push(tutam({ a: [X * .4 - .05, .8, w * .45 - .08], c: [X * 1.02, (w > -.1 ? -.12 : -.86) + r() * .14, w], r: .0205 + r() * .003, h: [.006, .015, .009], dal: .1, faz: r() * 6, uc: .3, n: 11 })); }
    for (let i = 0; i < 11; i++) { const u = i / 10, s = u > .42 ? 1 : -1, k = Math.abs(u - .42) / .58; l.push(tutam({ a: [-.12 + u * .1, .95, .3 - k * .25], c: [s * (.38 + k * .62), .34 - k * .2 + r() * .05, .86 - k * .5], r: .021, h: [.012, .03 - k * .006, .012], dal: .085, faz: 1 + r() * 2, kiv: s * -.18, uc: .22, n: 11 })); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, X = Math.sin(a), w = Math.cos(a); l.push(tutam({ a: [-.06, 1, -.1], c: [X * .9, .5, w * .8 - .1], r: .0225, h: [.012, .02, .012], dal: .1, faz: r() * 6, uc: .3, n: 9 })); } return l; },
  fir() { // Hamza: alabros, tepede fırça gibi kısa diken
    const l = [], r = rs(63); for (let i = 0; i < 120; i++) { const v = 1 - i / 120 * .42, a = i * 2.39996, q = Math.sqrt(1 - v * v), X = Math.cos(a) * q, w = Math.sin(a) * q; if (w > .8 || Math.abs(X) > .82) continue; const on = yum(-.4, .6, w); l.push(tutam({ a: [X, v, w], c: [X * 1.02, v * 1.02, w + .13 + r() * .06], r: .0092 + r() * .002, h: [.004, .010 + on * .006, .0145 + on * .011 + r() * .003], uc: .3, n: 2 })); } return l; },
};
const kabukF = (x, y, z, e) => { const v = y - M[1], w = z - M[2]; return smin(elips(x, v - .03, w + .014, .1215 + e, .116 + e + .001, .128 + e), elips(x, v + .03, w + .05, .098, .07, .088), .04); };
const kulakAc = (x, y, z, r = .0365) => Math.abs(x) > .1 ? r - Math.hypot((y - M[1] + .006) / 1.2, z - M[2] + .008) : -1, basIci = (d, x, y, z) => smax(d, -(basSDF(x, y, z, false) + .004), .002);
function duzSac(ad, { e = .0045, k = .0045, on = .08, arka = -.078, sak = .04, kulak = .036 }) {
  const T = LISTE[ad](), kisa = ad === 'fir', f = (x, y, z) => { let d = kabukF(x, y, z, kisa ? .0052 + .003 * yum(.02, .1, y - M[1]) : e); if (d > .06) return d; d = smax(d, cizgi(x, z, on, arka, sak) - (y - M[1]), .012); if (kisa) d -= .0009 * gur(x * 230, y * 230, z * 230) * yum(.01, 0, d); d = tutamlarF(T, d, x, y, z, k); return basIci(smax(d, kulakAc(x, y, z, kulak), .006), x, y, z); };
  const renk = (x, y, z) => { let en = .006, t = .3; for (const q of T) { if (Math.hypot(x - q.o[0], y - q.o[1], z - q.o[2]) - q.S > .01) continue; const d = tutamD(q, x, y, z); if (d < en) { en = d; const u = Math.hypot(x - q.p[0][0], y - q.p[0][1], z - q.p[0][2]) / (q.S * 2); t = q.ton * .65 + .35 * yum(.2, 1, u); } } return [B.sac, sinirla(t + .1 * gur(x * 90, y * 30, z * 90), 0, 1)]; };
  return { f, renk };
}
function kivir({ n, R, r, e, tohum, acik = .078 }) { // halka halka bukleler
  const q0 = rs(tohum), l = []; for (let i = 0; i < n; i++) { const v = 1 - (i + .5) / n * 1.66, a = i * 2.39996 + q0() * .4, q = Math.sqrt(Math.max(0, 1 - v * v)), d = [Math.cos(a) * q, v, Math.sin(a) * q], p = yer(d, e * (.75 + q0() * .6)), c = cizgi(p[0], p[2], acik, -.084, .03), pv = p[1] - M[1], pw = p[2] - M[2]; if (pv < c + .002) continue; if (Math.abs(p[0]) > .1 && Math.hypot((pv + .006) / 1.2, pw + .012) < .042) continue; l.push({ p, t: birim([q0() - .5 + d[0] * .5, q0() - .5 + d[1] * .5, q0() - .5 + d[2] * .5]), R: R * (.85 + q0() * .4), r: r * (.9 + q0() * .3), ton: q0() }); }
  const L = R * 1.3 + r * 1.4 + .008, bd = (b, x, y, z) => { const dx = x - b.p[0], dy = y - b.p[1], dz = z - b.p[2], q = dx * dx + dy * dy + dz * dz; if (q > L * L) return 1; const h = dx * b.t[0] + dy * b.t[1] + dz * b.t[2]; return Math.hypot(Math.sqrt(Math.max(0, q - h * h)) - b.R, h) - b.r; };
  const f = (x, y, z) => { let d = kabukF(x, y, z, e * .72); if (d > .06) return d; d = smax(d, cizgi(x, z, acik + .003, -.08, .03) - (y - M[1]), .012); for (const b of l) d = smin(d, bd(b, x, y, z), .0042); return basIci(smax(d, kulakAc(x, y, z, .034), .006), x, y, z); };
  return { f, renk: (x, y, z) => { let en = .005, t = .15; for (const b of l) { const d = bd(b, x, y, z); if (d < en) { en = d; t = .25 + b.ton * .75; } } return [B.sac, t]; } };
}
// ---------- başlıklar ----------
const EG = -.1; export const baslikYer = (x, y, z) => { const v = y - M[1] - .062, w = z - M[2] + .012; return [x, v * Math.cos(EG) + w * Math.sin(EG), -v * Math.sin(EG) + w * Math.cos(EG)]; };
const TK = (x, y, z) => { const [a, v, b] = baslikYer(x, y, z), r = Math.hypot(a / .1305, b / .137); return Math.max((r - 1) * .13, v - .086, (Math.hypot(r * .13, v * 1.25) - .148) * .8); };
/** Başlık takılıyken saç onun içinde kalır; altından çıkan tutamlar durur, kabaran kısım bastırılır */
const bastir = f => (x, y, z) => { const v = baslikYer(x, y, z)[1], d = smax(f(x, y, z), Math.min(TK(x, y, z) + .006, v + .003), .005); return smax(d, kabukF(x, y, z, karis(.017, .008, yum(-.04, 0, v))), .004); };
// kep: orijin alt orta, siperlik +Z
const kepF = (x, y, z) => { const t = Math.atan2(x, z), q = Math.hypot(x, z), e = elips(x, y - .008, z, .1425, .104, .15), dik = Math.abs(((t / (2 * PI) * 6 + 6.5) % 1) - .5) * q * 1.05; let d = e - .0016 + .0022 * Math.exp(-(dik ** 2) / .000006) * yum(.012, .03, y); d = smax(d, -(elips(x, y - .008, z, .1425, .104, .15) + .0068), .003); d = smax(d, -y, .003); if (y < .017) d -= .0012;
  const s = Math.hypot(x / .1, (z - .108) / .112) - 1, yk = y - .014 + (z - .11) * .16 + x * x * 2.6 + Math.max(0, z - .11) ** 2 * .9; const sp = smax(smax(Math.abs(yk) - .0042, s * .09, .004), Math.max(.118 - q * .97, .06 - z), .003); d = smin(d, sp, .006); return smin(d, elips(x, y - .1125, z, .012, .006, .012), .004); };
const kepLogo = (x, y, z) => { const a = Math.atan2(x, z) * .14, b = (y - .052) * 1.15; return .024 - Math.hypot(a, b); };
/** Hasır şapka: kapalı kesitin dönmesiyle; kurdele ayrı halka */
function hasir() {
  const pr = [[0, .112], [.035, .1115], [.07, .108], [.1, .1005], [.118, .088], [.1275, .07], [.133, .05], [.1385, .03], [.1425, .012], [.147, .0062], [.165, .0045], [.19, .0005], [.215, -.0055], [.236, -.0125], [.2395, -.0135], [.2385, -.0165], [.234, -.0165], [.21, -.0095], [.18, -.0025], [.15, .001], [.1395, .002], [.135, .012], [.131, .03], [.125, .055], [.118, .075], [.1, .092], [.06, .103], [0, .106]];
  const kr = [[.1382, .037], [.1405, .0385], [.1425, .036], [.1455, .018], [.1478, .0095], [.1455, .0075], [.142, .008]], V = [], N = [], F = [], n = 40, uv = [], bo = [];
  const don = (P, b, ters) => { const o = V.length / 3; let L = 0; P.forEach(([r, y], j) => { if (j) L += Math.hypot(r - P[j - 1][0], y - P[j - 1][1]); const [a0, b0] = P[Math.max(0, j - 1)], [a1, b1] = P[Math.min(P.length - 1, j + 1)], tl = Math.hypot(a1 - a0, b1 - b0), nr = -(b1 - b0) / tl, ny = (a1 - a0) / tl;
      for (let i = 0; i <= n; i++) { const t = i / n * 2 * PI, dal = yum(.15, .24, r) * (.009 * Math.sin(t * 3 + .6) + .008 * Math.cos(t) ** 2 * -1); V.push(Math.sin(t) * r, y + dal, Math.cos(t) * r * 1.05); const s = r < 1e-6 ? 0 : nr; N.push(Math.sin(t) * s, r < 1e-6 ? (j ? -1 : 1) : ny, Math.cos(t) * s); uv.push([i * 3, L * 60]); bo.push(b === 'kemer' ? [B.kemer, .0] : [B.takke, .5 + .5 * Math.sin(j * 2.4)]); } });
    for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < n; i++) { const q = o + j * (n + 1) + i; F.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); } };
  don(pr, 'takke'); don(kr, 'kemer'); return { V, N, F, uv: (x, y, z, m, i) => uv[i], bolge: (x, y, z, m, i) => bo[i] };
}

export function sacParcalari() {
  const tum = (...f) => (x, y, z) => Math.min(...f.map(g => g(x, y, z))), kutu = [-.2, .94, -.21, .2, 1.4, .2], bas = (x, y, z) => basSDF(x, y, z);
  const S = { sac_dagin: [duzSac('dagin', { k: .0042 }), 3400], sac_yan: [duzSac('yan', { k: .004, on: .084 }), 2700], sac_dalga: [duzSac('dalga', { k: .0042, on: .082, kulak: .024 }), 3300], sac_fir: [duzSac('fir', { k: .003, on: .072, arka: -.07 }), 2600], sac_gur: [kivir({ n: 230, R: .0135, r: .0082, e: .021, tohum: 5 }), 3900], sac_kivir: [kivir({ n: 250, R: .0098, r: .0064, e: .0125, tohum: 23 }), 3600] };
  const w = (x, y, z) => { const t = .85 * yum(.012, .032, basSDF(x, y, z, false)); return { bas: 1 - t, sacU: t }; }, l = [];
  for (const ad in S) { const [{ f, renk }, n] = S[ad]; l.push({ ad, f, kutu, h: .0034, ucgen: n, agirlik: w, bolge: renk, aoF: tum(f, bas) }); const g = bastir(f); l.push({ ad: ad + 't', f: g, kutu, h: .0036, ucgen: Math.round(n * .55), agirlik: () => 'bas', bolge: renk, aoF: tum(g, bas) }); }
  l.push({ ad: 'kep', f: kepF, kutu: [-.17, -.03, -.17, .17, .135, .24], h: .003, ucgen: 2000, agirlik: () => 'bas', bol: (x, y, z) => z > 0 ? kepLogo(x, y, z) : -1, bolge: (x, y, z, n, i, t) => t ? [B.kemer, 0] : y > .114 ? [B.kemer, 0] : [B.takke, z > .125 && y < .03 ? .9 : .12 * yum(.03, 0, y)], uv: (x, y, z) => [x * 45, (z + y) * 45], aoF: kepF });
  l.push({ ad: 'hasir', ...hasir(), agirlik: () => 'bas', yumusat: 0 });
  return l;
}
