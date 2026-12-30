// Hareketleri üretir: node araclar/karakter-klip.mjs KAYNAK_KLASORU  ->  varlik/karakter/hareket.bin
// 1) Quaternius UAL1/UAL2 (CC0) kliplerinden yalnız kemik dönüşleri çocuk ve yetişkin iskeletine aktarılır.
// 2) Kaynakta olmayanlar (şut, pas, bağdaş, sayma, misket...) aşağıda anahtar kare + ters kinematikle yazılıdır.
import { readFileSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import * as T from '../lib/three.module.js'; import { YAKALANAN, KEMIK, NO, ATA, RIG } from '../src/gorsel/karakter/rig.js';
const NK = YAKALANAN, KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), KAY = process.argv[2]; if (!KAY) { console.error('Kullanım: node araclar/karakter-klip.mjs KAYNAK_KLASORU (ual1/ ve ual2/ içeren; bkz. varlik/karakter/KAYNAK.md)'); process.exit(1); }
const Q = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x * Math.PI / 180, y * Math.PI / 180, z * Math.PI / 180, 'YXZ')), V = (a) => new T.Vector3(...a);

// ---------- kaynak ----------
function glb(p) {
  const d = readFileSync(p), n = d.readUInt32LE(12), J = JSON.parse(d.subarray(20, 20 + n)), o = 28 + n, N = J.nodes, ata = {}; N.forEach((x, i) => (x.children || []).forEach(c => { ata[c] = i; }));
  const oku = i => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], k = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type], b = d.buffer.slice(d.byteOffset + o + (v.byteOffset || 0) + (a.byteOffset || 0)); return new Float32Array(b, 0, a.count * k); };
  return { J, N, ata, oku };
}
const esle = { kalca: ['DEF-hips', 'pelvis'], bel: ['DEF-spine.001', 'spine_01'], gogus1: ['DEF-spine.002', 'spine_02'], gogus: ['DEF-spine.003', 'spine_03'], boyun: ['DEF-neck', 'neck_01'], bas: ['DEF-head', 'Head'] };
for (const [k, a, b] of [['koprucuk', 'shoulder', 'clavicle'], ['ustkol', 'upper_arm', 'upperarm'], ['onkol', 'forearm', 'lowerarm'], ['el', 'hand', 'hand'], ['parmak', 'f_middle.01', 'middle_01'], ['basparmak', 'thumb.01', 'thumb_01'], ['uyluk', 'thigh', 'thigh'], ['baldir', 'shin', 'calf'], ['ayak', 'foot', 'foot'], ['burun', 'toe', 'ball']])
  for (const y of ['L', 'R']) esle[k + y] = [`DEF-${a}.${y}`, `${b}_${y.toLowerCase()}`];
const kaynak = [glb(KAY + '/ual1/AnimationLibrary_Godot_Standard.glb'), glb(KAY + '/ual2/UAL2_Standard.glb')];
function aktar(ad, rig, { t0 = 0, t1, dongu = false, fps = 30, sure } = {}) {
  const w = kaynak.findIndex(g => g.J.animations.some(a => a.name === ad)), g = kaynak[w], A = g.J.animations.find(a => a.name === ad), kan = {};
  let son = 0; for (const c of A.channels) { const s = A.samplers[c.sampler], t = g.oku(s.input); son = Math.max(son, t[t.length - 1]); (kan[c.target.node] ||= {})[c.target.path] = { t, v: g.oku(s.output) }; } t1 ??= son; sure ??= t1 - t0;
  const no = KEMIK.map(k => g.N.findIndex(n => n.name === (esle[k] || esle.kalca)[w])), orn = (k, t, n) => { let i = 0; while (i < k.t.length - 2 && t > k.t[i + 1]) i++; const f = k.t.length < 2 ? 0 : Math.min(1, Math.max(0, (t - k.t[i]) / (k.t[i + 1] - k.t[i]))), a = k.v.slice(i * n, i * n + n), b = k.t.length < 2 ? a : k.v.slice((i + 1) * n, (i + 1) * n + n); return n === 4 ? new T.Quaternion(...a).slerp(new T.Quaternion(...b), f) : V(a).lerp(V(b), f); };
  const dunya = (i, t) => { const x = g.N[i], q = kan[i]?.rotation && t !== null ? orn(kan[i].rotation, t, 4) : new T.Quaternion(...(x.rotation || [0, 0, 0, 1])), p = kan[i]?.translation && t !== null ? orn(kan[i].translation, t, 3) : V(x.translation || [0, 0, 0]); if (g.ata[i] === undefined) return { q, p }; const u = dunya(g.ata[i], t); return { q: u.q.clone().multiply(q), p: p.applyQuaternion(u.q).add(u.p) }; };
  const din = no.map(i => dunya(i, null)), n = Math.max(2, Math.round(sure * fps) + (dongu ? 0 : 1)), kare = [];
  for (let f = 0; f < n; f++) { const t = t0 + (t1 - t0) * f / (dongu ? n : n - 1), w = no.map(i => dunya(i, t)), D = w.map((x, i) => x.q.clone().multiply(din[i].q.clone().invert())), q = D.map((d, i) => ATA[i] < 0 ? d.clone() : D[ATA[i]].clone().invert().multiply(d)); kare.push({ q, p: w[0].p.clone().sub(din[0].p).multiplyScalar(rig.bacak).add(V(rig.poz[0])) }); }
  return { kare, sure, dongu };
}
// ---------- ileri kinematik ----------
function ileri(rig, k) { const q = [], p = []; KEMIK.forEach((_, i) => { const a = ATA[i]; if (a < 0) { q[i] = k.q[0].clone(); p[i] = k.p.clone(); } else { q[i] = q[a].clone().multiply(k.q[i]); p[i] = V(rig.yerel[i]).applyQuaternion(q[a]).add(p[a]); } }); return { q, p }; }

