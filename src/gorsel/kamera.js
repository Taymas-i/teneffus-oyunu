import * as THREE from 'three';
import { isin } from '../sim/hareket.js';
/** Karakterin arkasından bakan, duvara girmeyen kamera */
export function kameraKur() {
  const k = new THREE.PerspectiveCamera(58, 1, 0.08, 260), hedef = new THREE.Vector3(), kay = new THREE.Vector3(), d = { k, uzak: 3.6, yuk: 1.35, sars: 0, omuz: 0 }; let ilk = true, u = 3.6, sk = 0;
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
    // alçak duvar dipteyse kamera onun arkasına geçmez, üstünde durur
    const ta = isin(hedef.x, hedef.z, hedef.x + yx * ist, hedef.z + yz * ist, 1, 0.1) * ist, al = ta < 1.6 ? Math.min(hu, ta + .3) : hu;
    if (hu < u || ilk) u = ilk ? al : hu; u += (al - u) * (1 - Math.exp(-dt * (al < u ? 9 : 4))); 
    // duvara sıkışınca kamera yükselir ve yukarıdan bakar, oyuncu kadrajda kalır
    const s0 = Math.min(1, Math.max(0, (1.9 - u) / 1.3)); sk += (s0 - sk) * (ilk ? 1 : 1 - Math.exp(-dt * 7)); const kal = sk * sk * (3 - 2 * sk); ilk = false;
    k.position.set(hedef.x + yx * u, Math.max(0.25, hedef.y + yy * u + kal * 1.02), hedef.z + yz * u);
    const p = k.position; if (Math.hypot(p.x, p.z) < 3.5) p.y = Math.min(p.y, 2); /* şadırvan saçağının altı */ else if (p.z < -9.8) p.y = Math.min(p.y, 5.4); else if (p.z < -6.4 || (p.z < 7 && Math.abs(p.x) > 6.3)) p.y = Math.min(p.y, 2.45);
    const on = 2.4 - kal * 1.62, ky = 1 - kal; k.lookAt(hedef.x + kay.x * ky + Math.sin(yaw) * on, hedef.y + 0.12 - Math.sin(pitch) * 2.0 * ky - kal * .3, hedef.z + kay.z * ky + Math.cos(yaw) * on);
    if (d.sars > 0) { d.sars = Math.max(0, d.sars - dt * 2); k.position.x += (Math.random() - .5) * d.sars * .12; k.position.y += (Math.random() - .5) * d.sars * .12; }
    d.yakin = Math.hypot(p.x - c.x, p.y - (1.2 - alcak * 1.4 + (c.y || 0)), p.z - c.z) < 0.62;
  };
  return d;
}
