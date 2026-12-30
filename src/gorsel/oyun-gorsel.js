// Oyun parçaları: misketler, top, takım halkaları, nişan çizgisi, askılar, şaşırtmacalar, parçacıklar
import * as THREE from 'three';
import { mal, kutu, silindir, sabitle, doku } from './ortak.js';
import { NOKTA, ASKILAR } from '../sim/harita.js';
import { TOP_R, takim, sutYolu } from '../oyunlar/mac.js';
import { GIRIS } from '../oyunlar/hoca-geliyor.js'; import { hocaGorselKur } from './hoca-geliyor.js';
import { gucHizi, SURTUNME, CIZGI } from '../oyunlar/misket.js';
import { takkeYap, yelekYap, terlikYap } from './karakter/esya.js';

export const TAKIM_RENK = [0x2f86e0, 0xf08a24];
const MISKET_RENK = [[0xe8f4ff, 0x2b6cb0], [0xfff3d6, 0xd8432f], [0xe6ffe9, 0x2a9d4f], [0xffffff, 0xf4a21d], [0xf1e6ff, 0x7b4fc9], [0x9aa4ad, 0x5b6670]];
const misketMal = MISKET_RENK.map(([a, b], i) => new THREE.MeshPhysicalMaterial({ roughness: .08, metalness: i === 5 ? .9 : 0, clearcoat: 1, map: doku(64, 32, (x, g, y) => { x.fillStyle = '#' + a.toString(16).padStart(6, '0'); x.fillRect(0, 0, g, y); x.strokeStyle = '#' + b.toString(16).padStart(6, '0'); x.lineWidth = 7; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(k * 22, 0); x.bezierCurveTo(k * 22 + 18, 10, k * 22 - 8, 22, k * 22 + 12, 32); x.stroke(); } }) }));
export function oyunGorselKur(sahne, eller) {
  const g = new THREE.Group(), hg = hocaGorselKur(sahne); sahne.add(g);
  const kure = new THREE.SphereGeometry(1, 18, 14), misketler = new Map();
  const topMesh = new THREE.Mesh(new THREE.SphereGeometry(TOP_R, 20, 14), new THREE.MeshStandardMaterial({ roughness: .4, map: doku(128, 64, (x, w, h) => { x.fillStyle = '#fafafa'; x.fillRect(0, 0, w, h); x.fillStyle = '#d3312b'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 16, 0); x.lineTo(i * 32 + 24, h); x.lineTo(i * 32 + 8, h); x.fill(); } }) })); topMesh.castShadow = true; g.add(topMesh);
  const golge = new THREE.Mesh(new THREE.CircleGeometry(.16, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35, depthWrite: false })); g.add(golge);
  const halka = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.RingGeometry(.3, .38, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: TAKIM_RENK[takim(i)], transparent: true, opacity: .8, depthWrite: false })); m.position.y = .015; g.add(m); return m; });
  const kaleler = [0, 1].map(t => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.22, NOKTA.saha.kaleYari * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: TAKIM_RENK[1 - t], transparent: true, opacity: .55, depthWrite: false })); m.position.set(NOKTA.saha.x + (t ? -1 : 1) * NOKTA.saha.yariBoy, .012, NOKTA.saha.z); g.add(m);
    for (const y of [-1, 1]) { const c = new THREE.Group(), r = TAKIM_RENK[1 - t]; c.add(kutu(mal(r), 0, .27, 0, .3, .5, .4), kutu(mal(0xf6f3e6), .16, .2, 0, .06, .22, .28), kutu(mal(0x3a3a3a), 0, .54, 0, .06, .05, .14)); c.position.set((t ? -1 : 1) * .3, 0, y * (NOKTA.saha.kaleYari + .32)); c.rotation.set(0, y * .3, .06); m.add(c); } return m; });
  const nisan = new THREE.Mesh(new THREE.PlaneGeometry(.045, 1).rotateX(-Math.PI / 2).translate(0, 0, .5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false })); nisan.position.y = .02; g.add(nisan);
  const cizgi = new THREE.Mesh(new THREE.PlaneGeometry(CIZGI.x1 - CIZGI.x + .5, .035).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff6dd, transparent: true, opacity: .9, depthWrite: false })); cizgi.position.set((CIZGI.x + CIZGI.x1) / 2, .013, CIZGI.z); g.add(cizgi);
  const inis = new THREE.Mesh(new THREE.RingGeometry(.2, .26, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd45c, transparent: true, opacity: .8, depthWrite: false })); inis.position.y = .016; g.add(inis);
  const IZ = 14, iz = Array.from({ length: IZ }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(TOP_R, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2 * (1 - i / IZ), depthWrite: false })); m.visible = false; g.add(m); return m; }), izP = [];
  const YOL = 11, yol = Array.from({ length: YOL }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.085 - i * .003, 10, 8), new THREE.MeshBasicMaterial({ color: 0x1668ff, transparent: true, opacity: .95 - i * .075, depthWrite: false })); m.visible = false; g.add(m); return m; });
  // elde duranlar: nişandaki baş misket ve meybuz
  const elM = new THREE.Mesh(kure, misketMal[0]), my = new THREE.Group(), myS = { kim: -1, sn: 0 }; elM.castShadow = true; g.add(elM); const buz = new THREE.Mesh(new THREE.CapsuleGeometry(.022, .1, 4, 10), new THREE.MeshPhysicalMaterial({ color: 0xff4f6d, roughness: .15, transparent: true, opacity: .85, clearcoat: 1 })); buz.position.y = .06; my.add(buz); my.visible = false; g.add(my); const vE = new THREE.Vector3(), vP = new THREE.Vector3();
  const el = (i, ad) => eller?.[i]?.[ad];
  // oyun yerlerini gösteren zıplayan tebeşir oku
  const ok = Object.entries({ misket: NOKTA.misket, mac: NOKTA.saha, saklambac: NOKTA.sobe, hoca: GIRIS }).map(([ad, p]) => { const o = new THREE.Mesh(new THREE.ConeGeometry(.2, .42, 4).rotateX(Math.PI), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffb300, emissiveIntensity: .5, roughness: .6 })); o.position.set(p.x, 2, p.z + (ad === 'saklambac' ? .5 : 0)); o.userData.ad = ad; g.add(o); return o; });
  // askılar
  const askilar = ASKILAR.map((a, i) => { const s = new THREE.Group(), o = mal(0x7a5230); s.add(silindir(o, 0, .75, 0, .03, .035, 1.5, 8), silindir(o, 0, .02, 0, .22, .24, .04, 12), kutu(o, 0, 1.42, 0, .62, .05, .05)); const k = new THREE.Group(); k.add(sabitle(s)); k.position.set(a.x, 0, a.z); k.rotation.y = i === 2 ? Math.PI / 2 : i === 3 ? Math.PI / 2 : 0; g.add(k); return { k, imza: '', esya: null }; });
  const esyaYap = (p, id) => (p === 'takke' ? takkeYap : p === 'yelek' ? yelekYap : terlikYap)(id);
  const saskinlar = new Map();
  // parçacık
  const N = 90, pg = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.05), new THREE.MeshBasicMaterial(), N), pz = Array.from({ length: N }, () => ({ s: 0 })), nes = new THREE.Object3D(); pg.frustumCulled = false; g.add(pg); let pi = 0;
  function patlat(x, y, z, renkler, adet = 14, hiz = 2.4) { for (let i = 0; i < adet; i++) { const p = pz[pi], a = Math.random() * 6.28, h = Math.random(); Object.assign(p, { x, y, z, vx: Math.sin(a) * hiz * h, vz: Math.cos(a) * hiz * h, vy: hiz * (.5 + Math.random() * .8), s: .6 + Math.random() * .6 }); pg.setColorAt(pi, new THREE.Color(renkler[i % renkler.length])); pi = (pi + 1) % N; } if (pg.instanceColor) pg.instanceColor.needsUpdate = true; }
  function guncelle(dt, w, ben, kamera, girdi) {
    hg.guncelle(dt, w, ben);
    const o = w.oyun, mk = o?.ad === 'misket' ? o : null, mc = o?.ad === 'mac' ? o : null, sk = o?.ad === 'saklambac' ? o : null;
    const canli = new Set(); if (mk) for (const m of [...mk.misketler, ...(mk.bas ? [mk.bas] : []), ...(mk.cizgiToplar || [])]) { canli.add(m); let n = misketler.get(m); if (!n) { n = new THREE.Mesh(kure, misketMal[(m.basMisket ? m.desen + 1 : m.desen) % 6]); n.scale.setScalar(m.r); n.castShadow = true; g.add(n); misketler.set(m, n); } const dx = m.x - n.position.x, dz = m.z - n.position.z, u = Math.hypot(dx, dz); if (u > 1e-5 && u < .5) n.rotateOnWorldAxis(new THREE.Vector3(dz / u, 0, -dx / u), u / m.r); n.position.set(m.x, m.r + (m.y || 0), m.z); }
    const nk = mk && (mk.faz === 'nisan' && !mk.bas) ? mk.sira : -1, ek = nk >= 0 && el(nk, 'elR'); elM.visible = !!ek; if (ek) { ek.getWorldPosition(vE); el(nk, 'onkolR').getWorldPosition(vP); vP.subVectors(vE, vP).normalize(); elM.position.copy(vE).addScaledVector(vP, .055); elM.position.y += .012; elM.scale.setScalar(.02); elM.material = misketMal[(nk + 1) % 6]; }
    if (myS.sn > 0) { myS.sn -= dt; const b = el(myS.kim, 'elR'); my.visible = !!b && myS.sn > 0 && !w.oyun; if (b) { b.getWorldPosition(my.position); my.position.y += .01; my.rotation.z = .25; buz.scale.y = Math.max(.25, myS.sn / 25); } } else my.visible = false;
    cizgi.visible = !!mk && mk.faz === 'cizgi'; if (mk?.faz === 'cizgi') misketler.forEach((n, m) => { if (!m.basMisket) n.visible = false; }); else misketler.forEach(n => { n.visible = true; });
    for (const [m, n] of misketler) if (!canli.has(m)) { g.remove(n); misketler.delete(m); }
    nisan.visible = !!mk && mk.faz === 'nisan' && mk.sira === ben; if (nisan.visible) { const c = mk.cocuklar[ben]; nisan.position.x = c.x + Math.sin(mk.nisan) * .45; nisan.position.z = c.z + Math.cos(mk.nisan) * .45; nisan.rotation.y = mk.nisan; nisan.scale.z = mk.hava ? .5 : .95; nisan.material.color.setHSL(.33 - .33 * (mk.basili ? mk.guc : 0), .9, .6); }
    topMesh.visible = golge.visible = !!mc && mc.top.y > -1; if (mc && mc.top.y > -1) { const t = mc.top; const v = Math.hypot(t.vx, t.vz); topMesh.position.set(t.x, t.y, t.z); if (v > .05) topMesh.rotateOnWorldAxis(new THREE.Vector3(t.vz / v, 0, -t.vx / v), v * dt / TOP_R); golge.position.set(t.x, .014, t.z); golge.scale.setScalar(1 / (1 + t.y * .5));
      const sn = t.y > .5 ? (t.vy + Math.sqrt(Math.max(0, t.vy * t.vy + 16.8 * (t.y - TOP_R)))) / 8.4 : 0; inis.visible = sn > .15; if (inis.visible) { inis.position.x = t.x + t.vx * sn * .93; inis.position.z = t.z + t.vz * sn * .93; }
      izP.unshift([t.x, t.y, t.z, Math.hypot(t.vx, t.vz) > 9.5]); izP.length = Math.min(izP.length, IZ); iz.forEach((m, i) => { const p = izP[i]; m.visible = !!p && p[3]; if (p) { m.position.set(p[0], p[1], p[2]); m.scale.setScalar(1 - i / IZ * .7); } }); } else { inis.visible = false; iz.forEach(m => { m.visible = false; }); }
    const yl = mc && girdi ? sutYolu(mc, ben, girdi) : []; yol.forEach((m, i) => { m.visible = !!yl[i]; if (yl[i]) m.position.set(...yl[i]); });
    halka.forEach((h, i) => { h.visible = !!mc; if (mc) { const c = mc.cocuklar[i]; h.position.x = c.x; h.position.z = c.z; h.scale.setScalar(i === ben ? 1.25 : 1); } }); kaleler.forEach(k => { k.visible = !!mc; });
    ok.forEach(k => { k.visible = w.mod === 'serbest' || (!!sk && k.userData.ad === 'saklambac' && (sk.sobeAcik || sk.ebe === ben)); k.position.y = (k.userData.ad === 'saklambac' ? 2.1 : 1.9) + Math.sin(w.sure * 3) * .12; k.rotation.y = w.sure * 1.4; const u = kamera ? kamera.distanceTo(k.position) : 9; k.visible &&= u > 3.2; k.scale.setScalar(Math.min(1, u / 7)); });
    askilar.forEach((a, i) => { const q = sk?.aski[i].kilik ?? { takke: 4 + i, yelek: 5 + i, terlik: (i * 3 + 6) % 10 }, imza = `${q.takke},${q.yelek},${q.terlik}`; if (imza !== a.imza) { a.imza = imza; if (a.esya) a.k.remove(a.esya); const e = new THREE.Group(); if (q.takke >= 0) { const t = esyaYap('takke', q.takke); t.position.set(-.24, 1.44, 0); e.add(t); } if (q.yelek >= 0) { const t = esyaYap('yelek', q.yelek); t.position.set(.12, 1.38, .05); e.add(t); } if (q.terlik >= 0) { const t = esyaYap('terlik', q.terlik); t.position.set(0, .04, .2); e.add(t); } a.esya = e; a.k.add(e); } });
    const c2 = new Set(sk?.saskin ?? []); for (const s of c2) if (!saskinlar.has(s)) { const n = esyaYap(s.parca, s.sahip); n.position.set(s.x, s.parca === 'takke' ? .02 : 0, s.z); n.rotation.y = s.yon; g.add(n); saskinlar.set(s, n); } for (const [s, n] of saskinlar) if (!c2.has(s)) { g.remove(n); saskinlar.delete(s); }
    pz.forEach((p, i) => { if (p.s > 0) { p.s -= dt; p.vy -= 6 * dt; p.x += p.vx * dt; p.y = Math.max(.03, p.y + p.vy * dt); p.z += p.vz * dt; nes.position.set(p.x, p.y, p.z); nes.rotation.set(p.s * 9, p.s * 7, 0); nes.scale.setScalar(Math.min(1, p.s * 2.5)); } else nes.scale.setScalar(0); nes.updateMatrix(); pg.setMatrixAt(i, nes.matrix); }); pg.instanceMatrix.needsUpdate = true;
  }
  /** Gizli parçaları bir kez derletir: oyun açılırken takılmasın */
  const isit = f => { const gizli = []; g.parent.traverse(n => { if (!n.visible) { gizli.push(n); n.visible = true; } }); f(); for (const n of gizli) n.visible = false; };
  return { guncelle, patlat, isit, meybuz: kim => { myS.kim = kim; myS.sn = 25; } };
}
