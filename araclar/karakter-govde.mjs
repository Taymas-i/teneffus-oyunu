// Karakter gövdelerini üretir: node araclar/karakter-govde.mjs [parça adı süzgeci]  ->  varlik/karakter/govde.bin
// Modelin tamamı burada mesafe alanlarıyla yazılıdır; dışarıdan model alınmaz.
import { writeFileSync, existsSync, readFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { RIG, NO, KEMIK, bagPoz } from '../src/gorsel/karakter/rig.js';
import { agla, yapis, sadelestir, egim, ao } from './karakter-sdf.mjs';
import { cocukParcalari } from './karakter-cocuk.mjs'; import { buyukParcalari } from './karakter-buyuk.mjs'; import { yuzParcalari } from './karakter-yuz.mjs';
import { sacParcalari } from './karakter-sac.mjs'; import { kediParcalari } from './karakter-kedi.mjs';
const NK = KEMIK.length, KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), CIKTI = path.join(KOK, 'varlik/karakter/govde.bin'), suz = process.argv[2] && new RegExp(process.argv[2]);

/** p: {ad, f, kutu, h, ucgen, agirlik(x,y,z,n), bolge(x,y,z,n)->[no, ton], uv(x,y,z,n), aoF, ayna, yumusat} ya da hazır ağ {V, N, F} */
function uret(p) {
  const t0 = Date.now(); let V, F, N = p.N, YAN = [];
  if (p.f) { const a = agla(p.f, p.kutu, p.h); ({ V, F } = sadelestir(a, p.ucgen)); yapis(p.f, V, 0.002); p.ham = a.F.length / 3; if (p.bol) [V, F, YAN] = bol(p.bol, V, F); } else ({ V, F } = p);
  const nv = V.length / 3; if (!N) { N = []; for (let i = 0; i < nv; i++) N.push(...egim(p.f, V[i * 3], V[i * 3 + 1], V[i * 3 + 2], p.nh || 0.0015).slice(0, 3)); }
  let s = 0; if (!p.sabitSarim) for (let i = 0; i < F.length; i += 3) { const [a, b, c] = [F[i] * 3, F[i + 1] * 3, F[i + 2] * 3], u = [0, 1, 2].map(k => V[b + k] - V[a + k]), v = [0, 1, 2].map(k => V[c + k] - V[a + k]); s += (u[1] * v[2] - u[2] * v[1]) * N[a] + (u[2] * v[0] - u[0] * v[2]) * N[a + 1] + (u[0] * v[1] - u[1] * v[0]) * N[a + 2]; }
  if (s < 0) for (let i = 0; i < F.length; i += 3) [F[i], F[i + 1]] = [F[i + 1], F[i]];
  // ağırlıklar: işlevden al, komşuyla yumuşat, en büyük dördü tut
  let W = Array.from({ length: nv }, (_, i) => { const o = p.agirlik(V[i * 3], V[i * 3 + 1], V[i * 3 + 2], N.slice(i * 3, i * 3 + 3)), w = new Float32Array(NK); if (typeof o === 'string') w[NO[o]] = 1; else for (const k in o) w[NO[k]] += o[k]; return w; });
  const kom = Array.from({ length: nv }, () => new Set()); for (let i = 0; i < F.length; i += 3) for (let k = 0; k < 3; k++) { kom[F[i + k]].add(F[i + (k + 1) % 3]); kom[F[i + (k + 1) % 3]].add(F[i + k]); }
  for (let t = 0; t < (p.yumusat ?? 2); t++) W = W.map((w, i) => { const o = new Float32Array(NK); for (const j of kom[i]) for (let k = 0; k < NK; k++) o[k] += W[j][k]; const n = kom[i].size || 1; for (let k = 0; k < NK; k++) o[k] = w[k] * .5 + o[k] / n * .5; return o; });
  const r = { ad: p.ad, nv, ni: F.length, V, N, F, UV: [], SI: [], SW: [], BO: [], TO: [], AO: [] };
  for (let i = 0; i < nv; i++) {
    const P = V.slice(i * 3, i * 3 + 3), n = N.slice(i * 3, i * 3 + 3), s = [...W[i]].map((w, k) => [w, k]).sort((a, b) => b[0] - a[0]).slice(0, 4), t = s.reduce((a, b) => a + b[0], 0) || 1, q = s.map(a => Math.round(a[0] / t * 255)); q[0] += 255 - q.reduce((a, b) => a + b, 0);
    r.SI.push(...s.map(a => a[1])); r.SW.push(...q); const b = p.bolge(...P, n, i, YAN[i] || 0); r.BO.push(b[0]); r.TO.push(Math.round(Math.min(1, Math.max(0, b[1] || 0)) * 255));
    r.AO.push(Math.round((p.aoF ? ao(p.aoF, ...P, n, p.aoOlcek || 1) : 1) * 255)); const u = p.uv ? p.uv(...P, n, i) : [0, 0]; r.UV.push(u[0], u[1]);
  }
  if (p.morf) r.morf = p.morf;
  console.log(p.ad.padEnd(16), 'üçgen', F.length / 3, 'köşe', nv, p.ham ? 'ham ' + p.ham : '', (Date.now() - t0) + ' ms'); return r;
}
/** Üçgenleri g = 0 eğrisi boyunca böler; sınır köşeleri iki yan için ayrı yazılır, renk sınırı keskin olur */
function bol(g, V, F) {
  const nv = V.length / 3, D = Array.from({ length: nv }, (_, i) => { const d = g(V[i * 3], V[i * 3 + 1], V[i * 3 + 2]); return Math.abs(d) < 3e-4 ? 3e-4 * (d < 0 ? -1 : 1) : d; }), V2 = V.slice(), Y = D.map(d => d > 0 ? 1 : 0), F2 = [], kes = new Map();
  const k = (a, b) => { const an = a < b ? a * nv + b : b * nv + a; if (!kes.has(an)) { const t = D[a] / (D[a] - D[b]), i = V2.length / 3; for (let y = 0; y < 2; y++) { for (let q = 0; q < 3; q++) V2.push(V[a * 3 + q] + (V[b * 3 + q] - V[a * 3 + q]) * t); Y.push(y); } kes.set(an, i); } return kes.get(an); };
  for (let i = 0; i < F.length; i += 3) { let [a, b, c] = F.slice(i, i + 3); const s = Y[a] + Y[b] + Y[c]; if (s === 0 || s === 3) { F2.push(a, b, c); continue; } const tek = s === 1 ? 1 : 0; while (Y[a] !== tek) [a, b, c] = [b, c, a]; const p = k(a, b), q = k(a, c), o = 1 - tek; F2.push(a, p + tek, q + tek, p + o, b, c, p + o, c, q + o); }
  return [V2, F2, Y];
}
function aynala(r, ad) { // x -> -x, L -> R
  const e = i => { const k = KEMIK[i]; return k.endsWith('L') ? NO[k.slice(0, -1) + 'R'] : k.endsWith('R') ? NO[k.slice(0, -1) + 'L'] : i; }, F = r.F.slice(); for (let i = 0; i < F.length; i += 3) [F[i], F[i + 1]] = [F[i + 1], F[i]];
  return { ...r, ad, V: r.V.map((v, i) => i % 3 ? v : -v), N: r.N.map((v, i) => i % 3 ? v : -v), SI: r.SI.map(e), F };
}
/** Aynı karakterin aynalı parçasını tek parçada birleştirir */
function ekle(a, b) { const o = { ...a, nv: a.nv + b.nv, ni: a.ni + b.ni }; for (const k of ['V', 'N', 'UV', 'SI', 'SW', 'BO', 'TO', 'AO']) o[k] = a[k].concat(b[k]); o.F = a.F.concat(b.F.map(i => i + a.nv)); return o; }

