// Avlular: iç avlu, dış avlu ve mahalle. Ölçüler src/sim/harita.js'den. Dışa: avluYap() -> { grup, guncelle(dt, t) }
import * as THREE from 'three';
import { sabitle } from '../ortak.js';
import { engel, malzemeler, rastgeleYap, TAU } from './avlu-ortak.js';
import { icZemin, icSabit, tebesir, kilimYap } from './avlu-ic.js';
import { disZemin, disSabit } from './avlu-dis.js';
import { cevreZemin, cevreSabit, otlar } from './avlu-cevre.js';
import { ruzgar } from './malzeme.js';

/** Akan sular (tek ağ, kayan doku) ve sıçrayan damlalar */
function sular() {
  const M = malzemeler(), g = new THREE.Group(), D = [], rnd = rastgeleYap(6), c = engel('cesme'), akis = [];
  for (let i = 0; i < 8; i++) { const t = (i + 0.5) * TAU / 8; akis.push([Math.sin(t) * 0.925, 0.66, Math.cos(t) * 0.925, 0.12, 0.014]); }
  akis.push([c.x0 + 0.525, 0.88, (c.z0 + c.z1) / 2, 0.42, 0.017]);
  for (const [x, y1, z, y0, r] of akis) {
    const n = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r * 1.25, y1 - y0, 7, 1, true), M.su); n.position.set(x, (y0 + y1) / 2, z); g.add(n);
    const h = new THREE.Mesh(new THREE.RingGeometry(0.012, 0.075, 12).rotateX(-Math.PI / 2), M.su); h.position.set(x, y0 + 0.008, z); g.add(h);
    for (let i = 0; i < 5; i++) D.push({ x, y: y0, z, t: rnd() * TAU, v: 0.15 + rnd() * 0.18, w: 0.6 + rnd() * 0.5, f: rnd() });
  }
  // şadırvan oluğundaki su halkası
  const hl = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.16, 8, 1).rotateX(-Math.PI / 2).rotateY(TAU / 16 * 0), M.yuzey); hl.position.y = 0.118; hl.rotation.y = TAU / 8 * 0.5; g.add(hl);
  const s = sabitle(g); const d = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.008, 0), new THREE.MeshStandardMaterial({ color: 0xe6f6fb, emissive: 0x9fcbd8, emissiveIntensity: 0.4, roughness: 0.2 }), D.length), m = new THREE.Matrix4(); d.frustumCulled = false; s.add(d);
  const guncelle = t => { M.suDoku.offset.y = (t * 1.7) % 1; D.forEach((o, i) => { const a = ((t * 2.6 + o.f) % 1) * o.w * 0.25; m.makeTranslation(o.x + Math.sin(o.t) * o.v * a * 2, Math.max(o.y, o.y + o.w * a - 4.9 * a * a), o.z + Math.cos(o.t) * o.v * a * 2); d.setMatrixAt(i, m); }); d.instanceMatrix.needsUpdate = true; };
  guncelle(0); return { n: s, guncelle };
}

export function avluYap() {
  const grup = new THREE.Group(); grup.name = 'avlu';
  const yakin = new THREE.Group(), uzak = new THREE.Group(); yakin.name = 'avlu-sabit'; uzak.name = 'mahalle';
  icSabit(yakin); const { tac, cali } = disSabit(yakin), agac = cevreSabit(uzak); uzak.traverse(n => { n.castShadow = n.receiveShadow = false; });
  // avuç içi kadar şeylerin gölgesi seçilmez, gölge geçişinde boşuna çizilmesin
  yakin.traverse(n => { if (n.isMesh) { n.geometry.computeBoundingSphere(); if (n.geometry.boundingSphere.radius < 0.17) n.castShadow = false; } });
  const kilim = kilimYap(), su = sular();
  grup.add(sabitle(yakin), sabitle(uzak), agac, cali, ...tac, icZemin(), disZemin(), cevreZemin(), tebesir(), kilim.n, su.n, ...otlar());
  grup.userData.pisir = true;
  return {
    grup,
    guncelle(dt, t) {
      kilim.guncelle(t); su.guncelle(t); ruzgar.value = t;
      tac.forEach((n, i) => { n.rotation.x = 0.011 * Math.sin(t * 0.8 + i * 1.7); n.rotation.z = 0.013 * Math.sin(t * 0.63 + i * 2.3); n.rotation.y = 0.012 * Math.sin(t * 0.45 + i); });
    },
  };
}