// ---------- anahtar kareli hareket ----------
// k: kalça kayması, kr: kalça dönüşü, g: gövde, b: baş (derece) | eL/eR: bilek yeri (göğüsle taşınır, T pozu ölçüsünde), wL/wR: dünyada bilek yeri, pL/pR: dirseğin baktığı yön
// hL/hR: el dönüşü | aL/aR: ayak bileği yeri (dünya), fL/fR: ayağın dünya dönüşü, dL/dR: dizin baktığı yön, cL/cR: parmak kapanması, tL/tR: başparmak, oL/oR: omuz kalkması
const temel = rig => { const S = rig.poz[NO.ustkolL], A = rig.poz[NO.ayakL], U = rig.K1 + rig.K2; return { k: [0, -.006 * rig.bacak / .59, 0], kr: [0, 0, 0], g: [2, 0, 0], b: [0, 0, 0], eL: [S[0] + U * .22, S[1] - U * .955, S[2] + U * .1], eR: [-S[0] - U * .22, S[1] - U * .955, S[2] + U * .1], pL: [.35, 0, -1], pR: [-.35, 0, -1], hL: [0, 0, 0], hR: [0, 0, 0], aL: A.slice(), aR: [-A[0], A[1], A[2]], fL: [0, 7, 0], fR: [0, -7, 0], dL: [.12, 0, 1], dR: [-.12, 0, 1], cL: [22], cR: [22], tL: [0], tR: [0], uL: [0], uR: [0], oL: [0], oR: [0] }; };
function coz(rig, s) {
  const q = KEMIK.map(() => new T.Quaternion()), P = V(rig.poz[0]).add(V(s.k)); q[0] = Q(...s.kr); for (const a of ['bel', 'gogus1', 'gogus']) q[NO[a]] = Q(...s.g.map(v => v / 3)); q[NO.boyun] = Q(...s.b.map(v => v * .4)); q[NO.bas] = Q(...s.b.map(v => v * .6));
  for (const y of ['L', 'R']) q[NO['koprucuk' + y]] = Q(0, 0, (y === 'L' ? 1 : -1) * s['o' + y][0]);
  const kare = { q, p: P }; let F = ileri(rig, kare); const gI = NO.gogus, gT = V(rig.poz[gI]);
  for (const y of ['L', 'R']) {
    const i = y === 'L' ? 1 : -1, iu = NO['ustkol' + y], io = NO['onkol' + y], S = F.p[iu], h = s['w' + y] ? V(s['w' + y]) : V(s['e' + y]).sub(gT).applyQuaternion(F.q[gI]).add(F.p[gI]), pol = V(s['p' + y]); if (!s['w' + y]) pol.applyQuaternion(F.q[gI]);
    const d = h.clone().sub(S), l = Math.min(Math.max(d.length(), .05), (rig.K1 + rig.K2) * .998), u = d.normalize(); pol.addScaledVector(u, -pol.dot(u)).normalize(); const ca = Math.min(1, Math.max(-1, (rig.K1 ** 2 + l * l - rig.K2 ** 2) / (2 * rig.K1 * l))), a = u.clone().multiplyScalar(ca).addScaledVector(pol, Math.sqrt(1 - ca * ca)), fl = Math.PI - Math.acos(Math.min(1, Math.max(-1, (rig.K1 ** 2 + rig.K2 ** 2 - l * l) / (2 * rig.K1 * rig.K2))));
    const X = a.clone().multiplyScalar(i), Z = pol.clone().negate(); Z.addScaledVector(a, -Z.dot(a)).normalize(); const Y = Z.clone().cross(X), W = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)); q[iu] = F.q[ATA[iu]].clone().invert().multiply(W);
    const bur = s['u' + y][0]; q[io] = Q(0, -i * fl * 180 / Math.PI, 0).multiply(Q(bur * .55 * i, 0, 0)); q[NO['el' + y]] = Q(bur * .45 * i, 0, 0).multiply(Q(s['h' + y][0] * i, s['h' + y][1] * i, s['h' + y][2] * i)); q[NO['parmak' + y]] = Q(0, 0, -i * s['c' + y][0]); q[NO['basparmak' + y]] = Q(0, i * s['t' + y][0], 0);
    const it = NO['uyluk' + y], ib = NO['baldir' + y], ia = NO['ayak' + y], H = F.p[it], v = V(s['a' + y]).sub(H), m = Math.min(v.length(), (rig.L1 + rig.L2) * .9995), w = v.normalize(), dz = V(s['d' + y]); dz.addScaledVector(w, -dz.dot(w)).normalize();
    const cb = Math.min(1, Math.max(-1, (rig.L1 ** 2 + m * m - rig.L2 ** 2) / (2 * rig.L1 * m))), th = w.clone().multiplyScalar(cb).addScaledVector(dz, Math.sqrt(1 - cb * cb)), fd = Math.PI - Math.acos(Math.min(1, Math.max(-1, (rig.L1 ** 2 + rig.L2 ** 2 - m * m) / (2 * rig.L1 * rig.L2)))), Y2 = th.clone().negate(), Z2 = dz.clone().addScaledVector(th, -dz.dot(th)).normalize(), X2 = Y2.clone().cross(Z2), W2 = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X2, Y2, Z2));
    const egim = Math.atan2(.035, .428); q[it] = F.q[0].clone().invert().multiply(W2); q[ib] = Q((fd - egim) * 180 / Math.PI, 0, 0); q[ia] = W2.clone().multiply(q[ib]).invert().multiply(Q(...s['f' + y]));
  }
  return kare;
}
/** anahtarlar: [[t, {…}], ...]; alanlar önceki değerini korur, aralar yumuşak eğriyle dolar */
function yaz(rig, sure, anahtar, { dongu = false, fps = 30, on = {} } = {}) {
  let s = { ...temel(rig), ...on }; const K = anahtar.map(([t, a]) => { s = { ...s, ...a }; return [t, s]; }), n = Math.round(sure * fps) + (dongu ? 0 : 1), kare = []; if (dongu) K.push([sure, K[0][1]]);
  const deg = (alan, j, t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const v = m => K[Math.max(0, Math.min(K.length - 1, m))], g = m => { if (dongu) { const N = K.length - 1, r = ((m % N) + N) % N, kay = Math.floor(m / N) * sure; return [K[r][0] + kay, K[r][1][alan][j]]; } return [v(m)[0], v(m)[1][alan][j]]; }, [t1, a] = g(i), [t2, b] = g(i + 1), [t0, z] = g(i - 1), [t3, e] = g(i + 2), h = t2 - t1, u = Math.min(1, Math.max(0, (t - t1) / h)), eg = (x0, y0, x1, y1, x2, y2) => { if (x1 === x0 || x2 === x1) return 0; const p = (y1 - y0) / (x1 - x0), q = (y2 - y1) / (x2 - x1); return p * q <= 0 ? 0 : 2 * p * q / (p + q); }, m1 = eg(t0, z, t1, a, t2, b), m2 = eg(t1, a, t2, b, t3, e), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * m1 + (3 * u2 - 2 * u3) * b + (u3 - u2) * h * m2; };
  for (let f = 0; f < n; f++) { const t = Math.min(sure, f / fps), o = {}; for (const a in K[0][1]) if (K[0][1][a]) o[a] = K[0][1][a].map((_, j) => deg(a, j, t)); kare.push(coz(rig, o)); }
  return { kare, sure, dongu };
}
const ayna = a => a && a.map((v, i) => i === 0 ? -v : v);

