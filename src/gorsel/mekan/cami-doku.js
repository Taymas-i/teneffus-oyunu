// Caminin canvas dokuları ve geometri takımı. Hiçbir desende yazı yoktur: yalnızca çiçek ve geometri.
import * as THREE from 'three';
import { doku, sabitle, pahGeo } from '../ortak.js';
import { TUR, paletMal, dunyaMal, desenMal } from './malzeme.js';
import { TUR_OZ, turBul } from './avlu-ortak.js';

const TAU = Math.PI * 2;
const css = r => '#' + r.toString(16).padStart(6, '0');
/** Tekrarlanabilir rastgele (görünüm her açılışta aynı olsun) */
export function zar(t) { return () => { t = (t * 1664525 + 1013904223) >>> 0; return t / 4294967296; }; }

function cicek(c, x, y, r, n, yaprak, gobek) {
  c.fillStyle = yaprak;
  for (let i = 0; i < n; i++) { const a = i / n * TAU; c.beginPath(); c.ellipse(x + Math.cos(a) * r * .58, y + Math.sin(a) * r * .58, r * .42, r * .24, a, 0, TAU); c.fill(); }
  c.fillStyle = gobek; c.beginPath(); c.arc(x, y, r * .26, 0, TAU); c.fill();
}
function lale(c, x, y, b, renk, aci = 0) {
  c.save(); c.translate(x, y); c.rotate(aci); c.fillStyle = renk; c.beginPath(); c.moveTo(0, b * .5);
  c.bezierCurveTo(-b * .55, b * .3, -b * .4, -b * .3, -b * .32, -b * .55); c.lineTo(-b * .1, -b * .2); c.lineTo(0, -b * .65); c.lineTo(b * .1, -b * .2); c.lineTo(b * .32, -b * .55);
  c.bezierCurveTo(b * .4, -b * .3, b * .55, b * .3, 0, b * .5); c.fill(); c.restore();
}
const std = (map, s = {}) => new THREE.MeshStandardMaterial({ map, roughness: .9, ...s });

