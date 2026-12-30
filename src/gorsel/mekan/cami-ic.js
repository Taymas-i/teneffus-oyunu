// Cami içi: halı, çini, kubbe içi, mihrap, minber, kürsü, rahleler, avize, ışık.
import * as THREE from 'three';
import { ENGEL, RAHLELER, CAMI_YUKSEK as H, CAMI_KAPI } from '../../sim/harita.js';
import { ruzgar, gurultuDoku } from './malzeme.js';
import { zar, K, S, Y, yatay, kemer, kalip, uvOtur, uvOlcek, uvDunya, yuzey } from './cami-doku.js';

const TAU = Math.PI * 2, e = ad => { const k = ENGEL.find(n => n.ad === ad); return { ...k, x: (k.x0 + k.x1) / 2, z: (k.z0 + k.z1) / 2, gx: k.x1 - k.x0, gz: k.z1 - k.z0 }; };

export function icYap(T, M, { yer, C, MZ, R }) {
  const r = (g, renk, m) => T.r(g, renk, false, m), p = (g, mat, m) => T.ekle(g, mat, false, m);
  const golge = (x, z, a, b) => p(yatay(x - a / 2, x + a / 2, z - b / 2, z + b / 2, .014), M.golge);
  p(yatay(-7, 7, -24, -10.2, .01), M.hali);

  // --- çini kuşağı (yerden 1.5 m) + ahşap çıta
  const kusak = (w, m) => { p(uvOlcek(new THREE.PlaneGeometry(w, 1.5), w / 1.5, 1).translate(0, .75, .015), M.cini, m); r(K(0, 1.53, .02, w, .06, .05), C.turkuaz, m); };
  kusak(14, yer(0, 0, -24)); for (const s of [-1, 1]) { kusak(13.8, yer(s * 7, 0, MZ, -s * TAU / 4)); kusak(5.7, yer(s * 4.15, 0, -10.2, Math.PI)); }

  // --- pandantifler: kareden daireye geçiş, duvarlarda kemer çizgisi
  const kemerY = u => H - 1.75 * (1 - Math.sqrt(Math.max(0, 1 - u * u)));
  const kare = a => { const c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c), Math.abs(s)); return [c * k, s * k]; };
  const gecis = (a, v) => { const [cx, cz] = kare(a), u = Math.min(Math.abs(cx), Math.abs(cz)), y0 = kemerY(u); return [cx * 7 * (1 - v) + Math.cos(a) * R * v, y0 + (H - y0) * Math.sin(v * TAU / 4), MZ + cz * 6.9 * (1 - v) + Math.sin(a) * R * v]; };
  T.ekle(yuzey((u, v) => gecis(u * TAU, v), 96, 6, [0, 2, MZ]), M.sivaIc);
  const serit = (d0, d1, renk, o) => { for (let k = 0; k < 4; k++) r(yuzey((u, v) => { const x = u * 2 - 1, y = kemerY(x) - d0 - (d1 - d0) * v; return [x * (k % 2 ? 6.9 : 7), y, o]; }, 40, 1, [0, 3, 5]), renk, yer(k % 2 ? (k === 1 ? -7 : 7) : 0, 0, k % 2 ? MZ : k ? -10.2 : -24, k * TAU / 4)); };
  serit(.0, .1, 0x1d4f9c, .02); serit(.1, .3, 0xf3dfae, .016); serit(.3, .36, 0xc8402f, .02);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const m = yer(sx * 5.62, 5.02, MZ + sz * 5.52, Math.atan2(-sx, -sz), .5); r(S(0, 0, 0, .72, .72, .06, 28).rotateX(TAU / 4), C.altin, m); p(new THREE.CircleGeometry(.68, 32).translate(0, 0, .035), M.madalyon, m); }

  // --- kasnak içi ve kubbe
  T.r(yuzey((u, v) => [Math.cos(u * TAU) * R, H + v * 1.25, MZ + Math.sin(u * TAU) * R], 48, 1, [0, H + .6, MZ]), C.siva);
  T.ekle(yuzey((u, v) => { const a = v * TAU / 4; return [Math.cos(u * TAU) * Math.cos(a) * R, H + 1.25 + Math.sin(a) * 3.9, MZ + Math.sin(u * TAU) * Math.cos(a) * R]; }, 48, 14, [0, 4, MZ], (_, u, v) => [.5 + Math.cos(u * TAU) * (1 - v) / 2, .5 + Math.sin(u * TAU) * (1 - v) / 2]), M.kubbe);
  const halka = (y, k, renk) => r(new THREE.TorusGeometry(R - .02, k, 5, 48).rotateX(TAU / 4).translate(0, y, MZ), renk); halka(H, .09, C.turkuaz); halka(H + 1.25, .07, C.altin);
  for (let i = 0; i < 16; i++) { const m = yer(0, 0, MZ, (i + .5) / 16 * TAU), a = new THREE.Shape(), b = new THREE.Shape(); kemer(a, 0, .58, H + .28, H + .72, .34); kemer(b, 0, .8, H + .18, H + .72, .46); p(uvOtur(new THREE.ShapeGeometry(a, 5)).rotateY(Math.PI).translate(0, 0, R - .06), M.cam, m); r(new THREE.ShapeGeometry(b, 5).rotateY(Math.PI).translate(0, 0, R - .035), 0xd9b25a, m); }

  // --- mihrap
  { const k = e('mihrap'), s = new THREE.Shape([[-1.3, 0], [1.3, 0], [1.3, 3.7], [-1.3, 3.7]].map(n => new THREE.Vector2(...n))); s.holes.push(kemer(new THREE.Path(), 0, 1.3, .0001, 2.1, .85));
    p(uvDunya(kalip(s, 0, .62), 1 / 1.5), M.cini, yer(0, 0, k.z0));
    const c = new THREE.Shape(); kemer(c, 0, 1.56, 0, 2.1, 1.05); c.holes.push(kemer(new THREE.Path(), 0, 1.3, .0001, 2.1, .85)); r(kalip(c, .6, .68), C.mermer, yer(0, 0, k.z0));
    for (const x of [-1.22, 1.22]) r(K(x, 1.9, k.z0 + .35, .16, 3.8, .7), C.mermer); r(K(0, 3.78, k.z0 + .35, 2.6, .2, .7), C.mermer); r(K(0, 3.92, k.z0 + .36, 2.7, .08, .72), C.altin);
    // niş: yarım silindir + sivri örtü
    r(yuzey((u, v) => { const a = u * Math.PI, y = v * 2.98, d = y < 2.1 ? 1 : Math.sqrt(Math.max(0, 1 - ((y - 2.1) / .9) ** 2)); return [Math.cos(a) * .67 * d, y, k.z0 + .62 - Math.sin(a) * .58 * d]; }, 14, 20, [0, 1.2, k.z0 + 2]), 0x2f9c9a);
    for (let i = 0; i < 3; i++) r(yuzey((u, v) => { const a = u * Math.PI; return [Math.cos(a) * .655, .5 + i * .72 + v * .07, k.z0 + .62 - Math.sin(a) * .565]; }, 14, 1, [0, 1, k.z0 + 2]), i % 2 ? 0xffffff : C.altin);
    r(new THREE.CylinderGeometry(.66, .66, .012, 20, 1, false, TAU / 4, Math.PI).translate(0, .016, k.z0 + .62), C.mermer);
    const t = new THREE.Shape(); t.moveTo(-1.1, 0); t.quadraticCurveTo(-.7, .06, -.55, .26); t.quadraticCurveTo(-.3, .3, 0, .62); t.quadraticCurveTo(.3, .3, .55, .26); t.quadraticCurveTo(.7, .06, 1.1, 0); r(kalip(t, .3, .42), C.mermer, yer(0, 3.96, k.z0));
    p(new THREE.CircleGeometry(.17, 20).translate(0, 4.17, k.z0 + .43), M.madalyon);
    for (const x of [-1.62, 1.62]) { r(S(x, .12, -23.6, .16, .2, .24, 12), C.altin); r(S(x, .85, -23.6, .07, .08, 1.25, 10), 0xfff8e6); r(S(x, 1.5, -23.6, .012, .03, .08, 6), C.altin); } // şamdanlar
  }

  // --- minber: girişi +Z'de, basamaklar kıbleye çıkar
  { const k = e('minber'), n = 9, yk = 2.0, z0 = k.z1 - .12, z1 = -23.05, ad = (z0 - z1) / n;
    for (let i = 0; i < n; i++) r(K(k.x, (i + 1) * yk / n / 2, z0 - ad * (i + .5), k.gx - .16, (i + 1) * yk / n, ad), i % 2 ? 0xb87a40 : C.ahsap);
    for (let i = 0; i < n; i++) r(K(k.x, (i + 1) * yk / n + .008, z0 - ad * (i + .5), .7, .014, ad + .01), 0x2f7d55);
    r(K(k.x, yk / 2, (z1 + k.z0) / 2, k.gx - .16, yk, z1 - k.z0), C.ahsap);
    for (const x of [k.x0, k.x1 - .08]) { // yan aynalar: kündekâri
      const s = new THREE.Shape([[-z0, 0], [-z0, .7], [-z1, yk + .75], [-k.z0, yk + .75], [-k.z0, 0]].map(v => new THREE.Vector2(...v))); p(uvOlcek(kalip(s, 0, .08), .9), M.ahsap, new THREE.Matrix4().makeRotationY(TAU / 4).setPosition(x, 0, 0));
      const uz = Math.hypot(z0 - z1, yk + .05), a = Math.atan2(yk + .05, z0 - z1); r(K(0, 0, 0, .14, .1, uz + .05), C.koyu, yer(x + .04, (yk + 1.45) / 2, (z0 + z1) / 2, 0, a)); r(K(x + .04, yk + .75, (z1 + k.z0) / 2, .14, .1, z1 - k.z0), C.koyu); r(K(x + .04, .08, (z0 + k.z0) / 2, .14, .16, z0 - k.z0), C.koyu);
      for (const z of [z1 - .02, k.z0 + .08]) r(K(x + .04, yk + .95, z, .11, 1.9, .11), C.koyu);
      r(K(x + .04, 1.25, k.z1 - .08, .13, 2.5, .14), C.koyu);
    }
    r(K(k.x, 2.55, k.z1 - .08, k.gx + .06, .14, .2), C.koyu); r(K(k.x, 2.36, k.z1 - .08, k.gx - .1, .26, .06), C.acik); r(new THREE.CylinderGeometry(.02, .5, .42, 3).rotateY(0).scale(1.2, 1, .16).translate(k.x, 2.82, k.z1 - .08), C.acik); r(new THREE.SphereGeometry(.07, 8, 6).translate(k.x, 3.06, k.z1 - .08), C.altin);
    const kz = (z1 + k.z0) / 2 + .02; r(K(k.x, 3.92, kz, 1.44, .12, .98), C.koyu); r(K(k.x, 3.78, kz, 1.36, .16, .9), C.acik);
    r(new THREE.CylinderGeometry(.42, .72, .3, 8).scale(1, 1, .68).translate(k.x, 4.13, kz), 0x2f7d55); r(new THREE.CylinderGeometry(.02, .42, 1.1, 8).scale(1, 1, .68).translate(k.x, 4.83, kz), 0x2f7d55); r(new THREE.SphereGeometry(.07, 8, 6).translate(k.x, 5.38, kz), C.altin); golge(k.x, k.z, 2.4, 4.8);
  }

  // --- kürsü
  { const k = e('kursu'); p(uvDunya(K(k.x, .5, k.z, k.gx - .1, 1, k.gz - .1), .8), M.ahsap); r(K(k.x, .06, k.z, k.gx, .12, k.gz), C.koyu); r(K(k.x, 1.02, k.z, k.gx, .07, k.gz), C.koyu); r(K(k.x, 1.1, k.z, k.gx - .25, .1, k.gz - .25), 0x2f7d55);
    for (const x of [k.x0 + .05, k.x1 - .05]) { r(K(x, 1.55, k.z, .07, .07, k.gz), C.koyu); for (let i = 0; i < 5; i++) r(S(x, 1.29, k.z0 + .1 + i * .25, .022, .022, .5, 6), C.acik); }
    r(K(k.x, 1.55, k.z0 + .05, k.gx, .07, .07), C.koyu); for (let i = 1; i < 5; i++) r(S(k.x0 + .05 + i * .22, 1.29, k.z0 + .05, .022, .022, .5, 6), C.acik); golge(k.x, k.z, 2, 2);
  }

  // --- yazı tahtası (yalnızca çizim)
  { const k = e('tahta'); r(K(k.x, 1.25, k.z, k.gx, 1.3, .06), C.ahsap); p(new THREE.PlaneGeometry(k.gx - .14, 1.16).translate(k.x, 1.25, k.z + .035), M.tahta); r(K(k.x, .62, k.z + .07, k.gx - .2, .03, .09), C.acik);
    for (const x of [k.x0 + .12, k.x1 - .12]) { r(K(x, .31, k.z, .07, .62, .07), C.ahsap); r(K(x, .03, k.z, .08, .06, .5), C.ahsap); }
    [0xffffff, 0xffb3c1, 0xffe27a].forEach((c, i) => r(K(k.x - .4 + i * .13, .645, k.z + .08, .08, .018, .018), c)); r(K(k.x + .45, .66, k.z + .08, .16, .05, .07), 0x4b5fc4); golge(k.x, k.z, 2.1, .7);
  }

  // --- rahle, minder, kapalı kitap
  const kitap = [0x2f7d55, 0xb8322f, 0x24509a, 0x7b4fc9, 0xd98a1f, 0x1f8f8b, 0x9b2f5c, 0x3b4a8c], minder = [0xf2b33d, 0x3aa6a0, 0xe5637c, 0x5f86d6, 0x7cb860, 0xee8143, 0x9a72d0, 0xf3e2b8];
  const yan = new THREE.Shape(); yan.moveTo(-.33, 0); yan.lineTo(-.33, .5); yan.lineTo(.33, .5); yan.lineTo(.33, 0); yan.lineTo(.2, 0); yan.quadraticCurveTo(.16, .16, 0, .19); yan.quadraticCurveTo(-.16, .16, -.2, 0); yan.closePath();
  const mind = [[0, 0], [.27, 0], [.31, .035], [.31, .07], [.27, .105], [.14, .12], [0, .105]].map(v => new THREE.Vector2(...v));
  RAHLELER.forEach(({ x, z }, i) => {
    for (const s of [-1, 1]) r(kalip(yan, -.014, .014, 5).translate(s * .001, 0, s * .0005), s > 0 ? C.acik : 0xb87a40, yer(x, .005, z - s * .125, 0, s * .52));
    r(K(x, .435, z, .32, .055, .23), kitap[i]); r(K(x + .008, .435, z + .006, .312, .038, .226), 0xfaf1d8); r(K(x, .464, z, .2, .006, .13), C.altin); r(K(x, .4655, z, .17, .006, .1), kitap[i]);
    r(new THREE.LatheGeometry(mind, 20).translate(x, .012, z + .6), minder[i]); r(new THREE.TorusGeometry(.305, .014, 4, 20).rotateX(TAU / 4).translate(x, .064, z + .6), 0xfff4dc); r(S(x, .122, z + .6, .03, .04, .014, 8), 0xfff4dc); golge(x, z, 1, .75); golge(x, z + .6, .92, .92);
  });

  // --- kitap dolapları (duvara gömük sayılır, 26 cm)
  { const z = zar(11); for (const zz of [-20.15, -13.95]) { const x = -6.87, h = 1.75; r(K(x - .11, h / 2, zz, .03, h, 1.5), 0x6f4520); for (const s of [-1, 1]) r(K(x, h / 2, zz + s * .73, .26, h, .05), C.ahsap); r(K(x, h + .03, zz, .32, .07, 1.6), C.koyu); r(K(x, .3, zz, .24, .6, 1.42), C.ahsap); for (const s of [-1, 1]) p(new THREE.PlaneGeometry(.62, .5).rotateY(TAU / 4).translate(x + .125, .31, zz + s * .345), M.ahsap);
      for (let i = 0; i < 3; i++) { r(K(x, .62 + i * .37, zz, .25, .035, 1.42), C.acik); for (let a = -.66; a < .6;) { const g = .04 + z() * .035, b = .2 + z() * .09; if (z() < .9) { r(K(x - .01, .64 + i * .37 + b / 2, zz + a + g / 2, .17, b, g - .006), kitap[Math.floor(z() * 8)]); r(K(x + .077, .64 + i * .37 + b * .78, zz + a + g / 2, .004, .018, g - .006), C.altin); } a += g; } }
      golge(x + .1, zz, .9, 2.1); } }

  // --- kapı kanatları: içeri açılmış, duvara yaslı
  for (const s of [-1, 1]) { const x = s * (CAMI_KAPI + .66), z = -10.29; r(K(x, 1.3, z, 1.26, 2.6, .07), C.acik); for (const [y, h] of [[.55, .8], [1.75, 1.35]]) p(uvOlcek(new THREE.PlaneGeometry(1, h), 1, h).rotateY(Math.PI).translate(x, y, z - .038), M.ahsap); r(new THREE.TorusGeometry(.07, .015, 5, 12).translate(x + s * .5, 1.12, z - .06), C.altin); for (const y of [.4, 2.2]) r(K(s * (CAMI_KAPI + .05), y, z - .02, .1, .16, .1), C.koyu); }
  for (const x of [-4.1, 4.1]) { r(S(x, 2.75, -10.22, .62, .62, .05, 28).rotateX(0).applyMatrix4(new THREE.Matrix4()), C.altin).geometry.translate(-x, -2.75, 10.22).rotateX(TAU / 4).translate(x, 2.75, -10.22); p(new THREE.CircleGeometry(.58, 32).rotateY(Math.PI).translate(x, 2.75, -10.25), M.madalyon); }

  // --- duvar saati (rakamsız), kapının üstünde
  const sy = 3.62, sz = -10.24, disk = (rr, z, renk, h = .06) => r(new THREE.CylinderGeometry(rr, rr, h, 28).rotateX(TAU / 4).translate(0, sy, z), renk);
  disk(.4, sz, C.ahsap); disk(.33, sz - .02, 0xfffaf0); for (let i = 0; i < 12; i++) r(K(0, .275, 0, i % 3 ? .018 : .032, i % 3 ? .045 : .07, .01), 0x3a2c22, yer(0, sy, sz - .055, 0, 0, i / 12 * TAU));
  r(K(0, .08, 0, .034, .2, .012), 0x2b2320, yer(0, sy, sz - .06, 0, 0, -TAU * .155)); r(K(0, .11, 0, .022, .27, .012), 0x2b2320, yer(0, sy, sz - .068, 0, 0, TAU * .167)); // 10'u 10 geçe

  // --- halka avize
  { const az = MZ, y = 3.75; for (const [rr, yy, n] of [[1.9, y, 16], [1.15, y + .42, 10]]) { r(new THREE.TorusGeometry(rr, .035, 6, 40).rotateX(TAU / 4).translate(0, yy, az), C.altin); r(new THREE.TorusGeometry(rr - .1, .014, 4, 40).rotateX(TAU / 4).translate(0, yy, az), C.altin);
      for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.cos(a) * rr, z = az + Math.sin(a) * rr; p(new THREE.SphereGeometry(.085, 9, 7).scale(1, 1.25, 1).translate(x, yy + .15, z), M.lamba); r(S(x, yy + .03, z, .07, .035, .06, 8), C.altin); } 
      for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * TAU, dy = 6.4 - yy, m = new THREE.Matrix4().makeRotationZ(Math.atan2(rr, dy)); m.premultiply(new THREE.Matrix4().makeRotationY(-a)).setPosition(Math.cos(a) * rr / 2, yy + dy / 2, az + Math.sin(a) * rr / 2); r(S(0, 0, 0, .009, .009, Math.hypot(rr, dy), 4), 0x6b5426, m); } }
    r(S(0, 8.75, az, .014, .014, 4.75, 5), 0x6b5426); r(new THREE.SphereGeometry(.13, 10, 8).translate(0, 6.4, az), C.altin);
  }

  // --- renkli cam lekeleri ve ışık hüzmeleri: +X pencerelerinden, içeriye uzansın diye güneşten biraz yatık
  const GX = .92, GZ = .44, hp = [], hu = [], PZ = [-4.6, -1.5, 1.6, 4.7];
  for (const v of PZ) {
    const f = (y, d) => [7 - y * GX, .02, MZ + v + d * .72 - y * GZ]; p(yuzey((a, b) => f(1.7 + b * 2.9, a * 2 - 1), 1, 1, [0, 5, MZ], (_, a, b) => [a, b]), M.leke);
    // hüzme: camdan yere inen, birbirini kesen yumuşak perdeler
    const uc = (y, d) => { const a = [7, y, MZ + v + d]; return [a, [7 - y * GX, 0, a[2] - y * GZ]]; };
    for (let i = 0; i < 5; i++) { const t = (i + .5) / 5; for (const [A, B] of [[uc(1.9 + 2 * t, -.7), uc(1.9 + 2 * t, .7)], [uc(1.9, -.7 + 1.4 * t), uc(4, -.7 + 1.4 * t)]]) { const [a0, a1] = A, [b0, b1] = B; hp.push(...a0, ...a1, ...b1, ...a0, ...b1, ...b0); hu.push(0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0); } }
  }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); hg.setAttribute('uv', new THREE.Float32BufferAttribute(hu, 2));
  const huzme = new THREE.Mesh(hg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: ruzgar, g: gurultuDoku }, vertexShader: 'varying vec2 u; varying vec3 w; varying float uz; void main() { u = uv; w = position; vec4 m = modelViewMatrix * vec4(position, 1.); uz = -m.z; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying vec2 u; varying vec3 w; varying float uz; uniform float t; uniform sampler2D g; void main() { vec3 fn = normalize(cross(dFdx(w), dFdy(w))), bk = normalize(w - cameraPosition); float k = sin(u.x * 3.1416); k *= k * smoothstep(0., .06, u.y) * (1. - u.y * .72) * smoothstep(1., .9, u.y); float n = texture2D(g, vec2(w.x + w.z, w.y) * .11 + vec2(t * .007, -t * .004)).r * texture2D(g, w.zy * .07 - t * .005).g * 3.; gl_FragColor = vec4(vec3(1., .86, .62) * k * n * .12 * smoothstep(.6, 3.5, uz) * smoothstep(.02, .45, abs(dot(fn, bk))), 1.); }' }));
  huzme.renderOrder = 5; huzme.userData.pisme = false;
  // toz zerreleri: hüzmelerin içinde parlar
  const tz = zar(77), N = 420, tk = new Float32Array(N * 3), th = new Float32Array(N); for (let i = 0; i < N; i++) { const y = tz() * 3.9, k = tz(), v = PZ[Math.floor(tz() * 4)], y0 = y + (1 - y / 3.9) * tz() * 3.9; tk.set([7 - Math.max(0, y0 - y) * GX - k * .2, y, MZ + v + (tz() - .5) * 1.7 - Math.max(0, y0 - y) * GZ], i * 3); th[i] = tz(); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tk, 3)); tg.setAttribute('h', new THREE.BufferAttribute(th, 1));
  const toz = new THREE.Points(tg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: ruzgar }, vertexShader: 'attribute float h; uniform float t; varying float p; void main() { vec3 q = position + vec3(sin(t * .13 + h * 40.), sin(t * .09 + h * 70.), cos(t * .11 + h * 55.)) * .22; vec4 m = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * m; gl_PointSize = clamp(9. / -m.z, 1., 5.); p = (.35 + .65 * sin(t * (.6 + h) + h * 60.)) * smoothstep(.3, 1.2, -m.z); }', fragmentShader: 'varying float p; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .88, .66) * smoothstep(.5, .1, d) * max(p, 0.) * .5, 1.); }' }));
  toz.userData.pisme = false; toz.frustumCulled = false;

  // --- ışık: gölgesiz, sıcak (avize + son cemaat yeri feneri)
  const i1 = new THREE.PointLight(0xffd9a6, 26, 16, 1.4), i2 = new THREE.PointLight(0xffdfb0, 13, 9, 1.4); i1.position.set(0, 4.6, MZ); i2.position.set(0, 3.3, -8);
  const sn = T.r(K(0, .1, 0, .01, .3, .008), 0xd8432f, false); sn.removeFromParent(); sn.position.set(0, sy, sz - .076);
  return { ekler: [i1, i2, sn, huzme, toz], guncelle(dt, t) { i1.intensity = 26 + Math.sin(t * 2.1) * .5 + Math.sin(t * 5.3) * .3; sn.rotation.z = Math.floor(t) / 60 * TAU; } };
}
