import { bosGirdi } from '../sozlesme.js';
import { fizik, disarda, atisTopu, cizgiHizi, SURTUNME, CIZGI, ATIS_R } from '../oyunlar/misket.js';
import { NOKTA } from '../sim/harita.js';
const M = NOKTA.misket;
export const USTALIK = [0.06, 0.065, 0.055, 0.075]; // el titremesi (radyan)

/** Göz kararı: birkaç atışı kafasında dener, en iyisini seçip titreyen elle atar. */
export function misketBot(d, id, b, r, dt) {
  const g = bosGirdi(), s = USTALIK[id] ?? .06; g.bakis = b.son ?? 0;
  if (d.faz === 'cizgi') { const q = d.cizgi[id]; b.cg ??= { h: (() => { const yol = CIZGI.z - CIZGI.atisZ, v = Math.sqrt(2 * SURTUNME * yol); let en = 0; for (let k = 0; k <= 1; k += .02) if (Math.abs(cizgiHizi(k) - v) < Math.abs(cizgiHizi(en) - v)) en = k; return en + (r() + r() - 1) * (.08 + s * 1.6); })(), t: .3 + r() * 1.6 }; if (d.bekle <= 0) b.cg.t -= dt; g.eylem = b.cg.t <= 0 && !(q.basili && q.guc >= b.cg.h); return g; }
  if (d.sira !== id || d.faz !== 'nisan') { b.plan = null; return g; }
  if (!b.plan) {
    const a = d.aci[id], bx = M.x + Math.sin(a) * (ATIS_R - .45), bz = M.z + Math.cos(a) * (ATIS_R - .45); let en = { p: -9 };
    for (const h of [...d.misketler].sort(() => r() - .5).slice(0, 7)) { const yon = Math.atan2(h.x - bx, h.z - bz) + (r() - .5) * .05, guc = .5 + r() * .48, hava = r() < .15, bas = atisTopu(a, yon, guc, hava), t = [...d.misketler.map(m => ({ ...m })), bas];
      for (let i = 0; i < 110 && fizik(t, 1 / 45, null, false); i++); const p = t.slice(0, -1).filter(disarda).length - (disarda(bas) ? 0 : .9) + r() * .3; if (p > en.p) en = { p, yon, guc, hava }; }
    b.plan = { yon: en.yon + (r() + r() - 1) * s * 1.5, guc: Math.min(.97, Math.max(.2, en.guc + (r() - .5) * .12)), hava: en.hava, t: .3 + r() * .6 };
  }
  const p = b.plan; if (d.bekle <= 0) p.t -= dt; b.son = g.bakis = p.yon + Math.sin(d.sure * 3) * .12 * Math.max(0, p.t); g.ikincil = p.hava; g.kos = p.t < .4; if (p.t <= 0) g.eylem = !(d.basili && d.guc >= p.guc); return g;
}
