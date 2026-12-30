import { bosGirdi } from '../sozlesme.js';
import { S, takim, kaleX } from '../oyunlar/mac.js';
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const git = (g, c, h, kos = true, yakin = 0.15) => { const dx = h.x - c.x, dz = h.z - c.z, m = Math.hypot(dx, dz); if (m > yakin) { g.yonX = dx / m; g.yonZ = dz / m; } g.kos = kos && m > 0.8; };
const HUY = [{ sut: 7, pas: .5 }, { sut: 6.5, pas: .8 }, { sut: 8.5, pas: .25 }, { sut: 6, pas: .7 }];

export function macBot(d, id, b, r, dt) {
  const g = bosGirdi(), c = d.cocuklar[id], t = d.top, tk = takim(id), es = d.cocuklar[id ^ 1], hx = kaleX(tk), kx = kaleX(1 - tk), y = Math.sign(hx - S.x), h = HUY[id];
  g.bakis = Math.atan2(hx - c.x, S.z - c.z);
  if (d.faz === 'tartisma') { b.t = (b.t || 0) - dt; if (b.t < 0) { b.t = 0.13 + r() * 0.16; b.bas = !b.bas; } g.eylem = !!b.bas; return g; }
  if (d.faz === 'penalti') {
    const p = d.penalti;
    if (id === p.atan) { if (!b.pen) b.pen = { z: (r() < .5 ? -1 : 1) * (0.45 + r() * 0.75), t: 1 + r() * 1.2, g: 0.3 + r() * 0.35 }; b.pen.t -= dt; g.bakis = Math.atan2(hx - t.x, S.z + b.pen.z - t.z); if (b.pen.t < 0) g.eylem = d.guc[id] < b.pen.g; }
    if (id === p.kaleci) { b.kt = (b.kt || 0) - dt; if (b.kt < 0) { b.kt = 0.4 + r() * .5; b.ky = r() * 2 - 1; } g.yonZ = b.ky; }
    return g;
  }
  b.pen = null; if (d.faz !== 'oyun') return g;
  const rakip = d.cocuklar.filter((_, i) => takim(i) !== tk), yakinRakip = Math.min(...rakip.map(o => uz(o, c)));
  if (b.sutHedef && (d.sahip === id || uz(t, c) < 0.8)) { g.bakis = Math.atan2(hx - t.x, S.z + b.sutHedef.z - t.z); g.eylem = d.guc[id] < b.sutHedef.g; g.yonX = Math.sin(g.bakis) * .7; g.yonZ = Math.cos(g.bakis) * .7; if (!g.eylem) b.sutHedef = null; return g; }
  b.sutHedef = null; b.karar = (b.karar || 0) - dt;
  if (d.sahip === id) {
    const u = Math.hypot(hx - c.x, S.z - c.z), aci = Math.abs(c.z - S.z) / Math.max(0.5, Math.abs(hx - c.x));
    if (b.karar <= 0) {
      b.karar = 0.3 + r() * 0.25; b.sapma = (r() - 0.5) * 1.6;
      if (u < h.sut && aci < 1.1 && r() < 0.75) { // kalenin en boş köşesine, önü kapalıysa bekler
        let en = null, eb = 0.42; for (const kz of [-1.25, -.6, 0, .6, 1.25]) { const ax = hx - c.x, az = S.z + kz - c.z, L = Math.hypot(ax, az); const bos = Math.min(...rakip.map(o => { const q = ((o.x - c.x) * ax + (o.z - c.z) * az) / L; return q < 0 ? 9 : Math.abs((o.x - c.x) * az - (o.z - c.z) * ax) / L; })); if (bos > eb) { eb = bos; en = kz; } }
        if (en !== null) { b.sutHedef = { z: en + (r() - .5) * 1.1, g: Math.min(.95, 0.1 + u * 0.04 + r() * 0.38) }; return g; } }
      const esAcik = Math.min(...rakip.map(o => uz(o, es))) > 1.8; if (yakinRakip < 1.6 && esAcik && r() < h.pas) { g.ikincil = true; return g; }
    }
    let x = hx - c.x, z = S.z + (b.sapma || 0) - c.z; const m = Math.hypot(x, z) || 1; x /= m; z /= m;
    for (const o of rakip) { const q = uz(o, c), on = (o.x - c.x) * x + (o.z - c.z) * z; if (q < 2.2 && on > -0.2) { const yan = Math.sign((c.x - o.x) * -z + (c.z - o.z) * x) || 1; x += -z * yan * (2.2 - q) * .7; z += x * yan * (2.2 - q) * .7; } }
    const n = Math.hypot(x, z) || 1; g.yonX = x / n; g.yonZ = z / n; g.kos = true; return g;
  }
  const s = Math.min(0.6, uz(c, t) / 6), tx = { x: t.x + t.vx * s, z: t.z + t.vz * s }, bizde = d.sahip >= 0 && takim(d.sahip) === tk;
  // Takımda topa yakın olan basar; eşitlikte titremesin diye pay var
  const ben = uz(c, tx) - (b.basan ? 0.6 : 0), o = uz(es, tx); b.basan = !bizde && ben <= o;
  if (b.basan) { const once = d.sahip >= 0 ? { x: tx.x + (kx - tx.x) * 0.06, z: tx.z } : tx; git(g, c, once); if (d.sahip >= 0 && uz(c, t) < 1.3) g.kos = d.sure % 1.4 < 0.8; }
  else if (bizde) git(g, c, { x: Math.max(S.x - 7.5, Math.min(S.x + 7.5, t.x + y * 3.2)), z: S.z + (t.z > S.z ? -2.8 : 2.8) });
  else { const e = 0.45; git(g, c, { x: kx + (t.x - kx) * e + y * .3, z: S.z + (t.z - S.z) * .45 }, uz(c, { x: kx, z: S.z }) > 2.5); } // kaleyi kapat
  return g;
}
