// Oyuncunun eliyle yapabildiği hareketler: sürme, falso, aşırtma, kayma, çalım
import test from 'node:test'; import assert from 'node:assert/strict';
import { ADIM, bosGirdi } from '../src/sozlesme.js'; import * as mac from '../src/oyunlar/mac.js';
const { S } = mac, DOGU = Math.PI / 2;
function sahne(x = -4) { const d = mac.kur(4, 3); d.faz = 'oyun'; d.cocuklar.forEach((c, i) => { c.x = S.x - 8 + i * .8; c.z = S.z + 5.5; }); const c = d.cocuklar[0]; Object.assign(c, { x: S.x + x, z: S.z, yon: DOGU, vx: 0, vz: 0 }); d.top.x = c.x + .4; d.top.z = c.z; d.sahip = 0; return { d, c }; }
const oyna = (d, g, sn, her) => { for (let i = 0; i < sn * 60; i++) { mac.adim(d, [{ ...bosGirdi(), bakis: DOGU, ...(typeof g === 'function' ? g(i) : g) }, bosGirdi(), bosGirdi(), bosGirdi()], ADIM); her?.(i); } };
test('depar atınca top daha çok açılır ama oyuncuda kalır', () => {
  const acik = kos => { const { d, c } = sahne(-7); let m = 0; oyna(d, { yonX: 1, kos }, 1.6, () => { m = Math.max(m, Math.hypot(d.top.x - c.x, d.top.z - c.z)); }); assert.equal(d.sahip, 0, 'top kaçtı'); return m; };
  const y = acik(false), k = acik(true); assert.ok(k > y + .15, `${y} ${k}`); assert.ok(k < 1.7);
});
test('yön değiştirince top ayakta kalır', () => { const { d } = sahne(-3); oyna(d, i => ({ yonX: i < 50 ? 1 : 0, yonZ: i < 50 ? 0 : 1 }), 1.7); assert.equal(d.sahip, 0); });
const sut = ek => { const { d } = sahne(-3); let yuk = 0; const iz = []; oyna(d, i => ({ eylem: i < 30, ...(i > 14 ? ek : {}) }), 1.35, () => { yuk = Math.max(yuk, d.top.y); if (d.son === 0 && d.sahip < 0) iz.push([d.top.x, d.top.z]); }); return { yuk, iz }; };
test('falso topu kavislendirir, aşırtma yükseltir', () => {
  const sapma = r => { const [a, b] = [r.iz[0], r.iz.at(-1)], o = r.iz[r.iz.length >> 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return ((o[0] - a[0]) * (b[1] - a[1]) - (o[1] - a[1]) * (b[0] - a[0])) / L; };
  const duz = sut({}), sag = sut({ yonZ: 1 }), sol = sut({ yonZ: -1 }); assert.ok(Math.abs(sapma(duz)) < .05, 'düz şut kavisli'); assert.ok(sapma(sag) * sapma(sol) < 0, 'iki yan aynı yöne'); assert.ok(Math.abs(sapma(sag)) > .12, 'falso az ' + sapma(sag));
  assert.ok(sut({ comel: true }).yuk > duz.yuk + .5);
});
test('kayarak müdahale topu alır, ıskalayan yerde kalır', () => {
  const { d, c } = sahne(-4); d.sahip = -1; d.top.x = c.x + 4; d.top.z = c.z; let kaydi = false; oyna(d, i => ({ yonX: 1, kos: true, etkilesim: i === 34 }), 1.1, () => { kaydi ||= c.anim?.ad === 'kay'; }); assert.ok(kaydi); assert.equal(d.son, 0);
  const b = sahne(-7); b.d.sahip = -1; b.d.top.z += 4; oyna(b.d, i => ({ yonX: 1, kos: true, etkilesim: i === 40 }), 1.4); assert.equal(b.c.anim?.ad, 'kay'); assert.ok(Math.hypot(b.c.vx, b.c.vz) < .5);
});
test('çalım yana kaçırır ve topu korur', () => { const { d, c } = sahne(-4); const z = c.z; oyna(d, i => ({ yonX: i < 20 ? 1 : 0, yonZ: i < 20 ? 0 : 1, comel: i === 25 }), .9); assert.ok(c.z > z + .8); assert.equal(d.sahip, 0); });
test('noktalı iz topun gerçek yolunu gösterir', () => {
  const { d } = sahne(-3), g = { ...bosGirdi(), bakis: DOGU, yonZ: .7, eylem: true }; oyna(d, g, .4); const yol = mac.sutYolu(d, 0, g); assert.equal(yol.length, 11); const bas = { ...d.top }; oyna(d, { yonZ: .7 }, .14);
  let en = 9; oyna(d, {}, .6, () => { en = Math.min(en, Math.hypot(d.top.x - yol[10][0], d.top.z - yol[10][2])); }); assert.ok(en < .9, 'sapma ' + en + ' ' + bas.x);
});
