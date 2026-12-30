// Avlu yardımcıları: palet malzemesi (tek malzemede yüzlerce renk), dokular, dünya ölçekli UV, çatı, kemer, yaprak.
import * as THREE from 'three';
import { doku, kutu, silindir, kure } from '../ortak.js';
import { ENGEL } from '../../sim/harita.js';

export function rastgeleYap(t) { return () => { t = (t + 0x6d2b79f5) | 0; let a = Math.imul(t ^ (t >>> 15), 1 | t); a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a; return ((a ^ (a >>> 14)) >>> 0) / 4294967296; }; }
export const engel = (ad, i = 0) => ENGEL.filter(e => e.ad === ad)[i];
export const TAU = Math.PI * 2;

/** 0-1 arası yumuşak gürültü */
export function gurultu(x, z) {
  const h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
}

// ---- palet: her renk 32x32 karelik bir dokuda bir kare; sabitle() hepsini tek çizimde birleştirir
const N = 32, tuval = document.createElement('canvas'); tuval.width = tuval.height = N * 2;
const pc = tuval.getContext('2d'), renkler = new Map();
const pd = new THREE.CanvasTexture(tuval); pd.colorSpace = THREE.SRGBColorSpace; pd.magFilter = pd.minFilter = THREE.NearestFilter; pd.generateMipmaps = false;
export const P = new THREE.MeshStandardMaterial({ map: pd, roughness: 0.92 });
export const PP = new THREE.MeshStandardMaterial({ map: pd, roughness: 0.3, metalness: 0.1 });
function kare(renk) {
  if (!renkler.has(renk)) {
    const i = renkler.size % (N * N); renkler.set(renk, i);
    pc.fillStyle = '#' + renk.toString(16).padStart(6, '0'); pc.fillRect((i % N) * 2, Math.floor(i / N) * 2, 2, 2); pd.needsUpdate = true;
  }
  const i = renkler.get(renk); return [((i % N) + 0.5) / N, 1 - (Math.floor(i / N) + 0.5) / N];
}
export function boya(n, renk) {
  const [u, v] = kare(renk), a = new Float32Array(n.geometry.attributes.position.count * 2);
  for (let i = 0; i < a.length; i += 2) { a[i] = u; a[i + 1] = v; }
  n.geometry.setAttribute('uv', new THREE.BufferAttribute(a, 2)); return n;
}
/** Rengi k oranında (0.9-1.1) kademeli açar/koyultur */
export function ton(renk, k) { k = Math.round(k * 25) / 25; const f = s => Math.max(0, Math.min(255, Math.round(((renk >> s) & 255) * k))); return (f(16) << 16) | (f(8) << 8) | f(0); }
export const K = (r, ...a) => boya(kutu(P, ...a), r);
export const S = (r, ...a) => boya(silindir(P, ...a), r);
export const Y = (r, ...a) => boya(kure(P, ...a), r);
export const parlat = n => { n.material = PP; return n; };
/** İki nokta arası çubuk */
export function cubuk(renk, a, b, r = 0.02, n = 6, r2 = r) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), f = B.clone().sub(A);
  const m = S(renk, 0, 0, 0, r2, r, f.length(), n); m.position.copy(A).addScaledVector(f, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), f.normalize()); return m;
}
export function ag(geo, m, x = 0, y = 0, z = 0) { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.castShadow = n.receiveShadow = true; return n; }
/** UV'yi dünya konumundan üretir (dönmemiş cisimler için); ol = dokunun metre karşılığı */
export function dunyaUv(n, ol) {
  if (n.geometry.index) n.geometry = n.geometry.toNonIndexed();
  const g = n.geometry, p = g.attributes.position, q = g.attributes.normal, a = new Float32Array(p.count * 2), o = n.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + o.x, y = p.getY(i) + o.y, z = p.getZ(i) + o.z, nx = Math.abs(q.getX(i)), ny = Math.abs(q.getY(i)), nz = Math.abs(q.getZ(i));
    const [u, v] = nx > ny && nx > nz ? [z, y] : ny > nz ? [x, z] : [x, y]; a[i * 2] = u / ol; a[i * 2 + 1] = v / ol;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(a, 2)); return n;
}
/** Uç koordinatlarıyla, dünya UV'li kutu */
export const blok = (m, x0, x1, y0, y1, z0, z1, ol = 2.4) => dunyaUv(kutu(m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0), ol);