// ---------- yürüyüş: evre ve hız ----------
function adimla(k, rig) { // evre 0 = sol ayak en önde; hiz = basan ayağın geriye hızı
  const n = k.kare.length, F = k.kare.map(x => ileri(rig, x)), z = F.map(f => f.p[NO.ayakL].z), bas = z.indexOf(Math.max(...z)); k.kare = [...k.kare.slice(bas), ...k.kare.slice(0, bas)]; const G = k.kare.map(x => ileri(rig, x)), dt = k.sure / n; let en = 0;
  for (const y of ['L', 'R']) { const h = G.map(f => Math.min(f.p[NO['burun' + y]].y, f.p[NO['ayak' + y]].y - rig.poz[NO.ayakL][1] + rig.poz[NO.burunL][1])), mn = Math.min(...h), v = []; for (let i = 0; i < n; i++) { const a = G[i].p[NO['burun' + y]].z, b = G[(i + 1) % n].p[NO['burun' + y]].z; if (h[i] < mn + .012 && b < a) v.push((a - b) / dt); } v.sort((a, b) => a - b); en += v[v.length >> 1] / 2; }
  k.hiz = en; return k;
}
// ---------- liste ----------
const C = RIG.cocuk, Y = RIG.buyuk, K = {}; let r = C;
for (const [ad, kl] of [['dur', 'Idle_Loop'], ['konus', 'Idle_Talking_Loop'], ['comel', 'Crouch_Idle_Loop']]) K[ad] = aktar(kl, C, { dongu: true });
for (const [ad, kl] of [['yuru', 'Walk_Loop'], ['kos', 'Jog_Fwd_Loop'], ['depar', 'Sprint_Loop'], ['comelyuru', 'Crouch_Fwd_Loop']]) K[ad] = adimla(aktar(kl, C, { dongu: true }), C);
K.dans = aktar('Dance_Loop', C, { dongu: true }); K.kay1 = aktar('Slide_Start', C); K.kay2 = aktar('Slide_Loop', C, { dongu: true }); K.kay3 = aktar('Slide_Exit', C);
K.b_konus = aktar('Idle_Talking_Loop', Y, { dongu: true }); K.b_yuru = adimla(aktar('Walk_Formal_Loop', Y, { dongu: true }), Y); K.b_kos = adimla(aktar('Jog_Fwd_Loop', Y, { dongu: true }), Y);
await import('./karakter-poz.mjs').then(m => m.pozlar({ K, C, Y, yaz, aktar, ayna, temel }));

