// Taş kale maç: 2'ye 2. Top gerçekten sürülür (dokunuşlarla), kapmak için müdahale gerekir.
import { yeniCocuk, VURUS } from '../sozlesme.js';
import { NOKTA } from '../sim/harita.js';
import { yurut, ayir, carpis, animBasla, aciFark, YARICAP } from '../sim/hareket.js';
import { rastgele } from '../sim/rastgele.js';

export const S = NOKTA.saha, TOP_R = 0.13, ERIM = 0.95;
export const takim = id => (id < 2 ? 0 : 1);
export const kaleX = t => S.x + (t === 0 ? 1 : -1) * S.yariBoy; // t takımının hücum ettiği kale
const DIREK = 1.15, TARTISMA = 1.95, SURE = 120, DUVAR_H = 1.75;
const DIZILIS = [[-2.6, -1.8], [-6, 1.2], [2.6, 1.8], [6, -1.2]];
const kisitla = (v, a, b) => Math.max(a, Math.min(b, v));

export function kur(n = 4, tohum = 1) {
  const r = rastgele(tohum), d = { ad: 'mac', cocuklar: [0, 1, 2, 3].map(i => yeniCocuk(i, 0, 0)), top: { x: S.x, y: TOP_R, z: S.z, vx: 0, vy: 0, vz: 0, fal: 0 }, olaylar: [], r, sure: 0, kalan: SURE, faz: 'bekle', fazSure: 0, bekle: 2.4,
    sahip: -1, son: -1, sonTakimPas: -1, skor: [0, 0], korner: [0, 0], goller: [0, 0, 0, 0], asist: [0, 0, 0, 0], kapma: [0, 0, 0, 0], kurtaris: [0, 0, 0, 0],
    guc: [0, 0, 0, 0], once: [{}, {}, {}, {}], uzak: [0, 0, 0, 0], soguk: [0, 0, 0, 0], dokun: 0, vuruslar: [], sonGol: false, hocaCagirdi: false, tartisma: null, penalti: null };
  diz(d, -1); return d;
}
function diz(d, baslayan) {
  d.cocuklar.forEach((c, i) => { Object.assign(c, { x: S.x + DIZILIS[i][0], z: S.z + DIZILIS[i][1], vx: 0, vz: 0, yon: takim(i) ? -Math.PI / 2 : Math.PI / 2, poz: 'normal', anim: null, nefes: Math.min(1, c.nefes + 0.5), konus: false }); });
  d.vuruslar = []; topKoy(d, S.x, S.z);
  if (baslayan >= 0) { const c = d.cocuklar[baslayan * 2]; c.x = S.x + (baslayan ? 0.6 : -0.6); c.z = S.z; }
}
function topKoy(d, x, z) { Object.assign(d.top, { x, z, y: TOP_R, vx: 0, vy: 0, vz: 0, fal: 0 }); d.sahip = -1; }
function bekle(d, sn, faz = 'bekle') { d.faz = faz; d.fazSure = 0; d.bekle = sn; }
/** Topu t takımına kullandırır; rakipler açılır */
function ver(d, t, x, z) {
  topKoy(d, x, z); d.vuruslar = []; let en = 0, em = 1e9; d.cocuklar.forEach((c, i) => { const m = Math.hypot(c.x - x, c.z - z); if (takim(i) === t && m < em) { em = m; en = i; } });
  const c = d.cocuklar[en], ic = Math.atan2(S.x - x, S.z - z); c.x = x - Math.sin(ic) * 0.55; c.z = z - Math.cos(ic) * 0.55; c.yon = ic; c.vx = c.vz = 0; c.anim = null; carpis(c);
  d.cocuklar.forEach((o, i) => { if (takim(i) === t) return; const dx = o.x - x, dz = o.z - z, m = Math.hypot(dx, dz); if (m < 3) { const u = m > .1 ? 3 / m : 0; o.x = u ? x + dx * u : x + Math.sin(ic) * 3; o.z = u ? z + dz * u : z + Math.cos(ic) * 3; o.x = kisitla(o.x, S.x - 9, S.x + 9); o.z = kisitla(o.z, S.z - 6.5, S.z + 6.5); } });
  d.oncelik = t; d.oncelikSure = 1.3; d.son = en;
}
function golOldu(d, t, atan) {
  d.skor[t]++; const kendi = atan >= 0 && takim(atan) !== t; if (!kendi && atan >= 0) { d.goller[atan]++; if (d.sonPasci === (atan ^ 1) && d.sure - d.sonPasSure < 5) d.asist[d.sonPasci]++; }
  d.olaylar.push({ tur: 'gol', takim: t, kim: atan, kendi, hiz: Math.hypot(d.top.vx, d.top.vz) }); d.cocuklar.forEach((c, i) => { c.anim = null; c.poz = takim(i) === t ? 'sevin' : 'uzul'; });
  if (d.sonGol) { d.altin = t; bitir(d); } else if (Math.max(...d.skor) >= 5) bitir(d); else { bekle(d, 2.8, 'gol'); d.baslayan = 1 - t; }
}
function bitir(d) { d.faz = 'bitti'; d.fazSure = 0; const k = kazanan(d); d.cocuklar.forEach((c, i) => { c.poz = k < 0 ? 'normal' : takim(i) === k ? 'sevin' : 'uzul'; }); d.olaylar.push({ tur: 'bitti' }); }
export const kazanan = d => d.altin ?? (d.skor[0] === d.skor[1] ? -1 : d.skor[0] > d.skor[1] ? 0 : 1);
/** Teneffüs bitti: fark 2 ve altındaysa "son golü atan kazanır" */
export function hocaCagir(d) { if (d.hocaCagirdi || d.faz === 'bitti') return; d.hocaCagirdi = true; if (Math.abs(d.skor[0] - d.skor[1]) <= 2) sonGolBasla(d); else d.kalan = Math.min(d.kalan, 0.01); }
function sonGolBasla(d) { d.sonGol = true; d.kalan = 40; d.olaylar.push({ tur: 'sonGol' }); }

