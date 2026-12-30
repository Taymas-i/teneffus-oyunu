// "Çanak Çömlek Patladı!": ebe gördüğünü İSMİYLE bağırır. Yanlış isim = patladı, yeniden sayar.
import { yeniCocuk, asilKilik } from '../sozlesme.js';
import { ASKILAR, NOKTA, TAKILMA } from '../sim/harita.js';
import { yurut, ayir, isin, aciFark } from '../sim/hareket.js';
import { rastgele } from '../sim/rastgele.js';
import { avluBot } from '../bot/avlu.js';

export const SOBE = NOKTA.sobe, GORUS = 13, SOBE_R = 1.05, PARCA = ['yelek', 'takke', 'terlik'];
const SAY = 18, SAY_OYUNCU = 9, SAY_TEKRAR = 7, TUR_SURE = 110;

/** kur(oyuncuSayisi, tohum, insanlar): insan ebe daha kısa sayar (ekranı karanlık) */
export function kur(n = 4, tohum = 1, insanlar = [0]) {
  const r = rastgele(tohum), d = { ad: 'saklambac', r, n, insanlar, cocuklar: [], olaylar: [], sure: 0, tur: 0, puan: Array(n).fill(0), once: [], avlu: {}, aski: [] };
  for (let i = 0; i < 10; i++) { const t = TAKILMA[(i * 5 + 3) % TAKILMA.length]; d.cocuklar.push(yeniCocuk(i, t.x, t.z, r() * 6)); d.once.push({}); d.avlu[i] = {}; }
  // 1. turda bir bot ebe, 2. turda ilk oyuncu: iki rol de oynanır
  d.ebeler = [n > 1 ? 1 + Math.floor(r() * (n - 1)) : 0, insanlar[0] ?? 0]; turKur(d); return d;
}
function turKur(d) {
  const r = d.r; d.ebe = d.ebeler[d.tur]; d.durum = {}; d.saskin = []; d.kovala = null; d.patlama = 0; d.seriPatlama = 0; d.kalan = TUR_SURE; d.soguk = 0;
  d.aski = ASKILAR.map(a => ({ ...a, kilik: { takke: Math.floor(r() * 10), yelek: Math.floor(r() * 10), terlik: Math.floor(r() * 10) }, sira: 0 }));
  for (let i = 0; i < 10; i++) { const c = d.cocuklar[i]; c.kilik = asilKilik(i); c.kikir = 0; c.poz = 'normal'; c.comel = false; }
  for (let i = 0; i < d.n; i++) {
    const c = d.cocuklar[i], a = -0.9 + i * 0.6; c.x = SOBE.x + Math.sin(a) * 2.6; c.z = SOBE.z + 1 + Math.cos(a) * 1.6; c.yon = Math.PI; c.vx = c.vz = 0;
    if (i !== d.ebe) d.durum[i] = { hal: 'sakli', hareketsiz: 0, nefes: 1, saskinHak: 2, uzaklasti: false, taninma: 0, takasBekle: 0 };
  }
  sayimBasla(d, d.insanlar.includes(d.ebe) ? SAY_OYUNCU : SAY); d.olaylar.push({ tur: 'turBasi', ebe: d.ebe, no: d.tur });
}
function sayimBasla(d, sn) { const e = d.cocuklar[d.ebe]; e.x = SOBE.x; e.z = SOBE.z; e.yon = Math.PI; e.vx = e.vz = 0; e.poz = 'say'; d.faz = 'say'; d.fazSure = 0; d.sobeAcik = false; d.say = sn; d.kovala = null; }
export const saklananlar = d => Object.keys(d.durum).map(Number).filter(i => d.durum[i].hal === 'sakli');

