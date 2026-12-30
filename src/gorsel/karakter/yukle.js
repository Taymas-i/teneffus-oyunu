// Karakter verisini yükler: gövde parçaları (govde.bin) ve hareketler (hareket.bin).
// Kullanım: await karakterHazir; sonra cocukYap(...) çağrılabilir.
import { YAKALANAN } from './rig.js';
const al = async ad => { const r = await fetch(new URL('../../../varlik/karakter/' + ad, import.meta.url)); if (!r.ok) throw new Error('Karakter verisi yüklenemedi: ' + ad + ' (' + r.status + ')'); return r.arrayBuffer(); };
const coz = b => { const n = new DataView(b).getUint32(0, true); return [JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b.slice(4 + n)]; };

/** ad -> {nv, ni, pos, nor, uv, si, sw, bo, to, ao, ix, morf?} */
export const PARCA = {};
/** ad -> {n: kare, sure, dongu, hiz?, q: Int16Array (n*kemik*4), p: Float32Array (n*3)} */
export const KLIP = {};

function govde(b) {
  const [J, d] = coz(b);
  for (const h of J.parca) {
    const u = new Uint16Array(d, h.pos, h.nv * 3), pos = new Float32Array(h.nv * 3), n = new Int8Array(d, h.nor, h.nv * 3), nor = new Float32Array(h.nv * 3), t = new Int16Array(d, h.uv, h.nv * 2), uv = new Float32Array(h.nv * 2);
    for (let i = 0; i < pos.length; i++) { pos[i] = u[i] / 65535 * h.by[i % 3] + h.mn[i % 3]; nor[i] = n[i] / 127; } for (let i = 0; i < uv.length; i++) uv[i] = t[i] / 256;
    const B = (o, k) => new Uint8Array(d, o, h.nv * k), p = PARCA[h.ad] = { ad: h.ad, nv: h.nv, ni: h.ni, pos, nor, uv, si: B(h.si, 4), sw: B(h.sw, 4), bo: B(h.bo, 1), to: B(h.to, 1), ao: B(h.ao, 1), ix: new Uint16Array(d, h.ix, h.ni) };
    if (h.morf) p.morf = Object.fromEntries(Object.entries(h.morf).map(([k, o]) => { const m = new Int16Array(d, o, h.nv * 3), f = new Float32Array(m.length); for (let i = 0; i < f.length; i++) f[i] = m[i] / 5e5; return [k, f]; }));
  }
}
function hareket(b) {
  const [J, d] = coz(b);
  for (const h of J.klip) { const p = new Float32Array(h.n * 3), s = new Int16Array(d, h.p, h.n * 3); for (let i = 0; i < p.length; i++) p[i] = s[i] / 16000; KLIP[h.ad] = { ...h, q: new Int16Array(d, h.q, h.n * YAKALANAN * 4), p }; }
}
/** Promise: karakter verisi hazır olunca çözülür */
export const karakterHazir = Promise.all([al('govde.bin').then(govde), al('hareket.bin').then(hareket)]).then(() => true);