export function malzemeler() {
  const kursun = doku(256, 256, (c, g) => {
    c.fillStyle = '#8b98a3'; c.fillRect(0, 0, g, g); const d = c.createLinearGradient(0, 0, g, 0);
    d.addColorStop(0, '#75828e'); d.addColorStop(.14, '#a4b0ba'); d.addColorStop(.3, '#8f9ca7'); d.addColorStop(1, '#84919c'); c.fillStyle = d; c.fillRect(0, 0, g, g);
    c.fillStyle = '#6b7884'; c.fillRect(0, 0, 9, g); c.fillRect(0, 0, g, 6);
  }, [1, 1]);
  const hali = doku(512, 896, (c, G, YY) => { c.scale(2, 2); const g = G / 2, y = YY / 2;
    c.fillStyle = '#8e1a24'; c.fillRect(0, 0, g, y); c.fillStyle = '#b32529'; c.fillRect(10, 10, g - 20, y - 20);
    c.strokeStyle = '#d9a860'; c.lineWidth = 3; c.strokeRect(14, 14, g - 28, y - 28); c.strokeRect(44, 44, g - 88, y - 88);
    for (let i = 0; i < 7; i++) for (const yy of [29, y - 29]) cicek(c, 32 + i * 32, yy, 12, 5, i % 2 ? '#dba04e' : '#e3bd8a', '#7c1420');
    for (let i = 1; i < 12; i++) for (const x of [29, g - 29]) cicek(c, x, 29 + i * 35.5, 12, 5, i % 2 ? '#dba04e' : '#e3bd8a', '#7c1420');
    // kıbleye bakan namazlık kemeri
    c.beginPath(); c.moveTo(58, y - 56); c.lineTo(58, 170); c.quadraticCurveTo(62, 100, 128, 62); c.quadraticCurveTo(194, 100, 198, 170); c.lineTo(198, y - 56); c.closePath();
    c.fillStyle = '#a01c24'; c.fill(); c.strokeStyle = '#dba04e'; c.lineWidth = 4; c.stroke();
    cicek(c, 66, 74, 14, 6, '#5fb7b0', '#fbeccb'); cicek(c, 190, 74, 14, 6, '#5fb7b0', '#fbeccb');
    c.strokeStyle = '#4f9a78'; c.lineWidth = 5; c.beginPath(); c.moveTo(128, 372); c.lineTo(128, 180); c.moveTo(128, 330); c.quadraticCurveTo(84, 310, 88, 262); c.moveTo(128, 330); c.quadraticCurveTo(172, 310, 168, 262); c.stroke();
    lale(c, 128, 158, 44, '#f6d27a'); lale(c, 86, 244, 32, '#f2a4a0', -.2); lale(c, 170, 244, 32, '#f2a4a0', .2); cicek(c, 128, 262, 20, 8, '#fbeccb', '#1f4e79'); cicek(c, 128, 362, 24, 8, '#f6d27a', '#1f4e79');
  }, [20, 11]);
  // Süpürgelik çini kuşağı: 1.5 m boyunda, yatayda tekrar eder
  const cini = doku(1024, 1024, (c, G) => { c.scale(2, 2); const g = G / 2;
    c.fillStyle = '#f3f6f2'; c.fillRect(0, 0, g, g); const b = 128;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const x = i * b + 64, y = 64 + j * b + 64; c.fillStyle = (i + j) % 2 ? '#e8f4f2' : '#f8faf6'; c.fillRect(x - 64, y - 64, b, b);
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; lale(c, x + Math.cos(a) * 46, y + Math.sin(a) * 46, 36, k % 2 ? '#1d4f9c' : '#17a3a3', a + TAU / 4); }
      cicek(c, x, y, 30, 8, '#1d4f9c', '#e2503f');
      for (const [p, q] of [[-64, -64], [64, -64], [-64, 64], [64, 64]]) { c.fillStyle = '#17a3a3'; c.beginPath(); c.arc(x + p, y + q, 15, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + p, y + q, 6, 0, TAU); c.fill(); }
      c.strokeStyle = '#b9cfd0'; c.lineWidth = 2; c.strokeRect(x - 64, y - 64, b, b);
    }
    for (const y of [0, g - 64]) {
      c.fillStyle = '#173d7a'; c.fillRect(0, y, g, 64); c.fillStyle = '#1fb0ab'; c.fillRect(0, y + 4, g, 6); c.fillRect(0, y + 54, g, 6);
      for (let i = 0; i < 8; i++) i % 2 ? lale(c, i * 64 + 32, y + 32, 34, '#ffffff') : cicek(c, i * 64 + 32, y + 32, 19, 6, '#7fd6d0', '#f4c95d');
    }
  }, [1, 1]);
  const camCiz = (c, g, y) => {
    const z = zar(21), R = ['#e8413c', '#f7b733', '#2f7fd8', '#22ae84', '#8d55d6', '#f2719a', '#39c3d6'];
    c.fillStyle = '#ffe9b8'; c.fillRect(0, 0, g, y); const b = 64;
    for (let j = -1; j < y / b * 2 + 1; j++) for (let i = -1; i <= g / b; i++) {
      const x = i * b + (j % 2 ? b / 2 : 0) + b / 2, yy = j * b / 2; c.fillStyle = R[Math.floor(z() * R.length)]; c.beginPath(); c.moveTo(x, yy - b / 2 + 4); c.lineTo(x + b / 2 - 4, yy); c.lineTo(x, yy + b / 2 - 4); c.lineTo(x - b / 2 + 4, yy); c.fill();
    }
    c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(g / 2, y / 2, 80, 0, TAU); c.fill(); cicek(c, g / 2, y / 2, 72, 8, '#e8413c', '#f7b733'); 
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; c.fillStyle = '#2f7fd8'; c.beginPath(); c.arc(g / 2 + Math.cos(a) * 60, y / 2 + Math.sin(a) * 60, 9, 0, TAU); c.fill(); }
    c.strokeStyle = '#22ae84'; c.lineWidth = 22; c.strokeRect(0, 0, g, y);
  };
  const cam = doku(256, 512, camCiz);
  const leke = doku(256, 512, (c, g, y) => {
    const k = document.createElement('canvas'); k.width = g; k.height = y; camCiz(k.getContext('2d', { willReadFrequently: true }), g, y);
    c.fillStyle = '#000'; c.fillRect(0, 0, g, y); c.filter = 'blur(9px)'; c.beginPath(); c.moveTo(34, y - 34); c.lineTo(34, 170); c.quadraticCurveTo(36, 80, g / 2, 34); c.quadraticCurveTo(g - 36, 80, g - 34, 170); c.lineTo(g - 34, y - 34); c.closePath(); c.fillStyle = '#fff'; c.fill();
    c.globalCompositeOperation = 'multiply'; c.filter = 'blur(4px)'; c.drawImage(k, 0, 0);
  });
  const kubbe = doku(2048, 2048, (c, G) => { c.scale(2, 2); const g = G / 2;
    const m = g / 2; c.fillStyle = '#fbf4e2'; c.fillRect(0, 0, g, g);
    const halka = (r, k, renk) => { c.strokeStyle = renk; c.lineWidth = k; c.beginPath(); c.arc(m, m, r, 0, TAU); c.stroke(); };
    halka(500, 68, '#1d4f9c'); halka(462, 7, '#e0a63a'); 
    for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; cicek(c, m + Math.cos(a) * 486, m + Math.sin(a) * 486, 15, 5, i % 2 ? '#fff' : '#7fd6d0', '#e2503f'); }
    for (let i = 0; i < 24; i++) { // dıştan içe uzanan yaprak dilimler
      const a = i / 24 * TAU; c.save(); c.translate(m, m); c.rotate(a);
      c.fillStyle = i % 2 ? '#c8402f' : '#1c9c98'; c.beginPath(); c.moveTo(452, 0); c.bezierCurveTo(430, 62, 370, 44, 300, 0); c.bezierCurveTo(370, -44, 430, -62, 452, 0); c.fill();
      c.fillStyle = '#fbf4e2'; c.beginPath(); c.ellipse(398, 0, 32, 14, 0, 0, TAU); c.fill(); c.restore();
      lale(c, m + Math.cos(a + TAU / 48) * 330, m + Math.sin(a + TAU / 48) * 330, 34, '#1d4f9c', a + TAU / 48 + TAU / 4);
    }
    c.fillStyle = '#1d4f9c'; c.beginPath(); c.arc(m, m, 262, 0, TAU); c.fill(); halka(262, 9, '#e0a63a');
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; lale(c, m + Math.cos(a) * 205, m + Math.sin(a) * 205, 74, i % 2 ? '#f6efdc' : '#5fc7c0', a + TAU / 4); }
    c.fillStyle = '#c8402f'; c.beginPath(); c.arc(m, m, 148, 0, TAU); c.fill(); halka(148, 8, '#e0a63a');
    cicek(c, m, m, 132, 12, '#f8e3ad', '#1c9c98'); cicek(c, m, m, 70, 8, '#fff', '#e0a63a');
  });
  const madalyon = doku(512, 512, (c, g) => {
    const m = g / 2; c.fillStyle = '#e0a63a'; c.fillRect(0, 0, g, g); c.fillStyle = '#173d7a'; c.beginPath(); c.arc(m, m, 236, 0, TAU); c.fill();
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; cicek(c, m + Math.cos(a) * 212, m + Math.sin(a) * 212, 20, 5, i % 2 ? '#fff' : '#7fd6d0', '#e2503f'); }
    c.fillStyle = '#f5efdc'; c.beginPath(); c.arc(m, m, 182, 0, TAU); c.fill();
    for (let k = 0; k < 2; k++) { c.save(); c.translate(m, m); c.rotate(k * TAU / 8); c.fillStyle = k ? '#1c9c98' : '#c8402f'; c.globalAlpha = .92; c.fillRect(-112, -112, 224, 224); c.restore(); }
    c.fillStyle = '#f5efdc'; c.beginPath(); c.arc(m, m, 96, 0, TAU); c.fill(); cicek(c, m, m, 92, 8, '#1d4f9c', '#e0a63a');
  });
  const ahsap = doku(512, 512, (c, g) => { // kündekâri: sekiz kollu yıldızlar
    const z = zar(5); c.fillStyle = '#8a5527'; c.fillRect(0, 0, g, g); 
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${z() > .5 ? '60,30,8' : '220,160,90'},.09)`; c.fillRect(z() * g, 0, 2 + z() * 7, g); }
    for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) for (const o of [0, 1]) {
      if (o && (i > 1 || j > 1)) continue; const x = i * 256 + o * 128, y = j * 256 + o * 128;
      for (let k = 0; k < 2; k++) { c.save(); c.translate(x, y); c.rotate(k * TAU / 8); c.fillStyle = o ? '#c48a4a' : '#b3743a'; c.fillRect(-62, -62, 124, 124); c.strokeStyle = '#5a3212'; c.lineWidth = 6; c.strokeRect(-62, -62, 124, 124); c.restore(); }
      c.fillStyle = '#e2b26c'; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill(); cicek(c, x, y, 28, 8, '#7a4218', '#f0cf8d');
    }
  }, [1, 1]);
  const tahta = doku(768, 512, (c, g, y) => { // sadece tebeşir çizimleri
    c.fillStyle = '#23684a'; c.fillRect(0, 0, g, y); c.globalAlpha = .07; c.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(90 + i * 105, 160 + (i % 3) * 100, 120, 34, -.3, 0, TAU); c.fill(); } c.globalAlpha = .92;
    c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; const cz = (r, f) => { c.strokeStyle = r; c.beginPath(); f(); c.stroke(); };
    cz('#ffe27a', () => { c.arc(630, 110, 42, 0, TAU); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; c.moveTo(630 + Math.cos(a) * 56, 110 + Math.sin(a) * 56); c.lineTo(630 + Math.cos(a) * 80, 110 + Math.sin(a) * 80); } });
    cz('#ffffff', () => { c.rect(90, 250, 170, 140); c.moveTo(70, 250); c.lineTo(175, 160); c.lineTo(280, 250); c.moveTo(150, 390); c.lineTo(150, 320); c.lineTo(200, 320); c.lineTo(200, 390); });
    cz('#ffb3c1', () => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.moveTo(432 + Math.cos(a) * 36, 220 + Math.sin(a) * 36); c.arc(410 + Math.cos(a) * 36, 220 + Math.sin(a) * 36, 22, 0, TAU); } });
    cz('#a8f0b8', () => { c.moveTo(410, 260); c.lineTo(410, 390); c.moveTo(410, 350); c.quadraticCurveTo(460, 340, 470, 300); });
    cz('#a7d8ff', () => { c.moveTo(560, 390); c.lineTo(625, 280); c.lineTo(690, 390); c.closePath(); }); cz('#ffffff', () => { c.moveTo(50, 392); c.lineTo(720, 392); });
  });
  const golge = doku(64, 64, (c, g) => { const d = c.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, 'rgba(30,4,8,.62)'); d.addColorStop(.5, 'rgba(30,4,8,.38)'); d.addColorStop(1, 'rgba(30,4,8,0)'); c.fillStyle = d; c.fillRect(0, 0, g, g); });
  const kursunCiz = `{ vec2 f = fract(vMapUv); float d = smoothstep(.0, .05, f.x) * (1. - smoothstep(.05, .12, f.x)); vec3 px = dFdx(vDp), py = dFdy(vDp); vec2 ux = dFdx(vMapUv), uy = dFdy(vMapUv); vec3 T_ = normalize(px * uy.y - py * ux.y); float ge = 1. - smoothstep(.1, .4, fwidth(vMapUv.x));
      dNw = normalize(dNw + T_ * (smoothstep(.0, .035, f.x) * (1. - smoothstep(.035, .07, f.x)) - smoothstep(.07, .1, f.x) * (1. - smoothstep(.1, .14, f.x))) * .9 * ge); diffuseColor.rgb *= .72 + .55 * dg2; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .6, .58), smoothstep(.55, .8, dg1) * .35); dKaba = .42 + .3 * dg1; }`;
  // camdan geçen ışık: altındaki yüzeyin rengiyle çarpılıp eklenir, gerçek ışık gibi
  const isikKat = { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: false };
  return {
    tas: dunyaMal('kesme-tas', { ol: 2.5, renk: [1.45, 1.4, 1.3], kir: [.55, .9, .7], doygun: .85 }), zemin: dunyaMal('mermer-doseme', { ol: 2.3, renk: [1.3, 1.32, 1.36], kir: [.5, 0, 0], kaba: .85, doygun: .75 }),
    kursun: desenMal(kursun, { tur: TUR.metal, kaba: .5, metal: .55, ek2: kursunCiz }), hali: desenMal(hali, { tur: TUR.kumas, kaba: .98, ek2: 'diffuseColor.rgb *= .8 + .4 * dg1; diffuseColor.rgb *= .84 + .32 * texture2D(uGur, vDp.xz * 1.7).b;' }),
    cini: desenMal(cini, { tur: TUR.sir, kaba: .14, fayans: [8, 8] }),
    cam: std(cam, { side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: cam, emissiveIntensity: 1.25, roughness: .18 }),
    sivaIc: dunyaMal('siva', { ol: 2.4, renk: [2.3, 2.45, 2.35], kir: [.25, 0, 0] }),
    kubbe: desenMal(kubbe, { tur: TUR.siva, kaba: .85 }), madalyon: desenMal(madalyon, { tur: TUR.boya, kaba: .5 }), ahsap: desenMal(ahsap, { tur: TUR.ahsap, kaba: .5 }), tahta: desenMal(tahta, { tur: TUR.boya, kaba: .7 }),
    leke: new THREE.MeshBasicMaterial({ map: leke, color: new THREE.Color(5, 4.4, 3.4), ...isikKat }),
    golge: new THREE.MeshBasicMaterial({ map: golge, transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    lamba: new THREE.MeshStandardMaterial({ color: 0xfff1cf, emissive: 0xffc878, emissiveIntensity: 2.6 }),
  };
}

// ---- geometri takımı ----
export const K = (x, y, z, gx, gy, gz) => (Math.min(gx, gy, gz) < .05 ? new THREE.BoxGeometry(gx, gy, gz) : pahGeo(gx, gy, gz)).translate(x, y, z); // büyük kutular pahlı
export const S = (x, y, z, rUst, rAlt, h, n = 16, acik = false) => new THREE.CylinderGeometry(rUst, rAlt, h, n, 1, acik).translate(x, y, z);
export const Y = (x, y, z, r, h = r, n = 24, m = 8) => new THREE.SphereGeometry(r, n, m, 0, TAU, 0, Math.PI / 2).scale(1, h / r, 1).translate(x, y, z); // yarım küre
export const yatay = (x0, x1, z0, z1, y) => new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
/** Sivri kemer (y0 taban, ys üzengi, h kemer yüksekliği) */
export function kemer(yol, cx, w, y0, ys, h) {
  const a = w / 2; yol.moveTo(cx - a, y0); yol.lineTo(cx - a, ys); yol.quadraticCurveTo(cx - a, ys + h * .68, cx, ys + h); yol.quadraticCurveTo(cx + a, ys + h * .68, cx + a, ys); yol.lineTo(cx + a, y0); yol.closePath(); return yol;
}
export const kalip = (sekil, z0, z1, n = 6) => new THREE.ExtrudeGeometry(sekil, { depth: z1 - z0, bevelEnabled: false, curveSegments: n }).translate(0, 0, z0);
/** UV'yi sınır kutusuna oturtur (düzlem şekiller için) */
export function uvOtur(g) {
  g.computeBoundingBox(); const b = g.boundingBox, p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y)); return g;
}
export function uvOlcek(g, a, b = a) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a, u.getY(i) * b); return g; }
/** Dünya ölçeğinde (metre) kaplama: baskın normal eksenine göre */
export function uvDunya(g, olcek = 1) {
  if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const [a, b] = ny > nx && ny > nz ? [x, z] : nx > nz ? [z, y] : [x, y]; u.setXY(i, a * olcek, b * olcek);
  } return g;
}
/** f(u,v)->[x,y,z] yüzeyi; ön yüzü `ic` noktasına bakar */
export function yuzey(f, nu, nv, ic, uv) {
  const P = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); P.push(...p); U.push(...(uv ? uv(p, i / nu, j / nv) : [i / nu, j / nv])); }
  const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const V = q => new THREE.Vector3().fromArray(P, q * 3), m = (nu >> 1) + (nv >> 1) * w, A = V(m), n = V(m + 1).sub(A).cross(V(m + w).sub(A));
  if (n.dot(new THREE.Vector3(...ic).sub(A)) < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}

/** Türü renginden anlaşılmayan parçalar */
const OZEL = { 0x27a7a2: TUR.sir, 0x2f9c9a: TUR.sir, 0x2f7d55: TUR.kumas, 0xf2b33d: TUR.kumas, 0x3aa6a0: TUR.kumas, 0xe5637c: TUR.kumas, 0x5f86d6: TUR.kumas, 0x7cb860: TUR.kumas, 0xee8143: TUR.kumas, 0x9a72d0: TUR.kumas, 0xf3e2b8: TUR.kumas, 0xfff4dc: TUR.kumas, 0xf3dfae: TUR.siva, 0xfbf5e8: TUR.siva, 0xe0ac3e: 8, 0x4a3524: TUR.ahsap, 0x6b5426: TUR.metal, 0xc9694f: TUR.mermer };
/** Parçaları toplar. Düz renkler tek palet dokusunda durur, böylece bütün renkli eşyalar tek çizimdir. */
export function takim() {
  const grup = new THREE.Group(), renkler = new Map(), c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; const ct = document.createElement('canvas'); ct.width = ct.height = 64; const xt = ct.getContext('2d'), tt = new THREE.CanvasTexture(ct); tt.magFilter = tt.minFilter = THREE.NearestFilter; tt.generateMipmaps = false; const palet = paletMal(t, tt, 16);
  const T = {
    tur: null, // doluysa sonraki parçaların türünü zorlar
    ekle(g, m, golge = true, mat4) { if (mat4) g.applyMatrix4(mat4); const n = new THREE.Mesh(g, m); n.castShadow = golge; n.receiveShadow = true; grup.add(n); return n; },
    /** düz renkli parça */
    r(g, renk, golge = true, mat4) {
      const ad = renk + ':' + (T.tur ?? ''); if (!renkler.has(ad)) { const i = renkler.size; if (i > 255) throw new Error('palet doldu'); renkler.set(ad, i); x.fillStyle = css(renk); x.fillRect(i % 16 * 4, (i >> 4) * 4, 4, 4); const tur = T.tur ?? OZEL[renk] ?? turBul(renk), [kb, mt] = TUR_OZ[tur]; xt.fillStyle = `rgb(${(tur === 8 ? TUR.metal : tur) * 32},${kb * 255},${mt * 255})`; xt.fillRect(i % 16 * 4, (i >> 4) * 4, 4, 4); t.needsUpdate = tt.needsUpdate = true; }
      const i = renkler.get(ad), u = (i % 16 * 4 + 2) / 64, v = 1 - ((i >> 4) * 4 + 2) / 64, n = g.attributes.position.count, a = new Float32Array(n * 2);
      for (let k = 0; k < n; k++) { a[k * 2] = u; a[k * 2 + 1] = v; } g.setAttribute('uv', new THREE.BufferAttribute(a, 2)); return T.ekle(g, palet, golge, mat4);
    },
    bitir() { return sabitle(grup); },
  };
  return T;
}
