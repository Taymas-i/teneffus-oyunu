// Çevrimdışı modelleme takımı: işaretli mesafe alanları (SDF) -> yüzey ağı -> sadeleştirme.
// Bir SDF, (x, y, z) => metre (içeride eksi) işlevidir.
export const sinirla = (v, a, b) => v < a ? a : v > b ? b : v, karis = (a, b, t) => a + (b - a) * t;
export const yum = (a, b, v) => { const t = sinirla((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const kure = (x, y, z, r) => Math.sqrt(x * x + y * y + z * z) - r;
export const elips = (x, y, z, a, b, c) => { const k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / a / a, y / b / b, z / c / c); return k1 < 1e-9 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
/** İki ucu farklı yarıçaplı kapsül */
export function koni(x, y, z, A, B, r1, r2) {
  const bx = B[0] - A[0], by = B[1] - A[1], bz = B[2] - A[2], px = x - A[0], py = y - A[1], pz = z - A[2], l2 = bx * bx + by * by + bz * bz, t = sinirla((px * bx + py * by + pz * bz) / l2, 0, 1);
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (r1 + (r2 - r1) * t);
}
/** Dikey kesit yığını: her y'de yarı eksenler rx, rz ve merkez z. noktalar [[y, rx, rz, cz], ...] yukarı doğru */
export function kesit(n) {
  const Y = n.map(p => p[0]), egri = k => { const v = n.map(p => p[k] || 0), m = v.map((_, i) => i === 0 ? (v[1] - v[0]) / (Y[1] - Y[0]) : i === v.length - 1 ? (v[i] - v[i - 1]) / (Y[i] - Y[i - 1]) : (v[i + 1] - v[i - 1]) / (Y[i + 1] - Y[i - 1]));
    return y => { let i = 0; while (i < Y.length - 2 && y > Y[i + 1]) i++; const h = Y[i + 1] - Y[i], t = sinirla((y - Y[i]) / h, 0, 1), a = t * t, b = a * t; return (2 * b - 3 * a + 1) * v[i] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * v[i + 1] + (b - a) * h * m[i + 1]; }; };
  const X = egri(1), Z = egri(2), C = egri(3), ust = Y[Y.length - 1], alt = Y[0];
  const f = (x, y, z) => { const yy = sinirla(y, alt, ust), a = Math.max(0.004, X(yy)), b = Math.max(0.004, Z(yy)), dz = z - C(yy), r = Math.hypot(x / a, dz / b) || 1e-6;
    const a2 = Math.max(0.004, X(Math.min(ust, yy + 0.004))), b2 = Math.max(0.004, Z(Math.min(ust, yy + 0.004))), dy = (Math.hypot(x / a2, dz / b2) - r) / 0.004, g = Math.hypot(x / a / a / r, dz / b / b / r, dy) || 1;
    const d = (r - 1) / g, dis = Math.max(alt - y, y - ust); return dis > 0 ? Math.max(d, dis) : d; };
  f.X = X; f.Z = Z; f.C = C; return f;
}
const kar = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 - 1640531526); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 * 2 - 1; };
/** Düzgün gürültü, -1..1 */
export function gur(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = t => t * t * t * (t * (t * 6 - 15) + 10), u = f(x - i), v = f(y - j), w = f(z - k);
  const l = (a, b, t) => a + (b - a) * t, s = c => l(l(kar(i, j, k + c), kar(i + 1, j, k + c), u), l(kar(i, j + 1, k + c), kar(i + 1, j + 1, k + c), u), v); return l(s(0), s(1), w);
}
/** Kumaş kıvrımı: yumuşak vadi, dar sırt (-1..1) */
export const kivrim = v => { const s = Math.sin(v / 2); return 2 * Math.sqrt(s * s + 0.03) - 1.05; };
export function egim(f, x, y, z, e = 0.0012) {
  const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e);
  let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d; const l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l, l / (4 * e)];
}
/** Yüzey ağı (surface nets). kutu: [x0,y0,z0,x1,y1,z1] */
export function agla(f, kutu, h) {
  const n = [0, 1, 2].map(i => Math.ceil((kutu[i + 3] - kutu[i]) / h) + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz).fill(1), id = (i, j, k) => i + nx * (j + ny * k), B = 4, R = B * h * 0.87 * 1.5 + 0.012;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = f(kutu[0] + (i + B / 2 - .5) * h, kutu[1] + (j + B / 2 - .5) * h, kutu[2] + (k + B / 2 - .5) * h), uzak = Math.abs(c) > R;
    for (let kk = k; kk < Math.min(nz, k + B); kk++) for (let jj = j; jj < Math.min(ny, j + B); jj++) for (let ii = i; ii < Math.min(nx, i + B); ii++) D[id(ii, jj, kk)] = uzak ? c : f(kutu[0] + ii * h, kutu[1] + jj * h, kutu[2] + kk * h);
  }
  const V = [], F = [], no = new Int32Array(nx * ny * nz).fill(-1);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, c = 0; const d = []; for (let q = 0; q < 8; q++) d.push(D[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]);
    for (let q = 0; q < 8; q++) for (const e of [1, 2, 4]) { if (q & e) continue; const a = d[q], b = d[q | e]; if (a < 0 === b < 0) continue; const t = a / (a - b); sx += (q & 1) + (e === 1 ? t : 0); sy += (q >> 1 & 1) + (e === 2 ? t : 0); sz += (q >> 2) + (e === 4 ? t : 0); c++; }
    if (c) { no[id(i, j, k)] = V.length / 3; V.push(kutu[0] + (i + sx / c) * h, kutu[1] + (j + sy / c) * h, kutu[2] + (k + sz / c) * h); }
  }
  const dort = (a, b, c, d, ters) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (ters) [b, d] = [d, b]; F.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = D[id(i, j, k)] < 0;
    if (a !== D[id(i + 1, j, k)] < 0) dort(no[id(i, j - 1, k - 1)], no[id(i, j, k - 1)], no[id(i, j, k)], no[id(i, j - 1, k)], !a);
    if (a !== D[id(i, j + 1, k)] < 0) dort(no[id(i - 1, j, k - 1)], no[id(i - 1, j, k)], no[id(i, j, k)], no[id(i, j, k - 1)], !a);
    if (a !== D[id(i, j, k + 1)] < 0) dort(no[id(i - 1, j - 1, k)], no[id(i, j - 1, k)], no[id(i, j, k)], no[id(i - 1, j, k)], !a);
  }
  yapis(f, V, h); return { V, F };
}
/** Köşeleri yüzeye oturtur */
export function yapis(f, V, h = 0.004) { for (let t = 0; t < 2; t++) for (let i = 0; i < V.length; i += 3) { const x = V[i], y = V[i + 1], z = V[i + 2], g = egim(f, x, y, z), d = sinirla(f(x, y, z) / Math.max(0.4, g[3]), -h, h) * 0.9; V[i] -= g[0] * d; V[i + 1] -= g[1] * d; V[i + 2] -= g[2] * d; } }

