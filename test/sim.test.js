import test from 'node:test';
import assert from 'node:assert/strict';
import { bosGirdi, yeniCocuk, ADIM } from '../src/sozlesme.js';
import { yurut, isin, carpis } from '../src/sim/hareket.js';
import { yolBul, Yuruyucu, bosMu } from '../src/sim/yol.js';
import { NOKTA, SAKLAN, TAKILMA, ASKILAR, RAHLELER } from '../src/sim/harita.js';
import { rastgele } from '../src/sim/rastgele.js';

test('duvardan geçilmez', () => {
  const c = yeniCocuk(0, 5, 0), g = { ...bosGirdi(), yonX: 1, kos: true };
  for (let i = 0; i < 600; i++) yurut(c, g, ADIM);
  assert.ok(c.x < 9);
});
test('cami içinden dış avluya yürünür', () => {
  const c = yeniCocuk(0, 1.35, -13.6), y = new Yuruyucu(); let vardi = false;
  for (let i = 0; i < 60 * 40 && !vardi; i++) { const g = bosGirdi(); vardi = y.git(c, { x: 3, z: 20 }, g, ADIM); yurut(c, g, ADIM); }
  assert.ok(vardi);
});
test('bütün noktalar boş ve ulaşılabilir', () => {
  const hepsi = [...SAKLAN, ...TAKILMA, ...ASKILAR, NOKTA.sobe, NOKTA.kapiCami, NOKTA.hocaYeri, NOKTA.misket, ...RAHLELER.map(r => ({ x: r.x, z: r.z + 0.6 }))];
  for (const n of hepsi) {
    const c = { ...n }; carpis(c);
    assert.ok(Math.hypot(c.x - n.x, c.z - n.z) < 0.2, `engel içinde: ${JSON.stringify(n)}`);
    assert.ok(yolBul({ x: 0, z: 9 }, n).length, `yol yok: ${JSON.stringify(n)}`);
  }
});
test('ışın sütunda durur, boşlukta geçer', () => {
  assert.ok(isin(0, 5, 0, -5) < 1); assert.equal(isin(3, 5, 3, -5), 1);
});
test('üreteç tekrar edilebilir', () => { const a = rastgele(7), b = rastgele(7); assert.equal(a(), b()); assert.ok(bosMu(0, 9)); });