const parcalar = [...cocukParcalari(), ...sacParcalari(), ...yuzParcalari(), ...buyukParcalari(), ...kediParcalari()], hazir = [];
for (const p of parcalar) { if (suz && !suz.test(p.ad)) continue; let r = uret(p); if (p.ayna) r = ekle(r, aynala(r)); hazir.push(r); }

// ---------- ikili dosya: [u32 başlık boyu][JSON][veri] ----------
function yaz(liste) {
  const bas = [], ver = []; let o = 0; const it = (a, T) => { const t = T.from(a), b = Buffer.from(t.buffer, t.byteOffset, t.byteLength), y = o; ver.push(b); o += b.length; const d = (4 - o % 4) % 4; if (d) { ver.push(Buffer.alloc(d)); o += d; } return y; };
  for (const r of liste) {
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; r.V.forEach((v, i) => { mn[i % 3] = Math.min(mn[i % 3], v); mx[i % 3] = Math.max(mx[i % 3], v); }); const by = mx.map((v, i) => Math.max(1e-6, v - mn[i]));
    const h = { ad: r.ad, nv: r.nv, ni: r.ni, mn, by, pos: it(r.V.map((v, i) => Math.round((v - mn[i % 3]) / by[i % 3] * 65535)), Uint16Array), nor: it(r.N.map(v => Math.round(Math.max(-1, Math.min(1, v)) * 127)), Int8Array), uv: it(r.UV.map(v => Math.max(-32767, Math.min(32767, Math.round(v * 256)))), Int16Array),
      si: it(r.SI, Uint8Array), sw: it(r.SW, Uint8Array), bo: it(r.BO, Uint8Array), to: it(r.TO, Uint8Array), ao: it(r.AO, Uint8Array), ix: it(r.F, Uint16Array) };
    if (r.morf) h.morf = Object.fromEntries(Object.entries(r.morf).map(([k, d]) => [k, it(d.map(v => Math.round(v * 5e5)), Int16Array)])); bas.push(h);
  }
  let j = Buffer.from(JSON.stringify({ parca: bas })); j = Buffer.concat([j, Buffer.alloc((4 - (j.length + 4) % 4) % 4, 32)]); const n = Buffer.alloc(4); n.writeUInt32LE(j.length); return Buffer.concat([n, j, ...ver]);
}
/** Süzgeçle çalışınca eski dosyadaki diğer parçaları korur */
function oku() {
  const b = readFileSync(CIKTI), n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)), o = 4 + n, al = (T, y, k) => Array.from(new T(b.buffer.slice(b.byteOffset + o + y, b.byteOffset + o + y + k * T.BYTES_PER_ELEMENT)));
  return J.parca.map(h => ({ ad: h.ad, nv: h.nv, ni: h.ni, V: al(Uint16Array, h.pos, h.nv * 3).map((v, i) => v / 65535 * h.by[i % 3] + h.mn[i % 3]), N: al(Int8Array, h.nor, h.nv * 3).map(v => v / 127), UV: al(Int16Array, h.uv, h.nv * 2).map(v => v / 256), SI: al(Uint8Array, h.si, h.nv * 4), SW: al(Uint8Array, h.sw, h.nv * 4), BO: al(Uint8Array, h.bo, h.nv), TO: al(Uint8Array, h.to, h.nv), AO: al(Uint8Array, h.ao, h.nv), F: al(Uint16Array, h.ix, h.ni),
    morf: h.morf && Object.fromEntries(Object.entries(h.morf).map(([k, y]) => [k, al(Int16Array, y, h.nv * 3).map(v => v / 5e5)])) }));
}
let son = hazir; if (suz && existsSync(CIKTI)) { const adlar = new Set(parcalar.map(p => p.ad)), y = new Map(hazir.map(r => [r.ad, r])); son = oku().filter(r => adlar.has(r.ad)).map(r => { const n = y.get(r.ad); y.delete(r.ad); return n || r; }).concat([...y.values()]); }
const d = yaz(son); writeFileSync(CIKTI, d); console.log('govde.bin', (d.length / 1024).toFixed(0) + ' KB', son.length + ' parça');
