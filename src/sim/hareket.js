import { ENGEL } from './harita.js';
import { ANIM } from '../sozlesme.js';

export const YARICAP = 0.26, YURU = 2.5, KOS = 5, COMEL = 1.1;

export const aciFark = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const mesafe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** Daireyi engellerin dışına iter. Değdiyse çarpma normalini döndürür. */
export function carpis(p, r = YARICAP, engeller = ENGEL, minH = 0) {
  let n = null;
  for (let tur = 0; tur < 2; tur++) for (const e of engeller) {
    if (e.h <= minH) continue;
    if (e.t === 'd') {
      const dx = p.x - e.x, dz = p.z - e.z, m = Math.hypot(dx, dz), t = r + e.r;
      if (m < t) { const nx = m > 1e-6 ? dx / m : 1, nz = m > 1e-6 ? dz / m : 0; p.x = e.x + nx * t; p.z = e.z + nz * t; n = { x: nx, z: nz, ad: e.ad }; }
    } else {
      const cx = Math.max(e.x0, Math.min(p.x, e.x1)), cz = Math.max(e.z0, Math.min(p.z, e.z1));
      const dx = p.x - cx, dz = p.z - cz, m = Math.hypot(dx, dz);
      if (m > 1e-6) { if (m < r) { p.x = cx + dx / m * r; p.z = cz + dz / m * r; n = { x: dx / m, z: dz / m, ad: e.ad }; } }
      else {
        const s = [[p.x - e.x0, -1, 0], [e.x1 - p.x, 1, 0], [p.z - e.z0, 0, -1], [e.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        p.x += s[1] * (s[0] + r); p.z += s[2] * (s[0] + r); n = { x: s[1], z: s[2], ad: e.ad };
      }
    }
  }
  return n;
}

/** Tek seferlik hareketi ilerletir; bitince null. */
export function animAdim(c, dt) { const a = c.anim; if (a && (a.t += dt) >= a.sure) c.anim = null; }
export function animBasla(c, ad, ek) { c.anim = { ad, t: 0, sure: ANIM[ad], ...ek }; }

/** Bir çocuğu girdiye göre yürütür: ivme, fren, hıza göre dönüş, depar nefesi.
 *  carpan: hız çarpanı. ivme: hızlanma çarpanı (kaygan ya da top ayaktayken düşer). */
export function yurut(c, g, dt, carpan = 1, ivme = 1) {
  let x = g.yonX, z = g.yonZ; const m = Math.hypot(x, z);
  if (m > 1) { x /= m; z /= m; }
  c.comel = !!g.comel;
  // nefes: depar 7 sn sürer, bitince toparlanana kadar koşulamaz
  if (c.nefes === undefined) c.nefes = 1;
  const kosuyor = g.kos && m > 0.1 && !c.comel && !c.yorgun;
  c.nefes = Math.max(0, Math.min(1, c.nefes + dt * (kosuyor ? -1 / 7 : m > 0.1 ? 1 / 9 : 1 / 5)));
  if (c.nefes <= 0) c.yorgun = true; else if (c.nefes > 0.3) c.yorgun = false;
  c.kosuyor = kosuyor;
  const hiz = (c.comel ? COMEL : kosuyor ? KOS : YURU) * carpan, hx = x * hiz, hz = z * hiz, v = Math.hypot(c.vx, c.vz);
  // hedef hıza sınırlı ivmeyle: ters dönüşte önce fren yapılır
  const dx = hx - c.vx, dz = hz - c.vz, f = Math.hypot(dx, dz), ters = c.vx * hx + c.vz * hz < 0 || m < 0.05;
  const a = (ters ? 17 : v < 2 ? 15 : 9) * ivme * dt, k = f > a ? a / f : 1;
  c.vx += dx * k; c.vz += dz * k; c.fren = ters && v > 3;
  c.x += c.vx * dt; c.z += c.vz * dt;
  if (m > 0.05) { const d = (v > 3.4 ? 8 : 13) * dt, u = aciFark(c.yon, Math.atan2(x, z)); c.yon += Math.max(-d, Math.min(d, u * Math.min(1, dt * 16))); }
  carpis(c); animAdim(c, dt);
}

/** Çocuklar iç içe geçmesin */
export function ayir(cocuklar) {
  for (let i = 0; i < cocuklar.length; i++) for (let j = i + 1; j < cocuklar.length; j++) {
    const a = cocuklar[i], b = cocuklar[j], dx = b.x - a.x, dz = b.z - a.z, m = Math.hypot(dx, dz), t = YARICAP * 1.9;
    if (m > 1e-4 && m < t) { const f = (t - m) / 2 / m; a.x -= dx * f; a.z -= dz * f; b.x += dx * f; b.z += dz * f; }
  }
}

/** Doğru parçasının h'den yüksek engellere çarptığı ilk oran (0..1), yoksa 1. pay: engeli şişirme */
export function isin(ax, az, bx, bz, h = 0, pay = 0, engeller = ENGEL) {
  let enIyi = 1; const dx = bx - ax, dz = bz - az;
  for (const e of engeller) {
    if (e.h <= h) continue;
    if (e.t === 'd') {
      const fx = ax - e.x, fz = az - e.z, r = e.r + pay, A = dx * dx + dz * dz, B = fx * dx + fz * dz, C = fx * fx + fz * fz - r * r, D = B * B - A * C;
      if (D <= 0 || A < 1e-9) continue;
      const t = (-B - Math.sqrt(D)) / A; if (t >= 0 && t < enIyi) enIyi = t;
    } else {
      let t0 = 0, t1 = enIyi, vur = true;
      for (const [o, y, a, b] of [[ax, dx, e.x0 - pay, e.x1 + pay], [az, dz, e.z0 - pay, e.z1 + pay]]) {
        if (Math.abs(y) < 1e-9) { if (o < a || o > b) { vur = false; break; } continue; }
        let u = (a - o) / y, v = (b - o) / y; if (u > v) [u, v] = [v, u];
        t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) { vur = false; break; }
      }
      if (vur && t0 < enIyi) enIyi = t0;
    }
  }
  return enIyi;
}
