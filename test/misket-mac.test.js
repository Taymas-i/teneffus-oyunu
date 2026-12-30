import test from 'node:test';
import assert from 'node:assert/strict';
import { ADIM } from '../src/sozlesme.js';
import { rastgele } from '../src/sim/rastgele.js';
import * as misket from '../src/oyunlar/misket.js';
import { misketBot } from '../src/bot/misket.js';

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
    assert.equal(d.puan.reduce((a, b) => a + b) + d.misketler.length, misket.ADET); t.diagnostic(`${d.sure.toFixed(0)}sn ${d.puan} ${JSON.stringify(say)}`);
  }
});
test('misket: sıra ve ustalık adil dağılır', t => {
  const kaz = [0, 0, 0, 0], ilk = [0, 0, 0, 0]; let p = [0, 0, 0, 0], sn = 0, ic = 0; const N = 80;
  for (let k = 1; k <= N; k++) { const { d, say } = oynat(misket, misketBot, k, 400); const e = d.puan.indexOf(Math.max(...d.puan)); kaz[e]++; ilk[d.siralar.indexOf(e)]++; p = p.map((x, i) => x + d.puan[i] / N); sn += d.sure / N; ic += (say.icerde || 0) / N; }
  t.diagnostic(`kazanan ${kaz} | başlama sırasına göre ${ilk} | puan ${p.map(x => x.toFixed(1))} | ${sn.toFixed(0)} sn | içeride kalma ${ic.toFixed(1)}`); assert.ok(ilk[0] < N * .6, 'ilk atan hep kazanıyor');
});
test('süre bitince misket atışlar eşitlenip kapanır', () => {
  const d = misket.kur(4, 5), r = rastgele(3), b = [{}, {}, {}, {}]; while (!misket.bittiMi(d) && d.sure < 400) { if (d.sure > 30) misket.hocaCagir(d); d.olaylar.length = 0; misket.adim(d, [0, 1, 2, 3].map(i => misketBot(d, i, b[i], r, ADIM)), ADIM); }
  assert.ok(misket.bittiMi(d)); assert.ok(d.sure < 120, 'uzadı ' + d.sure); assert.ok(d.atis.every(a => a >= d.sinir) || !d.misketler.length);
});
