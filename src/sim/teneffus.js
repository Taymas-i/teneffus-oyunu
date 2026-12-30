// Zilden zile akış: ders -> serbest avlu -> oyunlar -> hoca çağırır -> özet. Ekranı bilmez.
import { yeniCocuk, bosGirdi, COCUKLAR, asilKilik } from '../sozlesme.js';
import { NOKTA, RAHLELER, TAKILMA } from './harita.js';
import { yurut, ayir, aciFark, animBasla } from './hareket.js';
import { Yuruyucu, alanda } from './yol.js';
import { rastgele } from './rastgele.js';
import { avluBot } from '../bot/avlu.js';
import * as misket from '../oyunlar/misket.js'; import * as mac from '../oyunlar/mac.js'; import * as saklambac from '../oyunlar/saklambac.js'; import * as hoca from '../oyunlar/hoca-geliyor.js';
import { misketBot } from '../bot/misket.js'; import { macBot } from '../bot/mac.js'; import { saklambacBot } from '../bot/saklambac.js'; import { hocaBot } from '../bot/hoca-geliyor.js';

export const OYUNLAR = { misket: { m: misket, bot: misketBot, ad: 'Misket', yer: { x: NOKTA.misket.x, z: NOKTA.misket.z, r: 2.6 } }, mac: { m: mac, bot: macBot, ad: 'Taş Kale Maç', yer: { x: NOKTA.saha.x, z: NOKTA.saha.z, r: 4.5 } }, saklambac: { m: saklambac, bot: saklambacBot, ad: 'Saklambaç', yer: { x: NOKTA.sobe.x, z: NOKTA.sobe.z + 0.4, r: 1.7 } }, hoca: { m: hoca, bot: hocaBot, ad: 'Hoca Geliyor!', yer: hoca.GIRIS } };
export const TENEFFUS_SURE = 600;
const HOCA_YER = [{ x: 0, z: -20.8 }, { x: -2.6, z: -8.4 }, { x: -6, z: 1 }, { x: 2.5, z: -5.4 }, { x: 0, z: 9 }, { x: 10.6, z: 10.4 }, { x: 3, z: 26.9 }];

