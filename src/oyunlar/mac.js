import { yeniCocuk } from '../sozlesme.js';
import { NOKTA } from '../sim/harita.js';
import { yurut, ayir, carpis, YARICAP } from '../sim/hareket.js';
import { rastgele } from '../sim/rastgele.js';

export const S = NOKTA.saha, TOP_R = 0.13;
export const takim = id => (id < 2 ? 0 : 1);
export const kaleX = t => S.x + (t === 0 ? 1 : -1) * S.yariBoy; // t takımının hücum ettiği kale
const DIREK = 1.25, TARTISMA = 1.85; // üst direk yok: arası tartışılır
const DIZILIS = [[-3, -1.5], [-6.2, 1.5], [3, 1.5], [6.2, -1.5]];

export function kur(n = 4, tohum = 1) {
  const r = rastgele(tohum);
  const d = { ad: 'mac', cocuklar: [0, 1, 2, 3].map(i => yeniCocuk(i, 0, 0)), top: { x: S.x, y: TOP_R, z: S.z, vx: 0, vy: 0, vz: 0, don: 0 }, olaylar: [], r, sure: 0, kalan: 110, faz: 'bekle', fazSure: 0, bekle: 2.2, sahip: -1, son: -1, skor: [0, 0], korner: [0, 0], goller: [0, 0, 0, 0], guc: [0, 0, 0, 0], once: [{}, {}, {}, {}], dokunma: [0, 0, 0, 0], sonGol: false, tartisma: null, ceza: null, aldi: -1 };
  diz(d, -1); return d;
}
function diz(d, baslayan) {
  d.cocuklar.forEach((c, i) => { c.x = S.x + DIZILIS[i][0]; c.z = S.z + DIZILIS[i][1]; c.vx = c.vz = 0; c.yon = takim(i) ? -Math.PI / 2 : Math.PI / 2; c.poz = 'normal'; });
  if (baslayan >= 0) { const c = d.cocuklar[baslayan * 2]; c.x = S.x + (baslayan ? 0.7 : -0.7); c.z = S.z; }
  topKoy(d, S.x, S.z);
}
function topKoy(d, x, z) { Object.assign(d.top, { x, z, y: TOP_R, vx: 0, vy: 0, vz: 0 }); d.sahip = -1; }
function bekle(d, sn, faz = 'bekle') { d.faz = faz; d.fazSure = 0; d.bekle = sn; }
function ver(d, t, x, z) { // topu t takımına kullandır
  topKoy(d, x, z); let en = null, em = 1e9; d.cocuklar.forEach((c, i) => { const m = Math.hypot(c.x - x, c.z - z); if (takim(i) === t && m < em) { em = m; en = c; } });
  const ic = Math.sign(S.x - x) || 1; en.x = x - ic * 0.6; en.z = z; en.yon = ic > 0 ? Math.PI / 2 : -Math.PI / 2; en.vx = en.vz = 0; carpis(en);
  d.cocuklar.forEach((c, i) => { if (takim(i) !== t) { const m = Math.hypot(c.x - x, c.z - z); if (m < 2.5) { c.x = x + ic * 2.6; } } }); d.oncelik = t; d.oncelikSure = 1.2;
}
function golOldu(d, t, atan) {
  d.skor[t]++; const kendi = takim(atan) !== t; if (!kendi && atan >= 0) d.goller[atan]++;
  d.olaylar.push({ tur: 'gol', takim: t, kim: atan, kendi }); d.cocuklar.forEach((c, i) => { c.poz = takim(i) === t ? 'sevin' : 'uzul'; });
  if (d.sonGol) { d.altin = t; bitir(d); } else if (Math.max(...d.skor) >= 5) bitir(d); else { bekle(d, 2.6, 'gol'); d.baslayan = 1 - t; }
}
function bitir(d) { d.faz = 'bitti'; d.fazSure = 0; const k = kazanan(d); d.cocuklar.forEach((c, i) => { c.poz = k < 0 ? 'normal' : takim(i) === k ? 'sevin' : 'uzul'; }); d.olaylar.push({ tur: 'bitti' }); }
export const kazanan = d => d.altin ?? (d.skor[0] === d.skor[1] ? -1 : d.skor[0] > d.skor[1] ? 0 : 1);

