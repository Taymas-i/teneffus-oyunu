import test from 'node:test'; import assert from 'node:assert/strict';
import { ADIM, bosGirdi } from '../src/sozlesme.js'; import { rastgele } from '../src/sim/rastgele.js'; import * as hoca from '../src/oyunlar/hoca-geliyor.js'; import { hocaBot } from '../src/bot/hoca-geliyor.js';
test('Hoca Geliyor baştan sona oynanır ve adildir', t => {
  const kaz = [0, 0, 0, 0], say = {}; let sn = 0, tur = 0; const N = 60; for (let k = 1; k <= N; k++) { const d = hoca.kur(4, k), r = rastgele(k), b = [{}, {}, {}, {}]; while (!hoca.bittiMi(d) && d.sure < 300) { d.olaylar.length = 0; hoca.adim(d, [0, 1, 2, 3].map(i => hocaBot(d, i, b[i], r, ADIM)), ADIM); for (const o of d.olaylar) say[o.tur] = (say[o.tur] || 0) + 1; if (d.faz === 'hBaskin') say.yak = (say.yak || 0) + d.yakalanan.length; } assert.ok(hoca.bittiMi(d), 'bitmedi'); const s = hoca.sonuc(d); kaz[s.sira[0]]++; sn += d.sure / N; tur += d.tur / N; }
  t.diagnostic(`kazanan ${kaz}, ${sn.toFixed(0)} sn, ${tur.toFixed(1)} tur, maç başı ` + Object.entries(say).map(([a, n]) => `${a} ${(n / N).toFixed(1)}`).join(', ')); assert.ok(Math.min(...kaz) > N * .08, 'bir çocuk hiç kazanamıyor'); assert.ok(sn > 40 && sn < 150);
});
test('ayakta yakalanan hak kaybeder, oturan kaybetmez', () => {
  const d = hoca.kur(4, 2); d.faz = 'adim'; d.sahte = false; d.kalan = d.turSure = 1; d.adimSay = 0; d.cocuklar[1].poz = 'otur'; d.cocuklar[0].x += 2;
  for (let i = 0; i < 80; i++) hoca.adim(d, Array(4).fill(bosGirdi()), ADIM); assert.equal(d.can[1], 3); assert.equal(d.can[0], 2);
});
