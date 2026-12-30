// Görsel yardımcılar. Sadece ana oturum değiştirir.
import * as THREE from 'three';
import { mergeGeometries } from '../../lib/BufferGeometryUtils.js';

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
  const c = document.createElement('canvas'); c.width = g; c.height = y; ciz(c.getContext('2d'), g, y);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (tekrar) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...tekrar); }
  return t;
}
/** Hareketsiz grubu malzemeye göre birleştirip çizim sayısını düşürür. Yeni grup döner. */
export function sabitle(grup) {
  grup.updateMatrixWorld(true); const kova = new Map(), cikti = new THREE.Group(); cikti.name = grup.name;
  grup.traverse(n => {
    if (!n.isMesh) { if (n.isLight || n.isSprite || n.isInstancedMesh) cikti.attach(n.clone()); return; }
    let g = n.geometry.clone().applyMatrix4(n.matrixWorld); if (g.index) g = g.toNonIndexed();
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const a = n.material.uuid + n.castShadow + n.receiveShadow; if (!kova.has(a)) kova.set(a, { m: n.material, c: n.castShadow, r: n.receiveShadow, g: [] }); kova.get(a).g.push(g);
  });
  for (const { m, c, r, g } of kova.values()) { const n = new THREE.Mesh(mergeGeometries(g), m); n.castShadow = c; n.receiveShadow = r; cikti.add(n); }
  return cikti;
}