/** Eğik çatı yüzü: A,B saçak uçları, C (B üstü), D (A üstü) mahya. Kalınlıklı. */
export function catiYuzu(m, A, B, C, D, ol = 1.6, kal = 0.08) {
  const v = [A, B, C, D].map(p => new THREE.Vector3(...p)), u = v[1].clone().sub(v[0]).normalize(), or = v[0].clone();
  const nor = u.clone().cross(v[3].clone().sub(v[0])).normalize(); const ters = nor.y < 0; if (ters) nor.negate();
  const uv = p => { const f = p.clone().sub(or), a = f.dot(u); return [a / ol, f.addScaledVector(u, -a).length() / ol]; };
  const ust = v.map(p => p.clone().addScaledVector(nor, kal)), pos = [], uvs = [];
  const uc = (a, b, c, ua, ub, uc2) => { for (const [p, q] of [[a, ua], [b, ub], [c, uc2]]) { pos.push(p.x, p.y, p.z); uvs.push(...q); } };
  const w = v.map(uv);
  const dort = (a, b, c, d, wa, wb, wc, wd, t) => t ? (uc(a, c, b, wa, wc, wb), uc(a, d, c, wa, wd, wc)) : (uc(a, b, c, wa, wb, wc), uc(a, c, d, wa, wc, wd));
  dort(...ust, ...w, ters); dort(...v, ...w, !ters);
  const ke = [w[0], w[1], [w[1][0], w[1][1] + 0.05], [w[0][0], w[0][1] + 0.05]];
  for (const [i, j] of [[0, 1], [1, 2], [3, 0]]) dort(v[i], v[j], ust[j], ust[i], ...ke, ters);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals();
  return ag(g, m);
}