const topaUzak = (d, c) => Math.hypot(d.top.x - c.x, d.top.z - c.z);
const mesgul = c => c.anim && c.anim.ad !== 'zipla' && c.anim.ad !== 'calim';
export function adim(d, girdiler, dt) {
  d.sure += dt; d.fazSure += dt; const t = d.top;
  for (let i = 0; i < 4; i++) { d.uzak[i] = Math.max(0, d.uzak[i] - dt); d.soguk[i] = Math.max(0, d.soguk[i] - dt); }
  if (d.faz === 'bitti') { topFizik(d, dt); return; }
  if (d.faz === 'tartisma') return tartis(d, girdiler, dt);
  if (d.faz === 'gol' || d.faz === 'bekle' || d.faz === 'duvar') {
    if (d.faz === 'gol') topFizik(d, dt);
    d.cocuklar.forEach(c => { c.vx *= 0.85; c.vz *= 0.85; c.x += c.vx * dt; c.z += c.vz * dt; carpis(c); if (c.anim && (c.anim.t += dt) >= c.anim.sure) c.anim = null; });
    d.once.forEach((o, i) => { Object.assign(o, girdiler[i]); d.guc[i] = 0; });
    if (d.fazSure < d.bekle) return;
    if (d.faz === 'gol') { diz(d, d.baslayan); d.oncelik = d.baslayan; d.oncelikSure = 1.6; }
    d.cocuklar.forEach(c => { c.poz = 'normal'; }); if (d.faz === 'duvar') ver(d, d.duvarTakim, d.duvarX, d.duvarZ);
    d.faz = d.penalti ? 'penalti' : 'oyun'; d.fazSure = 0; d.olaylar.push({ tur: 'basla' }); return;
  }
  if (d.faz === 'oyun') {
    d.kalan -= dt; d.oncelikSure = Math.max(0, (d.oncelikSure || 0) - dt);
    if (d.kalan <= 0) { if (!d.sonGol && d.skor[0] === d.skor[1]) sonGolBasla(d); else return bitir(d); }
  }
  const pen = d.penalti;
  d.cocuklar.forEach((c, i) => {
    let g = girdiler[i]; const o = d.once[i], bas = k => g[k] && !o[k];
    if (d.faz === 'penalti') g = { ...g, yonX: 0, yonZ: i === pen.kaleci && !mesgul(c) ? g.yonZ : 0, kos: false };
    const a = c.anim?.ad, sure = c.anim?.t || 0;
    if (a === 'kay') { // kayış yön değiştirmez, giderek yavaşlar
      const v = 6.2 * Math.max(0, 1 - sure / 0.62); c.vx = Math.sin(c.yon) * v; c.vz = Math.cos(c.yon) * v; c.x += c.vx * dt; c.z += c.vz * dt; carpis(c); animIler(c, dt); kayTemas(d, i, c, sure);
    } else if (a === 'uzan') { const v = 5.2 * Math.max(0, 1 - sure / 0.42); c.vx = c.anim.dx * v; c.vz = c.anim.dz * v; c.x += c.vx * dt; c.z += c.vz * dt; carpis(c); animIler(c, dt); }
    else if (a === 'tokezle') yurut(c, { ...g, yonX: 0, yonZ: 0 }, dt, 1, 0.35);
    else if (a === 'sut' || a === 'pas') yurut(c, g, dt, 0.55, 0.6);
    else if (a === 'mudahale') yurut(c, g, dt, 0.6);
    else yurut(c, g, dt, d.sahip === i ? 0.93 : 1, d.guc[i] > 0 ? 0.7 : 1);
    if (d.faz === 'penalti' && i === pen.kaleci) { c.z = kisitla(c.z, S.z - S.kaleYari + .3, S.z + S.kaleYari - .3); c.x = pen.kx; c.yon = pen.t ? Math.PI / 2 : -Math.PI / 2; }
    if (d.faz === 'penalti' && i === pen.atan) c.yon = g.bakis;
    c.x = kisitla(c.x, -14.7, 14.7); c.z = kisitla(c.z, S.z - S.yariEn - 1.6, S.z + S.yariEn + 1.6);
    const m = topaUzak(d, c), yakin = m < ERIM && t.y < 1.3 && !d.uzak[i], atar = d.faz !== 'penalti' || i === pen.atan;
    if (!mesgul(c)) {
      // şut: basılı tut = güç. A/D falso, C aşırtma
      if (g.eylem && atar) d.guc[i] = Math.min(1, d.guc[i] + dt / 0.8);
      else {
        if (o.eylem && d.guc[i] > 0 && yakin && atar) {
          const yan = -(g.yonX * Math.cos(g.bakis) - g.yonZ * Math.sin(g.bakis)); // sağa basınca sağa kavis
          animBasla(c, 'sut'); c.yon = g.bakis; d.vuruslar.push({ i, t: VURUS.sut, tur: 'sut', guc: d.guc[i], aci: g.bakis, fal: d.faz === 'penalti' ? 0 : yan, asirt: g.comel });
        } d.guc[i] = 0;
      }
      if (bas('ikincil') && yakin && d.faz === 'oyun') pasVer(d, i, c, g);
      if (bas('etkilesim') && !d.soguk[i]) { if (d.faz === 'penalti' ? i === pen.kaleci : true) mudahale(d, i, c, g); }
      if (bas('comel') && d.sahip === i && !g.eylem && !d.soguk[i] && d.faz === 'oyun') calim(d, i, c, g);
    } else d.guc[i] = 0;
    Object.assign(o, girdiler[i]);
  });
  ayir(d.cocuklar); vurusIsle(d, dt);
  if (d.faz === 'penalti') { topFizik(d, dt); if (d.fazSure > 9) { d.faz = 'oyun'; d.penalti = null; } return; }
  sur(d, girdiler, dt); topFizik(d, dt); if (d.faz === 'oyun') cizgiler(d);
}
const animIler = (c, dt) => { if (c.anim && (c.anim.t += dt) >= c.anim.sure) c.anim = null; };
function pasVer(d, i, c, g) {
  const a = d.cocuklar[i ^ 1], t = d.top, u = Math.hypot(a.x - t.x, a.z - t.z), hiz = kisitla(5 + u * 0.72, 6, 12.5), s = u / hiz * 1.15;
  const hedef = Math.atan2(a.x + a.vx * s - t.x, a.z + a.vz * s - t.z), f = aciFark(g.bakis, hedef);
  // baktığın yöne gider; arkadaşın o taraftaysa ayağına oturur
  const arada = d.cocuklar.some((o, k) => takim(k) !== takim(i) && u > 3 && (() => { const L = Math.max(.1, u), q = ((o.x - t.x) * Math.sin(hedef) + (o.z - t.z) * Math.cos(hedef)); return q > .8 && q < L && Math.abs((o.x - t.x) * Math.cos(hedef) - (o.z - t.z) * Math.sin(hedef)) < .55; })());
  const dost = Math.abs(f) < 1; animBasla(c, 'pas'); d.vuruslar.push({ i, t: VURUS.pas, tur: 'pas', aci: dost ? hedef : g.bakis, hiz: dost ? hiz : 8.5, yuk: dost && arada ? 3.1 : 0.35 }); c.yon = dost ? hedef : g.bakis;
}
function vurusIsle(d, dt) {
  for (const v of [...d.vuruslar]) {
    if ((v.t -= dt) > 0) continue; d.vuruslar.splice(d.vuruslar.indexOf(v), 1); const c = d.cocuklar[v.i], t = d.top; if (topaUzak(d, c) > ERIM + 0.25 || t.y > 1.5) { d.olaylar.push({ tur: 'bosVurus', kim: v.i }); continue; }
    let h, y; if (v.tur === 'pas') { h = v.hiz; y = v.yuk; d.sonPasci = v.i; d.sonPasSure = d.sure; t.fal = 0; }
    else if (v.asirt) { h = 4.5 + v.guc * 5; y = 4 + v.guc * 2.6; t.fal = v.fal * 1.2; } else { h = 8 + v.guc * 9.5; y = 0.5 + v.guc ** 2 * 5; t.fal = v.fal * (0.8 + v.guc * 1.5); }
    if (t.y > .5) h *= 1.12; // havadan gelişine
    const sapma = v.tur === 'sut' ? (d.r() - .5) * (0.02 + v.guc * v.guc * 0.09 + Math.hypot(c.vx, c.vz) * 0.008 + (c.yorgun ? .08 : 0)) : 0, a = v.aci + sapma + t.fal * 0.11; // falsolu şut ters tarafa açılıp hedefe döner
    t.vx = Math.sin(a) * h; t.vz = Math.cos(a) * h; t.vy = y; d.sahip = -1; d.son = v.i; d.uzak[v.i] = 0.4; if (d.faz === 'penalti') { d.faz = 'oyun'; d.penalti = null; d.oncelikSure = 0; }
    d.olaylar.push({ tur: v.tur, kim: v.i, guc: v.guc ?? .4, fal: t.fal, x: t.x, z: t.z });
  }
}
/** Doldurulan şutun yolu (sapmasız): ekrandaki noktalı iz için [x, y, z] listesi */
export function sutYolu(d, i, g, adet = 11, sn = .55) {
  const u = d.guc[i], c = d.cocuklar[i]; if (!(u > 0) || topaUzak(d, c) > ERIM + .5) return []; const f = d.faz === 'penalti' ? 0 : -(g.yonX * Math.cos(g.bakis) - g.yonZ * Math.sin(g.bakis)); let fal, h, vy; if (g.comel) { h = 4.5 + u * 5; vy = 4 + u * 2.6; fal = f * 1.2; } else { h = 8 + u * 9.5; vy = .5 + u ** 2 * 5; fal = f * (.8 + u * 1.5); }
  const a = g.bakis + fal * .11, p = { x: d.top.x, y: d.top.y, z: d.top.z }, l = []; let vx = Math.sin(a) * h, vz = Math.cos(a) * h; const dt = sn / adet / 3;
  for (let k = 1; k <= adet * 3; k++) { const q = fal * .52 * dt, x = vx; vx += -vz * q; vz += x * q; vy -= 8.4 * dt; p.x += vx * dt; p.z += vz * dt; p.y = Math.max(TOP_R, p.y + vy * dt); if (k % 3 === 0) l.push([p.x, p.y, p.z]); } return l;
}
/** E: rakipte top varsa ayak uzat; depardaysan kay; kendi kalende topa uzan */
function mudahale(d, i, c, g) {
  const t = d.top, kx = kaleX(1 - takim(i)), kaleci = Math.abs(c.x - kx) < 3 && Math.abs(c.z - S.z) < 3.2 && d.sahip < 0 && Math.hypot(t.vx, t.vz) > 3 || d.faz === 'penalti';
  if (d.sahip === i) return; const v = Math.hypot(c.vx, c.vz);
  if (kaleci) { let dz = g.yonZ; if (Math.abs(dz) < .2) dz = Math.sign(t.z - c.z) || 1; const y = Math.sign(dz); animBasla(c, 'uzan', { dx: 0, dz: y, yan: y * (Math.sin(c.yon) > 0 ? -1 : 1) }); d.soguk[i] = 1.1; d.olaylar.push({ tur: 'uzan', kim: i, x: c.x, z: c.z }); return; }
  if (v > 3.6) { if (Math.hypot(g.yonX, g.yonZ) > .1) c.yon = Math.atan2(g.yonX, g.yonZ); animBasla(c, 'kay', { temas: false }); d.soguk[i] = 1.5; d.olaylar.push({ tur: 'kay', kim: i, x: c.x, z: c.z }); return; }
  animBasla(c, 'mudahale'); d.soguk[i] = 0.75; const m = topaUzak(d, c), yon = Math.atan2(t.x - c.x, t.z - c.z); if (m < 1.5) c.yon = yon;
  if (m < 1.12 && t.y < .7) { const s = d.sahip;
    // vücudunu araya koyan topu korur
    if (s >= 0) { const q = d.cocuklar[s], gov = Math.hypot(q.x - c.x, q.z - c.z); if (m > gov + .12) { d.olaylar.push({ tur: 'korudu', kim: s, x: q.x, z: q.z }); return; } } if (s >= 0 && d.cocuklar[s].anim?.ad === 'calim') { animBasla(c, 'tokezle'); d.olaylar.push({ tur: 'calimYedi', kim: i, kimden: s }); return; }
    if (s >= 0) { d.uzak[s] = 0.8; d.kapma[i]++; d.olaylar.push({ tur: 'kapti', kim: i, x: t.x, z: t.z }); } topAl(d, i, c); }
}
function topAl(d, i, c) { const t = d.top; d.sahip = i; d.son = i; d.dokun = 0; t.vx = c.vx * .6 + Math.sin(c.yon) * -.4; t.vz = c.vz * .6 + Math.cos(c.yon) * -.4; t.vy = 0; t.fal = 0; }
function kayTemas(d, i, c, sure) {
  if (!c.anim || c.anim.temas || sure > .55) return; const t = d.top, ax = c.x + Math.sin(c.yon) * .55, az = c.z + Math.cos(c.yon) * .55;
  if (Math.hypot(t.x - ax, t.z - az) < .62 && t.y < .6) {
    c.anim.temas = true; const s = d.sahip; if (s >= 0 && takim(s) !== takim(i)) { d.uzak[s] = .7; d.kapma[i]++; if (Math.hypot(d.cocuklar[s].x - ax, d.cocuklar[s].z - az) < .6) animBasla(d.cocuklar[s], 'tokezle'); d.olaylar.push({ tur: 'kapti', kim: i, kayarak: true, x: t.x, z: t.z }); }
    t.vx = Math.sin(c.yon) * 6.5; t.vz = Math.cos(c.yon) * 6.5; t.vy = .8; t.fal = 0; d.sahip = -1; d.son = i; d.uzak[i] = .25; return;
  }
  d.cocuklar.forEach((o, k) => { if (k !== i && takim(k) !== takim(i) && !o.anim && Math.hypot(o.x - ax, o.z - az) < .42) { animBasla(o, 'tokezle'); d.olaylar.push({ tur: 'carpti', kim: i, kime: k, x: o.x, z: o.z }); } });
}
function calim(d, i, c, g) {
  let yan = -(g.yonX * Math.cos(c.yon) - g.yonZ * Math.sin(c.yon)); const m = Math.hypot(g.yonX, g.yonZ);
  if (Math.abs(yan) < .3 || !m) { const r = d.cocuklar.filter((_, k) => takim(k) !== takim(i)).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0]; yan = Math.sign((r.x - c.x) * Math.cos(c.yon) - (r.z - c.z) * Math.sin(c.yon)) || 1; } yan = Math.sign(yan);
  // sağ el yönü (-cos, sin): topu yana çeker, kendisi de fırlar
  const a = c.yon - yan * 0.95, h = 4.9; animBasla(c, 'calim', { yan }); c.vx = Math.sin(a) * h; c.vz = Math.cos(a) * h; d.top.vx = Math.sin(a) * (h + .9); d.top.vz = Math.cos(a) * (h + .9); d.dokun = .22; d.soguk[i] = 1.6; d.olaylar.push({ tur: 'calim', kim: i, x: c.x, z: c.z });
}
const AYAK = .2; // top sağ ayağın önünde sürülür
/** Top sürme: ayak topa yetiştikçe dokunur. Yavaşken yakın, depar atınca topu açar. */
function sur(d, girdiler, dt) {
  const t = d.top; d.dokun -= dt; let s = d.sahip;
  if (s >= 0) {
    const c = d.cocuklar[s], m = topaUzak(d, c); if (m > 1.7 || t.y > .9 || mesgul(c) && c.anim.ad === 'tokezle' || d.uzak[s]) { d.sahip = s = -1; }
    else {
      const g = girdiler[s], v = Math.hypot(c.vx, c.vz), ist = Math.hypot(g.yonX, g.yonZ) > .1, yon = ist ? Math.atan2(g.yonX, g.yonZ) : c.yon, sx = Math.sin(yon), sz = Math.cos(yon), on = (t.x - c.x) * sx + (t.z - c.z) * sz, yanX = t.x - c.x - sx * on + sz * AYAK, yanZ = t.z - c.z - sz * on - sx * AYAK;
      if (!ist && v < 1.2) { const hx = c.x + Math.sin(c.yon) * .38 - Math.cos(c.yon) * AYAK, hz = c.z + Math.cos(c.yon) * .38 + Math.sin(c.yon) * AYAK; t.vx = (hx - t.x) * 9; t.vz = (hz - t.z) * 9; t.fal = 0; } // ayak altında
      else if (d.dokun <= 0 && m < .85) {
        const topYon = Math.atan2(t.vx, t.vz), donus = Math.abs(aciFark(topYon, yon)) > .4 && Math.hypot(t.vx, t.vz) > .5;
        if (on < .46 || donus) { const it = v + (c.kosuyor ? 2.5 : 1.15); t.vx = sx * it - yanX * 4.5; t.vz = sz * it - yanZ * 4.5; t.fal = 0; d.dokun = c.kosuyor ? .24 : .13; d.son = s; d.olaylar.push({ tur: 'dokun', kim: s, x: t.x, z: t.z }); }
      }
    }
  }
  // boştaki ya da ayaktan açılmış topa ilk yetişen alır
  const sm = s < 0 ? 9 : topaUzak(d, d.cocuklar[s]), serbest = sm > .95; if (!serbest) return; const hiz = Math.hypot(t.vx, t.vz); let en = -1, em = 9;
  d.cocuklar.forEach((c, i) => {
    if (i === s || d.uzak[i] || (c.anim && c.anim.ad !== 'zipla') || (d.oncelikSure > 0 && takim(i) !== d.oncelik)) return; const m = topaUzak(d, c), yuz = Math.abs(aciFark(c.yon, Math.atan2(t.x - c.x, t.z - c.z)));
    const erim = (hiz > 8 ? .42 : .62) + (yuz < 1 ? .08 : 0); if (t.y < .6 && m < erim && m < em && m < sm - .35) { em = m; en = i; }
  });
  if (en < 0) return; const c = d.cocuklar[en], bagil = Math.hypot(t.vx - c.vx, t.vz - c.vz); if (s >= 0) { d.uzak[s] = .3; if (takim(s) !== takim(en)) { d.kapma[en]++; d.olaylar.push({ tur: 'kapti', kim: en, x: t.x, z: t.z }); } }
  if (bagil > 11.5) { d.son = en; d.uzak[en] = .18; t.vx *= -.22; t.vz *= -.22; t.vy += 1.2; t.fal = 0; d.olaylar.push({ tur: 'tok', x: t.x, z: t.z }); return; } // çok sert top kontrol edilemez, seker
  if (s < 0 && bagil > 4) d.olaylar.push({ tur: 'kontrol', kim: en, x: t.x, z: t.z }); topAl(d, en, c);
}
function topFizik(d, dt) {
  const t = d.top, yerde = t.y <= TOP_R + .02; t.vy -= 8.4 * dt; const hava = Math.exp(-dt * (yerde ? .62 : .28)); t.vx *= hava; t.vz *= hava;
  if (yerde) { const v = Math.hypot(t.vx, t.vz), y = v > 0 ? Math.max(0, v - 1.1 * dt) / v : 0; t.vx *= y; t.vz *= y; }
  if (t.fal) { const v = Math.hypot(t.vx, t.vz); if (v > 2) { const k = t.fal * .52 * dt, x = t.vx; t.vx += -t.vz * k; t.vz += x * k; } t.fal *= Math.exp(-dt * (yerde ? 1.6 : .7)); if (Math.abs(t.fal) < .02) t.fal = 0; } // sağa falso: yön açısı azalır
  t.x += t.vx * dt; t.y += t.vy * dt; t.z += t.vz * dt;
  if (t.y < TOP_R) { t.y = TOP_R; if (t.vy < -1) { d.olaylar.push({ tur: 'sek', guc: Math.min(1, -t.vy / 6), x: t.x, z: t.z }); t.vy *= -.6; t.vx *= .93; t.vz *= .93; } else t.vy = 0; }
  if (d.sahip < 0) d.cocuklar.forEach((c, i) => { // gövdeye çarpma; uzanan kaleci daha geniştir
    const uz = c.anim?.ad === 'uzan' && c.anim.t < .6, kay = c.anim?.ad === 'kay'; if (d.uzak[i] || t.y > (uz ? 1 : kay ? .5 : 1.35)) return; const ox = uz ? c.x + c.anim.dx * .35 : c.x, oz = uz ? c.z + c.anim.dz * .35 : c.z, dx = t.x - ox, dz = t.z - oz, m = Math.hypot(dx, dz), u = (uz ? .62 : YARICAP) + TOP_R; if (m > u || m < 1e-5) return;
    const nx = dx / m, nz = dz / m, v = (t.vx - c.vx) * nx + (t.vz - c.vz) * nz; t.x = ox + nx * u; t.z = oz + nz * u; if (v < 0) { const e = uz ? 1.25 : 1.4; t.vx -= e * v * nx; t.vz -= e * v * nz; t.fal = 0; if (v < -3) { d.olaylar.push({ tur: uz ? 'kurtardi' : 'tok', kim: i, x: t.x, z: t.z }); if (uz) { d.kurtaris[i]++; t.vy += 1.8; t.vx = Math.sign(t.x - S.x) * (1.5 + d.r() * 3.5) * (d.r() < .6 ? 1 : -1); t.vz = c.anim.dz * (4.5 + d.r() * 2.5); } } } d.son = i;
  });
  const n = carpis(t, TOP_R, undefined, t.y - TOP_R);
  if (n) { const v = t.vx * n.x + t.vz * n.z; if (v < 0) { t.vx -= 1.6 * v * n.x; t.vz -= 1.6 * v * n.z; t.fal = 0; if (v < -2) d.olaylar.push({ tur: n.ad === 'bakkal' ? 'bakkal' : n.ad === 'bank' ? 'dede' : 'tok', x: t.x, z: t.z }); } }
  for (const kx of [-1, 1]) for (const kz of [-1, 1]) { // kale taşları
    if (t.y > .4) continue; const sx = S.x + kx * S.yariBoy, sz = S.z + kz * S.kaleYari, dx = t.x - sx, dz = t.z - sz, m = Math.hypot(dx, dz), u = .14 + TOP_R;
    if (m < u && m > 1e-5) { const nx = dx / m, nz = dz / m, v = t.vx * nx + t.vz * nz; t.x = sx + nx * u; t.z = sz + nz * u; if (v < 0) { t.vx -= 1.6 * v * nx; t.vz -= 1.6 * v * nz; if (v < -2) d.olaylar.push({ tur: 'direk', x: t.x, z: t.z }); } }
  }
}
function cizgiler(d) {
  const t = d.top, bx = t.x - S.x, bz = t.z - S.z;
  if ((Math.abs(t.x) > 15.1 || t.z > 29.1 || t.z < 6.9) && t.y > DUVAR_H - .6 || Math.abs(t.x) > 15.6 || t.z > 29.6 || t.z < 6.2) { // duvarı aştı: atan alır
    const kim = Math.max(0, d.son); d.duvarTakim = 1 - takim(kim); d.duvarX = kisitla(t.x, S.x - 7, S.x + 7); d.duvarZ = S.z + Math.sign(bz) * 4; topKoy(d, t.x, t.z); t.y = -5; d.cocuklar[kim].poz = 'uzul';
    d.olaylar.push({ tur: 'duvar', kim }); return bekle(d, 3, 'duvar');
  }
  if (Math.abs(bx) > S.yariBoy) {
    const t1 = bx > 0 ? 0 : 1; // bu kaleye hücum eden takım
    if (Math.abs(bz) < S.kaleYari && !d.kaleGecti) {
      if (t.y < DIREK) return golOldu(d, t1, d.son);
      if (t.y < TARTISMA) { d.tartisma = { takim: t1, kim: d.son, sayi: [0, 0], kalan: 3.2, bekle: .9 }; d.olaylar.push({ tur: 'tartisma', takim: t1 }); d.cocuklar.forEach(c => { c.poz = 'normal'; c.anim = null; c.vx = c.vz = 0; }); d.faz = 'tartisma'; d.fazSure = 0; return; }
    }
    d.kaleGecti = true; if (Math.abs(bx) < S.yariBoy + 1.3 && Math.hypot(t.vx, t.vz) > 1.2 || t.y > 1) return; d.kaleGecti = false;
    if (takim(Math.max(0, d.son)) !== t1) { // savunma çıkardı: korner
      d.korner[t1]++; if (d.korner[t1] >= 3) { d.korner[t1] = 0; return penaltiKur(d, t1); }
      d.olaylar.push({ tur: 'korner', takim: t1, sayi: d.korner[t1] }); ver(d, t1, kaleX(t1) - Math.sign(bx) * .6, S.z + (Math.sign(bz) || 1) * (S.yariEn - .4)); return bekle(d, 1.1);
    }
    d.olaylar.push({ tur: 'aut', takim: 1 - t1 }); ver(d, 1 - t1, kaleX(t1) - Math.sign(bx) * 1.4, S.z); return bekle(d, 1);
  }
  d.kaleGecti = false;
  if (Math.abs(bz) > S.yariEn + .9 && t.y < 1) { const kim = 1 - takim(Math.max(0, d.son)); d.olaylar.push({ tur: 'tac', takim: kim }); ver(d, kim, t.x, S.z + Math.sign(bz) * (S.yariEn - .2)); return bekle(d, .8); }
}
function penaltiKur(d, t) {
  const kx = kaleX(t), y = Math.sign(kx - S.x); topKoy(d, kx - y * 5.4, S.z); d.vuruslar = []; const atan = t * 2, kaleci = (1 - t) * 2 + (t === 1 ? 0 : 1); d.penalti = { t, atan, kaleci, kx: kx - y * .2 };
  d.cocuklar.forEach((c, i) => { c.vx = c.vz = 0; c.anim = null; if (i === atan) { c.x = kx - y * 6; c.z = S.z; c.yon = y * Math.PI / 2; } else if (i === kaleci) { c.x = kx - y * .2; c.z = S.z; c.yon = -y * Math.PI / 2; } else { c.x = kx - y * 7.8; c.z = S.z + (takim(i) === t ? -2.5 : 2.5); c.yon = y * Math.PI / 2; } });
  d.olaylar.push({ tur: 'penalti', takim: t, kim: atan, kaleci }); bekle(d, 1.6);
}
function tartis(d, girdiler, dt) {
  const q = d.tartisma; q.bekle -= dt; d.cocuklar.forEach(c => { c.konus = true; });
  if (q.bekle > 0) { d.once.forEach((o, i) => { o.eylem = girdiler[i].eylem; }); return; }
  d.once.forEach((o, i) => { if (girdiler[i].eylem && !o.eylem) { q.sayi[takim(i)]++; d.olaylar.push({ tur: 'bagir', kim: i, gol: takim(i) === q.takim }); } o.eylem = girdiler[i].eylem; });
  if ((q.kalan -= dt) > 0) return; d.cocuklar.forEach(c => { c.konus = false; }); d.tartisma = null; d.guc.fill(0);
  if (q.sayi[q.takim] >= q.sayi[1 - q.takim]) { d.olaylar.push({ tur: 'karar', gol: true }); golOldu(d, q.takim, q.kim); }
  else { d.olaylar.push({ tur: 'karar', gol: false }); ver(d, 1 - q.takim, kaleX(q.takim) - Math.sign(kaleX(q.takim) - S.x) * 1.4, S.z); bekle(d, 1); }
}
export const bittiMi = d => d.faz === 'bitti' && d.fazSure > 3;
export function sonuc(d) { const k = kazanan(d), p = [0, 1, 2, 3].map(i => (takim(i) === k ? 10 : 0) + d.goller[i] + d.asist[i] * .5); return { sira: [0, 1, 2, 3].sort((a, b) => p[b] - p[a]), puan: { ...d.goller }, takim: k, skor: [...d.skor], asist: [...d.asist], kapma: [...d.kapma], kurtaris: [...d.kurtaris], baslik: 'Taş Kale Maç', birim: 'gol' }; }
