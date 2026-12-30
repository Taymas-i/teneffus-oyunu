// Yüz: göz, kapak, kirpik, kaş, ağız. Baş yüzeyine oturan ince katmanlar; ifadeler biçim hedefi (morph) olarak yazılır.
import { B } from '../src/gorsel/karakter/bolge.js'; import { egim, yum, karis } from './karakter-sdf.mjs';
import { basSDF, M } from './karakter-cocuk.mjs'; import { basB, MB } from './karakter-buyuk.mjs';
const DURUM = { kapak: 0, mutlu: 0, bakX: 0, bakY: 0, kasY: 0, kasC: 0, kasU: 0, ag: 'dur' };
// ağız: w yarı genişlik, k köşe yüksekliği, u üst eğri, a alt eğri (aşağı doğru)
const AGIZ = { dur: { w: .0245, k: .0075, u: 0, a: 0 }, konus: { w: .0165, k: .003, u: .003, a: .0125 }, gul: { w: .03, k: .0105, u: .0005, a: .0165 }, uzgun: { w: .0175, k: -.0062, u: .0035, a: -.0035 }, oh: { w: .0115, k: .001, u: .0065, a: .0115 } };
const PAY = .0011; // sadeleşmiş baş yüzeyinin üstünde kalma payı
export const HEDEF = { yari: { kapak: .5 }, kapa: { kapak: 1 }, mutlu: { mutlu: 1 }, bakX: { bakX: 1 }, bakY: { bakY: 1 }, kasKalk: { kasY: 1 }, kasCat: { kasC: 1 }, kasUz: { kasU: 1 }, konus: { ag: 'konus' }, gul: { ag: 'gul' }, uzgun: { ag: 'uzgun' }, oh: { ag: 'oh' } };