// ---------- yaz ----------
const bas = [], ver = []; let o = 0; const ek = t => { const b = Buffer.from(t.buffer), y = o; ver.push(b); o += b.length; const d = (4 - o % 4) % 4; if (d) { ver.push(Buffer.alloc(d)); o += d; } return y; };
for (const ad in K) {
  const k = K[ad], n = k.kare.length, q = new Int16Array(n * NK * 4), p = new Int16Array(n * 3), on = KEMIK.map(() => null);
  k.kare.forEach((f, i) => { f.q.slice(0, NK).forEach((x, b) => { const v = [x.x, x.y, x.z, x.w], a = on[b]; if (a && a[0] * v[0] + a[1] * v[1] + a[2] * v[2] + a[3] * v[3] < 0) for (let j = 0; j < 4; j++) v[j] *= -1; on[b] = v; v.forEach((c, j) => { q[i * NK * 4 + b * 4 + j] = Math.round(c * 32767); }); }); [f.p.x, f.p.y, f.p.z].forEach((c, j) => { p[i * 3 + j] = Math.round(c * 16000); }); });
  bas.push({ ad, n, sure: +k.sure.toFixed(4), dongu: k.dongu, hiz: k.hiz && +k.hiz.toFixed(3), q: ek(q), p: ek(p) });
}
let j = Buffer.from(JSON.stringify({ klip: bas })); j = Buffer.concat([j, Buffer.alloc((4 - (j.length + 4) % 4) % 4, 32)]); const nb = Buffer.alloc(4); nb.writeUInt32LE(j.length); const d = Buffer.concat([nb, j, ...ver]); writeFileSync(path.join(KOK, 'varlik/karakter/hareket.bin'), d);
console.log(bas.map(b => `${b.ad} ${b.n}k ${b.sure}s${b.hiz ? ' v=' + b.hiz : ''}`).join(' | ')); console.log('hareket.bin', (d.length / 1024).toFixed(0) + ' KB');
