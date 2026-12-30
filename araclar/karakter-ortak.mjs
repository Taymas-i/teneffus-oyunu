// Çocuk ve yetişkin modellerinin ortak parçaları: uzuv koordinatları, ağırlık işlevleri, el, ayak, dokuma koordinatı.
import { NO, BAG_KOL, BAG_BACAK, bagPoz } from '../src/gorsel/karakter/rig.js';
import { B } from '../src/gorsel/karakter/bolge.js';
import { smin, smax, yum, sinirla, koni, kure, elips, karis } from './karakter-sdf.mjs';
export const DOKU = 1 / 0.05; // dokuma karosu 5 cm
const c = Math.cos(BAG_KOL), s = Math.sin(BAG_KOL), cb = Math.cos(BAG_BACAK), sb = Math.sin(BAG_BACAK);

export function yardimci(rig) {
  const T = rig.poz, P = bagPoz(rig), S = T[NO.ustkolL], H = T[NO.uylukL], K1 = rig.K1, KU = rig.K1 + rig.K2, L1 = H[1] - T[NO.baldirL][1], LA = H[1] - T[NO.ayakL][1], q = rig.el;
  /** |x| için kol koordinatı: [boyunca, elin sırtına doğru, öne] */
  const kol = (x, y, z) => { const dx = Math.abs(x) - S[0], dy = y - S[1]; return [dx * c - dy * s, dx * s + dy * c, z - S[2]]; };
  const kolNokta = (a, u, f) => [S[0] + a * c + u * s, S[1] - a * s + u * c, S[2] + f];
  /** |x| için bacak koordinatı: [aşağı boyunca, dışa, öne] */
  const bacak = (x, y, z) => { const dx = Math.abs(x) - H[0], dy = y - H[1]; return [dx * sb - dy * cb, dx * cb + dy * sb, z - H[2]]; };
  const bacakNokta = (a, d, f) => [H[0] + a * sb + d * cb, H[1] - a * cb + d * sb, H[2] + f];
  const karma = (o, w, k) => { for (const a in w) o[a] = (o[a] || 0) + w[a] * k; return o; };
  const zincir = [['kalca', karis(T[NO.kalca][1], T[NO.bel][1], 0.3)], ['bel', karis(T[NO.bel][1], T[NO.gogus1][1], .5)], ['gogus1', karis(T[NO.gogus1][1], T[NO.gogus][1], .5)], ['gogus', karis(T[NO.gogus][1], T[NO.boyun][1], .4)]];
  const govdeW = y => { if (y <= zincir[0][1]) return { kalca: 1 }; for (let i = 1; i < 4; i++) if (y < zincir[i][1]) { const t = yum(zincir[i - 1][1], zincir[i][1], y); return { [zincir[i - 1][0]]: 1 - t, [zincir[i][0]]: t }; } return { gogus: 1 }; };
  const kolW = (x, y, z) => { const Y = x >= 0 ? 'L' : 'R', a = kol(x, y, z)[0], e = yum(K1 - 0.036 * q, K1 + 0.036 * q, a), h = yum(KU - 0.02 * q, KU + 0.014 * q, a); return { ['ustkol' + Y]: 1 - e, ['onkol' + Y]: e * (1 - h), ['el' + Y]: h }; };
  const elW = (x, y, z) => { const Y = x >= 0 ? 'L' : 'R', [a, u, f] = kol(x, y, z), w = kolW(x, y, z), e = w['el' + Y], ba = P[NO.basparmakL], b = kol(...ba), bas = yum(-0.004 * q, 0.012 * q, f - b[2]) * yum(-.004 * q, .014 * q, a - b[0]) * (1 - yum(0.044 * q, 0.056 * q, a - KU) * (f < b[2] + 0.008 * q ? 1 : 0)), par = yum(0.044 * q, 0.068 * q, a - KU) * (1 - bas); if (e > 0) { w['el' + Y] = e * (1 - bas) * (1 - par); w['basparmak' + Y] = e * bas; w['parmak' + Y] = e * par; } return w; };
  const bacakW = (x, y, z) => { const Y = x >= 0 ? 'L' : 'R', a = bacak(x, y, z)[0], d = yum(L1 - 0.05 * q, L1 + 0.05 * q, a), e = yum(LA - 0.03 * q, LA + 0.012 * q, a); return { ['uyluk' + Y]: 1 - d, ['baldir' + Y]: d * (1 - e), ['ayak' + Y]: e }; };
  /** Kollu üst giysi: gövde ve kol mesafelerine göre omuz geçişi */
  const ustW = (fG, fK, pay = 0.032) => (x, y, z) => { const dg = fG(x, y, z), dk = fK(x, y, z), a = yum(-pay, pay, dg - dk), Y = x >= 0 ? 'L' : 'R', o = {}, k = a * (1 - a) * 1.7; karma(o, govdeW(y), (1 - a) * (1 - k)); karma(o, kolW(x, y, z), a * (1 - k)); o['koprucuk' + Y] = (o['koprucuk' + Y] || 0) + k; return o; };
  /** Kalçadan aşağı inen etek: bacaklarla açılır */
  const etekW = (x, y, z, ust, alt, pay = 0.05, cok = 0.9) => { const t = yum(ust, alt, y) * cok, sol = yum(-pay, pay, x), dz = 1 - yum(L1 * .85, L1 * 1.25, H[1] - y) * .25; const m = Math.hypot(x, z + .005) || 1, on = yum(.15, .75, z / m), ar = yum(.15, .75, -z / m), o = { kalca: 1 - t }; karma(o, { uylukL: sol, uylukR: 1 - sol }, t * (1 - .82 * (on + ar))); karma(o, { etekO: on, etekA: ar }, t * .82); return o; };
  /** Sol el; bilekten itibaren. Ölçü rig.el ile büyür */
  const el = (x, y, z) => {
    let [a, u, f] = kol(x, y, z); a = (a - KU) / q; u /= q; f /= q; if (a < -0.05) return (Math.hypot(a, u, f) - .02) * q;
    const avuc = (() => { const dx = Math.abs(a - 0.031) - 0.022, dy = Math.abs(u + 0.001) - 0.004, dz = Math.abs(f - 0.0005) - 0.017, k = Math.max(dx, dy, dz); return Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(k, 0) - 0.0105; })();
    let d = smin(avuc, koni(a, u, f, [-0.012, 0, 0], [0.012, 0, 0], 0.0185, 0.017), 0.016); d = smin(d, elips(a - 0.03, u + 0.006, f - 0.012, 0.022, 0.012, 0.014), 0.01);
    const PZ = [[0.024, 0.036, .0087], [0.0083, 0.042, .0091], [-0.0075, 0.039, .0088], [-0.0222, 0.03, .008]];
    for (const [fz, uz, r] of PZ) { const b = 0.054 - Math.abs(fz - 0.004) * 0.14, m = [b + uz * .5, -0.0045, fz * 1.02], t = [b + uz * .93, -0.0175, fz * 0.98]; d = smin(d, Math.min(koni(a, u, f, [b - 0.006, 0.0005, fz], m, r, r * .97), koni(a, u, f, m, t, r * .97, r * .84)), 0.0042); }
    const bp = [0.036, -0.0095, 0.038]; d = smin(d, Math.min(koni(a, u, f, [0.012, -0.004, 0.019], bp, .0118, .0104), koni(a, u, f, bp, [0.055, -0.0125, 0.0415], .0104, .0088)), 0.007);
    return d * q;
  };
  /** Ayak (çoraplı); yere düz basar */
  const AY = P[NO.ayakL], bk = rig.bacak / 0.59, g = bk > 1.3 ? 1.36 : 1;
  const ayak = (x, y, z) => { const X = (Math.abs(x) - AY[0]) / g, Yy = y / g, Z = (z - AY[2]) / g, ic = Z > 0 ? -0.004 : 0;
    let d = kure(X, Yy - 0.03, Z + 0.013, 0.0295); d = smin(d, koni(X / 1.18, Yy, Z, [ic, 0.03, 0.0], [ic, 0.0225, 0.082], 0.027, 0.0225), 0.02); d = smin(d, elips(X - ic - 0.002, Yy - 0.021, Z - 0.095, 0.034, 0.0205, 0.031), 0.022); d = smin(d, koni(X, Yy, Z, [0, 0.045, 0.004], [0, 0.12, 0], 0.029, 0.0265), 0.03); return smax(d * g, 0.0015 - y, 0.01); };
  const uvKol = (x, y, z) => { const [a, u, f] = kol(x, y, z); return [Math.abs(Math.atan2(f, u)) * 0.045 * DOKU, a * DOKU]; };
  const uvBacak = (x, y, z) => { const [a, d, f] = bacak(x, y, z); return [Math.abs(Math.atan2(d, f)) * 0.06 * DOKU, a * DOKU]; };
  const uvGovde = (x, y, z) => [Math.abs(Math.atan2(x, z)) * 0.12 * DOKU, (y - Math.abs(z) * 0.7) * DOKU];
  const tek = b => () => [B[b], 0];
  return { T, P, S, H, K1, KU, L1, LA, q, AY, g, kol, kolNokta, bacak, bacakNokta, govdeW, kolW, elW, bacakW, ustW, etekW, el, ayak, uvKol, uvBacak, uvGovde, karma, tek };
}
