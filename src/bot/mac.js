import { bosGirdi } from '../sozlesme.js';
import { S, takim, kaleX } from '../oyunlar/mac.js';
import { aciFark } from '../sim/hareket.js';
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), kis = (v, a, b) => Math.max(a, Math.min(b, v));
const git = (g, c, h, kos, yakin = .2) => { const dx = h.x - c.x, dz = h.z - c.z, m = Math.hypot(dx, dz); if (m > yakin) { g.yonX = dx / m; g.yonZ = dz / m; } g.kos = !!kos && m > 1.2; return m; };
// huy: şut menzili, pas isteği, çalım, müdahale cesareti, tepki gecikmesi
const HUY = [{ sut: 8, pas: .5, cal: .4, mud: .36, tep: .2 }, { sut: 7.5, pas: .7, cal: .3, mud: .36, tep: .2 }, { sut: 7.5, pas: .35, cal: .45, mud: .36, tep: .22 }, { sut: 6.5, pas: .65, cal: .35, mud: .34, tep: .26 }];
/** Kalenin en boş köşesi: { z, acik } */
function bosKose(p, hx, rakip) { let en = { z: 0, acik: 0 }; for (const kz of [-1.35, -.7, 0, .7, 1.35]) { const ax = hx - p.x, az = S.z + kz - p.z, L = Math.hypot(ax, az), b = Math.min(3, ...rakip.map(o => { const q = ((o.x - p.x) * ax + (o.z - p.z) * az) / L; return q < 0 || q > L ? 3 : Math.abs((o.x - p.x) * az - (o.z - p.z) * ax) / L; })); if (b > en.acik) en = { z: kz, acik: b }; } return en; }

