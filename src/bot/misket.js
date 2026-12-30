import { bosGirdi } from '../sozlesme.js';
import { NOKTA } from '../sim/harita.js';
import { fizik, disarda, gucHizi, ATIS_R, R_BAS } from '../oyunlar/misket.js';
const M = NOKTA.misket;
export const USTALIK = [0.07, 0.075, 0.05, 0.11]; // nişan titremesi (radyan) // nişan titremesi (radyan)

/** Göz kararı: birkaç atışı kafasında dener, en iyisini seçip titreyen elle atar. */
export function misketBot(d, id, bellek, r, dt) {
  const g = bosGirdi(); g.bakis = d.nisan ?? 0; if (d.sira !== id || d.faz !== 'nisan') { bellek.plan = null; return g; }
  if (!bellek.plan) {
    const a = d.aci[id]; let en = { p: -1 };
    const bx = M.x + Math.sin(a) * (ATIS_R - 0.45), bz = M.z + Math.cos(a) * (ATIS_R - 0.45);
    for (const h of [...d.misketler].sort(() => r() - 0.5).slice(0, 6)) {
      const kay = (r() - 0.5) * 0.05, yon = Math.atan2(h.x - bx, h.z - bz) + kay, guc = 0.55 + r() * 0.42, v = gucHizi(guc);
      const t = [...d.misketler.map(m => ({ ...m })), { x: bx, z: bz, vx: Math.sin(yon) * v, vz: Math.cos(yon) * v, r: R_BAS }];
      for (let i = 0; i < 110 && fizik(t, 1 / 45, null, false); i++);
      const p = t.slice(0, -1).filter(disarda).length + r() * 0.3; if (p > en.p) en = { p, yon, guc };
    }
    const s = USTALIK[id] ?? 0.05; bellek.plan = { yon: en.yon + (r() + r() - 1) * s * 1.6, guc: Math.min(0.97, Math.max(0.2, en.guc + (r() - 0.5) * 0.12)), t: 0.9 + r() * 1.1 };
  }
  const p = bellek.plan; p.t -= dt;
  g.bakis = p.yon + Math.sin(d.sure * 3) * 0.12 * Math.max(0, p.t);
  if (p.t <= 0) g.eylem = !(d.basili && d.guc >= p.guc);
  return g;
}
