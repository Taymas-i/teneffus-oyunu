// Misket: önce çizgiye atılır (yakın atan başlar), sonra daireden çıkarma.
import { yeniCocuk, VURUS } from '../sozlesme.js';
import { NOKTA } from '../sim/harita.js';
import { carpis, animBasla, animAdim } from '../sim/hareket.js';
import { rastgele } from '../sim/rastgele.js';

const M = NOKTA.misket;
export const R = 0.05, R_BAS = 0.065, ATIS_R = 2.3, SURTUNME = 1.7, HIZ_AZ = 1.6, HIZ_COK = 5.6, TUR_SINIR = 9, UST_USTE = 2, ADET = 16;
export const CIZGI = { x: M.x - 0.75, x1: M.x + 0.75, z: M.z + 0.9, atisZ: M.z - 2.1 }; // çizgi atışı: -Z'den +Z'ye
export const gucHizi = g => HIZ_AZ + (HIZ_COK - HIZ_AZ) * g;
export const cizgiHizi = g => 1.5 + 3.6 * g;
/** Elin titremesi: beklediğin ve gücü tuttuğun kadar artar, nefesini tutunca (Shift) durulur */
export const titreme = d => { const k = d.titre, t = d.sure; return k * (Math.sin(t * 2.3) * .6 + Math.sin(t * 3.7 + 1) * .4 + Math.sin(t * 9.1) * .12); };

