// Avludaki çocukların kendi hâlinde dolaşması
import { bosGirdi } from '../sozlesme.js';
import { TAKILMA, NOKTA } from '../sim/harita.js';
import { Yuruyucu, alanda } from '../sim/yol.js';
import { sec } from '../sim/rastgele.js';

const cinarAlti = [{ x: -9, z: 15.6 }, { x: -11.6, z: 15 }, { x: -8.4, z: 11.8 }];
export function avluBot(c, b, r, dt, { yerler = TAKILMA, kosma = 0.25, yasak = null } = {}) {
  const g = bosGirdi(); g.bakis = c.yon;
  if (!b.yuru) { b.yuru = new Yuruyucu(); b.bekle = r() * 6; b.otur = r() < 0.5; }
  b.yuru.yasak = yasak; if (alanda(c, yasak) || alanda(b.hedef || c, yasak)) { b.bekle = 0; c.poz = 'normal'; for (let k = 0; k < 12 && (!b.hedef || alanda(b.hedef, yasak)); k++) { const y = sec(r, yerler); b.hedef = { x: y.x, z: y.z }; b.sure = 0; } } // oyun alanını boşalt
  if (b.bekle > 0) {
    b.bekle -= dt; if (c.poz !== 'el' || b.bekle < 1) c.poz = b.otur ? 'otur' : 'normal';
    if (b.bekle <= 0) { c.poz = 'normal'; const y = r() < 0.2 ? sec(r, cinarAlti) : sec(r, yerler); b.hedef = { x: y.x + (r() - .5) * 1.4, z: y.z + (r() - .5) * 1.4 }; if (alanda(b.hedef, yasak)) { b.bekle = .1; b.hedef = null; return g; } b.kos = r() < kosma; b.sure = 0; }
    return g;
  }
  b.sure += dt; g.kos = b.kos;
  if (b.yuru.git(c, b.hedef, g, dt, 0.5) || b.sure > 25) { b.bekle = 5 + r() * 12; b.otur = r() < 0.55; g.yonX = g.yonZ = 0; if (r() < .2) { c.poz = 'el'; b.otur = false; } }
  return g;
}
export const sadirvanYaninda = c => Math.hypot(c.x - NOKTA.sadirvan.x, c.z - NOKTA.sadirvan.z) < 2.5;
