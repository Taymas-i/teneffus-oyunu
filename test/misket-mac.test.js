import test from 'node:test';
import assert from 'node:assert/strict';
import { ADIM } from '../src/sozlesme.js';
import { rastgele } from '../src/sim/rastgele.js';
import * as misket from '../src/oyunlar/misket.js';
import * as mac from '../src/oyunlar/mac.js';
import { misketBot } from '../src/bot/misket.js';
import { macBot } from '../src/bot/mac.js';

function oynat(oyun, bot, tohum, sinir) {
  const d = oyun.kur(4, tohum), r = rastgele(tohum + 99), b = [{}, {}, {}, {}], say = {};
  while (!oyun.bittiMi(d) && d.sure < sinir) {
    oyun.adim(d, [0, 1, 2, 3].map(i => bot(d, i, b[i], r, ADIM)), ADIM);
    for (const o of d.olaylar) say[o.tur] = (say[o.tur] || 0) + 1; d.olaylar.length = 0;
    for (const c of d.cocuklar) assert.ok(Number.isFinite(c.x + c.z + c.yon), 'bozuk konum');
  }
  return { d, say };
}
test('misket baştan sona oynanır', t => {
  for (let k = 1; k <= 6; k++) {
    const { d, say } = oynat(misket, misketBot, k, 400); assert.ok(misket.bittiMi(d), 'bitmedi ' + d.sure);
    assert.equal(d.puan.reduce((a, b) => a + b) + d.misketler.length, 12); t.diagnostic(`${d.sure.toFixed(0)}sn ${d.puan} ${JSON.stringify(say)}`);
  }
});
test('maç baştan sona oynanır', t => {
  let gol = 0; const kaz = [0, 0, 0];
  for (let k = 1; k <= 12; k++) {
    const { d, say } = oynat(mac, macBot, k, 500); assert.ok(mac.bittiMi(d), 'bitmedi ' + d.sure + d.faz); gol += d.skor[0] + d.skor[1]; kaz[mac.kazanan(d) + 1]++;
    if (k < 7) t.diagnostic(`${d.sure.toFixed(0)}sn ${d.skor} ${JSON.stringify(say)}`);
  }
  t.diagnostic(`gol ort ${gol / 12}, berabere/t0/t1 ${kaz}`); assert.ok(gol > 12, 'gol çok az');
});
