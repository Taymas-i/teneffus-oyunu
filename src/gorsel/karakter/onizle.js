// Önizleme sahneleri: onizleme.html?m=karakter/onizle.js&f=hepsi
import * as THREE from 'three';
import { COCUKLAR, yeniCocuk } from '../../sozlesme.js';
import { cocukYap } from './cocuk.js';
import { bakkalciYap, dedeYap, hocaYap, kediYap } from './diger.js';
import { takkeYap, terlikYap, yelekYap } from './esya.js';

function sahne(liste) { // liste: [model, durum, (durum, t) => void]
  const grup = new THREE.Group(); for (const [m] of liste) grup.add(m.grup);
  return { grup, guncelle(dt, t) { for (const [m, c, f] of liste) { f?.(c, t); m.guncelle(dt, c); } } };
}
export function hepsi() { return sahne(COCUKLAR.map((_, i) => [cocukYap(i), yeniCocuk(i, (i - 4.5) * 0.62, 0)])); }
export function arkadan() { return sahne(COCUKLAR.map((_, i) => [cocukYap(i), yeniCocuk(i, (i - 4.5) * 0.62, 0, Math.PI)])); }
export function pozlar() {
  const l = [], P = ['normal', 'otur', 'say', 'nisan', 'sut', 'sevin', 'uzul', 'el', 'comel'];
  for (const id of [0, 1]) P.forEach((p, i) => { const c = yeniCocuk(id, (i - 4) * 0.8, id ? 0.9 : -0.6, 0.35); if (p === 'comel') c.comel = true; else c.poz = p;
    l.push([cocukYap(id), c, p === 'sut' ? (c, t) => { c.poz = t % 1.2 < 0.95 ? 'normal' : 'sut'; } : null]); });
  return sahne(l);
}
export function kosanlar() { return sahne([0, 1, 2, 3].map(i => { const c = yeniCocuk(i, (i - 1.5) * 1.3, 0, Math.PI / 2); c.vx = 4.6; return [cocukYap(i), c]; })); }
export function yuruyenler() { return sahne([0, 1, 2, 3].map(i => { const c = yeniCocuk(i, (i - 1.5) * 1.3, 0, Math.PI / 2); c.vx = 2.4; return [cocukYap(i), c]; })); }
export function kiliklar() {
  const K = [[2, 1, 3], [0, 3, 0], [-1, 0, -1], [5, -1, 6], [-1, -1, -1], [6, 8, 4]];
  const s = sahne(K.map(([takke, yelek, terlik], i) => [cocukYap(i), Object.assign(yeniCocuk(i, (i - 2.5) * 0.7, -0.5), { kilik: { takke, yelek, terlik } })]));
  for (let i = 0; i < 10; i++) { const x = (i - 4.5) * 0.45; for (const [m, y, z] of [[takkeYap(i), 0, 0.9], [terlikYap(i), 0, 0.45], [yelekYap(i), 1.95, -0.9]]) { m.position.set(x, y, z); s.grup.add(m); } }
  return s;
}
/** Oyundaki kameranın gördüğü: arkadan koşu, yürüyüş, çömelik yürüyüş, duruş (yon = PI, kamera +Z'de) */
export function oyunGozu() { return sahne([[0, 4.6], [1, 4.6], [2, 4.6], [3, 4.6], [6, 2.4], [7, 1.2, true], [5, 0, true]].map(([id, v, comel], i) => { const c = yeniCocuk(id, (i - 3) * 0.75, 0, Math.PI); c.vz = -v; c.comel = !!comel; return [cocukYap(id), c]; })); }
/** Bir çocuğun yakın yüzü: konuşma ve kıkırdama */
export function yuzler() { return sahne([0, 1, 2, 3].map(i => [cocukYap(i), Object.assign(yeniCocuk(i, (i - 1.5) * 0.55, 0), { konus: i === 1, kikir: i === 3 ? 1 : 0 })])); }
const DIGER = yon => { const d = (x, z, ek = {}) => ({ x, z, yon, vx: 0, vz: 0, comel: false, poz: 'normal', ...ek });
  const s = sahne([[hocaYap(), d(-2.6, 0)], [hocaYap(), d(-1.8, 0, { poz: 'el' })], [hocaYap(), d(-1, 0, { poz: 'kas' })], [hocaYap(), d(-0.1, 0, { vx: Math.sin(yon + 1.2) * 1.4, vz: Math.cos(yon + 1.2) * 1.4, yon: yon + 1.2 })],
    [bakkalciYap(), d(0.8, 0)], [bakkalciYap(), d(1.6, 0, { poz: 'el' })], [dedeYap(), d(2.5, 0)], [cocukYap(0), d(3.2, 0)],
    [kediYap(), d(-1.6, 1.1, { yon: yon + 1.2, vx: 0.7 })], [kediYap(), d(-0.6, 1.1, { poz: 'otur', yon: yon + 0.6 })], [kediYap(), d(0.4, 1.1, { poz: 'uyu', yon: yon + 0.9 })]]);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.4), new THREE.MeshStandardMaterial({ color: 0x8a5a34 })); b.position.set(2.5, 0.425, 0); s.grup.add(b); return s; };
export function digerleri() { return DIGER(0.15); }
export function digerleriArka() { return DIGER(Math.PI); }
/** Mesh ve üçgen sayıları (konsol için) */
export function sayim() { return COCUKLAR.map((c, i) => { let m = 0, u = 0; cocukYap(i).grup.traverse(n => { if (n.isMesh) { m++; u += n.geometry.attributes.position.count / 3; } }); return `${c.ad}: ${m} mesh, ${Math.round(u)} üçgen`; }); }