/** a, b'yi görebilir mi: mesafe ve engel (çömelen alçak engelin arkasında kaybolur) */
export function gorur(a, b, uzak = GORUS) {
  const m = Math.hypot(a.x - b.x, a.z - b.z); return m < uzak && isin(a.x, a.z, b.x, b.z, b.comel || b.poz === 'otur' ? 0.6 : 1.05) >= 1;
}
/** Ebenin baktığı yöndeki en uygun hedef: çocuk ya da şaşırtmaca */
export function hedefBul(d, bakis) {
  const e = d.cocuklar[d.ebe]; let en = null, ep = 0.3;
  const dene = (n, v) => { const m = Math.hypot(n.x - e.x, n.z - e.z); if (m < 0.2) return; const f = Math.abs(aciFark(bakis, Math.atan2(n.x - e.x, n.z - e.z))); const pay = Math.max(0.09, 0.45 / m); if (f < pay && f + m * 0.012 < ep && gorur(e, n)) { ep = f + m * 0.012; en = v; } };
  d.cocuklar.forEach((c, i) => { if (i !== d.ebe && !(d.durum[i] && d.durum[i].hal !== 'sakli')) dene(c, { tur: 'cocuk', id: i, x: c.x, z: c.z }); });
  d.saskin.forEach((s, i) => dene(s, { tur: 'saskin', no: i, x: s.x, z: s.z })); return en;
}
export function yakinAski(d, c) { return d.aski.find(a => Math.hypot(a.x - c.x, a.z - c.z) < 1.5); }
export function yakinArkadas(d, id) {
  const c = d.cocuklar[id]; let en = -1, em = 1.15;
  d.cocuklar.forEach((o, i) => { if (i === id || i === d.ebe || (d.durum[i] && d.durum[i].hal !== 'sakli')) return; const m = Math.hypot(o.x - c.x, o.z - c.z); if (m < em) { em = m; en = i; } }); return en;
}
export function adim(d, girdiler, dt) {
  d.sure += dt; d.fazSure += dt; d.soguk = Math.max(0, d.soguk - dt); const e = d.cocuklar[d.ebe];
  if (d.faz === 'bitti') return;
  if (d.faz === 'turSonu') { d.cocuklar.forEach(c => { c.vx *= .8; c.vz *= .8; }); if (d.fazSure > 4) { if (++d.tur < d.ebeler.length && !d.hocaCagirdi) turKur(d); else { d.faz = 'bitti'; d.fazSure = 0; d.olaylar.push({ tur: 'bitti' }); } } return; }
  if (d.faz === 'patladi' && d.fazSure > 2.4) { sayimBasla(d, SAY_TEKRAR); d.saskin = d.saskin.filter(s => !s.goruldu); }
  if (d.faz === 'say') {
    const o = Math.ceil(d.say); d.say -= dt; if (Math.ceil(d.say) !== o && d.say > 0) d.olaylar.push({ tur: 'say', sayi: Math.ceil(d.say) });
    if (d.say <= 0) { d.faz = 'ara'; d.fazSure = 0; e.poz = 'normal'; d.olaylar.push({ tur: 'onumArkam' }); if (d.seriPatlama >= 2) ipucu(d); }
  }
  if (d.faz !== 'patladi') d.kalan -= dt;
  for (let i = 0; i < 10; i++) {
    const c = d.cocuklar[i], q = d.durum[i]; let g;
    if (i >= d.n) g = avluBot(c, d.avlu[i], d.r, dt, { kosma: 0.12 }); else g = girdiler[i];
    const o = d.once[i];
    if (i === d.ebe) {
      if (d.faz === 'ara') { yurut(c, g, dt, d.kovala && d.kovala.sure < 0.75 ? 0.25 : 1); // bağırınca bir an duraksar
        if (g.isim >= 0 && o.isim !== g.isim && d.soguk <= 0) bagir(d, g); }
    } else if (q && q.hal !== 'sakli') { c.vx *= .8; c.vz *= .8; if (c.poz !== 'sevin') c.poz = 'otur'; }
    else {
      if (q) { sakliAdim(d, i, c, q, g, o, dt); if (c.poz === 'otur') { if (Math.hypot(g.yonX, g.yonZ) > .2) c.poz = 'normal'; else g = { ...g, yonX: 0, yonZ: 0 }; } }
      yurut(c, g, dt, 1);
    }
    o.etkilesim = g.etkilesim; o.otur = g.otur; o.ikincil = g.ikincil; o.isim = g.isim;
  }
  for (const [i, c] of d.cocuklar.entries()) if (c.z < -9.1) { c.z = -9.1; if (d.durum[i] && (d.kapiSoz = (d.kapiSoz || 0) - 1) < 0) { d.kapiSoz = 240; d.olaylar.push({ tur: 'kapali', kim: i }); } } // camide saklanılmaz
  ayir(d.cocuklar); if (d.faz !== 'ara') { if (d.faz === 'say') { e.x = SOBE.x; e.z = SOBE.z; } if (d.kalan <= 0) turBitir(d); return; }
  // sobe yarışı
  const sobe = c => Math.hypot(c.x - SOBE.x, c.z - SOBE.z) < SOBE_R;
  if (!d.sobeAcik && d.fazSure > 7 && Math.hypot(e.x - SOBE.x, e.z - SOBE.z) > 4.5) { d.sobeAcik = true; d.olaylar.push({ tur: 'sobeAcik' }); } // ebe aramaya çıkmadan sobe olmaz
  if (d.kovala) {
    const h = d.cocuklar[d.kovala.id]; d.kovala.sure += dt;
    if (sobe(h) && !(sobe(e) && Math.hypot(e.x - SOBE.x, e.z - SOBE.z) < Math.hypot(h.x - SOBE.x, h.z - SOBE.z))) kurtul(d, d.kovala.id);
    else if (sobe(e) && d.kovala.sure > (d.kovala.avans || 0)) { const id = d.kovala.id; d.durum[id].hal = 'sobelendi'; d.puan[d.ebe] += 1; d.kovala = null; h.poz = 'uzul'; h.x = SOBE.x + 3 + Object.values(d.durum).filter(q => q.hal !== 'sakli').length * .7; h.z = 5.2; h.yon = Math.PI; d.olaylar.push({ tur: 'sobelendi', kim: id, ebe: d.ebe }); }
    else if (d.kovala.sure > 22) { d.kovala = null; }
  }
  for (const i of saklananlar(d)) { const c = d.cocuklar[i], q = d.durum[i]; if (Math.hypot(c.x - SOBE.x, c.z - SOBE.z) > 9) q.uzaklasti = true; if (d.sobeAcik && q.uzaklasti && sobe(c)) kurtul(d, i); }
  if (!saklananlar(d).length || d.kalan <= 0) turBitir(d);
}
function kurtul(d, id) { const c = d.cocuklar[id]; d.durum[id].hal = 'kurtuldu'; d.puan[id] += 2; if (d.kovala?.id === id) d.kovala = null; c.poz = 'sevin'; c.kikir = 0; d.olaylar.push({ tur: 'kurtuldu', kim: id }); }
function turBitir(d) { for (const i of saklananlar(d)) { d.puan[i] += 1; d.cocuklar[i].poz = 'sevin'; d.durum[i].hal = 'bulunamadi'; } for (const c of d.cocuklar) c.kikir = 0; d.kovala = null; d.cocuklar[d.ebe].poz = 'normal'; d.faz = 'turSonu'; d.fazSure = 0; d.olaylar.push({ tur: 'turSonu' }); }
function ipucu(d) { const s = saklananlar(d); if (!s.length) return; const i = s[Math.floor(d.r() * s.length)], c = d.cocuklar[i]; d.seriPatlama = 0; d.olaylar.push({ tur: 'ipucu', x: c.x, z: c.z, yer: c.z > 7 ? 'dış avluda' : c.z < -7 ? 'son cemaat yerinde' : 'iç avluda' }); d.ipucuYer = { x: c.x, z: c.z }; }
function sakliAdim(d, i, c, q, g, o, dt) {
  const kovalaniyor = d.kovala?.id === i; q.takasBekle = Math.max(0, q.takasBekle - dt);
  if (g.otur && !o.otur && !kovalaniyor) c.poz = c.poz === 'otur' ? 'normal' : 'otur';
  if (g.etkilesim && !o.etkilesim && !kovalaniyor && !q.takasBekle) {
    const ark = yakinArkadas(d, i), a = yakinAski(d, c);
    if (a) { q.takasBekle = .35; const p = PARCA[a.sira++ % 3]; [a.kilik[p], c.kilik[p]] = [c.kilik[p], a.kilik[p]]; d.olaylar.push({ tur: 'kilik', kim: i, parca: p, takili: c.kilik[p] >= 0, x: c.x, z: c.z }); }
    else if (ark >= 0) { q.takasBekle = 1; const k = d.cocuklar[ark]; [k.kilik, c.kilik] = [c.kilik, k.kilik]; d.olaylar.push({ tur: 'takas', kim: i, diger: ark, x: c.x, z: c.z }); }
  }
  if (g.ikincil && !o.ikincil && q.saskinHak > 0) {
    const p = c.kilik.terlik >= 0 ? 'terlik' : c.kilik.takke >= 0 ? 'takke' : null;
    if (p) { q.saskinHak--; d.saskin.push({ parca: p, sahip: c.kilik[p], birakan: i, x: c.x + Math.sin(c.yon) * .35, z: c.z + Math.cos(c.yon) * .35, yon: c.yon }); c.kilik[p] = -1; d.olaylar.push({ tur: 'saskin', kim: i, x: c.x, z: c.z }); }
  }
  // kıkırdama
  const duruyor = Math.hypot(c.vx, c.vz) < 0.25; if (d.faz === 'ara' && duruyor && !kovalaniyor) q.hareketsiz += dt; else q.hareketsiz = Math.max(0, q.hareketsiz - dt * 3);
  const tut = g.kos && duruyor && q.nefes > 0 && q.hareketsiz > 6; q.nefes = Math.max(0, Math.min(1, q.nefes + (tut ? -dt / 6 : dt / 14))); q.tutuyor = tut;
  if (q.hareketsiz > 8 && !tut) c.kikir = Math.min(1, (c.kikir || 0) + dt / 4); else c.kikir = Math.max(0, (c.kikir || 0) - dt / 3);
  if (c.kikir >= 1) { q.hareketsiz = 0; c.kikir = 0.95; d.olaylar.push({ tur: 'kikir', kim: i, x: c.x, z: c.z }); }
}
function bagir(d, g) {
  const h = hedefBul(d, g.bakis), isim = g.isim; d.soguk = 1; if (isim === d.ebe || !d.durum[isim]) return;
  if (!h) { d.olaylar.push({ tur: 'bosBagir', isim }); return; }
  if (h.tur === 'cocuk' && h.id === isim && d.durum[isim]?.hal === 'sakli') {
    if (d.kovala) return; const eb = d.cocuklar[d.ebe], sc = d.cocuklar[isim]; d.kovala = { id: isim, sure: 0, avans: Math.hypot(eb.x - SOBE.x, eb.z - SOBE.z) < 4 ? Math.min(3.2, Math.hypot(sc.x - SOBE.x, sc.z - SOBE.z) / 5 + .25) : 0 }; d.seriPatlama = 0; const c = d.cocuklar[isim]; c.poz = 'normal'; c.kikir = 0; d.olaylar.push({ tur: 'dogru', isim, x: h.x, z: h.z }); return;
  }
  d.patlama++; d.seriPatlama++; let kazanan = -1; if (h.tur === 'saskin') { const s = d.saskin[h.no]; s.goruldu = true; kazanan = s.birakan; } else if (d.durum[h.id]) kazanan = h.id;
  if (kazanan >= 0) d.puan[kazanan] += 1; d.faz = 'patladi'; d.fazSure = 0; d.kovala = null; d.olaylar.push({ tur: 'patladi', isim, gercek: h.tur === 'saskin' ? null : h.id, kazanan, x: h.x, z: h.z });
}
/** Teneffüs bitti: bu tur son tur, en çok 30 sn sürer */
export function hocaCagir(d) { if (d.hocaCagirdi || d.faz === 'bitti') return; d.hocaCagirdi = true; d.kalan = Math.min(d.kalan, 30); d.olaylar.push({ tur: 'sonTur' }); }
export const bittiMi = d => d.faz === 'bitti' && d.fazSure > 0.5;
export function sonuc(d) { return { sira: d.puan.map((_, i) => i).sort((a, b) => d.puan[b] - d.puan[a]), puan: { ...d.puan }, baslik: 'Saklambaç', birim: 'puan' }; }
