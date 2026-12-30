import { bosGirdi } from '../sozlesme.js';
import { yerim, ISIK_R } from '../oyunlar/hoca-geliyor.js';
import { Yuruyucu } from '../sim/yol.js';
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), HUY = [{ tep: .45, yanlis: .05 }, { tep: .42, yanlis: .05 }, { tep: .36, yanlis: .09 }, { tep: .5, yanlis: .03 }];
/** Rengi duyar, biraz düşünür, en yakın boş ışığa koşar; ayak sesinde yerine döner. */
export function hocaBot(d, id, b, r, dt) {
  const g = bosGirdi(), c = d.cocuklar[id], h = HUY[id]; b.yol ??= new Yuruyucu(); g.bakis = c.yon; if (d.can[id] <= 0) return g;
  if (b.faz !== d.faz || b.tur !== d.tur) { b.faz = d.faz; b.tur = d.tur; b.tep = h.tep * (.6 + r() * 1.1); b.hedef = null; b.yanil = r() < h.yanlis; }
  if ((b.tep -= dt) > 0) return g;
  if (d.faz === 'renk') {
    b.sec = (b.sec || 0) - dt; const uygun = d.isiklar.filter(p => (p.renk === d.renk) !== b.yanil);
    if (b.sec <= 0 || !b.hedef) { b.sec = .3; if (b.yanil && d.fazSure > 1.8) b.yanil = false; let en = null, em = 1e9; for (const p of uygun) { const m = uz(c, p), onde = d.cocuklar.filter((o, i) => i !== id && d.can[i] > 0 && uz(o, p) < m - .15).length, puan = m + onde * 2.2 + (p.kim >= 0 && p.kim !== id ? 1.6 : 0) - (p === b.hedef ? .4 : 0); if (puan < em) { em = puan; en = p; } } b.hedef = en; }
    if (b.hedef) { const m = uz(c, b.hedef); if (m > .16) b.yol.git(c, b.hedef, g, dt, .12); g.kos = m > ISIK_R + .5; if (m < .5) { g.yonX *= .5; g.yonZ *= .5; } }
  } else if (d.faz === 'adim') { const y = yerim(id), m = uz(c, y); if (c.poz === 'otur') return g; if (m > .4) { b.yol.git(c, y, g, dt, .2); g.kos = m > .9; } else { b.bas = !b.bas; g.etkilesim = b.bas; } }
  return g;
}
