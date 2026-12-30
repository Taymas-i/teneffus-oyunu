import { bosGirdi } from '../sozlesme.js';
import { SAKLAN, TAKILMA, ASKILAR } from '../sim/harita.js';
import { aciFark } from '../sim/hareket.js';
import { Yuruyucu } from '../sim/yol.js';
import { sec } from '../sim/rastgele.js';
import { SOBE, gorur, saklananlar } from '../oyunlar/saklambac.js';
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function saklambacBot(d, id, b, r, dt) {
  if (b.tur !== d.tur) { for (const k of Object.keys(b)) delete b[k]; b.tur = d.tur; b.yuru = new Yuruyucu(); }
  return id === d.ebe ? ebe(d, id, b, r, dt) : saklanan(d, id, b, r, dt);
}
function saklanan(d, id, b, r, dt) {
  const g = bosGirdi(), c = d.cocuklar[id], e = d.cocuklar[d.ebe], q = d.durum[id]; g.bakis = c.yon; if (!q || q.hal !== 'sakli') return g;
  if (d.kovala?.id === id) { b.tepki = (b.tepki ?? 0.35 + r() * 0.3) - dt; if (b.tepki < 0) { b.yuru.git(c, SOBE, g, dt, 0.3); g.kos = true; } return g; }
  b.tepki = undefined;
  if (d.faz === 'say' && b.sonSay !== d.patlama) { // yeni sayım: yeni plan
    b.sonSay = d.patlama; b.adim = 'aski'; b.aski = [...ASKILAR].sort((x, y) => uz(c, x) - uz(c, y))[r() < .7 ? 0 : 1]; b.degis = 1 + Math.floor(r() * 3); b.kalabalik = r() < 0.35;
    const yer = b.kalabalik ? sec(r, TAKILMA) : sec(r, SAKLAN.filter(s => uz(s, SOBE) > 5.5)); b.yer = b.kalabalik ? { x: yer.x + (r() - .5), z: yer.z + (r() - .5) } : yer; b.saskin = r() < 0.5; b.t = 0; b.cesaret = 12 + r() * 25; if (d.patlama && r() < .4) b.adim = 'yer';
  }
  b.t = (b.t || 0) - dt; g.kos = true;
  if (b.adim === 'aski') { if (d.faz !== 'say' || d.say < 7) { b.adim = 'yer'; return g; } if (b.yuru.git(c, b.aski, g, dt, 1)) { if (b.t <= 0) { b.t = 0.5; g.etkilesim = true; if (--b.degis < 0) b.adim = 'yer'; } } return g; }
  if (b.adim === 'yer') { if (b.yuru.git(c, b.yer, g, dt, 0.35)) { b.adim = 'sakli'; b.oturdu = false; if (b.saskin && !b.kalabalik) g.ikincil = true; } return g; }
  if (b.adim === 'kos') { b.yuru.git(c, SOBE, g, dt, 0.3); const eb = uz(e, SOBE); if (eb < uz(c, SOBE) - 1 && gorur(e, c, 9) && uz(c, SOBE) > 5) { b.adim = 'yer'; b.yer = sec(r, SAKLAN); b.cesaret = 10 + r() * 12; } return g; }
  g.kos = q.hareketsiz > 7 && (b.tut ??= r() < 0.75); if (b.kalabalik) { if (c.poz !== 'otur' && !b.oturdu) { g.otur = true; b.oturdu = true; } } else g.comel = true;
  if (d.faz === 'ara') { b.cesaret -= dt; if (b.cesaret < 0 && uz(e, SOBE) > uz(c, SOBE) + 2.5) b.adim = 'kos'; }
  return g;
}
function ebe(d, id, b, r, dt) {
  const g = bosGirdi(), c = d.cocuklar[id]; g.bakis = c.yon; if (d.faz !== 'ara') { b.tani = {}; b.rota = null; for (const q of Object.values(d.durum)) q.taninma = 0; return g; }
  if (d.kovala) { b.yuru.git(c, SOBE, g, dt, 0.3); g.kos = true; return g; }
  b.tani ??= {}; b.aday ??= {}; b.dusun = Math.max(0, (b.dusun || 0) - dt);
  for (const o of d.olaylar) if (o.tur === 'kikir' && uz(o, c) < 11) { b.git = { x: o.x + (r() - .5), z: o.z + (r() - .5) }; } else if (o.tur === 'ipucu') b.git = { x: o.x, z: o.z };
  for (const i of saklananlar(d)) if (b.tani[i] && b.tani[i] < 1.5) { b.tani[i] = Math.max(0, b.tani[i] - dt * .12); d.durum[i].taninma = Math.min(1, b.tani[i] / 1.5); } // gözden kaybolanı unutur
  const kalan = saklananlar(d); let bak = null, bm = 1e9;
  d.cocuklar.forEach((o, i) => { // yüzünü ne kadar yakından ve uzun gördüyse o kadar tanır
    if (i === id || (d.durum[i] && d.durum[i].hal !== 'sakli') || b.tani[i] > 9) return; const m = uz(o, c);
    if (m > 12 || Math.abs(aciFark(c.yon, Math.atan2(o.x - c.x, o.z - c.z))) > 1.05 || !gorur(c, o, 12)) return;
    b.tani[i] = (b.tani[i] || 0) + dt * Math.max(0.06, (9 - m) / 6) * (o.poz === 'otur' ? .6 : 1);
    if (m < bm) { bm = m; bak = i; }
    const t = b.tani[i]; if (d.durum[i]) d.durum[i].taninma = Math.min(1, t / 1.5); // saklanan bunu ekranda görür
    if (t > 1.5) { if (i >= d.n) b.tani[i] = 10; else { bagir(o, i); } } // tanıdı
    else if (t > 0.35 && !b.aday[i]) { b.aday[i] = 1; const y = o.kilik.yelek; if (kalan.includes(y) && r() < 0.5) bagir(o, y); } // kıyafete aldandı
  });
  function bagir(o, isim) { if (d.soguk > 0 || g.isim >= 0 || !kalan.includes(isim)) return; g.bakis = Math.atan2(o.x - c.x, o.z - c.z); g.isim = isim; }
  if (g.isim < 0 && d.soguk <= 0) for (const s of d.saskin) if (!s.goruldu && !s.bakildi && uz(s, c) < 7 && uz(s, c) > 1 && gorur(c, { ...s, poz: 'otur' }, 7)) { s.bakildi = true; if (r() < 0.3 && kalan.length) { g.bakis = Math.atan2(s.x - c.x, s.z - c.z); g.isim = kalan.includes(s.sahip) ? s.sahip : sec(r, kalan); } }
  if (g.isim >= 0) return g;
  if (bak !== null && b.tani[bak] > 0.25 && bm > 2) { b.yuru.git(c, d.cocuklar[bak], g, dt, 1.5); g.kos = bm > 5; return g; } // merak edip yaklaşır
  if (!b.rota?.length) { b.rota = [...SAKLAN, ...TAKILMA].filter(() => r() < .75).sort((x, y) => uz(x, SOBE) + r() * 9 - uz(y, SOBE) - r() * 9); }
  const h = b.git || b.rota[0]; if (b.yuru.git(c, h, g, dt, 1.2) || (b.git == null && uz(c, h) < 3 && gorur(c, { ...h, comel: true }))) { if (b.git) b.git = null; else b.rota.shift(); }
  g.kos = uz(c, h) > 6; return g;
}