export function kur(n = 4, tohum = 1) {
  const r = rastgele(tohum), misketler = []; let no = 0;
  for (const [m, adet] of [[0, 1], [0.24, 5], [0.52, 10]]) { const f = r() * 6.28; for (let i = 0; i < adet; i++) { const a = f + i / adet * 6.283; misketler.push({ no: no++, desen: Math.floor(r() * 6), x: M.x + Math.sin(a) * m, z: M.z + Math.cos(a) * m, vx: 0, vz: 0, r: R }); } }
  const d = { ad: 'misket', r, n, cocuklar: [], misketler, bas: null, olaylar: [], sure: 0, faz: 'cizgi', fazSure: 0, guc: 0, yukari: true, basili: false, bekle: 1, sira: 0, siralar: [], siraNo: 0, atis: Array(n).fill(0), puan: Array(n).fill(0), aci: [], seri: 0, sinir: TUR_SINIR, serbest: false, nefes: 1, titre: 0, cizgi: Array.from({ length: n }, (_, i) => ({ basili: false, serbest: false, guc: 0, yukari: true, atti: false, top: null })) };
  for (let i = 0; i < n; i++) { d.aci[i] = i * 6.283 / n + Math.PI - 0.3; const c = yeniCocuk(i, M.x + (i - (n - 1) / 2) * .5, CIZGI.atisZ - .25); c.poz = 'nisan'; c.hx = c.x; c.hz = c.z; d.cocuklar.push(c); }
  return d;
}
/** Bir fizik adımı. Havadaki misket (y > 0) çarpışmaz; botlar da deneme için kullanır. */
export function fizik(toplar, dt, vurus, engel = true) {
  let hareket = false;
  for (let k = 0; k < 2; k++) {
    const h = dt / 2;
    for (const t of toplar) {
      if (t.y > 0) { hareket = true; t.vy -= 9.8 * h; t.y += t.vy * h; t.x += t.vx * h; t.z += t.vz * h; if (t.y <= 0) { t.y = 0; t.vx *= .62; t.vz *= .62; vurus?.(2, t, true); } continue; }
      const v = Math.hypot(t.vx, t.vz); if (v < .02) { t.vx = t.vz = 0; continue; }
      hareket = true; const y = Math.max(0, v - SURTUNME * h) / v; t.vx *= y; t.vz *= y;
      if (t.don) { const q = t.don * h * 1.5; t.vx += Math.sin(t.donYon) * q; t.vz += Math.cos(t.donYon) * q; t.don *= Math.exp(-h * 2.5); } // geri/ileri dönüş
      t.x += t.vx * h; t.z += t.vz * h;
      if (engel) { const n = carpis(t, t.r); if (n) { const p = t.vx * n.x + t.vz * n.z; if (p < 0) { t.vx -= 1.5 * p * n.x; t.vz -= 1.5 * p * n.z; } } }
    }
    for (let i = 0; i < toplar.length; i++) for (let j = i + 1; j < toplar.length; j++) {
      const a = toplar[i], b = toplar[j]; if (a.y > .08 || b.y > .08) continue; const dx = b.x - a.x, dz = b.z - a.z, m = Math.hypot(dx, dz), t = a.r + b.r; if (m >= t || m < 1e-6) continue;
      const nx = dx / m, nz = dz / m, f = (t - m) / 2; a.x -= nx * f; a.z -= nz * f; b.x += nx * f; b.z += nz * f;
      const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (v <= 0) continue; const ma = a.r ** 3, mb = b.r ** 3, it = 1.9 * v / (ma + mb); a.vx -= it * mb * nx; a.vz -= it * mb * nz; b.vx += it * ma * nx; b.vz += it * ma * nz; if (v > .15) vurus?.(v, b);
    }
  }
  return hareket;
}
export const disarda = t => Math.hypot(t.x - M.x, t.z - M.z) > M.r;
function gucSalla(o, dt, hiz = .85) { o.guc += (o.yukari ? 1 : -1) * dt * hiz; if (o.guc >= 1) { o.guc = 1; o.yukari = false; } if (o.guc <= 0) { o.guc = 0; o.yukari = true; } }
function yerles(d) { d.cocuklar.forEach((c, i) => { const m = i === d.sira && d.faz === 'nisan' ? ATIS_R : 2.75; c.hx = M.x + Math.sin(d.aci[i]) * m; c.hz = M.z + Math.cos(d.aci[i]) * m; }); }
function acilariAyir(d) { for (let i = 0; i < d.aci.length; i++) if (i !== d.sira) { const f = Math.atan2(Math.sin(d.aci[i] - d.aci[d.sira]), Math.cos(d.aci[i] - d.aci[d.sira])); if (Math.abs(f) < .4) d.aci[i] = d.aci[d.sira] + (f < 0 ? -.4 : .4); } }
/** Atılan baş misketin başlangıç hâli. tur: 'yer' | 'hava'; don: -1 geri, 1 ileri */
export function atisTopu(aci, yon, guc, hava, don = 0, desen = 0) {
  const v = gucHizi(guc), x = M.x + Math.sin(aci) * (ATIS_R - .45), z = M.z + Math.cos(aci) * (ATIS_R - .45), s = Math.sin(yon), c = Math.cos(yon), h = 1.5 + guc * 2.2;
  return hava ? { x, z, y: .25, vy: 2.7, vx: s * h, vz: c * h, r: R_BAS, desen, basMisket: true, don, donYon: yon } : { x, z, y: 0, vy: 0, vx: s * v, vz: c * v, r: R_BAS, desen, basMisket: true, don, donYon: yon };
}
const tik = d => (v, t, yer) => d.olaylar.push({ tur: yer ? 'dustu' : 'tik', guc: Math.min(1, v / 3), x: t.x, z: t.z });

