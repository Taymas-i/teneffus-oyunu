import { yeniCocuk } from '../sozlesme.js';
import { NOKTA } from '../sim/harita.js';
import { carpis } from '../sim/hareket.js';
import { rastgele } from '../sim/rastgele.js';

const M = NOKTA.misket;
export const R = 0.05, R_BAS = 0.065, ATIS_R = 2.3, SURTUNME = 1.7, HIZ_AZ = 1.6, HIZ_COK = 5.4, TUR_SINIR = 8, UST_USTE = 2;
const KISI_MISKET = 3;
export const gucHizi = g => HIZ_AZ + (HIZ_COK - HIZ_AZ) * g;

export function kur(n = 4, tohum = 1) {
  const r = rastgele(tohum), misketler = [];
  const halka = [[0, 1], [0.24, 4], [0.52, 7]]; let no = 0;
  for (const [m, adet] of halka) { const f = r() * 6.28; for (let i = 0; i < adet; i++) { const a = f + i / adet * 6.283; misketler.push({ no, sahip: no % n, desen: Math.floor(r() * 6), x: M.x + Math.sin(a) * m, z: M.z + Math.cos(a) * m, vx: 0, vz: 0, r: R }); no++; } }
  const d = { ad: 'misket', cocuklar: [], misketler, bas: null, olaylar: [], sure: 0, faz: 'nisan', guc: 0, yukari: true, basili: false, bekle: 0.6, sira: 0, atis: Array(n).fill(0), puan: Array(n).fill(0), aci: [], fazSure: 0, vuran: null };
  for (let i = 0; i < n; i++) { d.aci[i] = i * 6.283 / n + Math.PI - 0.3; // 0: arkası açık taraf
    d.cocuklar.push(yeniCocuk(i, M.x, M.z)); }
  yerles(d); return d;
}
function yerles(d) {
  d.cocuklar.forEach((c, i) => {
    const siradaki = i === d.sira && d.faz === 'nisan', m = siradaki ? ATIS_R : 2.75;
    c.hx = M.x + Math.sin(d.aci[i]) * m; c.hz = M.z + Math.cos(d.aci[i]) * m;
    if (!d.sure) { c.x = c.hx; c.z = c.hz; c.yon = d.aci[i] + Math.PI; }
  });
}
/** Sırası geleni atış yerine, ayrık açıya koyar */
function acilariAyir(d) {
  for (let i = 0; i < d.aci.length; i++) if (i !== d.sira) {
    let f = Math.atan2(Math.sin(d.aci[i] - d.aci[d.sira]), Math.cos(d.aci[i] - d.aci[d.sira]));
    if (Math.abs(f) < 0.35) d.aci[i] = d.aci[d.sira] + (f < 0 ? -0.35 : 0.35);
  }
}
/** Bir fizik adımı: sürtünme + çarpışma. Botlar da deneme için kullanır. */
export function fizik(toplar, dt, vurus, engel = true) {
  let hareket = false;
  for (let k = 0; k < 2; k++) {
    const h = dt / 2;
    for (const t of toplar) {
      const v = Math.hypot(t.vx, t.vz); if (v < 0.02) { t.vx = t.vz = 0; continue; }
      hareket = true; const y = Math.max(0, v - SURTUNME * h) / v; t.vx *= y; t.vz *= y; t.x += t.vx * h; t.z += t.vz * h;
      if (engel) { const n = carpis(t, t.r); if (n) { const p = t.vx * n.x + t.vz * n.z; if (p < 0) { t.vx -= 1.5 * p * n.x; t.vz -= 1.5 * p * n.z; } } }
    }
    for (let i = 0; i < toplar.length; i++) for (let j = i + 1; j < toplar.length; j++) {
      const a = toplar[i], b = toplar[j], dx = b.x - a.x, dz = b.z - a.z, m = Math.hypot(dx, dz), t = a.r + b.r; if (m >= t || m < 1e-6) continue;
      const nx = dx / m, nz = dz / m, f = (t - m) / 2; a.x -= nx * f; a.z -= nz * f; b.x += nx * f; b.z += nz * f;
      const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (v <= 0) continue;
      const ma = a.r ** 3, mb = b.r ** 3, it = 1.92 * v / (ma + mb); a.vx -= it * mb * nx; a.vz -= it * mb * nz; b.vx += it * ma * nx; b.vz += it * ma * nz;
      if (v > 0.15) vurus?.(v, b);
    }
  }
  return hareket;
}
export const disarda = t => Math.hypot(t.x - M.x, t.z - M.z) > M.r;

