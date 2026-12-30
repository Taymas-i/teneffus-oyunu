import test from 'node:test';
import assert from 'node:assert/strict';
import { ADIM, bosGirdi } from '../src/sozlesme.js';
import { rastgele } from '../src/sim/rastgele.js';
import * as sk from '../src/oyunlar/saklambac.js';
import { saklambacBot } from '../src/bot/saklambac.js';
import { teneffusKur, teneffusAdim, zilCal, oyunBaslat, OYUNLAR, serbesteDon } from '../src/sim/teneffus.js';

test('saklambaç baştan sona oynanır', t => {
  const top = {};
  for (let k = 1; k <= 8; k++) {
    const d = sk.kur(4, k), r = rastgele(k + 5), b = [{}, {}, {}, {}], say = {};
    while (!sk.bittiMi(d) && d.sure < 400) { const g = [0, 1, 2, 3].map(i => saklambacBot(d, i, b[i], r, ADIM)); d.olaylar.length = 0; sk.adim(d, g, ADIM); for (const o of d.olaylar) { say[o.tur] = (say[o.tur] || 0) + 1; top[o.tur] = (top[o.tur] || 0) + 1; } }
    assert.ok(sk.bittiMi(d), 'bitmedi ' + d.faz); if (k < 5) t.diagnostic(`${d.sure.toFixed(0)}sn ${d.puan} ${JSON.stringify(say)}`);
  }
  t.diagnostic('toplam ' + JSON.stringify(top)); assert.ok((top.takas || 0) < 40, 'takas seli'); for (const a of ['dogru', 'patladi', 'sobelendi', 'kurtuldu', 'kilik', 'kikir']) assert.ok(top[a] > 0, a + ' hiç olmadı');
});
test('yanlış isim patlatır, doğru isim kovalatır', () => {
  for (const [isim, bek] of [[2, 'patladi'], [0, 'dogru']]) {
    const d = sk.kur(4, 3); d.ebe = 1; d.durum = { 0: { hal: 'sakli', hareketsiz: 0, nefes: 1, saskinHak: 2 }, 2: { hal: 'sakli', hareketsiz: 0, nefes: 1, saskinHak: 2 } };
    d.faz = 'ara'; d.cocuklar.forEach((c, i) => { c.x = 10; c.z = 20 + i * .8; }); Object.assign(d.cocuklar[1], { x: 0, z: 12, poz: 'normal' }); Object.assign(d.cocuklar[0], { x: 0, z: 15 });
    const g = [0, 1, 2, 3].map(() => bosGirdi()); g[1].bakis = 0; g[1].isim = isim; d.olaylar.length = 0; sk.adim(d, g, ADIM); assert.ok(d.olaylar.some(o => o.tur === bek), bek);
  }
});
test('tam teneffüs: zil, dört oyun, çağrı, özet', t => {
  const w = teneffusKur(5, 620), sira = ['misket', 'mac', 'saklambac', 'hoca'], r = rastgele(1); let b = {}, n = 0; zilCal(w); const modlar = [];
  while (w.mod !== 'ozet' && w.sure < 1500) {
    let g = bosGirdi(); if (w.oyun) g = OYUNLAR[w.oyunAd].bot(w.oyun, 0, b, r, ADIM); else if (w.mod === 'serbest' && w.modSure > 2 && sira[n]) { b = {}; oyunBaslat(w, sira[n++]); } else if (w.mod === 'sonuc') serbesteDon(w);
    w.olaylar.length = 0; teneffusAdim(w, g, ADIM); for (const o of w.olaylar) if (o.tur === 'mod') modlar.push(o.mod);
  }
  assert.equal(w.mod, 'ozet'); assert.equal(w.ozet.oyunlar.length, 4); t.diagnostic(modlar.join('>') + ' ' + JSON.stringify(w.ozet));
});