/** Basık sivri kemer eğrisi: a yarı açıklık, h yükselme; soldan sağa noktalar */
export function kemerNokta(a, h, n = 7) {
  const c = 0.35 * a, R = a + c, b = Math.acos(c / R), s = h / Math.sqrt(R * R - c * c), p = [];
  for (let i = 0; i <= n; i++) { const t = b * i / n; p.push([-(-c + R * Math.cos(t)), R * Math.sin(t) * s]); }
  return [...p, ...p.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
}
/** Kemerli perde duvar; yerel x boyunca, z kalınlık ortası 0. y0 kemer başlangıcı, ust duvar tepesi */
export function kemerDuvar(m, renk, L, a, y0, h, ust, kal, renkA, renkB) {
  const g = new THREE.Group(), nk = kemerNokta(a, h), s = new THREE.Shape();
  s.moveTo(-L / 2, y0); s.lineTo(-L / 2, ust); s.lineTo(L / 2, ust); s.lineTo(L / 2, y0); for (const [x, y] of [...nk].reverse()) s.lineTo(x, y0 + y);
  const d = ag(new THREE.ExtrudeGeometry(s, { depth: kal, bevelEnabled: false }).translate(0, 0, -kal / 2), m); g.add(renk == null ? dunyaUv(d, 2.4) : boya(d, renk));
  const dis = kemerNokta(a + 0.2, h + 0.2);
  for (let i = 0; i < nk.length - 1; i++) {
    const t = new THREE.Shape(); t.moveTo(nk[i][0], y0 + nk[i][1] - 0.012); t.lineTo(dis[i][0], y0 + dis[i][1]); t.lineTo(dis[i + 1][0], y0 + dis[i + 1][1]); t.lineTo(nk[i + 1][0], y0 + nk[i + 1][1] - 0.012);
    g.add(boya(ag(new THREE.ExtrudeGeometry(t, { depth: kal + 0.05, bevelEnabled: false }).translate(0, 0, -kal / 2 - 0.025), P), i % 2 ? renkA : renkB));
  }
  return g;
}

/** Yaprak demeti kartları. kumeler: {x,y,z,rx,ry,rz,n,b(boy)} */
export function yaprakGeo(kumeler, renkler, rnd) {
  const pos = [], nor = [], uv = [], col = [], R = renkler.map(r => new THREE.Color(r)), yn = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Vector3(), f = new THREE.Vector3(), c = new THREE.Color();
  for (const k of kumeler) for (let i = 0; i < k.n; i++) {
    const h = 1 - 2 * (i + 0.5) / k.n, t = i * 2.39996 + rnd(), s = Math.sqrt(1 - h * h); yn.set(Math.cos(t) * s, h, Math.sin(t) * s);
    const r = 0.75 + rnd() * 0.32, m = [k.x + yn.x * k.rx * r, k.y + yn.y * k.ry * r, k.z + yn.z * k.rz * r], b = k.b * (0.75 + rnd() * 0.5) / 2;
    f.set(yn.x + (rnd() - 0.5) * 0.9, yn.y + (rnd() - 0.5) * 0.9 + 0.15, yn.z + (rnd() - 0.5) * 0.9).normalize();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), f); const w = rnd() * TAU; c.copy(R[Math.floor(rnd() * R.length)]).multiplyScalar(0.72 + 0.34 * (h * 0.5 + 0.5) + rnd() * 0.12);
    yn.y += 0.35; yn.normalize();
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      e.set((x * Math.cos(w) - y * Math.sin(w)) * b, (x * Math.sin(w) + y * Math.cos(w)) * b, 0).applyQuaternion(q);
      pos.push(m[0] + e.x, m[1] + e.y, m[2] + e.z); nor.push(yn.x, yn.y, yn.z); uv.push((x + 1) / 2, (y + 1) / 2); col.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry(); for (const [a, d, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(a, new THREE.Float32BufferAttribute(d, n)); return g;
}

// ---- dokular
const benek = (c, G, H, r, n, renk, b = 3) => { for (let i = 0; i < n; i++) { c.fillStyle = renk(r()); const s = 1 + r() * b; c.fillRect(r() * G, r() * H, s, s); } };
const yuvarlak = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

let _d;
export function malzemeler() {
  if (_d) return _d;
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.93, ...o });
  // avlu döşemesi: 7 m'lik, düzensiz sıralı eski taş
  const doseme = doku(2048, 2048, (c, G) => {
    const r = rastgeleYap(11); c.fillStyle = '#8d8067'; c.fillRect(0, 0, G, G); benek(c, G, G, r, 9000, v => v < 0.4 ? '#7a7452' : '#a39677', 6);
    const sira = [], adet = 13; let t = 0; for (let i = 0; i < adet; i++) { const h = 0.8 + r() * 0.45; sira.push(h); t += h; }
    let y = 0;
    for (const s of sira) {
      const h = s / t * G, en = []; let tt = 0; for (let i = 0, n = 8 + Math.floor(r() * 3); i < n; i++) { const w = 0.65 + r() * 0.8; en.push(w); tt += w; }
      let x = r() * 200;
      for (const e of en) {
        const w = e / tt * G, L = 76 + r() * 9, hu = 34 + r() * 12, sa = 16 + r() * 14, b = 4 + r() * 3, tohum = r() * 1e6 | 0;
        for (const dx of [0, -G]) {
          const q = rastgeleYap(tohum); c.save(); yuvarlak(c, x + dx + b, y + b, w - 2 * b, h - 2 * b, 9 + q() * 10); c.fillStyle = `hsl(${hu},${sa}%,${L}%)`; c.fill(); c.clip();
          for (let i = 0; i < 9; i++) { const cx = x + dx + q() * w, cy = y + q() * h, R = 30 + q() * 90, gr = c.createRadialGradient(cx, cy, 0, cx, cy, R); const k = q() < 0.5 ? '255,248,228' : '120,100,70'; gr.addColorStop(0, `rgba(${k},.13)`); gr.addColorStop(1, `rgba(${k},0)`); c.fillStyle = gr; c.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
          for (let i = 0; i < 130; i++) { c.fillStyle = q() < 0.55 ? 'rgba(90,75,52,.16)' : 'rgba(255,250,235,.25)'; const s2 = 1 + q() * 4; c.fillRect(x + dx + q() * w, y + q() * h, s2, s2); }
          c.lineWidth = 5; c.strokeStyle = 'rgba(255,250,232,.35)'; c.beginPath(); c.moveTo(x + dx + b + 3, y + h - b); c.lineTo(x + dx + b + 3, y + b + 3); c.lineTo(x + dx + w - b, y + b + 3); c.stroke();
          c.strokeStyle = 'rgba(80,64,42,.3)'; c.beginPath(); c.moveTo(x + dx + w - b - 2, y + b); c.lineTo(x + dx + w - b - 2, y + h - b - 2); c.lineTo(x + dx + b, y + h - b - 2); c.stroke();
          if (q() < 0.16) { c.strokeStyle = 'rgba(80,66,46,.5)'; c.lineWidth = 2; let px = x + dx + w * q(), py = y; c.beginPath(); c.moveTo(px, py); while (py < y + h) { px += (q() - 0.5) * 34; py += 16 + q() * 16; c.lineTo(px, py); } c.stroke(); }
          c.restore();
        }
        x += w;
      }
      y += h;
    }
  }, [1, 1]);
  // toprak ayrıntısı: nötr; asıl renk köşe renginden gelir (4 m)
  const toprak = doku(1024, 1024, (c, G) => {
    const r = rastgeleYap(5); c.fillStyle = '#e6e1d8'; c.fillRect(0, 0, G, G);
    for (let i = 0; i < 260; i++) { const x = r() * G, y = r() * G, R = 30 + r() * 110, k = r() < 0.5 ? '255,253,245' : '165,150,128'; for (const dx of [-G, 0, G]) for (const dy of [-G, 0, G]) { if (x + dx + R < 0 || x + dx - R > G || y + dy + R < 0 || y + dy - R > G) continue; const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, R); g.addColorStop(0, `rgba(${k},.12)`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x + dx - R, y + dy - R, 2 * R, 2 * R); } }
    benek(c, G, G, r, 26000, v => v < 0.5 ? 'rgba(120,105,82,.28)' : 'rgba(255,255,250,.4)', 2.5);
    for (let i = 0; i < 420; i++) { const x = 8 + r() * (G - 16), y = 8 + r() * (G - 16), s = 1.5 + r() * 4.5; c.fillStyle = 'rgba(80,66,48,.45)'; c.beginPath(); c.ellipse(x + 1.5, y + 2, s, s * 0.7, 0, 0, TAU); c.fill(); c.fillStyle = `hsl(38,14%,${72 + r() * 22}%)`; c.beginPath(); c.ellipse(x, y, s, s * 0.7, 0, 0, TAU); c.fill(); }
  }, [1, 1]);
  // moloz taş duvar (2.4 m)
  const tas = doku(1024, 1024, (c, G) => {
    const r = rastgeleYap(23); c.fillStyle = '#b5a68a'; c.fillRect(0, 0, G, G); benek(c, G, G, r, 9000, v => v < 0.5 ? 'rgba(110,95,70,.35)' : 'rgba(225,212,184,.5)', 4);
    let y = 0; const n = 9;
    for (let i = 0; i < n; i++) {
      const h = G / n, en = []; let tt = 0; for (let j = 0, m = 5 + Math.floor(r() * 3); j < m; j++) { const w = 0.55 + r(); en.push(w); tt += w; }
      let x = r() * 160;
      for (const e of en) {
        const w = e / tt * G, hu = 30 + r() * 14, sa = 12 + r() * 18, L = 62 + r() * 18, a = r() * 7, b = r() * 7, ro = 12 + r() * 20;
        for (const dx of [0, -G]) {
          const X = x + dx + 5, Yy = y + 4 + a, W = w - 10, H = h - 9 - a - b * 0.5;
          c.fillStyle = 'rgba(70,56,38,.5)'; yuvarlak(c, X + 2, Yy + 5, W, H, ro); c.fill();
          const g = c.createLinearGradient(0, Yy, 0, Yy + H); g.addColorStop(0, `hsl(${hu},${sa}%,${L + 8}%)`); g.addColorStop(1, `hsl(${hu},${sa}%,${L - 7}%)`); c.fillStyle = g; yuvarlak(c, X, Yy, W, H, ro); c.fill();
          c.save(); c.clip(); const q = rastgeleYap((x * 7 + y) | 0); for (let k = 0; k < 60; k++) { c.fillStyle = q() < 0.5 ? 'rgba(80,65,45,.16)' : 'rgba(255,248,230,.22)'; const s = 2 + q() * 7; c.fillRect(X + q() * W, Yy + q() * H, s, s * 0.6); } c.restore();
        }
        x += w;
      }
      y += h;
    }
  }, [1, 1]);
  // alaturka kiremit (1.6 m)
  const kiremit = doku(512, 512, (c, G) => {
    const r = rastgeleYap(7), nx = 8, ny = 5, w = G / nx, h = G / ny; c.fillStyle = '#7a3420'; c.fillRect(0, 0, G, G);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const hu = 12 + r() * 9, sa = 44 + r() * 14, L = 46 + r() * 13, x = i * w, y = j * h, g = c.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, `hsl(${hu},${sa}%,${L * 0.5}%)`); g.addColorStop(0.3, `hsl(${hu},${sa}%,${L}%)`); g.addColorStop(0.55, `hsl(${hu},${sa}%,${L + 9}%)`); g.addColorStop(1, `hsl(${hu},${sa}%,${L * 0.55}%)`);
      c.fillStyle = g; c.fillRect(x, y, w, h);
      const d = c.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, 'rgba(50,16,8,.62)'); d.addColorStop(0.22, 'rgba(50,16,8,0)'); d.addColorStop(0.9, 'rgba(255,220,180,.1)'); d.addColorStop(1, 'rgba(255,225,190,.3)'); c.fillStyle = d; c.fillRect(x, y, w, h);
    }
    benek(c, G, G, r, 900, v => v < 0.5 ? 'rgba(70,30,18,.25)' : 'rgba(215,200,140,.2)', 5);
  }, [1, 1]);
  // çınar kabuğu: benek benek soyulmuş
  const kabuk = doku(512, 512, (c, G) => {
    const r = rastgeleYap(31); c.fillStyle = '#b8ac8e'; c.fillRect(0, 0, G, G);
    for (let i = 0; i < 230; i++) { const x = r() * G, y = r() * G, R = 9 + r() * 34; c.fillStyle = ['#c9bd98', '#a0967a', '#8e8368', '#b9b48c', '#ddd2b0', '#a5a27c'][Math.floor(r() * 6)]; for (const dx of [-G, 0, G]) for (const dy of [-G, 0, G]) { c.beginPath(); const q = rastgeleYap(i); for (let a = 0; a < 9; a++) { const t = a / 9 * TAU, k = R * (0.65 + q() * 0.6); c.lineTo(x + dx + Math.cos(t) * k * 0.7, y + dy + Math.sin(t) * k * 1.2); } c.fill(); } }
    benek(c, G, G, r, 2500, v => v < 0.5 ? 'rgba(70,58,40,.25)' : 'rgba(255,250,225,.2)', 3);
  }, [1, 1]);
  const yaprak = doku(256, 256, (c, G) => {
    const r = rastgeleYap(3); c.clearRect(0, 0, G, G);
    for (let i = 0; i < 17; i++) {
      const t = r() * TAU, m = Math.sqrt(r()) * 84, L = 72 + r() * 26; c.save(); c.translate(G / 2 + Math.cos(t) * m, G / 2 + Math.sin(t) * m); c.rotate(r() * TAU); c.fillStyle = `hsl(${70 + r() * 25},${20 + r() * 20}%,${L}%)`;
      c.beginPath(); for (let a = 0; a < 10; a++) { const w = a / 10 * TAU, k = (a % 2 ? 15 : 38); c.lineTo(Math.cos(w) * k, Math.sin(w) * k); } c.fill(); c.strokeStyle = 'rgba(70,90,30,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(36, 0); c.stroke(); c.restore();
    }
  });
  const kilim = doku(512, 512, (c, G) => {
    c.fillStyle = '#a92f2a'; c.fillRect(0, 0, G, G);
    const bant = (y, h, a, b) => { c.fillStyle = a; c.fillRect(0, y, G, h); c.fillStyle = b; for (let x = 0; x < G; x += 32) { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + 16, y + 3); c.lineTo(x + 32, y + h); c.fill(); } };
    bant(0, 26, '#f0e2c0', '#22405f'); bant(486, 26, '#22405f', '#f0e2c0'); bant(46, 20, '#e0a43a', '#7c211f'); bant(446, 20, '#7c211f', '#e0a43a');
    const baklava = (x, y, R, renk) => { c.fillStyle = renk; const n = 7; for (let i = -n; i <= n; i++) { const w = (1 - Math.abs(i) / (n + 1)) * R; c.fillRect(x - w, y + i * R / n - R / n / 2, 2 * w, R / n + 1); } };
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const x = 85 + i * 171, y = 165 + j * 182; baklava(x, y, 84, '#22405f'); baklava(x, y, 66, '#f0e2c0'); baklava(x, y, 48, '#2f7f72'); baklava(x, y, 28, '#e0a43a'); baklava(x, y, 12, '#a92f2a'); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) baklava(i * 171, 74 + j * 182, 20, '#e0a43a');
    c.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < G; y += 4) c.fillRect(0, y, G, 1.5); c.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < G; x += 4) c.fillRect(x, 0, 1.5, G);
  });
  const su = doku(64, 256, (c, G, H) => { const r = rastgeleYap(9); c.fillStyle = 'rgba(190,226,240,.5)'; c.fillRect(0, 0, G, H); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.6})`; c.fillRect(r() * G, r() * H, 2 + r() * 5, 12 + r() * 50); } }, [1, 1]);
  const tabela = doku(1024, 192, (c, G, H) => {
    c.fillStyle = '#1f5f8f'; c.fillRect(0, 0, G, H); c.strokeStyle = '#f6e7b8'; c.lineWidth = 10; c.strokeRect(14, 14, G - 28, H - 28); c.fillStyle = '#fff4d2'; c.font = '900 128px "Arial Black",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '26px'; c.shadowColor = '#0d3350'; c.shadowOffsetX = 6; c.shadowOffsetY = 6; c.fillText('BAKKAL', G / 2 + 12, H / 2 + 6);
    c.shadowColor = 'transparent'; const r = rastgeleYap(2); benek(c, G, H, r, 260, v => v < 0.5 ? 'rgba(120,70,30,.35)' : 'rgba(255,255,255,.2)', 5);
  });
  return _d = {
    doseme: std({ map: doseme, vertexColors: true, roughness: 0.85 }), toprak: std({ map: toprak, vertexColors: true, roughness: 1 }), tas: std({ map: tas, shadowSide: THREE.DoubleSide }), kiremit: std({ map: kiremit }), kabuk: std({ map: kabuk }),
    yaprak: std({ map: yaprak, vertexColors: true, alphaTest: 0.45, side: THREE.DoubleSide, emissive: 0x27380c, emissiveIntensity: 0.5 }),
    kilim: std({ map: kilim, side: THREE.DoubleSide }), tabela: std({ map: tabela }),
    su: new THREE.MeshStandardMaterial({ map: su, transparent: true, opacity: 0.85, roughness: 0.15, depthWrite: false, side: THREE.DoubleSide, emissive: 0x5a8fa5, emissiveIntensity: 0.35 }), suDoku: su,
  };
}

/** Köşe renkli zemin ızgarası; renkF(x, z) -> THREE.Color; uv dünya/ol */
export function zemin(m, x0, x1, z0, z1, adim, ol, renkF) {
  const nx = Math.round((x1 - x0) / adim), nz = Math.round((z1 - z0) / adim), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  renklendir(g, ol, renkF); const n = new THREE.Mesh(g, m); n.receiveShadow = true; return n;
}
export function renklendir(g, ol, renkF) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3), u = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = renkF(x, z); c.set([r.r, r.g, r.b], i * 3); u.set([x / ol, -z / ol], i * 2); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
}
