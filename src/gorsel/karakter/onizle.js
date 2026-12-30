// Önizleme sahneleri: onizleme.html?m=karakter/onizle.js&f=hepsi&k=0,1.3,5&b=0,.7,0&fov=40&zemin=1&t=1
import * as THREE from 'three';
import { COCUKLAR, yeniCocuk } from '../../sozlesme.js';
import { karakterHazir } from './yukle.js'; await karakterHazir;
import { cocukYap } from './cocuk.js'; import { bakkalciYap, dedeYap, hocaYap, kediYap } from './diger.js'; import { takkeYap, terlikYap, yelekYap } from './esya.js';

function sahne(liste) { // liste: [model, durum, (durum, t) => void]
  const grup = new THREE.Group(); for (const [m] of liste) grup.add(m.grup);
  return { grup, guncelle(dt, t) { for (const [m, c, f] of liste) { f?.(c, t); m.guncelle(dt, c); } } };
}
const dizi = (ids, ara, ek) => sahne(ids.map((id, i) => { const c = yeniCocuk(id, (i - (ids.length - 1) / 2) * ara, 0), f = ek?.(c, i); return [cocukYap(id), c, f]; })), hep = COCUKLAR.map((_, i) => i);
export const hepsi = () => dizi(hep, .62);
export const arkadan = () => dizi(hep, .62, c => { c.yon = Math.PI; });
export const kosanlar = () => dizi([0, 1, 2, 3], 1.3, c => { c.yon = Math.PI / 2; c.vx = 4.6; });
export const yuruyenler = () => dizi([0, 1, 2, 3], 1.3, c => { c.yon = Math.PI / 2; c.vx = 2.4; });
export const yuzler = () => dizi([0, 1, 2, 3], .55, (c, i) => { c.konus = i === 1; c.kikir = i === 3 ? 1 : 0; });
export function pozlar() { const P = ['normal', 'otur', 'say', 'nisan', 'sevin', 'uzul', 'el', 'comel', 'yorgun']; return dizi(P.map((_, i) => i), .85, (c, i) => { const p = P[i]; if (p === 'comel' || p === 'yorgun') c[p] = true; else c.poz = p; }); }
/** Tek seferlik hareketler, döngüyle */
export function hareketler() { const A = [['sut', .5], ['pas', .36], ['mudahale', .42], ['kay', .85], ['uzan', .85], ['calim', .4], ['tokezle', .75], ['zipla', .7]]; return dizi(A.map((_, i) => i), 1.1, (c, i) => { c.yon = Math.PI / 2; return (d, t) => { const u = t % 1.6 - .4; d.anim = u >= 0 && u < A[i][1] ? { ad: A[i][0], t: u, sure: A[i][1], yan: 1 } : null; }; }); }
/** Kılık değişimi ve yerde duran eşyalar */
export function kiliklar() {
  const K = [[2, 1, 3], [0, 3, 0], [-1, 0, -1], [5, -1, 6], [-1, -1, -1], [6, 8, 4]], s = dizi([0, 1, 2, 3, 4, 5], .7, (c, i) => { const [takke, yelek, terlik] = K[i]; c.kilik = { takke, yelek, terlik }; c.z = -.5; });
  for (let i = 0; i < 10; i++) { const x = (i - 4.5) * .45; for (const [m, y, z] of [[takkeYap(i), 0, .9], [terlikYap(i), 0, .45], [yelekYap(i), 1.95, -.9]]) { m.position.set(x, y, z); s.grup.add(m); } }
  return s;
}
export function digerleri() {
  const d = (x, z, ek = {}) => ({ x, z, yon: .15, vx: 0, vz: 0, comel: false, poz: 'normal', ...ek });
  const s = sahne([[hocaYap(), d(-2.6, 0)], [hocaYap(), d(-1.8, 0, { poz: 'el' })], [hocaYap(), d(-1, 0, { poz: 'kas' })], [bakkalciYap(), d(.4, 0)], [bakkalciYap(), d(1.3, 0, { poz: 'el' })], [dedeYap(), d(2.5, 0)],
    [kediYap(), d(-1.6, 1.1, { yon: 1.35, vx: .7 })], [kediYap(), d(-.6, 1.1, { poz: 'otur', yon: .75 })], [kediYap(), d(.4, 1.1, { poz: 'uyu', yon: 1 })]]);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.9, .05, .4), new THREE.MeshStandardMaterial({ color: 0x8a5a34 })); b.position.set(2.5, .425, 0); s.grup.add(b); return s;
}
