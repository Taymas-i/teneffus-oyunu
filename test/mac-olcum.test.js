import test from 'node:test'; import assert from 'node:assert/strict';
import { ADIM } from '../src/sozlesme.js'; import { rastgele } from '../src/sim/rastgele.js'; import * as mac from '../src/oyunlar/mac.js'; import { macBot } from '../src/bot/mac.js';
test('maç dengesi: goller, kurallar ve iki takım', t => {
  const say = {}, kaz = [0, 0, 0], N = 40; let gol = 0, yigin = 0, kare = 0;
  for (let k = 1; k <= N; k++) { const d = mac.kur(4, k), r = rastgele(k + 7), b = [{}, {}, {}, {}];
    while (!mac.bittiMi(d) && d.sure < 500) { const g = [0, 1, 2, 3].map(i => macBot(d, i, b[i], r, ADIM)); d.olaylar.length = 0; mac.adim(d, g, ADIM); for (const o of d.olaylar) say[o.tur] = (say[o.tur] || 0) + 1; if (d.faz === 'oyun') { kare++; let y = 0; d.cocuklar.forEach(c => { if (Math.hypot(c.x - d.top.x, c.z - d.top.z) < 1.3) y++; assert.ok(Number.isFinite(c.x + c.z)); }); if (y >= 3) yigin++; } }
    assert.ok(mac.bittiMi(d), 'bitmedi'); gol += d.skor[0] + d.skor[1]; kaz[mac.kazanan(d) + 1]++; }
  t.diagnostic(`gol/maç ${gol / N}, berabere/mavi/turuncu ${kaz}, yığılma %${(100 * yigin / kare).toFixed(1)}`); t.diagnostic('maç başı ' + Object.entries(say).map(([a, n]) => `${a} ${(n / N).toFixed(2)}`).join(', '));
  assert.ok(gol / N > 2 && gol / N < 9, 'gol sayısı'); assert.ok(Math.min(kaz[1], kaz[2]) >= N * .25, 'takım dengesi');
});
