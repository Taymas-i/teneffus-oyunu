import * as THREE from 'three';
import { isin } from '../sim/hareket.js';
/** Karakterin arkasından bakan, duvara girmeyen kamera */
export function kameraKur() {
  const k = new THREE.PerspectiveCamera(58, 1, 0.08, 260), hedef = new THREE.Vector3(), kay = new THREE.Vector3(), d = { k, uzak: 3.6, yuk: 1.35, sars: 0, omuz: 0 }; let ilk = true, u = 3.6;
  d.sifirla = () => { ilk = true; };
  d.guncelle = (dt, c, yaw, pitch, odak) => {
    const y = ilk ? 1 : 1 - Math.exp(-dt * 14), alcak = c.comel || c.poz === 'otur' || c.poz === 'nisan' ? 0.4 : 0;
    hedef.lerp(new THREE.Vector3(c.x - Math.cos(yaw) * d.omuz, d.yuk - alcak + (c.y || 0) * .5, c.z + Math.sin(yaw) * d.omuz), y);
    // odak (top): kadraj oyuncu ile topun arasına kayar
    kay.lerp(new THREE.Vector3(odak ? (odak.x - c.x) * .28 : 0, 0, odak ? (odak.z - c.z) * .28 : 0).clampLength(0, 2.2), ilk ? 1 : 1 - Math.exp(-dt * 3));
    const hiz = Math.hypot(c.vx, c.vz), fov = (d.fov || 58) + Math.max(0, hiz - 3.4) * 3.2; k.fov += (fov - k.fov) * (1 - Math.exp(-dt * 4)); k.updateProjectionMatrix();
    const cp = Math.cos(pitch), yx = -Math.sin(yaw) * cp, yz = -Math.cos(yaw) * cp, yy = Math.sin(pitch), ist = d.uzak;
    // ışını birkaç yükseklikte dene: alçak engelin üstünden bakılabilir
    const t = isin(hedef.x, hedef.z, hedef.x + yx * ist, hedef.z + yz * ist, Math.max(0.6, hedef.y + yy * ist * 0.5 - 0.1), 0.16), hu = Math.max(0.35, ist * t - 0.05);
    u += (hu - u) * (hu < u || ilk ? 1 : 1 - Math.exp(-dt * 4)); ilk = false;
    k.position.set(hedef.x + yx * u, Math.max(0.25, hedef.y + yy * u), hedef.z + yz * u);
    const p = k.position; if (p.z < -9.8) p.y = Math.min(p.y, 5.4); else if (p.z < -6.4 || (p.z < 7 && Math.abs(p.x) > 6.3)) p.y = Math.min(p.y, 2.45);
    k.lookAt(hedef.x + kay.x + Math.sin(yaw) * 2.4, hedef.y + 0.12 - Math.sin(pitch) * 2.0, hedef.z + kay.z + Math.cos(yaw) * 2.4);
    if (d.sars > 0) { d.sars = Math.max(0, d.sars - dt * 2); k.position.x += (Math.random() - .5) * d.sars * .12; k.position.y += (Math.random() - .5) * d.sars * .12; }
    d.yakin = u < 0.85;
  };
  return d;
}
