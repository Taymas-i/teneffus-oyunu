// Yüz ifadesi: göz kırpma, bakış, ağız ve kaş. Hedefler (morph) baş yüzeyinde çevrimdışı hesaplandı.
import * as THREE from 'three';
import { basaTasi, karis, onbellek, parca, parcaGeo, sinirla, yumusak, yuzMal } from './model.js';

export class Yuz {
  constructor(ad, anahtar, renk, R, bas, tohum = 0, huy = {}) {
    const p = parca(ad); this.ad = Object.keys(p.morf); this.no = Object.fromEntries(this.ad.map((a, i) => [a, i]));
    const geo = onbellek('yuz:' + anahtar, () => { const g = basaTasi(parcaGeo([p], renk, true), R); g.morphAttributes.position = this.ad.map(a => new THREE.BufferAttribute(p.morf[a], 3)); g.morphTargetsRelative = true; huy.buk?.(g, g.morphAttributes.position); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .15, .05), .35); return g; });
    this.mesh = new THREE.Mesh(geo, yuzMal()); this.mesh.receiveShadow = true; bas.add(this.mesh); this.m = this.mesh.morphTargetInfluences; this.d = new Float32Array(this.ad.length); this.t = tohum * 1.7; this.kirp = 1 + tohum * .53 % 2.5; this.huy = huy; this.gz = [0, 0]; this.gt = 1;
  }
  guncelle(dt, c, poz, oyn) {
    this.t += dt; const t = this.t, h = { yari: 0, kapa: 0, mutlu: 0, bakX: 0, bakY: 0, kasKalk: 0, kasCat: 0, kasUz: 0, konus: 0, gul: this.huy.gul ?? .12, uzgun: 0, oh: 0 }, an = c.anim?.ad, kk = sinirla(c.kikir || 0, 0, 1); let kapak = 0;
    if (poz === 'sevin') Object.assign(h, { gul: 1, mutlu: .95, kasKalk: .8 }); else if (poz === 'uzul') Object.assign(h, { gul: 0, uzgun: 1, kasUz: 1, bakY: -.35 }), kapak = .1; else if (poz === 'nisan') Object.assign(h, { gul: 0, kasCat: .55 }), kapak = .18; else if (poz === 'say') Object.assign(h, { gul: .5 }), kapak = 1; else if (poz === 'el') Object.assign(h, { gul: .85, kasKalk: .6 }); else if (poz === 'kas') Object.assign(h, { gul: 0, uzgun: .25, kasCat: .15, kasKalk: .7 }), kapak = .12;
    else if (oyn && oyn.K > .4) Object.assign(h, c.yorgun ? { gul: 0, oh: .55, kasUz: .7 } : { gul: .5, kasKalk: .2 }); else if (c.yorgun) Object.assign(h, { gul: 0, oh: .5, kasUz: .7 });
    if (an === 'sut' || an === 'mudahale' || an === 'pas') Object.assign(h, { gul: 0, kasCat: .8, uzgun: .1 }); else if (an === 'kay' || an === 'uzan') Object.assign(h, { gul: 0, oh: .5, kasCat: .5 }), kapak = .15; else if (an === 'tokezle') Object.assign(h, { gul: 0, oh: 1, kasUz: .8, kasKalk: .5 }); else if (an === 'zipla' || an === 'calim') h.gul = .7;
    if (c.konus) { h.konus = Math.max(0, .25 + .75 * Math.sin(t * 13) * Math.sin(t * 5.1 + 1) + .2 * Math.sin(t * 23)); h.gul *= .4; h.oh = Math.max(0, Math.sin(t * 7.3)) * .35; h.kasKalk += .25 * Math.max(0, Math.sin(t * 2.1)); }
    if (kk > 0) { h.mutlu = Math.max(h.mutlu, kk * .95); h.gul = Math.max(h.gul, kk); h.konus = 0; h.uzgun = 0; }
    this.kirp -= dt; if (this.kirp < -.14) this.kirp = 1.5 + (Math.sin(t * 91.7) + 1) * 1.8; if (this.kirp < 0) kapak = Math.max(kapak, 1 - Math.abs(this.kirp + .07) / .07); kapak *= 1 - h.mutlu; h.yari = kapak < .5 ? kapak * 2 : 2 - kapak * 2; h.kapa = kapak < .5 ? 0 : kapak * 2 - 1;
    this.gt -= dt; if (this.gt < 0) { this.gt = .7 + (Math.sin(t * 37.1) + 1) * 1.1; this.gz = [Math.sin(t * 53.3) * .5, Math.sin(t * 71.9) * .25]; } if (oyn) { h.bakX = sinirla(this.gz[0] * (1 - oyn.K) + oyn.bakY * .5, -1, 1); h.bakY += this.gz[1] * (1 - oyn.K) - oyn.bakX * .5; }
    const hizli = 1 - Math.exp(-dt * 30), yavas = 1 - Math.exp(-dt * 11); this.ad.forEach((a, i) => { this.d[i] += (h[a] - this.d[i]) * (a === 'yari' || a === 'kapa' ? 1 : a === 'konus' || a === 'bakX' || a === 'bakY' ? hizli : yavas); this.m[i] = this.d[i]; });
  }
}