export function teneffusKur(tohum = 1, sure = TENEFFUS_SURE) {
  const r = rastgele(tohum), w = { r, tohum, sure: 0, kalan: sure, mod: 'ders', modSure: 0, cocuklar: [], oyun: null, oyunAd: null, olaylar: [], bellek: {}, oynanan: 0, insan: 0,
    ozet: { misket: 0, gol: 0, sobe: 0, birincilik: 0, oyunlar: [], suIcti: 0, meybuz: 0, kedi: 0 }, once: {}, islak: 0 };
  for (let i = 0; i < 10; i++) { const h = RAHLELER[(i + 5) % 8], c = yeniCocuk(i, i < 8 ? h.x : i === 8 ? -5.6 : 5.6, i < 8 ? h.z + 0.62 : -13, Math.PI); c.poz = 'otur'; w.cocuklar.push(c); w.bellek[i] = {}; }
  w.hoca = { ...yeniCocuk(20, NOKTA.hocaYeri.x, NOKTA.hocaYeri.z, 0), yol: new Yuruyucu(), bekle: 6, kizgin: 0 };
  w.kedi = { ...yeniCocuk(21, -8.1, 9.4, 1), yol: new Yuruyucu(), bekle: 8, poz: 'uyu' };
  w.dede = { ...yeniCocuk(22, -8.6, 28.25, Math.PI) }; w.bakkal = { ...yeniCocuk(23, 13.6, 10.2, -Math.PI / 2) };
  return w;
}
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** Oyuncunun yanında ne yapılabilir? */
export function etkilesimBul(w) {
  if (w.mod === 'cagri') return null; if (w.mod !== 'serbest') return null; const c = w.cocuklar[w.insan];
  for (const [k, o] of Object.entries(OYUNLAR)) if (uz(c, o.yer) < o.yer.r) return { tur: 'oyun', oyun: k, yazi: `${o.ad} oyna` };
  if (uz(c, NOKTA.sadirvan) < 2.7) return { tur: 'su', yazi: 'Su iç' };
  if (uz(c, w.kedi) < 1.3) return { tur: 'kedi', yazi: 'Kediyi sev' };
  if (c.x > 9.8 && c.x < 13 && c.z > 7.4 && c.z < 12.6) return { tur: 'bakkal', yazi: 'Meybuz al' };
  if (uz(c, { x: -14.2, z: 17.2 }) < 1.6) return { tur: 'su', yazi: 'Çeşmeden su iç' };
  if (uz(c, w.hoca) < 1.6) return { tur: 'hoca', yazi: 'Selam ver' };
  if (uz(c, w.dede) < 1.9) return { tur: 'dede', yazi: 'Dedeyle konuş' };
  for (let i = 1; i < 10; i++) if (uz(c, w.cocuklar[i]) < 1.1) return { tur: 'cocuk', id: i, yazi: `${COCUKLAR[i].ad} ile konuş` };
  return null;
}
const modGec = (w, m) => { w.mod = m; w.modSure = 0; w.olaylar.push({ tur: 'mod', mod: m }); };
export function zilCal(w) { if (w.mod !== 'ders') return; for (const c of w.cocuklar) c.poz = 'normal'; w.olaylar.push({ tur: 'zil' }); modGec(w, 'serbest'); }
export function oyunBaslat(w, k) {
  w.oynanan++; w.oyunAd = k; w.oyun = OYUNLAR[k].m.kur(4, (w.tohum * 31 + w.oynanan * 977 + Math.floor(w.sure * 7)) >>> 0, [w.insan]); w.botBellek = [{}, {}, {}, {}]; w.gecBitti = 0; modGec(w, 'oyun');
}
function oyunBitir(w, yarim) {
  const o = w.oyun, m = OYUNLAR[w.oyunAd].m; if (!yarim) { const s = m.sonuc(o), i = w.insan; w.sonuc = { ...s, oyun: w.oyunAd };
    if (w.oyunAd === 'misket') w.ozet.misket += o.puan[i]; if (w.oyunAd === 'mac') w.ozet.gol += o.goller[i]; if (w.oyunAd === 'saklambac') w.ozet.sobe += o.puan[i];
    const kazandi = w.oyunAd === 'mac' ? s.takim === mac.takim(i) : s.puan[i] === Math.max(...Object.values(s.puan)); w.sonuc.kazandi = kazandi; if (kazandi) w.ozet.birincilik++; w.ozet.oyunlar.push({ ad: s.baslik, kazandi, puan: s.puan[i], birim: s.birim }); }
  for (const c of o.cocuklar) { const h = w.cocuklar[c.id]; Object.assign(h, { x: c.x, z: c.z, y: 0, yon: c.yon, vx: 0, vz: 0, poz: 'normal', anim: null, bak: null, comel: false, kikir: 0, konus: false }); h.kilik = asilKilik(c.id); w.bellek[c.id] = {}; }
  w.oyun = null; w.oyunAd = null; if (yarim) serbesteDon(w); else modGec(w, 'sonuc');
}
export function serbesteDon(w) { modGec(w, w.kalan <= 0 ? 'cagri' : 'serbest'); if (w.kalan <= 0) w.olaylar.push({ tur: 'cagri' }); }
export const oyunuBirak = w => { if (w.mod === 'oyun') oyunBitir(w, true); };
/** O an ekranda olması gereken 10 çocuk */
export const gorunen = w => w.oyun ? w.cocuklar.map((c, i) => w.oyun.cocuklar[i] || c) : w.cocuklar;

