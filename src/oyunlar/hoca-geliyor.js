// Hoca Geliyor!: camdan halıya düşen renkli ışıklara koşulur, yer hep bir eksiktir.
// Ayak sesi duyulunca herkes rahlesine dönüp oturur. Bazen gelen kedidir.
import { yeniCocuk } from '../sozlesme.js';
import { RAHLELER, NOKTA } from '../sim/harita.js';
import { yurut, ayir, aciFark, animBasla } from '../sim/hareket.js';
import { rastgele } from '../sim/rastgele.js';

export const RENK = [{ ad: 'Kırmızı lale', hex: 0xff4a3d }, { ad: 'Mavi yıldız', hex: 0x3f8cff }, { ad: 'Sarı güneş', hex: 0xffc928 }, { ad: 'Yeşil yaprak', hex: 0x35c26b }];
export const ISIK_R = 0.52, ALAN = { x0: -5.6, x1: 5.6, z0: -18.9, z1: -11.3 }, CAN = 3, TUR_SINIR = 14, KAPI = { x: 0, z: -10.9 }, DISARI = { x: 0, z: -6.6 };
const YER = [5, 7, 3, 1], uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z); // oturulan rahleler
export const yerim = i => { const h = RAHLELER[YER[i]]; return { x: h.x, z: h.z + .62 }; };

export function kur(n = 4, tohum = 1) {
  const r = rastgele(tohum), d = { ad: 'hoca', r, n, cocuklar: [], once: [], can: Array(n).fill(CAN), puan: Array(n).fill(0), isiklar: [], renk: -1, tur: 0, sinir: TUR_SINIR, faz: 'hazir', fazSure: 0, sure: 0, kalan: 0, turSure: 1, adimda: -1, araTur: 0, olaylar: [], kedi: null,
    hoca: { ...yeniCocuk(20, 0, -9.6, 0) } };
  for (let i = 0; i < n; i++) { const y = yerim(i); d.cocuklar.push(yeniCocuk(i, y.x, y.z, Math.PI)); d.once.push({}); } return d;
}
export const oyunda = d => d.can.map((_, i) => i).filter(i => d.can[i] > 0);
function gec(d, faz) { d.faz = faz; d.fazSure = 0; }
function turKur(d) {
  d.tur++; d.araTur++; const r = d.r, sag = oyunda(d).length, adet = d.tur > d.sinir ? 1 : Math.max(1, sag - 1); d.renk = Math.floor(r() * 4); d.isiklar = [];
  const koy = renk => { for (let k = 0; k < 90; k++) { const p = { x: ALAN.x0 + r() * (ALAN.x1 - ALAN.x0), z: ALAN.z0 + r() * (ALAN.z1 - ALAN.z0), renk, kim: -1 }; if (d.isiklar.some(o => uz(o, p) < 1.35) || RAHLELER.some(h => Math.abs(h.x - p.x) < .95 && Math.abs(h.z - p.z) < .8)) continue; d.isiklar.push(p); return; } };
  for (let k = 0; k < adet; k++) koy(d.renk); for (let k = 0; k < 7; k++) koy((d.renk + 1 + k % 3) % 4);
  d.turSure = d.kalan = Math.max(2.9, 5.4 - d.tur * .22); // en geç dört turda bir, art arda değil, ayak sesi gelir
  d.adimda = d.tur > 1 && (d.araTur >= 4 || d.araTur >= 2 && r() < .45) ? .6 + r() * (d.turSure - 1.5) : -1; gec(d, 'renk'); d.olaylar.push({ tur: 'hRenk', renk: d.renk, no: d.tur });
}
function kaybet(d, liste) { for (const i of liste) { d.can[i]--; const c = d.cocuklar[i]; c.poz = 'uzul'; if (d.can[i] <= 0) d.olaylar.push({ tur: 'hElendi', kim: i, x: c.x, z: c.z }); } for (const i of oyunda(d)) d.puan[i]++; }
export const oturuyor = (d, i) => d.cocuklar[i].poz === 'otur' && uz(d.cocuklar[i], yerim(i)) < .75;

