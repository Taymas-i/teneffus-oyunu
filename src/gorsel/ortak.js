// Görsel yardımcılar. Sadece ana oturum değiştirir.
import * as THREE from 'three';
import { mergeGeometries } from '../../lib/BufferGeometryUtils.js';
/** Mekân dokuları inince çözülür; beklemek zorunlu değil, dokular geldikçe yerine oturur. */
export { dokularHazir } from './mekan/malzeme.js';

const kutuphane = new Map();
/** Renk için önbellekli mat malzeme. secenek: {parlak, saydam, isik, cift, doku} */
export function mal(renk, s = {}) {
  if (s.doku) return new THREE.MeshStandardMaterial({ color: renk, map: s.doku, roughness: s.parlak ? 0.35 : 0.9, side: s.cift ? THREE.DoubleSide : THREE.FrontSide });
  const a = renk + JSON.stringify(s);
  if (!kutuphane.has(a)) kutuphane.set(a, new THREE.MeshStandardMaterial({
    color: renk, roughness: s.parlak ? 0.35 : 0.9, metalness: s.metal ? 0.6 : 0,
    transparent: s.saydam != null, opacity: s.saydam ?? 1, side: s.cift ? THREE.DoubleSide : THREE.FrontSide,
    emissive: s.isik ? renk : 0x000000, emissiveIntensity: s.isik || 0,
  }));
  return kutuphane.get(a);
}
function yerlestir(geo, m, x, y, z) { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.castShadow = n.receiveShadow = true; return n; }
/** Merkezi (x,y,z) olan kutu */
export const kutu = (m, x, y, z, gx, gy, gz) => yerlestir(new THREE.BoxGeometry(gx, gy, gz), m, x, y, z);
export const silindir = (m, x, y, z, rUst, rAlt, h, n = 16) => yerlestir(new THREE.CylinderGeometry(rUst, rAlt, h, n), m, x, y, z);
export const kure = (m, x, y, z, r, n = 14) => yerlestir(new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), m, x, y, z);
/** Canvas dokusu: ciz(ctx, g, y). tekrar: [u, v] */
export function doku(g, y, ciz, tekrar) {
  const c = document.createElement('canvas'); c.width = g; c.height = y; ciz(c.getContext('2d', { willReadFrequently: true }), g, y);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (tekrar) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...tekrar); }
  return t;
}
/** Kenarları pahlı kutu geometrisi (merkezi 0). Normaller pah boyunca yumuşar: 44 üçgenle yuvarlatılmış görünür. */
export function pahGeo(gx, gy, gz, pah = Math.min(0.03, Math.min(gx, gy, gz) * 0.2)) {
  const h = [gx / 2, gy / 2, gz / 2], P = [], N = [], I = [], id = (s, e) => ((s[0] > 0) + (s[1] > 0) * 2 + (s[2] > 0) * 4) * 3 + e, uc = (a, b, c) => I.push(a, b, c);
  for (let k = 0; k < 8; k++) { const s = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1]; for (let e = 0; e < 3; e++) { for (let i = 0; i < 3; i++) { P.push(s[i] * (h[i] - (i === e ? 0 : pah))); N.push(i === e ? s[i] : 0); } } }
  const yonlu = (l) => { const [a, b, c] = l.map(i => new THREE.Vector3().fromArray(P, i * 3)), n = b.clone().sub(a).cross(c.clone().sub(a)), d = a.clone().add(b).add(c); if (n.dot(d) < 0) l.reverse(); for (let i = 1; i < l.length - 1; i++) uc(l[0], l[i], l[i + 1]); };
  for (let e = 0; e < 3; e++) { const a = (e + 1) % 3, b = (e + 2) % 3; for (const s of [-1, 1]) { const q = (x, y) => { const v = [0, 0, 0]; v[e] = s; v[a] = x; v[b] = y; return id(v, e); }; yonlu([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)]); }
    for (const x of [-1, 1]) for (const y of [-1, 1]) { const q = (z, k) => { const v = [0, 0, 0]; v[e] = z; v[a] = x; v[b] = y; return id(v, k); }; yonlu([q(-1, a), q(1, a), q(1, b), q(-1, b)]); } }
  for (let k = 0; k < 8; k++) yonlu([k * 3, k * 3 + 1, k * 3 + 2]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(48), 2)); g.setIndex(I); return g;
}
/** Palet karesinin içine damar eksenini (en uzun kenar) ve parçaya özgü tohumu yazar; paletMal bunları okur. */
function paletIsaretle(g, N) {
  g.computeBoundingBox(); const b = g.boundingBox, d = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], e = d[0] >= d[1] && d[0] >= d[2] ? 0 : d[1] >= d[2] ? 1 : 2, u = g.attributes.uv;
  const s = Math.sin(b.min.x * 12.9898 + b.min.y * 78.233 + b.min.z * 37.719) * 43758.5453, t = 0.08 + 0.84 * (s - Math.floor(s));
  for (let i = 0; i < u.count; i++) u.setXY(i, (Math.floor(u.getX(i) * N) + e * 0.25 + 0.125) / N, (Math.floor(u.getY(i) * N) + t) / N);
}
/** Hareketsiz grubu malzemeye göre birleştirip çizim sayısını düşürür. Yeni grup döner. */
export function sabitle(grup) {
  grup.updateMatrixWorld(true); const kova = new Map(), cikti = new THREE.Group(); cikti.name = grup.name;
  grup.traverse(n => {
    if (!n.isMesh) { if (n.isLight || n.isSprite || n.isInstancedMesh) cikti.attach(n.clone()); return; }
    let g = n.geometry.clone().applyMatrix4(n.matrixWorld); if (g.index) g = g.toNonIndexed();
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (n.material.userData.palet) paletIsaretle(g, n.material.userData.palet);
    const a = n.material.uuid + n.castShadow + n.receiveShadow; if (!kova.has(a)) kova.set(a, { m: n.material, c: n.castShadow, r: n.receiveShadow, g: [] }); kova.get(a).g.push(g);
  });
  for (const { m, c, r, g } of kova.values()) { const n = new THREE.Mesh(mergeGeometries(g), m); n.castShadow = c; n.receiveShadow = r; cikti.add(n); }
  return cikti;
}