export function adim(d, girdiler, dt) {
  d.sure += dt; d.fazSure += dt; for (const c of d.cocuklar) animAdim(c, dt);
  if (d.faz === 'cizgi') return cizgiAdim(d, girdiler, dt);
  const c = d.cocuklar[d.sira], g = girdiler[d.sira];
  if (d.faz === 'nisan') {
    c.poz = 'nisan'; d.bekle -= dt; const a = d.aci[d.sira]; if (!d.basili) { d.aci[d.sira] = a + (g.yonX * Math.cos(a) - g.yonZ * Math.sin(a)) * dt * .8; acilariAyir(d); }
    const tut = g.kos && d.nefes > 0; d.nefes = Math.max(0, Math.min(1, d.nefes + (tut ? -dt / 3.5 : dt / 6))); const ist = tut ? .008 : d.basili ? .05 + d.fazSure * .001 : .028; d.titre += (ist - d.titre) * Math.min(1, dt * 4); d.tutuyor = tut;
    const orta = d.aci[d.sira] + Math.PI, f = Math.atan2(Math.sin(g.bakis - orta), Math.cos(g.bakis - orta)); d.nisan = orta + Math.max(-.9, Math.min(.9, f)) + titreme(d); c.yon = d.nisan; d.hava = !!g.ikincil;
    if (d.vur) { if ((d.vur.t -= dt) <= 0) at(d, d.vur); }
    else if (d.bekle <= 0) {
      if (!g.eylem) d.serbest = true; if (g.eylem && !d.basili && d.serbest) { d.basili = true; d.guc = 0; d.yukari = true; }
      if (d.basili) { if (g.eylem) gucSalla(d, dt); else { animBasla(c, 'fiske'); const ileri = g.yonX * Math.sin(d.nisan) + g.yonZ * Math.cos(d.nisan); d.vur = { t: VURUS.fiske, guc: d.guc, yon: d.nisan, hava: d.hava, don: Math.abs(ileri) > .5 ? Math.sign(ileri) : 0 }; d.basili = false; } }
      if (d.fazSure > 28 && !d.basili && !d.vur) d.vur = { t: 0, guc: .5, yon: d.nisan, hava: false, don: 0 };
    }
  } else if (d.faz === 'yuvarlan') {
    const h = fizik([...d.misketler, d.bas], dt, tik(d));
    if (!h || d.fazSure > 7) { const s = d.sira, cikan = d.misketler.filter(disarda); d.misketler = d.misketler.filter(t => !disarda(t)); d.misketler.forEach(t => { t.vx = t.vz = 0; }); d.puan[s] += cikan.length;
      // baş misket dairede kalırsa bir misket geri konur
      d.icerde = !disarda(d.bas) && d.puan[s] > 0; if (d.icerde) { d.puan[s]--; const y = bosYer(d); d.misketler.push({ no: 100 + d.atis[s] * 4 + s, desen: Math.floor(d.r() * 6), ...y, vx: 0, vz: 0, r: R }); }
      d.kazandi = cikan.length; d.faz = 'ara'; d.fazSure = 0; c.poz = cikan.length && !d.icerde ? 'sevin' : 'uzul'; d.olaylar.push({ tur: cikan.length ? 'misketAldi' : 'iska', kim: s, adet: cikan.length }); if (d.icerde) d.olaylar.push({ tur: 'icerde', kim: s }); }
  } else if (d.faz === 'ara' && d.fazSure > (d.icerde ? 2 : 1.3)) {
    c.poz = 'normal'; d.bas = null; d.seri = d.kazandi && !d.icerde ? d.seri + 1 : 0;
    if (!d.misketler.length || d.atis.every(a => a >= d.sinir)) { d.faz = 'bitti'; d.fazSure = 0; const en = Math.max(...d.puan); d.cocuklar.forEach((k, i) => { k.poz = d.puan[i] === en ? 'sevin' : 'normal'; }); d.olaylar.push({ tur: 'bitti' }); }
    else { if (!d.seri || d.seri >= UST_USTE || d.atis[d.sira] >= d.sinir) { d.seri = 0; do { d.siraNo = (d.siraNo + 1) % d.n; d.sira = d.siralar[d.siraNo]; } while (d.atis[d.sira] >= d.sinir); } else d.olaylar.push({ tur: 'tekrar', kim: d.sira }); nisanaGec(d); }
  }
  yerles(d); yuru(d, dt);
}
function bosYer(d) { for (let k = 0; k < 40; k++) { const a = d.r() * 6.28, m = Math.sqrt(d.r()) * .35, p = { x: M.x + Math.sin(a) * m, z: M.z + Math.cos(a) * m }; if ([...d.misketler, d.bas].every(t => Math.hypot(t.x - p.x, t.z - p.z) > .13)) return p; } return { x: M.x, z: M.z }; }
function nisanaGec(d) { Object.assign(d, { faz: 'nisan', fazSure: 0, bekle: .6, basili: false, serbest: false, guc: 0, vur: null, nefes: 1, titre: 0 }); acilariAyir(d); d.olaylar.push({ tur: 'sira', kim: d.sira }); }
function yuru(d, dt) { for (const k of d.cocuklar) { const dx = k.hx - k.x, dz = k.hz - k.z, m = Math.hypot(dx, dz), v = Math.min(m > 2 ? 3.6 : 2.4, m * 5), ex = k.x, ez = k.z, px = k.x - M.x, pz = k.z - M.z, pm = Math.hypot(px, pz), u = m > .5 ? Math.max(0, Math.min(1, -(px * dx + pz * dz) / (m * m))) : 0;
  if (m > .5 && Math.hypot(px + dx * u, pz + dz * u) < 1.7 && pm > .3) { const a = Math.atan2(px, pz), f = Math.atan2(k.hx - M.x, k.hz - M.z) - a, y = Math.sign(Math.atan2(Math.sin(f), Math.cos(f))) || 1, r2 = pm + Math.max(-1, Math.min(1, (2.5 - pm) * 3)) * v * dt, a2 = a + y * v * dt / Math.max(1, pm); k.x = M.x + Math.sin(a2) * r2; k.z = M.z + Math.cos(a2) * r2; } // dairenin çevresinden dolaşır
  else if (m > .001) { k.x += dx / m * Math.min(m, v * dt); k.z += dz / m * Math.min(m, v * dt); } k.vx = (k.x - ex) / dt; k.vz = (k.z - ez) / dt; k.bak = d.faz === 'yuvarlan' && d.bas ? { x: d.bas.x, z: d.bas.z } : M; if (k.id !== d.sira || d.faz === 'yuvarlan') { k.yon = Math.atan2(M.x - k.x, M.z - k.z); if (d.faz === 'nisan' || d.faz === 'yuvarlan') k.poz = 'normal'; } } }