export function macBot(d, id, b, r, dt) {
  const g = bosGirdi(), c = d.cocuklar[id], t = d.top, tk = takim(id), es = d.cocuklar[id ^ 1], hx = kaleX(tk), kx = kaleX(1 - tk), y = Math.sign(hx - S.x), h = HUY[id]; g.bakis = Math.atan2(hx - c.x, S.z - c.z);
  if (d.faz === 'tartisma') { b.t = (b.t || 0) - dt; if (b.t < 0) { b.t = .12 + r() * .13; b.bas = !b.bas; } g.eylem = !!b.bas; return g; }
  if (d.faz === 'penalti') { const p = d.penalti;
    if (id === p.atan) { b.pen ??= { z: (r() < .5 ? -1 : 1) * (.6 + r() * .9), t: 1 + r() * 1.2, g: .3 + r() * .35 }; b.pen.t -= dt; g.bakis = Math.atan2(hx - t.x, S.z + b.pen.z - t.z); if (b.pen.t < 0) g.eylem = d.guc[id] < b.pen.g; }
    if (id === p.kaleci) { b.kt = (b.kt || 0) - dt; if (b.kt < 0) { b.kt = .4 + r() * .5; b.ky = r() * 2 - 1; } g.yonZ = b.ky; const v = d.vuruslar[0]; if (v && !b.uz) { b.uz = 1; g.yonZ = r() < .6 ? Math.sign(Math.cos(v.aci)) || 1 : (r() < .5 ? -1 : 1); g.etkilesim = true; } } return g; }
  b.pen = null; b.uz = 0; if (d.faz !== 'oyun') { b.sut = null; return g; }
  const rakip = d.cocuklar.filter((_, i) => takim(i) !== tk), sahipT = d.sahip < 0 ? -1 : takim(d.sahip), topHiz = Math.hypot(t.vx, t.vz); let enR = rakip[0]; if (uz(rakip[1], c) < uz(enR, c)) enR = rakip[1]; const rm = uz(enR, c); b.karar = (b.karar || 0) - dt;
  // başlanmış şutu tamamla
  if (b.sut) { if (uz(t, c) < 1.2) { g.bakis = Math.atan2(hx - t.x, S.z + b.sut.z - t.z); g.eylem = d.guc[id] < b.sut.g && b.sut.sn > 0; b.sut.sn -= dt; g.yonX = Math.sin(g.bakis) * .8; g.yonZ = Math.cos(g.bakis) * .8; g.comel = b.sut.asirt; if (!g.eylem) b.sut = null; return g; } b.sut = null; }
  if (d.sahip === id) {
    const u = Math.hypot(hx - c.x, S.z - c.z);
    if (b.karar <= 0) { b.karar = .28 + r() * .22; b.sapma = (r() - .5) * 2.4;
      const k = bosKose(t, hx, rakip); if (u < h.sut && k.acik > .32 && r() < (u < 4.5 ? .97 : .75)) { b.sut = { z: k.z + (r() - .5) * 1, g: kis(.1 + u * .045 + r() * .46, .12, .98), sn: 1, asirt: r() < .08 }; return g; }
      const acik = Math.min(...rakip.map(o => uz(o, es))), ileri = (es.x - c.x) * y; if (acik > 1.7 && uz(es, c) > 2 && (rm < 2 || ileri > 1.5) && r() < h.pas) { g.ikincil = true; g.bakis = Math.atan2(es.x - c.x, es.z - c.z); return g; }
      if (rm < 1.35 && r() < h.cal && Math.abs(aciFark(c.yon, Math.atan2(enR.x - c.x, enR.z - c.z))) < 1) { g.comel = true; } }
    let x = hx - y * 2.5 - c.x, z = S.z + (b.sapma || 0) - c.z; const m = Math.hypot(x, z) || 1; x /= m; z /= m;
    for (const o of rakip) { const q = uz(o, c), on = (o.x - c.x) * x + (o.z - c.z) * z; if (q < 2.6 && on > -.2) { const yan = Math.sign((c.x - o.x) * -z + (c.z - o.z) * x) || 1; x += -z * yan * (2.6 - q) * .75; z += x * yan * (2.6 - q) * .75; } }
    if (c.z > S.z + S.yariEn - 1) z -= .8; if (c.z < S.z - S.yariEn + 1) z += .8; const n = Math.hypot(x, z) || 1; g.yonX = x / n; g.yonZ = z / n; g.kos = rm > 3 && c.nefes > .25; return g; }
  // rol: eşinden topa yakın olan basar, diğeri mevki tutar (titremesin diye paylı)
  const s = kis(uz(c, t) / 7, 0, .7), tx = { x: t.x + t.vx * s, z: t.z + t.vz * s }, bizde = sahipT === tk, ben = uz(c, tx) - (b.basan ? .9 : 0) + (c.anim ? 1 : 0), o = uz(es, tx) + (es.anim ? 1 : 0); b.basan = !bizde && ben <= o;
  // kendi kalesine gelen şuta uzan
  if (sahipT < 0 && topHiz > 6 && Math.sign(t.vx) === -y && Math.abs(c.x - kx) < 2.6) { const sn = (kx - t.x) / t.vx, vz = S.z - (t.z + t.vz * sn); if (sn > 0 && sn < 1.1 && Math.abs(vz) < S.kaleYari + .3) { const cz = t.z + t.vz * Math.max(0, (c.x - t.x) / t.vx) - c.z; b.tep = (b.tep ?? h.tep + r() * .12) - dt; if (b.tep > 0) return g; g.yonZ = Math.sign(cz); if (Math.abs(cz) < .2) g.yonZ = 0; else if (Math.abs(cz) > .45 && sn < .5) g.etkilesim = r() < .8; return g; } } b.tep = undefined;
  if (b.basan) {
    if (sahipT >= 0) { const q = d.cocuklar[d.sahip], m = uz(q, c); // önce önünü kapat, sonra müdahale et
      const kapa = { x: q.x + (kx - q.x) / Math.max(1, Math.abs(kx - q.x)) * .95, z: q.z + (S.z - q.z) * .12 }; git(g, c, m > 2.2 ? { x: q.x + q.vx * .35 + (kx > q.x ? .7 : -.7), z: q.z + q.vz * .35 } : kapa, m > 2.4 && c.nefes > .2, .12);
      if (b.karar <= 0 && uz(t, c) < 1.15) { b.karar = .7 + r() * .9; if (r() < h.mud) g.etkilesim = true; } else if (b.karar <= 0 && m < 2 && m > 1.2 && c.kosuyor) { b.karar = 1.2; if (r() < h.mud * .22) g.etkilesim = true; } g.bakis = c.yon; }
    else git(g, c, tx, uz(c, tx) > 1.4, .1);
  } else if (bizde) { // pas alacak boşluğa kaç
    if (b.karar <= 0 || !b.yer) { b.karar = .7; let en = null, ep = -9; for (const dx of [-1, 1.5, 3.5]) for (const dz of [-3.6, -1.2, 1.2, 3.6]) { const p = { x: kis(t.x + y * dx, S.x - 7.8, S.x + 7.8), z: S.z + dz }, q = Math.min(...rakip.map(o => uz(o, p))) - Math.max(0, 2.2 - uz(p, t)) * 2 + dx * .25 - uz(p, c) * .12; if (q > ep) { ep = q; en = p; } } b.yer = en; } git(g, c, b.yer, uz(c, b.yer) > 2.5, .4); }
  else { const uzakta = Math.abs(t.x - kx) > 9, h2 = { x: kx + (t.x - kx) * (uzakta ? .34 : .16) + y * .5, z: S.z + kis((t.z - S.z) * .42, -1.3, 1.3) }; git(g, c, h2, uz(c, h2) > 2.2, .15); }
  return g;
}
