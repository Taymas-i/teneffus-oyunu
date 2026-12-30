// Izgara üstünde A* yol bulma. Botlar, hoca ve avlu çocukları kullanır.
import { ENGEL } from './harita.js';
import { YARICAP, isin } from './hareket.js';

const H = 0.4, X0 = -15, Z0 = -24, NX = 75, NZ = 133, PAY = YARICAP + 0.08;
const dolu = new Uint8Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const x = X0 + (i + 0.5) * H, z = Z0 + (j + 0.5) * H;
  const ic = z < -10 ? Math.abs(x) < 7 : z < 7 ? Math.abs(x) < 9 : true;
  dolu[j * NX + i] = !ic || ENGEL.some(e => e.t === 'd' ? Math.hypot(x - e.x, z - e.z) < e.r + PAY
    : x > e.x0 - PAY && x < e.x1 + PAY && z > e.z0 - PAY && z < e.z1 + PAY) ? 1 : 0;
}
const hucre = (x, z) => {
  const i = Math.max(0, Math.min(NX - 1, Math.floor((x - X0) / H))), j = Math.max(0, Math.min(NZ - 1, Math.floor((z - Z0) / H)));
  if (!dolu[j * NX + i]) return j * NX + i;
  let en = -1, em = 1e9;
  for (let r = 1; r < 6 && en < 0; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) {
    const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= NX || v >= NZ || dolu[v * NX + u]) continue;
    const m = Math.hypot(X0 + (u + .5) * H - x, Z0 + (v + .5) * H - z); if (m < em) { em = m; en = v * NX + u; }
  }
  return en;
};
export const bosMu = (x, z) => { const i = Math.floor((x - X0) / H), j = Math.floor((z - Z0) / H); return i >= 0 && j >= 0 && i < NX && j < NZ && !dolu[j * NX + i]; };
export const gorunurYol = (a, b) => isin(a.x, a.z, b.x, b.z, 0, YARICAP + 0.03) >= 1;

const gorunurYolDis = gorunurYol;
/** Doğru parçası dikdörtgen alandan geçiyor mu */
export function alandanGecer(a, b, y) { let t0 = 0, t1 = 1; for (const [p, d, m, M] of [[a.x, b.x - a.x, y.x0, y.x1], [a.z, b.z - a.z, y.z0, y.z1]]) { if (Math.abs(d) < 1e-6) { if (p < m || p > M) return false; continue; } let u = (m - p) / d, v = (M - p) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false; } return true; }
export const alanda = (p, y) => !!y && p.x > y.x0 && p.x < y.x1 && p.z > y.z0 && p.z < y.z1;
export function yolBul(a, b, yasak = null) {
  const gorunurYol = (p, q) => !(yasak && alandanGecer(p, q, yasak)) && gorunurYolDis(p, q);
  if (gorunurYol(a, b)) return [{ x: b.x, z: b.z }];
  const s = hucre(a.x, a.z), t = hucre(b.x, b.z); if (s < 0 || t < 0) return [];
  const g = new Float32Array(NX * NZ).fill(1e9), once = new Int32Array(NX * NZ).fill(-1), kapali = new Uint8Array(NX * NZ);
  const ti = t % NX, tj = (t / NX) | 0, tah = n => Math.hypot(n % NX - ti, ((n / NX) | 0) - tj);
  const yigin = [[tah(s), s]]; g[s] = 0;
  while (yigin.length) {
    const [, n] = cikar(yigin); if (n === t) break; if (kapali[n]) continue; kapali[n] = 1;
    const i = n % NX, j = (n / NX) | 0;
    for (let a1 = -1; a1 <= 1; a1++) for (let b1 = -1; b1 <= 1; b1++) {
      if (!a1 && !b1) continue; const u = i + a1, v = j + b1; if (u < 0 || v < 0 || u >= NX || v >= NZ) continue;
      const m = v * NX + u; if (yasak && alanda({ x: X0 + (u + .5) * H, z: Z0 + (v + .5) * H }, yasak)) continue; if (dolu[m] || kapali[m] || (a1 && b1 && (dolu[j * NX + u] || dolu[v * NX + i]))) continue;
      const y = g[n] + (a1 && b1 ? 1.414 : 1); if (y < g[m]) { g[m] = y; once[m] = n; ekle(yigin, [y + tah(m), m]); }
    }
  }
  if (g[t] >= 1e9) return [];
  const ham = []; for (let n = t; n !== -1; n = once[n]) ham.push({ x: X0 + (n % NX + .5) * H, z: Z0 + (((n / NX) | 0) + .5) * H }); ham.reverse();
  const yol = []; let bas = 0; // sadeleştir
  while (bas < ham.length - 1) { let son = ham.length - 1; while (son > bas + 1 && !gorunurYol(ham[bas], ham[son])) son--; yol.push(ham[son]); bas = son; }
  return yol.length ? yol : ham;
}
function ekle(h, e) { let i = h.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } }
function cikar(h) { const u = h[0], s = h.pop(); if (h.length) { h[0] = s; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[i][0] <= h[c][0]) break; [h[c], h[i]] = [h[i], h[c]]; i = c; } } return u; }

/** Hedefe yürüme hafızası: git(c, hedef, g) girdiyi doldurur, vardıysa true */
export class Yuruyucu {
  constructor() { this.yasak = null; this.yol = []; this.hedef = null; this.takili = 0; this.son = null; }
  git(c, hedef, g, dt, yakin = 0.25) {
    if (Math.hypot(c.x - hedef.x, c.z - hedef.z) < yakin) { g.yonX = g.yonZ = 0; this.hedef = null; return true; }
    // oyun alanının içinde kaldıysa önce en yakın kenardan çıkar
    if (alanda(c, this.yasak)) { const y = this.yasak, k = [[c.x - y.x0, -1, 0], [y.x1 - c.x, 1, 0], [c.z - y.z0, 0, -1], [y.z1 - c.z, 0, 1]].filter(([m, x, z]) => bosMu(c.x + x * (m + .3), c.z + z * (m + .3))).sort((a, b) => a[0] - b[0])[0]; if (k) { g.yonX = k[1]; g.yonZ = k[2]; g.kos = true; g.bakis = Math.atan2(k[1], k[2]); this.hedef = null; return false; } }
    if (!this.hedef || Math.hypot(this.hedef.x - hedef.x, this.hedef.z - hedef.z) > 0.6 || this.takili > 0.7) {
      this.yol = yolBul(c, hedef, this.yasak); if (!this.yol.length && this.yasak) this.yol = yolBul(c, hedef); this.hedef = { x: hedef.x, z: hedef.z }; this.takili = 0;
    }
    if (this.son && Math.hypot(c.x - this.son.x, c.z - this.son.z) < 0.3 * dt) this.takili += dt; else this.takili = 0;
    this.son = { x: c.x, z: c.z };
    while (this.yol.length > 1 && Math.hypot(c.x - this.yol[0].x, c.z - this.yol[0].z) < 0.3) this.yol.shift();
    const h = this.yol[0] || hedef, dx = h.x - c.x, dz = h.z - c.z, m = Math.hypot(dx, dz) || 1;
    g.yonX = dx / m; g.yonZ = dz / m; g.bakis = Math.atan2(dx, dz); return false;
  }
}