function at(d, v) { const c = d.cocuklar[d.sira]; d.bas = atisTopu(d.aci[d.sira], v.yon, v.guc, v.hava, v.don, d.sira); d.atis[d.sira]++; d.vur = null; d.faz = 'yuvarlan'; d.fazSure = 0; d.olaylar.push({ tur: 'atis', kim: d.sira, guc: v.guc, hava: v.hava, x: c.x, z: c.z }); }
/** Herkes aynı anda çizgiye atar; çizgiye en yakın duran başlar */
function cizgiAdim(d, girdiler, dt) {
  d.bekle -= dt; const toplar = [];
  d.cizgi.forEach((q, i) => { const g = girdiler[i], c = d.cocuklar[i]; c.yon = 0; c.vx = c.vz = 0; if (q.top) { toplar.push(q.top); return; }
    if (q.vur !== undefined) { if ((q.vur -= dt) <= 0) { q.top = { x: c.x, z: CIZGI.atisZ, y: 0, vx: 0, vz: cizgiHizi(q.guc), r: R_BAS, desen: i, basMisket: true }; c.poz = 'normal'; d.olaylar.push({ tur: 'atis', kim: i, guc: q.guc, x: c.x, z: c.z }); } return; }
    if (d.bekle > 0) return; if (!g.eylem) q.serbest = true; if (g.eylem && q.serbest) { q.basili = true; gucSalla(q, dt, .95); } else if (q.basili || d.fazSure > 12) { if (!q.basili) q.guc = .5; q.basili = false; q.vur = VURUS.fiske; animBasla(c, 'fiske'); } });
  if (toplar.length) { const h = fizik(toplar, dt, tik(d)); d.cizgiToplar = toplar; if (!h && toplar.length === d.n) { d.durdu = (d.durdu || 0) + dt; if (!d.siralar.length) { d.siralar = d.cizgi.map((q, i) => ({ i, u: Math.abs(q.top.z - CIZGI.z) })).sort((a, b) => a.u - b.u).map(o => o.i); d.sira = d.siralar[0]; d.cocuklar[d.sira].poz = 'sevin'; d.olaylar.push({ tur: 'baslayan', kim: d.sira, siralar: [...d.siralar] }); }
    if (d.durdu > 2) { d.cizgiToplar = null; d.cocuklar.forEach(c => { c.poz = 'normal'; }); nisanaGec(d); yerles(d); } } }
}
/** Teneffüs bitti: herkesin atış sayısı eşitlenir, sonra oyun biter */
export function hocaCagir(d) { if (d.hocaCagirdi || d.faz === 'bitti') return; d.hocaCagirdi = true; d.sinir = Math.min(TUR_SINIR, Math.max(1, ...d.atis)); d.olaylar.push({ tur: 'sonAtis' }); }
export const bittiMi = d => d.faz === 'bitti' && d.fazSure > 2.5;
export function sonuc(d) { const sira = d.puan.map((_, i) => i).sort((a, b) => d.puan[b] - d.puan[a]); return { sira, puan: { ...d.puan }, baslik: 'Misket', birim: 'misket' }; }