export function teneffusAdim(w, girdi, dt) {
  w.sure += dt; w.modSure += dt; if (w.mod !== 'ders' && w.mod !== 'ozet' && w.mod !== 'sonuc') w.kalan -= dt;
  const ben = w.cocuklar[w.insan], o = w.once; w.islak = Math.max(0, w.islak - dt);
  if (w.mod === 'oyun') {
    const O = OYUNLAR[w.oyunAd], g = [0, 1, 2, 3].map(i => i === w.insan ? girdi : O.bot(w.oyun, i, w.botBellek[i], w.r, dt));
    w.oyun.olaylar.length = 0; O.m.adim(w.oyun, g, dt); for (const e of w.oyun.olaylar) w.olaylar.push(e);
    for (const k of ['hoca', 'kedi']) if (w.oyun[k]) { const { x, z, yon, vx, vz, poz } = w.oyun[k]; Object.assign(w[k], { x, z, yon, vx, vz, poz }); }
    if (w.kalan <= 0) O.m.hocaCagir(w.oyun);
    if (O.m.bittiMi(w.oyun)) oyunBitir(w, false);
  } else if (w.mod === 'serbest' || w.mod === 'cagri') {
    let g = girdi; if (ben.poz === 'otur' || ben.poz === 'el') { if (Math.hypot(g.yonX, g.yonZ) > .2) ben.poz = 'normal'; }
    yurut(ben, g, dt); if (ben.elSure > 0 && (ben.elSure -= dt) <= 0 && ben.poz === 'el') ben.poz = 'normal';
    if (g.etkilesim && !o.etkilesim) {
      const e = etkilesimBul(w);
      if (e?.tur === 'oyun') { o.etkilesim = true; oyunBaslat(w, e.oyun); return; }
      if (e) { const h = e.tur === 'kedi' ? w.kedi : e.tur === 'dede' ? w.dede : e.tur === 'hoca' ? w.hoca : e.tur === 'cocuk' ? w.cocuklar[e.id] : e.tur === 'bakkal' ? w.bakkal : null; if (h) { ben.yon = Math.atan2(h.x - ben.x, h.z - ben.z); ben.vx = ben.vz = 0; } w.olaylar.push({ ...e, tur: 'e_' + e.tur }); if (e.tur === 'su') { w.ozet.suIcti++; w.islak = 1; } if (e.tur === 'bakkal') w.ozet.meybuz++; if (e.tur === 'kedi') { w.ozet.kedi++; w.kedi.bekle = 5; w.kedi.poz = 'otur'; } if (e.tur === 'hoca' || e.tur === 'cocuk') { ben.poz = 'el'; ben.elSure = 1.4; const h = e.tur === 'hoca' ? w.hoca : w.cocuklar[e.id]; h.poz = 'el'; h.bakSure = 1.6; h.bak = { x: w.cocuklar[w.insan].x, z: w.cocuklar[w.insan].z }; if (e.id) { w.bellek[e.id].bekle = 2.4; w.bellek[e.id].otur = false; } } }
    }
    if (g.otur && !o.otur) ben.poz = ben.poz === 'otur' ? 'normal' : 'otur';
    if (g.eylem && !o.eylem && !ben.y && ben.poz !== 'otur' && ben.z > -10) { ben.vy = 3.1; ben.y = .01; animBasla(ben, 'zipla'); w.olaylar.push({ tur: 'zipla' }); }
    if (ben.y > 0) { ben.vy -= 9.8 * dt; ben.y = Math.max(0, ben.y + ben.vy * dt); if (!ben.y) w.olaylar.push({ tur: 'kondu' }); }
    if (w.mod === 'serbest' && w.kalan <= 0) serbesteDon(w);
    if (w.mod === 'cagri' && (ben.z < -11 && w.modSure > 3 || w.modSure > 60)) modGec(w, 'ozet');
  }
  o.etkilesim = girdi.etkilesim; o.otur = girdi.otur; o.eylem = girdi.eylem;
  // avludakiler
  const mesgul = i => w.oyun && w.oyun.cocuklar[i];
  if (w.mod !== 'ders') for (let i = 0; i < 10; i++) { if (i === w.insan || mesgul(i)) continue; const c = w.cocuklar[i], b = w.bellek[i]; let g;
    if (w.mod === 'cagri' || w.mod === 'ozet') { g = bosGirdi(); b.don ??= new Yuruyucu(); const h = RAHLELER[(i + 5) % 8]; if (b.don.git(c, i < 8 ? { x: h.x, z: h.z + .65 } : { x: i === 8 ? -5.6 : 5.6, z: -13 }, g, dt, .3)) { c.poz = 'otur'; c.yon += aciFark(c.yon, Math.PI) * dt * 5; } else c.poz = 'normal'; g.kos = i % 3 > 0; }
    else { b.don = undefined; if (b.bekle === undefined && w.sure < 4) { b.yuru = new Yuruyucu(); b.bekle = 0.05 + w.r() * 2.5; b.otur = false; } g = avluBot(c, b, w.r, dt, { yasak: yasakAlan(w) }); }
    yurut(c, g, dt); }
  if (w.mod !== 'ders' && !w.oyun) ayir(w.cocuklar);
  for (const c of w.cocuklar) if (c.bakSure > 0 && (c.bakSure -= dt) <= 0) c.bak = null;
  if (!w.oyun?.hoca) hocaAdim(w, dt); if (!w.oyun?.kedi) kediAdim(w, dt);
}
/** Oyun sürerken avludakilerin girmediği alan */
const ALANLAR = { mac: { x0: NOKTA.saha.x - 9.9, x1: NOKTA.saha.x + 9.9, z0: NOKTA.saha.z - 7, z1: NOKTA.saha.z + 7 }, misket: { x0: NOKTA.misket.x - 3.3, x1: NOKTA.misket.x + 3.3, z0: NOKTA.misket.z - 3.1, z1: NOKTA.misket.z + 3.1 }, hoca: { x0: -7.5, x1: 7.5, z0: -24, z1: -9.6 } };
const yasakAlan = w => (w.oyun && ALANLAR[w.oyunAd]) || null;
function hocaAdim(w, dt) {
  w.hoca.yol.yasak = yasakAlan(w);
  const h = w.hoca, g = bosGirdi(); h.kizgin = Math.max(0, h.kizgin - dt); if (h.bakSure > 0) { h.bakSure -= dt; if (h.bakSure <= 0) { h.bak = null; h.poz = 'normal'; } yurut(h, g, dt); return; }
  if (w.mod === 'ders') { h.poz = 'normal'; return; }
  if (h.kizgin > 0) { h.poz = 'kas'; yurut(h, g, dt); return; }
  if (w.mod === 'cagri' || w.mod === 'ozet') { const son = w.mod === 'cagri' ? { x: -2.2, z: -8.2 } : { x: 0, z: -20.8 }; if (h.yol.git(h, son, g, dt, .3)) { h.poz = w.mod === 'cagri' ? 'el' : 'normal'; h.yon += aciFark(h.yon, 0) * dt * 4; } else { h.poz = 'normal'; } yurut(h, g, dt, .85); return; }
  if (h.bekle > 0) { h.bekle -= dt; h.poz = 'normal'; yurut(h, g, dt); if (h.bekle <= 0) h.hedef = HOCA_YER[Math.floor(w.r() * HOCA_YER.length)]; return; }
  if (alanda(h.hedef, yasakAlan(w))) { h.hedef = HOCA_YER[Math.floor(w.r() * HOCA_YER.length)]; yurut(h, g, dt, .55); return; } // oyun alanının içinden geçmez
  if (h.yol.git(h, h.hedef, g, dt, .4)) h.bekle = 8 + w.r() * 14; yurut(h, g, dt, .55);
}
function kediAdim(w, dt) {
  const k = w.kedi, g = bosGirdi(); if (k.bekle > 0) { k.bekle -= dt; k.vx = k.vz = 0; if (k.bekle <= 0) { const t = TAKILMA[Math.floor(w.r() * TAKILMA.length)]; k.hedef = { x: t.x + .6, z: t.z }; k.poz = 'normal'; } return; }
  k.yol.yasak = yasakAlan(w); if (alanda(k.hedef, k.yol.yasak)) { k.bekle = .05; return; }
  if (k.yol.git(k, k.hedef, g, dt, .4)) { k.bekle = 10 + w.r() * 25; k.poz = w.r() < .6 ? 'uyu' : 'otur'; } yurut(k, g, dt, .5);
}
/** Top bakkala/dedeye gelirse ya da "Hoca kızar" anlarında ana döngü çağırır */
export function hocaKizsin(w, sn = 2.5) { w.hoca.kizgin = sn; }