function vur(d, i, hiz, aci, yukari) {
  const c = d.cocuklar[i], t = d.top; c.poz = 'sut'; c.pozSure = 0.35; t.vx = Math.sin(aci) * hiz + c.vx * 0.2; t.vz = Math.cos(aci) * hiz + c.vz * 0.2; t.vy = yukari; c.yon = aci;
  d.sahip = -1; d.son = i; d.dokunma[i] = 0.35;
}
export function adim(d, girdiler, dt) {
  d.sure += dt; d.fazSure += dt; const t = d.top;
  d.cocuklar.forEach((c, i) => { if (c.poz === 'sut' && (c.pozSure -= dt) <= 0) c.poz = 'normal'; d.dokunma[i] = Math.max(0, d.dokunma[i] - dt); });
  if (d.faz === 'bitti') { topFizik(d, dt); return; }
  if (d.faz === 'tartisma') return tartis(d, girdiler, dt);
  if (d.faz === 'gol' || d.faz === 'bekle' || d.faz === 'duvar') {
    if (d.faz === 'gol') topFizik(d, dt);
    d.cocuklar.forEach(c => { c.vx *= 0.8; c.vz *= 0.8; });
    d.once.forEach((o, i) => { o.eylem = girdiler[i].eylem; o.ikincil = girdiler[i].ikincil; d.guc[i] = 0; });
    if (d.fazSure < d.bekle) return;
    if (d.faz === 'gol') { diz(d, d.baslayan); d.oncelik = d.baslayan; d.oncelikSure = 1.5; }
    d.cocuklar.forEach(c => { c.poz = 'normal'; }); if (d.faz === 'duvar') ver(d, d.duvarTakim, d.duvarX, d.duvarZ);
    d.faz = d.penalti ? 'penalti' : 'oyun'; d.fazSure = 0; d.olaylar.push({ tur: 'basla' }); return;
  }
  if (d.faz === 'oyun') {
    d.kalan -= dt; d.oncelikSure = Math.max(0, (d.oncelikSure || 0) - dt);
    if (d.kalan <= 0) { if (!d.sonGol) { d.sonGol = true; d.kalan = 40; d.olaylar.push({ tur: 'sonGol' }); } else return bitir(d); }
  }
  const pen = d.penalti;
  d.cocuklar.forEach((c, i) => {
    let g = girdiler[i]; const o = d.once[i];
    if (d.faz === 'penalti') { // atan sadece nişan alır, kaleci çizgide kayar, diğerleri bekler
      if (i === pen.kaleci) { g = { ...g, yonX: 0 }; } else g = { ...g, yonX: 0, yonZ: 0 };
    }
    yurut(c, g, dt, d.sahip === i ? 0.88 : 1);
    if (d.faz === 'penalti' && i === pen.kaleci) { c.z = Math.max(S.z - S.kaleYari, Math.min(S.z + S.kaleYari, c.z)); c.x = pen.kx; c.yon = pen.t ? Math.PI / 2 : -Math.PI / 2; }
    if (d.faz === 'penalti' && i === pen.atan) c.yon = g.bakis;
    c.x = Math.max(-14.7, Math.min(14.7, c.x)); c.z = Math.max(S.z - S.yariEn - 1.4, Math.min(S.z + S.yariEn + 1.4, c.z));
    const mx = t.x - c.x, mz = t.z - c.z, m = Math.hypot(mx, mz), atabilir = (d.sahip === i || (m < 0.85 && t.y < 1)) && !d.dokunma[i];
    if (g.eylem) d.guc[i] = Math.min(1, d.guc[i] + dt / 0.75);
    else {
      if (o.eylem && atabilir && (d.faz !== 'penalti' || i === pen.atan)) {
        const p = d.guc[i]; vur(d, i, 6.5 + p * 9.5, g.bakis, 0.7 + p * p * 5.4); d.olaylar.push({ tur: 'sut', kim: i, guc: p, x: c.x, z: c.z });
        if (d.faz === 'penalti') { d.faz = 'oyun'; d.penalti = null; }
      }
      d.guc[i] = 0;
    }
    if (g.ikincil && !o.ikincil && atabilir && d.faz === 'oyun') {
      const a = d.cocuklar[i ^ 1], u = Math.hypot(a.x - c.x, a.z - c.z), s = u / 9, ax = a.x + a.vx * s, az = a.z + a.vz * s;
      vur(d, i, Math.min(12, 4.6 + u * 0.75), Math.atan2(ax - t.x, az - t.z), 0.6); d.olaylar.push({ tur: 'pas', kim: i, x: c.x, z: c.z });
    }
    o.eylem = g.eylem; o.ikincil = g.ikincil;
  });
  ayir(d.cocuklar); if (d.faz === 'penalti') { if (d.fazSure > 9) { d.faz = 'oyun'; d.penalti = null; } return; }
  sahiplen(d, dt); topFizik(d, dt); if (d.faz === 'oyun') cizgiler(d);
}
function sahiplen(d, dt) {
  const t = d.top, hizli = Math.hypot(t.vx, t.vz) > 6.5; let en = -1, em = 0.62;
  d.cocuklar.forEach((c, i) => {
    if (d.dokunma[i] || t.y > 0.55 || (d.oncelikSure > 0 && takim(i) !== d.oncelik)) return;
    const ox = c.x + Math.sin(c.yon) * 0.25, oz = c.z + Math.cos(c.yon) * 0.25; let m = Math.hypot(t.x - ox, t.z - oz); if (i === d.sahip) m -= 0.17; else if (hizli) m += 0.3; // sert şutu yakalamak zor
    if (m < em) { em = m; en = i; }
  });
  if (en >= 0) {
    const c = d.cocuklar[en], v = Math.hypot(t.vx - c.vx, t.vz - c.vz);
    if (en !== d.sahip) {
      if (d.sahip >= 0) { d.dokunma[d.sahip] = 0.55; d.olaylar.push({ tur: 'kapti', kim: en }); }
      if (v > 8.5) { t.vx = t.vx * -0.25 + c.vx * .5; t.vz = t.vz * -0.25 + c.vz * .5; d.son = en; d.dokunma[en] = 0.15; d.olaylar.push({ tur: 'tok', x: t.x, z: t.z }); d.sahip = -1; return; }
    }
    d.sahip = en; d.son = en; const hx = c.x + Math.sin(c.yon) * 0.48, hz = c.z + Math.cos(c.yon) * 0.48, y = 1 - Math.exp(-dt * 16);
    t.vx = c.vx + (hx - t.x) * 9 * y * 3; t.vz = c.vz + (hz - t.z) * 9 * y * 3;
  } else { d.sahip = -1; }
}
function topFizik(d, dt) {
  const t = d.top; t.vy -= 8.6 * dt; const hava = Math.exp(-dt * (t.y > TOP_R + 0.02 ? 0.35 : 1.15)); t.vx *= hava; t.vz *= hava;
  t.x += t.vx * dt; t.y += t.vy * dt; t.z += t.vz * dt; t.don += Math.hypot(t.vx, t.vz) * dt / TOP_R;
  if (t.y < TOP_R) { t.y = TOP_R; if (t.vy < -1) { d.olaylar.push({ tur: 'sek', guc: Math.min(1, -t.vy / 6), x: t.x, z: t.z }); t.vy *= -0.62; } else t.vy = 0; }
  // çocuk gövdeleri
  if (d.sahip < 0) d.cocuklar.forEach((c, i) => {
    if (d.dokunma[i] || t.y > 1.35) return; const dx = t.x - c.x, dz = t.z - c.z, m = Math.hypot(dx, dz), u = YARICAP + TOP_R; if (m > u || m < 1e-5) return;
    const nx = dx / m, nz = dz / m, v = (t.vx - c.vx) * nx + (t.vz - c.vz) * nz; t.x = c.x + nx * u; t.z = c.z + nz * u; if (v < 0) { t.vx -= 1.45 * v * nx; t.vz -= 1.45 * v * nz; if (v < -3) d.olaylar.push({ tur: 'tok', x: t.x, z: t.z }); } d.son = i;
  });
  // duvar, ağaç, bakkal; alçak engelin üstünden geçer
  const n = carpis(t, TOP_R, undefined, t.y - TOP_R);
  if (n) { const v = t.vx * n.x + t.vz * n.z; if (v < 0) { t.vx -= 1.55 * v * n.x; t.vz -= 1.55 * v * n.z; if (v < -2) d.olaylar.push({ tur: n.ad === 'bakkal' ? 'bakkal' : n.ad === 'bank' ? 'dede' : 'tok', x: t.x, z: t.z }); } }
  // kale taşları
  for (const kx of [-1, 1]) for (const kz of [-1, 1]) {
    if (t.y > 0.4) continue; const sx = S.x + kx * S.yariBoy, sz = S.z + kz * S.kaleYari, dx = t.x - sx, dz = t.z - sz, m = Math.hypot(dx, dz), u = 0.14 + TOP_R;
    if (m < u && m > 1e-5) { const nx = dx / m, nz = dz / m, v = t.vx * nx + t.vz * nz; t.x = sx + nx * u; t.z = sz + nz * u; if (v < 0) { t.vx -= 1.6 * v * nx; t.vz -= 1.6 * v * nz; d.olaylar.push({ tur: 'direk', x: t.x, z: t.z }); } }
  }
}
function cizgiler(d) {
  const t = d.top, bx = t.x - S.x, bz = t.z - S.z;
  if (Math.abs(t.x) > 15.1 || t.z > 29.1 || t.z < 6.9) { // duvarı aştı: atan alır
    const kim = Math.max(0, d.son); d.duvarTakim = 1 - takim(kim); d.duvarX = Math.max(S.x - 7, Math.min(S.x + 7, t.x)); d.duvarZ = S.z + Math.sign(bz) * 4; topKoy(d, t.x, t.z); d.top.y = -5; d.cocuklar[kim].poz = 'uzul';
    d.olaylar.push({ tur: 'duvar', kim }); return bekle(d, 3, 'duvar');
  }
  if (Math.abs(bx) > S.yariBoy) {
    const t1 = bx > 0 ? 0 : 1; // bu kaleye hücum eden takım
    if (Math.abs(bz) < S.kaleYari && !d.kaleGecti) {
      if (t.y < DIREK) return golOldu(d, t1, d.son);
      if (t.y < TARTISMA) { d.tartisma = { takim: t1, kim: d.son, sayi: [0, 0], kalan: 3.2, bekle: 0.9 }; d.olaylar.push({ tur: 'tartisma', takim: t1 }); d.cocuklar.forEach(c => { c.poz = 'normal'; c.vx = c.vz = 0; }); d.faz = 'tartisma'; d.fazSure = 0; return; }
    }
    d.kaleGecti = true; if (Math.abs(bx) < S.yariBoy + 1.1 && Math.hypot(t.vx, t.vz) > 1) return;
    d.kaleGecti = false;
    if (takim(Math.max(0, d.son)) !== t1) { // savunma çıkardı: korner
      d.korner[t1]++; if (d.korner[t1] >= 3) { d.korner[t1] = 0; return penaltiKur(d, t1); }
      d.olaylar.push({ tur: 'korner', takim: t1, sayi: d.korner[t1] }); ver(d, t1, kaleX(t1) - Math.sign(bx) * 0.6, S.z + (Math.sign(bz) || 1) * (S.yariEn - 0.4)); return bekle(d, 1.1);
    }
    d.olaylar.push({ tur: 'aut', takim: 1 - t1 }); ver(d, 1 - t1, kaleX(t1) - Math.sign(bx) * 1.4, S.z); return bekle(d, 1);
  }
  d.kaleGecti = false;
  if (Math.abs(bz) > S.yariEn + 0.9) { const kim = 1 - takim(Math.max(0, d.son)); d.olaylar.push({ tur: 'tac', takim: kim }); const x = t.x; ver(d, kim, x, S.z + Math.sign(bz) * (S.yariEn - 0.2)); return bekle(d, 0.8); }
}
function penaltiKur(d, t) {
  const kx = kaleX(t), y = Math.sign(kx - S.x); topKoy(d, kx - y * 5, S.z);
  const atan = t * 2, kaleci = (1 - t) * 2 + 1; d.penalti = { t, atan, kaleci, kx: kx - y * 0.2 };
  d.cocuklar.forEach((c, i) => { c.vx = c.vz = 0; if (i === atan) { c.x = kx - y * 5.6; c.z = S.z; c.yon = y * Math.PI / 2; } else if (i === kaleci) { c.x = kx - y * 0.2; c.z = S.z; c.yon = -y * Math.PI / 2; } else { c.x = kx - y * 7.5; c.z = S.z + (takim(i) === t ? -2.5 : 2.5); c.yon = y * Math.PI / 2; } });
  d.olaylar.push({ tur: 'penalti', takim: t, kim: atan }); bekle(d, 1.6);
}
function tartis(d, girdiler, dt) {
  const q = d.tartisma; q.bekle -= dt; d.cocuklar.forEach(c => { c.konus = true; });
  if (q.bekle > 0) { d.once.forEach((o, i) => { o.eylem = girdiler[i].eylem; }); return; }
  d.once.forEach((o, i) => { if (girdiler[i].eylem && !o.eylem) { q.sayi[takim(i)]++; d.olaylar.push({ tur: 'bagir', kim: i, gol: takim(i) === q.takim }); } o.eylem = girdiler[i].eylem; });
  if ((q.kalan -= dt) > 0) return; d.cocuklar.forEach(c => { c.konus = false; }); d.tartisma = null; d.guc.fill(0);
  if (q.sayi[q.takim] >= q.sayi[1 - q.takim]) { d.olaylar.push({ tur: 'karar', gol: true }); golOldu(d, q.takim, q.kim); }
  else { d.olaylar.push({ tur: 'karar', gol: false }); d.faz = 'oyun'; ver(d, 1 - q.takim, kaleX(q.takim) - Math.sign(kaleX(q.takim) - S.x) * 1.4, S.z); bekle(d, 1); }
}
export const bittiMi = d => d.faz === 'bitti' && d.fazSure > 3;
export function sonuc(d) { const k = kazanan(d), p = [0, 1, 2, 3].map(i => (takim(i) === k ? 10 : 0) + d.goller[i]); return { sira: [0, 1, 2, 3].sort((a, b) => p[b] - p[a]), puan: { ...d.goller }, takim: k, skor: [...d.skor], baslik: 'Taş Kale Maç', birim: 'gol' }; }