export function adim(d, girdiler, dt) {
  d.sure += dt; d.fazSure += dt; const h = d.hoca, ses = d.faz === 'adim', serbest = d.faz === 'renk' || ses || d.faz === 'hazir';
  d.cocuklar.forEach((c, i) => {
    let g = girdiler[i]; const o = d.once[i], bas = k => g[k] && !o[k];
    if (d.can[i] <= 0) { // elenen yerine döner, izler
      const y = yerim(i), m = uz(c, y); if (c.poz !== 'otur') { if (m > .3) { yurut(c, { ...g, yonX: (y.x - c.x) / m, yonZ: (y.z - c.z) / m, kos: false, comel: false }, dt); c.sikisma = (c.sikisma || 0) + dt; if (c.sikisma > 6) { c.x = y.x; c.z = y.z; } } else c.poz = 'otur'; } else { c.vx = c.vz = 0; c.yon += aciFark(c.yon, Math.PI) * dt * 6; } Object.assign(o, girdiler[i]); return;
    }
    if (d.faz === 'bakis' || d.faz === 'bitti') g = { ...g, yonX: 0, yonZ: 0 };
    if (c.poz === 'otur') { const y = yerim(i); c.vx = c.vz = 0; c.x += (y.x - c.x) * Math.min(1, dt * 9); c.z += (y.z - c.z) * Math.min(1, dt * 9); c.yon += aciFark(c.yon, Math.PI) * Math.min(1, dt * 9); if (serbest && (bas('etkilesim') || bas('otur') || Math.hypot(g.yonX, g.yonZ) > .3 && !ses && d.fazSure > .25)) c.poz = 'normal'; }
    else { if (serbest && (bas('etkilesim') || bas('otur')) && uz(c, yerim(i)) < .85) c.poz = 'otur'; else { if (serbest) c.poz = 'normal'; yurut(c, g, dt, .92, .5); } } // çorapla halıda kayılır
    c.x = Math.max(-6.4, Math.min(6.4, c.x)); c.z = Math.max(-19.3, Math.min(-10.7, c.z)); Object.assign(o, girdiler[i]);
  });
  ayir(d.cocuklar.filter(c => c.poz !== 'otur')); d.cocuklar.forEach(c => { c.bak = d.faz === 'bakis' ? null : ses ? KAPI : null; });
  // her ışıkta en yakın duran bir çocuk sayılır
  for (const p of d.isiklar) { let em = ISIK_R; p.kim = -1; for (const i of oyunda(d)) { const m = uz(p, d.cocuklar[i]); if (m < em) { em = m; p.kim = i; } } }
  const yuru = (n, p, hiz) => { const m = uz(n, p), v = Math.min(hiz, m / Math.max(dt, .001)); if (m < .02) { n.vx = n.vz = 0; return true; } n.vx = (p.x - n.x) / m * v; n.vz = (p.z - n.z) / m * v; n.x += n.vx * dt; n.z += n.vz * dt; n.yon += aciFark(n.yon, Math.atan2(n.vx, n.vz)) * Math.min(1, dt * 8); return false; };
  if (d.faz === 'hazir' || d.faz === 'renk' || d.faz === 'ara') yuru(h, DISARI, 1.7); if (d.faz !== 'bakis') h.poz = 'normal';
  if (d.kedi && d.faz !== 'adim' && d.faz !== 'kedi') { if (yuru(d.kedi, { x: 2.5, z: -6.8 }, 1.6)) d.kedi = null; }
  switch (d.faz) {
    case 'hazir': if (d.fazSure > 2.6) turKur(d); break;
    case 'renk':
      d.kalan -= dt; if (d.adimda > 0 && d.fazSure > d.adimda) { d.adimda = -1; d.araTur = 0; d.sahte = d.r() < .27; d.kalan = d.turSure = Math.max(2.7, 3.7 - d.tur * .06); d.isiklar = []; d.adimSay = 0; if (d.sahte) d.kedi = { ...yeniCocuk(21, 1.2, -6.6, Math.PI) }; else Object.assign(h, { x: 0, z: -5.6 }); gec(d, 'adim'); d.olaylar.push({ tur: 'hAdim' }); break; }
      if (d.kalan <= 0) { const tamam = new Set(d.isiklar.filter(p => p.renk === d.renk).map(p => p.kim)), kay = oyunda(d).filter(i => !tamam.has(i)); for (const i of oyunda(d)) if (tamam.has(i)) d.cocuklar[i].poz = 'sevin'; d.isiklar = d.isiklar.filter(p => p.renk === d.renk); kaybet(d, kay); d.olaylar.push({ tur: 'hTur', kaybeden: kay }); gec(d, 'ara'); } break;
    case 'adim': { d.kalan -= dt; const k = 1 - Math.max(0, d.kalan) / d.turSure, kim = d.sahte ? d.kedi : h; yuru(kim, d.sahte ? { x: 0, z: -11.1 } : KAPI, d.sahte ? 1.7 : 5 / d.turSure + .15);
      if (d.fazSure > d.adimSay * .46) { d.adimSay++; d.olaylar.push({ tur: 'hAyak', guc: .45 + k * .9, x: kim.x, z: kim.z }); }
      if (d.kalan > 0) break; if (d.sahte) { gec(d, 'kedi'); d.olaylar.push({ tur: 'hKedi' }); break; }
      const yakalanan = oyunda(d).filter(i => !oturuyor(d, i)); d.yakalanan = yakalanan; kaybet(d, yakalanan); gec(d, 'bakis'); h.poz = yakalanan.length ? 'kas' : 'normal'; d.olaylar.push({ tur: 'hBaskin', yakalanan }); break; }
    case 'kedi': if (d.fazSure > 1.7) sonraki(d); break;
    case 'bakis': h.vx = h.vz = 0; h.yon += aciFark(h.yon, Math.PI + Math.sin(d.fazSure * 2.2) * .6) * dt * 5; if (d.fazSure > 2.8) { d.olaylar.push({ tur: 'hGitti' }); gec(d, 'ara'); } break;
    case 'ara': if (d.fazSure > 1.6) sonraki(d); break;
  }
}
function sonraki(d) { const s = oyunda(d); for (const i of s) if (d.cocuklar[i].poz !== 'otur') d.cocuklar[i].poz = 'normal';
  // tur sınırında berabere kalınırsa tek ışıkla sürer (en çok 5 tur)
  const t = s.map(i => d.puan[i] + d.can[i]), bas = Math.max(...t), esit = t.filter(x => x === bas).length > 1;
  if (s.length <= 1 || d.tur >= d.sinir && (!esit || d.hocaCagirdi || d.tur >= d.sinir + 5)) { d.isiklar = []; const en = Math.max(...d.can.map((c, i) => d.puan[i] + c)); d.cocuklar.forEach((c, i) => { c.poz = d.puan[i] + d.can[i] === en ? 'sevin' : c.poz; }); gec(d, 'bitti'); d.olaylar.push({ tur: 'bitti' }); } else turKur(d); }
/** Teneffüs bitti: bu tur son turdur */
export function hocaCagir(d) { if (d.hocaCagirdi || d.faz === 'bitti') return; d.hocaCagirdi = true; d.sinir = d.tur; d.olaylar.push({ tur: 'hSon' }); }
export const bittiMi = d => d.faz === 'bitti' && d.fazSure > 2.6;
export function sonuc(d) { const p = d.puan.map((x, i) => x + d.can[i]), sira = p.map((_, i) => i).sort((a, b) => p[b] - p[a]); return { sira, puan: { ...p }, can: [...d.can], baslik: 'Hoca Geliyor!', birim: 'puan' }; }
export const GIRIS = { x: NOKTA.mihrap?.x ?? 0, z: -12.3, r: 1.35 };