/** Kenar daraltma (quadric). hedef: üçgen sayısı */
export function sadelestir({ V, F }, hedef) {
  const nv = V.length / 3, P = Float64Array.from(V), Q = new Float64Array(nv * 10), yuz = Array.from({ length: nv }, () => new Set()), T = Int32Array.from(F), olu = new Uint8Array(F.length / 3), sur = new Int32Array(nv); let kalan = F.length / 3;
  const nor = (a, b, c) => { const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
  for (let t = 0; t < olu.length; t++) {
    const [a, b, c] = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]], n = nor(a, b, c), l = Math.hypot(...n) || 1e-12, nx = n[0] / l, ny = n[1] / l, nz = n[2] / l, d = -(nx * P[a * 3] + ny * P[a * 3 + 1] + nz * P[a * 3 + 2]), w = l;
    for (const v of [a, b, c]) { yuz[v].add(t); const q = v * 10; Q[q] += w * nx * nx; Q[q + 1] += w * nx * ny; Q[q + 2] += w * nx * nz; Q[q + 3] += w * nx * d; Q[q + 4] += w * ny * ny; Q[q + 5] += w * ny * nz; Q[q + 6] += w * ny * d; Q[q + 7] += w * nz * nz; Q[q + 8] += w * nz * d; Q[q + 9] += w * d * d; }
  }
  const H = []; const it = e => { H.push(e); let i = H.length - 1; while (i) { const p = i - 1 >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
  const cek = () => { const u = H[0], s = H.pop(); if (H.length) { H[0] = s; let i = 0; for (;;) { let m = i, l = 2 * i + 1; if (l < H.length && H[l][0] < H[m][0]) m = l; if (l + 1 < H.length && H[l + 1][0] < H[m][0]) m = l + 1; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } } return u; };
  const hesap = (a, b) => {
    const q = new Array(10); for (let i = 0; i < 10; i++) q[i] = Q[a * 10 + i] + Q[b * 10 + i];
    const mx = (P[a * 3] + P[b * 3]) / 2, my = (P[a * 3 + 1] + P[b * 3 + 1]) / 2, mz = (P[a * 3 + 2] + P[b * 3 + 2]) / 2, l2 = (P[a * 3] - P[b * 3]) ** 2 + (P[a * 3 + 1] - P[b * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[b * 3 + 2]) ** 2, r = (q[0] + q[4] + q[7]) * 0.004 + 1e-12;
    const A = q[0] + r, B = q[1], C = q[2], D = q[4] + r, E = q[5], G = q[7] + r, X = r * mx - q[3], Y = r * my - q[6], Z = r * mz - q[8], c0 = D * G - E * E, c1 = C * E - B * G, c2 = B * E - C * D, det = A * c0 + B * c1 + C * c2;
    let x = mx, y = my, z = mz; if (Math.abs(det) > 1e-18) { x = (c0 * X + c1 * Y + c2 * Z) / det; y = (c1 * X + (A * G - C * C) * Y + (B * C - A * E) * Z) / det; z = (c2 * X + (B * C - A * E) * Y + (A * D - B * B) * Z) / det; if ((x - mx) ** 2 + (y - my) ** 2 + (z - mz) ** 2 > l2) { x = mx; y = my; z = mz; } }
    const h = q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
    return [Math.max(0, h) + l2 * l2 * 0.004, a, b, sur[a], sur[b], x, y, z];
  };
  for (let t = 0; t < olu.length; t++) for (let i = 0; i < 3; i++) { const a = T[t * 3 + i], b = T[t * 3 + (i + 1) % 3]; if (a < b) it(hesap(a, b)); }
  const komsu = v => { const s = new Set(); for (const t of yuz[v]) for (let i = 0; i < 3; i++) if (T[t * 3 + i] !== v) s.add(T[t * 3 + i]); return s; };
  while (kalan > hedef && H.length) {
    const [, a, b, sa, sb, x, y, z] = cek(); if (sur[a] !== sa || sur[b] !== sb || sa < 0 || sb < 0) continue;
    const ka = komsu(a), kb = komsu(b); let ort = 0; for (const v of ka) if (kb.has(v)) ort++; if (ort !== 2) continue;
    let ters = false; const eski = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2], P[b * 3], P[b * 3 + 1], P[b * 3 + 2]], on = [];
    for (const v of [a, b]) for (const t of yuz[v]) { const u = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]]; if (!(u.includes(a) && u.includes(b))) on.push([t, nor(...u)]); }
    for (const v of [a, b]) { P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z; }
    for (const [t, n] of on) { const m = nor(T[t * 3], T[t * 3 + 1], T[t * 3 + 2]); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0.25 * Math.hypot(...n) * Math.hypot(...m)) { ters = true; break; } }
    if (ters) { for (let i = 0; i < 3; i++) { P[a * 3 + i] = eski[i]; P[b * 3 + i] = eski[3 + i]; } continue; }
    for (const t of [...yuz[b]]) { const u = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]]; if (u.includes(a)) { olu[t] = 1; kalan--; for (const v of u) yuz[v].delete(t); } else { for (let i = 0; i < 3; i++) if (T[t * 3 + i] === b) T[t * 3 + i] = a; yuz[a].add(t); } }
    for (let i = 0; i < 10; i++) Q[a * 10 + i] += Q[b * 10 + i]; sur[b] = -1; sur[a]++; for (const v of komsu(a)) it(hesap(a, v));
  }
  const yeni = new Map(), V2 = [], F2 = []; for (let t = 0; t < olu.length; t++) if (!olu[t]) for (let i = 0; i < 3; i++) { const v = T[t * 3 + i]; if (!yeni.has(v)) { yeni.set(v, V2.length / 3); V2.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } F2.push(yeni.get(v)); }
  return { V: V2, F: F2 };
}
/** Kapanma (ortam gölgesi): 1 açık, 0 kapalı */
export function ao(f, x, y, z, n, olcek = 1) { let o = 0, w = 1, t = 0; for (const h of [0.006, 0.016, 0.034, 0.065, 0.11]) { const u = h * olcek; o += w * sinirla((u - f(x + n[0] * u, y + n[1] * u, z + n[2] * u)) / u, 0, 1); t += w; w *= 0.8; } return 1 - o / t; }
/** Yol boyunca boru: nokta listesi, yarıçap (sayı ya da u=>r) */
export function boru(yol, r, n = 6, kapali = false) {
  const V = [], N = [], F = [], m = yol.length, say = kapali ? m : m - 1, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nr = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }; let ref = [0, 0, 1];
  yol.forEach((p, i) => { const a = yol[kapali ? (i + m - 1) % m : Math.max(0, i - 1)], b = yol[kapali ? (i + 1) % m : Math.min(m - 1, i + 1)], t = nr([0, 1, 2].map(k => b[k] - a[k])); let u = cr(t, ref); if (Math.hypot(...u) < 0.05) u = cr(t, [0, 1, 0]); u = nr(u); const v = cr(t, u); ref = nr(cr(u, t).map(q => q)); const R = typeof r === 'function' ? r(i / (m - 1)) : r;
    for (let j = 0; j < n; j++) { const c = Math.cos(j / n * 2 * Math.PI), s = Math.sin(j / n * 2 * Math.PI), d = [0, 1, 2].map(k => u[k] * c + v[k] * s); N.push(...d); V.push(...d.map((q, k) => p[k] + q * R)); } });
  for (let i = 0; i < say; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = (i + 1) % m * n + j, d = (i + 1) % m * n + (j + 1) % n; F.push(a, b, c, b, d, c); }
  return { V, N, F };
}