export function adim(d, girdiler, dt) {
  d.sure += dt; d.fazSure += dt;
  const c = d.cocuklar[d.sira], g = girdiler[d.sira];
  if (d.faz === 'nisan') {
    c.poz = 'nisan'; d.bekle -= dt;
    // dairenin çevresinde kayma: hareket yönünün teğete izdüşümü
    if (!d.basili) { const a = d.aci[d.sira]; d.aci[d.sira] = a + (g.yonX * Math.cos(a) - g.yonZ * Math.sin(a)) * dt * 0.8; acilariAyir(d); }
    // nişan, merkezden en çok ~50 derece sapabilir
    const orta = d.aci[d.sira] + Math.PI, f = Math.atan2(Math.sin(g.bakis - orta), Math.cos(g.bakis - orta));
    c.yon = orta + Math.max(-0.9, Math.min(0.9, f)); d.nisan = c.yon;
    if (d.bekle <= 0) {
      if (g.eylem && !d.basili && d.serbest) { d.basili = true; d.guc = 0; d.yukari = true; }
      if (!g.eylem) d.serbest = true;
      if (d.basili) {
        if (g.eylem) { d.guc += (d.yukari ? 1 : -1) * dt * 0.85; if (d.guc >= 1) { d.guc = 1; d.yukari = false; } if (d.guc <= 0) { d.guc = 0; d.yukari = true; } }
        else at(d, c);
      }
    }
    if (d.fazSure > 25 && !d.basili) { d.guc = 0.5; at(d, c); } // çok bekleyen atmış sayılır
  } else if (d.faz === 'yuvarlan') {
    const hepsi = d.bas ? [...d.misketler, d.bas] : d.misketler;
    const h = fizik(hepsi, dt, v => d.olaylar.push({ tur: 'tik', guc: Math.min(1, v / 3), x: M.x, z: M.z }));
    if (!h || d.fazSure > 7) {
      const cikan = d.misketler.filter(disarda); d.misketler = d.misketler.filter(t => !disarda(t)); d.misketler.forEach(t => { t.vx = t.vz = 0; });
      d.puan[d.sira] += cikan.length; d.bas = null; d.faz = 'ara'; d.fazSure = 0; d.kazandi = cikan.length;
      c.poz = cikan.length ? 'sevin' : 'uzul'; d.olaylar.push({ tur: cikan.length ? 'misketAldi' : 'iska', kim: d.sira, adet: cikan.length, desenler: cikan.map(t => t.desen) });
    }
  } else if (d.faz === 'ara' && d.fazSure > 1.3) {
    c.poz = 'normal';
    if (!d.misketler.length || d.atis.every(a => a >= TUR_SINIR)) { d.faz = 'bitti'; d.fazSure = 0; const en = Math.max(...d.puan); d.cocuklar.forEach((k, i) => { k.poz = d.puan[i] === en ? 'sevin' : 'normal'; }); d.olaylar.push({ tur: 'bitti' }); }
    else {
      d.seri = d.kazandi ? (d.seri || 0) + 1 : 0;
      if (!d.kazandi || d.seri >= UST_USTE || d.atis[d.sira] >= TUR_SINIR) { d.seri = 0; do d.sira = (d.sira + 1) % d.cocuklar.length; while (d.atis[d.sira] >= TUR_SINIR); }
      else d.olaylar.push({ tur: 'tekrar', kim: d.sira });
      d.faz = 'nisan'; d.fazSure = 0; d.bekle = 0.6; d.basili = false; d.serbest = false; d.guc = 0; acilariAyir(d); d.olaylar.push({ tur: 'sira', kim: d.sira });
    }
  }
  yerles(d);
  for (const k of d.cocuklar) {
    const y = 1 - Math.exp(-dt * 7), ex = k.x, ez = k.z; k.x += (k.hx - k.x) * y; k.z += (k.hz - k.z) * y; k.vx = (k.x - ex) / dt; k.vz = (k.z - ez) / dt;
    if (k.id !== d.sira) { k.yon = Math.atan2(M.x - k.x, M.z - k.z); if (d.faz === 'nisan' || d.faz === 'yuvarlan') k.poz = 'normal'; }
  }
}
function at(d, c) {
  const x = Math.sin(d.nisan), z = Math.cos(d.nisan), v = gucHizi(d.guc);
  d.bas = { x: M.x + Math.sin(d.aci[d.sira]) * (ATIS_R - 0.45), z: M.z + Math.cos(d.aci[d.sira]) * (ATIS_R - 0.45), vx: x * v, vz: z * v, r: R_BAS, desen: d.sira, basMisket: true };
  d.atis[d.sira]++; d.basili = false; d.faz = 'yuvarlan'; d.fazSure = 0; d.olaylar.push({ tur: 'atis', kim: d.sira, guc: d.guc });
}
export const bittiMi = d => d.faz === 'bitti' && d.fazSure > 2.5;
export function sonuc(d) { const sira = d.puan.map((_, i) => i).sort((a, b) => d.puan[b] - d.puan[a]); return { sira, puan: { ...d.puan }, baslik: 'Misket', birim: 'misket' }; }