function yuzYap({ sdf, M, k = 1, gx = .052, gy = .003, a = .0238, ht = .0268, hb = .0238, ir = .0178, kirpik = 1, kasK = .0043, kasY = .05, agizY = -.0835, agizK = 1, yasli = 0 }) {
  const zAt = (x, y) => { let z = .22 * k + M[2]; for (let i = 0; i < 60; i++) { const d = sdf(x, y, z); z -= d * .8; if (Math.abs(d) < 2e-5) break; } return z; };
  const yer = ([x, v, o]) => { const y = M[1] + v, z = zAt(x, y), n = egim(sdf, x, y, z, .003).slice(0, 3); return [x + n[0] * (o + PAY * k), y + n[1] * (o + PAY * k), z + n[2] * (o + PAY * k), n]; };
  const K = [], F = []; // köşe: {f(durum) -> [x, v, yükseklik], b, t, bom}
  const kose = (f, b, t = 0, bom = null) => { K.push({ f, b: B[b], t, bom }); return K.length - 1; };
  const izgara = (nu, nv, f, b, t = () => 0) => { const o = K.length; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; kose(s => f(u, v, s), b, t(u, v)); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = o + j * (nu + 1) + i; F.push(p, p + 1, p + nu + 1, p + 1, p + nu + 2, p + nu + 1); } };
  const yelpaze = (hal, n, f, b, t = () => 0, bom) => { const o = kose(s => f(0, 0, s), b, t(0, 0), bom?.(0, 0)); for (let h = 1; h <= hal; h++) for (let i = 0; i < n; i++) { const r = h / hal, q = i / n * 2 * Math.PI; kose(s => f(r, q, s), b, t(r, q), bom?.(r, q)); } const p = (h, i) => o + 1 + (h - 1) * n + i % n; for (let i = 0; i < n; i++) F.push(o, p(1, i), p(1, i + 1)); for (let h = 1; h < hal; h++) for (let i = 0; i < n; i++) F.push(p(h, i), p(h + 1, i), p(h, i + 1), p(h, i + 1), p(h + 1, i), p(h + 1, i + 1)); };
  const ust = u => ht * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.5)) + .0016 * k * u, alt = u => -hb * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.2)) + .0016 * k * u, kapali = u => -hb * .66 * Math.sqrt(Math.max(0, 1 - u * u)) + .0016 * k * u, yay = u => .0135 * k * (1 - u * u) - .004 * k;
  const kub = (x, y) => { const r2 = (x / a) ** 2 + (y / (y > 0 ? ht : hb)) ** 2; return (.0008 + .0036 * Math.max(0, 1 - r2)) * k; };
  for (const s of [1, -1]) {
    const G = (x, y, o) => [s * (gx + x), gy + y, o]; // x dışa doğru
    const ustC = (u, d) => karis(karis(ust(u), kapali(u), d.kapak), yay(u), d.mutlu), altC = (u, d) => karis(karis(alt(u), kapali(u) - .0005, Math.max(0, d.kapak * 2 - 1)), yay(u) - .0008 * k, d.mutlu), us = u => u * 2 - 1;
    yelpaze(3, 20, (r, q) => { const x = a * r * Math.cos(q), y = r * (Math.sin(q) > 0 ? ust(Math.cos(q)) / Math.sin(q || 1) * Math.sin(q) : alt(Math.cos(q))); return G(x, y, kub(x, y)); }, 'gozak', (r, q) => yum(.35, 1, Math.sin(q) * r) * .9 + yum(.8, 1, r) * .25, (r, q) => [s * Math.cos(q) * r * .5, Math.sin(q) * r * .5]);
    const icine = (x, y) => { const u = Math.max(-.93, Math.min(.93, x / a)), t = ust(u) - .0012 * k, b = alt(u) + .0008 * k; return [u * a, Math.max(b, Math.min(t, y))]; };
    const daire = (R, cx, cy, h, b, n, hal, t, sabit) => yelpaze(hal, n, (r, q, d) => { const bx = d.bakX * .0062 * k * s, by = d.bakY * .0055 * k, [x, y] = icine(cx + bx * (sabit || 1) + R * r * Math.cos(q), cy + by * (sabit || 1) + R * 1.07 * r * Math.sin(q)); return G(x, y, kub(x, y) + h * k); }, b, t, (r, q) => [s * Math.cos(q) * r * .3, Math.sin(q) * r * .3]);
    daire(ir, -.0018 * k, .0008 * k, .0006, 'iris', 20, 3, (r, q) => Math.min(1, yum(.8, .95, r) + yum(-.1, .9, Math.sin(q) * r) * .75 + (1 - yum(.3, .55, r)) * .2)); daire(ir * .5, -.0018 * k, .0008 * k, .001, 'bebek', 16, 1);
    daire(ir * .27, (s * .0052 - .0018) * k, .0082 * k, .0014, 'parlak', 10, 1, undefined, .8); daire(ir * .12, (-s * .0055 - .0018) * k, -.0078 * k, .0014, 'parlak', 8, 1, undefined, .8);
    const ky = (u, y, h) => G(u * a, y, kub(u * a, y) + h * k); // kapak yüzeyi
    izgara(14, 4, (u, v, d) => { u = us(u); const y = karis(ust(u) + .0035 * k * (1 - .5 * Math.abs(u)), ustC(u, d), v); return ky(u, y, v === 0 ? .0002 : .0021); }, 'kapak', (u, v) => .25 * v);
    izgara(14, 3, (u, v, d) => { u = us(u); const y = karis(alt(u) - .0022 * k, altC(u, d), v); return ky(u, y, v === 0 ? .0002 : .0018); }, 'kapak', (u, v) => .12 * v);
    izgara(16, 2, (u, v, d) => { const U = Math.min(1, us(u) * 1.0), t = (.0014 + .0024 * kirpik * yum(.1, .85, u)) * k * (1 - yum(.93, 1, u) * .75) * (.35 + .65 * yum(0, .12, u)), y = ustC(U, d) + (v - .4) * t; const uc = yum(.86, 1, u) * kirpik; return G(U * a + uc * .0034 * k, y + uc * .0014 * k, kub(U * a, y) + .0027 * k); }, 'kirpik');
    if (kirpik > 1) for (const [u0, bo] of [[.62, .0062], [.8, .0072], [.95, .007]]) izgara(1, 2, (e, v, d) => { const y = ustC(u0, d), w = (1 - v) * .0011 * k * (e * 2 - 1); return G(u0 * a + v * bo * .75 * k + w, y + (.001 + v * bo * .75) * k - w * .6, .0036 * k + v * .001); }, 'kirpik');
    izgara(12, 1, (u, v, d) => { u = us(u) * .86; return G(u * a, alt(u) - (.0008 + v * .0009 * (1 - u * u)) * k, .0009 * k); }, 'kapak', () => .8);
    izgara(12, 1, (u, v, d) => { u = us(u) * .88 + .04; return G(u * a, ust(u) + (.0052 + v * .0012 * (1 - u * u) - .0035 * d.kapak) * k, .0007 * k); }, 'kapak', () => .75);
    izgara(12, 4, (u, v, d) => { const x = (-.025 + u * .052) * k, e = Math.sin(Math.PI * Math.min(1, u * .82 + .12)) , t = kasK * 2 * e * (1 - .35 * u), ic = 1 - u, y = kasY - gy + (.009 * Math.sin(Math.PI * (u * .72 + .1)) - .006 * u * u) * k + (v - .5) * t + (d.kasY * .0085 + d.kasC * (-.0105 * ic ** 1.4 + .002) + d.kasU * (.0085 * ic ** 1.3 - .0045 * u)) * k; return G(x - d.kasC * .003 * k * ic, y, (.0012 + .003 * Math.sin(Math.PI * v) * e) * k); }, 'kas');
    if (yasli) izgara(8, 1, (u, v) => { u = us(u); return G(u * a * .85, alt(u) - (.007 + .0012 * v * (1 - u * u)) * k, .0006 * k); }, 'kapak', () => .7);
  }
  // ağız
  const A = d => AGIZ[d.ag], ms = u => u * 2 - 1, X = (u, d) => u * A(d).w * k * agizK, Uy = (u, d) => { const g = A(d); return agizY + (g.k * u * u + g.u * (1 - u * u)) * k * agizK; }, Ay = (u, d) => { const g = A(d); return agizY + (g.k * u * u - g.a * Math.sqrt(1 - u * u) * (1 - .25 * u * u)) * k * agizK; };
  izgara(12, 3, (u, v, d) => { u = ms(u); return [X(u, d), karis(Uy(u, d), Ay(u, d), v), .002 * k]; }, 'agizici', (u, v) => 1 - v * .7);
  izgara(8, 2, (u, v, d) => { u = ms(u) * .66; const ac = Math.max(0, Uy(u, d) - Ay(u, d)); return [X(u, d), Ay(u, d) + ac * (.42 * (1 - (u / .66) ** 2 * .6)) * (1 - v), .0024 * k]; }, 'dil', (u, v) => .5 * v);
  izgara(10, 1, (u, v, d) => { u = ms(u) * .84; const ac = Math.max(0, Uy(u, d) - Ay(u, d)); return [X(u, d), Uy(u, d) - v * Math.min(.0046 * k, ac * .36), .0027 * k]; }, 'dis');
  const cz = (f, kal, t, v0) => izgara(14, 2, (u, v, d) => { u = ms(u) * 1.04; const U = Math.max(-1, Math.min(1, u)), e = kal * k * Math.sqrt(Math.max(0, 1 - Math.abs(U) ** 3 * .9)); return [X(u, d), f(U, d) + (v - v0) * e, (.0029 + .0009 * Math.sin(Math.PI * v)) * k]; }, 'dudak', () => t);
  cz(Ay, .0044, .8, .9); cz(Uy, .0033, 0, .4);
  // köşe ve hedefler
  const V = [], N = [], morf = {}, tut = [], temel = K.map(q => yer(q.f(DURUM)));
  temel.forEach((p, i) => { V.push(p[0], p[1], p[2]); let n = p[3]; const b = K[i].bom; if (b) { n = [n[0] + b[0], n[1] + b[1], n[2]]; const l = Math.hypot(...n); n = n.map(v => v / l); } N.push(...n); tut.push(K[i]); });
  for (const h in HEDEF) { const d = { ...DURUM, ...HEDEF[h] }; morf[h] = []; K.forEach((q, i) => { const p = yer(q.f(d)), t = temel[i]; morf[h].push(p[0] - t[0], p[1] - t[1], p[2] - t[2]); }); }
  // sarım yönü: her üçgen dışa baksın
  for (let i = 0; i < F.length; i += 3) { const [p, q, r] = [F[i] * 3, F[i + 1] * 3, F[i + 2] * 3]; let best = 0; for (const m of [null, ...Object.values(morf)]) { const g = (j, c) => V[j + c] + (m ? m[j + c] : 0), c = (g(q, 0) - g(p, 0)) * (g(r, 1) - g(p, 1)) - (g(q, 1) - g(p, 1)) * (g(r, 0) - g(p, 0)); if (Math.abs(c) > Math.abs(best)) best = c; } if (best < 0) [F[i], F[i + 1]] = [F[i + 1], F[i]]; }
  return { V, N, F, morf, sabitSarim: true, agirlik: () => 'bas', yumusat: 0, bolge: (x, y, z, n, i) => [tut[i].b, tut[i].t] };
}
export function yuzParcalari() {
  const cs = (x, y, z) => basSDF(x, y, z, false), bs = (x, y, z) => basB(x, y, z, false);
  return [{ ad: 'yuz_e', ...yuzYap({ sdf: cs, M }) }, { ad: 'yuz_k', ...yuzYap({ sdf: cs, M, kirpik: 1.35, kasK: .003, ht: .028 }) },
    ...(basB ? [{ ad: 'yuz_b', ...yuzYap({ sdf: bs, M: MB, k: .9, gx: .0415, gy: .012, a: .0172, ht: .0145, hb: .0125, ir: .0115, kirpik: .7, kasK: .0055, kasY: .047, agizY: -.074, agizK: 1.05, yasli: 1 }) }] : [])];
}
