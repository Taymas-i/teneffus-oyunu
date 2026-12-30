// Mekân malzemeleri: gerçek (CC0) dokular, metre ölçekli üç eksenli kaplama, palet ayrıntısı, zemin karışımı, yaprak ve ot.
// Dokular arka planda yüklenir: önce düz renk görünür, hazır olunca aynı uniform'a oturur (yeniden derleme yok).
import * as THREE from 'three';

/** Her malzemenin onBeforeCompile'ına eklenen ortak yama (grafik.js dolaylı ışığı buradan bağlar). Malzeme kendi yamasını atasa da ikisi birlikte çalışır.
 *  Malzemeler oluşmadan önce kurulmuş olmalı: bu yüzden en temel modülde. */
export const kanca = { ek: null };
Object.defineProperty(THREE.Material.prototype, 'onBeforeCompile', { configurable: true, get() { return (s, c) => { this._ozelYama?.(s, c); kanca.ek?.(s); }; }, set(f) { this._ozelYama = f; } });
Object.defineProperty(THREE.Material.prototype, 'customProgramCacheKey', { configurable: true, get() { return () => (this._ozelAnahtar ? this._ozelAnahtar() : this._ozelYama ? this._ozelYama.toString() : '') + (kanca.ek ? '|gi' : ''); }, set(f) { this._ozelAnahtar = f; } });

const KOK = new URL('../../../varlik/doku/', import.meta.url);
export const ruzgar = { value: 0 };                       // saniye; mekânın guncelle'si yazar
const tekPx = (r, g, b, renkli) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); if (renkli) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
const isler = [], dokular = [];
export let ayrintiKat = 8;                                // eşyönsüz süzme
export function anizotropi(n) { ayrintiKat = n; for (const t of dokular) if (t.anisotropy !== n) { t.anisotropy = n; t.needsUpdate = true; } }

async function resim(ad, secenek) {
  const y = await fetch(new URL(ad, KOK)); if (!y.ok) throw new Error(`${ad}: ${y.status}`);
  return createImageBitmap(await y.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...secenek });
}
function dokuYap(b, renkli, tekrar = true) {
  const t = new THREE.Texture(b); t.flipY = false; if (renkli) t.colorSpace = THREE.SRGBColorSpace; if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = ayrintiKat; t.needsUpdate = true; dokular.push(t); return t;
}
const is = p => { isler.push(p.catch(h => console.warn('doku yüklenemedi:', h.message))); };
const takimlar = new Map();
/** Renk + (normal xy, pürüzlülük) çifti; uniform nesneleri paylaşılır */
function takimAl(ad, ort) {
  if (!takimlar.has(ad)) {
    const u = { renk: { value: tekPx(...ort, true) }, nrp: { value: tekPx(128, 128, 215) } }; takimlar.set(ad, u);
    is(resim(ad + '_renk.jpg').then(b => { u.renk.value = dokuYap(b, true); })); is(resim(ad + '_nrp.jpg').then(b => { u.nrp.value = dokuYap(b); }));
  }
  return takimlar.get(ad);
}
const ORT = { 'duvar-tasi': [168, 145, 115], 'kesme-tas': [176, 161, 141], 'moloz-tas': [128, 104, 78], doseme: [95, 86, 68], toprak: [170, 130, 93], 'cakilli-toprak': [97, 75, 51], cimen: [125, 109, 74], kiremit: [127, 69, 37], 'mermer-doseme': [172, 152, 118], 'cinar-kabugu': [83, 69, 57] };
for (const a in ORT) takimAl(a, ORT[a]);                   // modül yüklenince indirme başlar

// ---- palet ayrıntı dizisi: her katman ortalaması 0.5 olacak biçimde düzgülenir, renkle çarpılır
export const TUR = { siva: 0, ahsap: 1, mermer: 2, kumas: 3, metal: 4, eski: 5, boya: 6, sir: 7 };
const DIZI = ['siva', 'ahsap', 'mermer', 'kumas', 'metal', 'eski-ahsap'], DB = 512;
const bosDizi = (v) => { const t = new THREE.DataArrayTexture(new Uint8Array(v), 1, 1, 1); t.needsUpdate = true; return t; };
const dizi = { renk: { value: bosDizi([128, 128, 128, 255]) }, nrp: { value: bosDizi([128, 128, 160, 255]) } };
is((async () => {
  const oku = async (son) => Promise.all(DIZI.map(a => resim(a + son))), [R, N] = await Promise.all([oku('_renk.jpg'), oku('_nrp.jpg')]);
  const c = document.createElement('canvas'); c.width = c.height = DB; const x = c.getContext('2d', { willReadFrequently: true });
  const yap = (L, duzgule) => {
    const v = new Uint8Array(DB * DB * 4 * L.length);
    L.forEach((b, k) => { x.drawImage(b, 0, 0, DB, DB); const d = x.getImageData(0, 0, DB, DB).data, o = [0, 0, 0];
      if (duzgule) { for (let i = 0; i < d.length; i += 16) for (let j = 0; j < 3; j++) o[j] += d[i + j]; for (let j = 0; j < 3; j++) o[j] = 128 / (o[j] / (d.length / 16)); for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, d[i + j] * o[j]); }
      v.set(d, k * DB * DB * 4); });
    const t = new THREE.DataArrayTexture(v, DB, DB, L.length); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  };
  dizi.renk.value = yap(R, true); dizi.nrp.value = yap(N, false);
})());

// ---- döşenebilir gürültü (R iri, G çok iri, B ince)
export const gurultuDoku = { value: (() => {
  const B = 256, v = new Uint8Array(B * B * 4), h = (x, y, t) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(t, 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const g = (x, y, f, t) => { const X = x / B * f, Y = y / B * f, i = Math.floor(X), j = Math.floor(Y); let a = X - i, b = Y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const p = (m, n) => h((i + m) % f, (j + n) % f, t); return (p(0, 0) * (1 - a) + p(1, 0) * a) * (1 - b) + (p(0, 1) * (1 - a) + p(1, 1) * a) * b; };
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const o = (y * B + x) * 4; v[o] = 255 * (g(x, y, 8, 1) * .5 + g(x, y, 16, 2) * .28 + g(x, y, 40, 3) * .22); v[o + 1] = 255 * (g(x, y, 5, 4) * .6 + g(x, y, 11, 5) * .4); v[o + 2] = 255 * (g(x, y, 64, 6) * .6 + g(x, y, 128, 7) * .4); v[o + 3] = 255 * h(x, y, 9); }
  const t = new THREE.DataTexture(v, B, B); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})() };

const V_AD = 'varying vec3 vDp;\nvarying vec3 vDn;\nvarying vec2 vDuv;\n';
const V_GOV = `vec4 dKon = vec4(transformed, 1.); vec3 dNor = objectNormal;
#ifdef USE_INSTANCING
  dKon = instanceMatrix * dKon; dNor = mat3(instanceMatrix) * dNor;
#endif
  vDp = (modelMatrix * dKon).xyz; vDn = mat3(modelMatrix) * dNor; vDuv = uv;\n`;
/** Köşe gölgeleyiciye dünya konumu/normali, parçaya bildirimler ekler */
function hazirla(s, bildirim, uni) {
  Object.assign(s.uniforms, uni, { uGur: gurultuDoku });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V_AD).replace('#include <project_vertex>', V_GOV + '#include <project_vertex>');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${V_AD}uniform sampler2D uGur;\n${bildirim}`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(dKaba, .04, 1.);')
    .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(dNw, 0.)).xyz);');
}
const BASLA = 'vec3 dNg = normalize(vDn); if (!gl_FrontFacing) dNg = -dNg; vec3 dNw = dNg; float dKaba = roughness;\n';
const std = o => new THREE.MeshStandardMaterial({ roughness: 1, ...o });

/** Dünya ölçekli kaplama. ad: doku takımı, ol: dokunun metre karşılığı, renk: [r,g,b] doğrusal çarpan (>1 olabilir),
 *  kir: [iri ton farkı, dip nemi, akıntı izi], uvli: üç eksen yerine kendi UV'si */
export function dunyaMal(ad, { ol = 2, renk = [1, 1, 1], kaba = 1, normal = 1, kir = [.8, 1, .6], doygun = 1, uvli = false, ...ek } = {}) {
  const T = takimAl(ad, [150, 140, 120]), m = std(ek); m.color.setRGB(...renk); m.userData.dunya = ad;
  const uni = { uRenk: T.renk, uNrp: T.nrp, uOl: { value: new THREE.Vector4(ol, normal, kaba, doygun) }, uKir: { value: new THREE.Vector3(...kir) } };
  m.onBeforeCompile = s => {
    hazirla(s, 'uniform sampler2D uRenk, uNrp; uniform vec4 uOl; uniform vec3 uKir;', uni);
    const uc = `vec3 dq = vDp / uOl.x, dgx = dFdx(dq), dgy = dFdy(dq), dw = pow(abs(dNg), vec3(7.)); dw /= dw.x + dw.y + dw.z;
      #define ORN(W, A, T, B) if (W > .04) { vec3 c_ = textureGrad(uRenk, dq.A, dgx.A, dgy.A).rgb, n_ = textureGrad(uNrp, dq.A, dgx.A, dgy.A).xyz; dc += W * c_; dr += W * n_.z; dno += W * ((n_.x * 2. - 1.) * T + (n_.y * 2. - 1.) * B); dto += W; }
      float dto = 0.; ORN(dw.x, zy, vec3(0,0,1), vec3(0,1,0)) ORN(dw.y, xz, vec3(1,0,0), vec3(0,0,1)) ORN(dw.z, xy, vec3(1,0,0), vec3(0,1,0)) dc /= dto; dr /= dto;`;
    const duz = `vec2 du = vDuv / uOl.x; dc = texture2D(uRenk, du).rgb; vec3 n_ = texture2D(uNrp, du).xyz; dr = n_.z; vec3 px = dFdx(vDp), py = dFdy(vDp); vec2 ux = dFdx(du), uy = dFdy(du);
      vec3 T_ = px * uy.y - py * ux.y, B_ = py * ux.x - px * uy.x; float il = inversesqrt(max(max(dot(T_, T_), dot(B_, B_)), 1e-20)); float dt_ = ux.x * uy.y - ux.y * uy.x; il *= dt_ < 0. ? -1. : 1.; dno = (n_.x * 2. - 1.) * T_ * il + (n_.y * 2. - 1.) * B_ * il;`;
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `${BASLA} vec3 dc = vec3(0.), dno = vec3(0.); float dr = 0.; { ${uvli ? duz : uc} }
      dNw = normalize(dNg + dno * uOl.y); dKaba = dr * uOl.z; dc = mix(vec3(dot(dc, vec3(.3, .59, .11))), dc, uOl.w);
      float dg1 = texture2D(uGur, vDp.xz * .043 + vDp.y * .031).r, dg2 = texture2D(uGur, (vDp.xz + vDp.yy * vec2(1., -.7)) * .017 + .3).g, dik = 1. - abs(dNg.y);
      dc *= mix(1., .55 + .9 * dg2, uKir.x); dc *= mix(vec3(1.), mix(vec3(1.06, .99, .9), vec3(.95, 1., 1.05), dg1), uKir.x);
      float dip = (1. - smoothstep(0., 1.05, vDp.y + (dg1 - .5) * 1.3)) * dik * uKir.y; dc *= mix(vec3(1.), vec3(.56, .53, .44), dip); dc = mix(dc, dc * vec3(.72, .98, .5), dip * smoothstep(.52, .66, dg1));
      float iz = texture2D(uGur, vec2((vDp.x + vDp.z) * .37, vDp.y * .021)).b; dc *= 1. - .3 * uKir.z * dik * smoothstep(.52, .78, iz);
      diffuseColor.rgb *= dc;`);
  };
  m.customProgramCacheKey = () => 'dunya' + uvli; return m;
}

const AYRINTI = `uniform mediump sampler2DArray uDizR, uDizN;
void ayrinti(float tur, float eksen, float tohum, vec3 p, vec3 n, inout vec3 renk, inout vec3 nw, inout float kaba) {
  float k = tur > 5.5 ? 0. : tur, ol = tur < .5 ? 1.7 : tur < 1.5 ? .85 : tur < 2.5 ? 1.5 : tur < 3.5 ? .28 : tur < 4.5 ? .9 : .8, guc = tur > 6.5 ? .12 : tur > 5.5 ? .35 : tur > 3.5 && tur < 4.5 ? .5 : tur > 1.5 && tur < 2.5 ? .42 : tur < .5 ? .8 : 1.;
  vec3 a = abs(n), q = p / ol + tohum * vec3(7.31, 3.77, 5.13), gx = dFdx(p) / ol, gy = dFdy(p) / ol, U, V;
  if (a.x > a.y && a.x > a.z) { U = vec3(0,0,1); V = vec3(0,1,0); if (eksen > .5 && eksen < 1.5) { U = vec3(0,1,0); V = vec3(0,0,1); } }
  else if (a.y > a.z) { U = vec3(1,0,0); V = vec3(0,0,1); if (eksen > 1.5) { U = vec3(0,0,1); V = vec3(1,0,0); } }
  else { U = vec3(1,0,0); V = vec3(0,1,0); if (eksen > .5 && eksen < 1.5) { U = vec3(0,1,0); V = vec3(1,0,0); } }
  vec3 uv = vec3(dot(q, U), dot(q, V), k); vec2 ax = vec2(dot(gx, U), dot(gx, V)), ay = vec2(dot(gy, U), dot(gy, V));
  if (tur > 4.5 && tur < 5.5) { uv.xy = uv.yx; ax = ax.yx; ay = ay.yx; vec3 g = U; U = V; V = g; }
  vec3 c = textureGrad(uDizR, uv, ax, ay).rgb, s = textureGrad(uDizN, uv, ax, ay).xyz; c *= c * 4.;           // sRGB -> yaklaşık doğrusal oran
  renk *= mix(vec3(1.), c, guc); nw = normalize(nw + ((s.x * 2. - 1.) * U + (s.y * 2. - 1.) * V) * guc * .9); kaba = clamp(kaba + (s.z - .62) * .5 * guc, .06, 1.);
}`;
const HAVA = `float dg1 = texture2D(uGur, vDp.xz * .043 + vDp.y * .031).r, dg2 = texture2D(uGur, (vDp.xz + vDp.yy * vec2(1., -.7)) * .031 + .3).g;`;

/** Palet malzemesi: uv, N x N kareli palette bir kareyi gösterir. Karenin içindeki yer damar eksenini ve parça tohumunu taşır (bkz. sabitle).
 *  turDoku: aynı düzende R=tür*32, G=pürüzlülük, B=metal */
export function paletMal(harita, turDoku, N, ek = {}) {
  const m = std({ map: harita, ...ek }), uni = { uTur: { value: turDoku }, uDizR: dizi.renk, uDizN: dizi.nrp, uN: { value: N } }; m.userData.palet = N;
  m.onBeforeCompile = s => {
    hazirla(s, 'uniform sampler2D uTur; uniform float uN;\n' + AYRINTI, uni);
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `${BASLA} #include <map_fragment>
      vec4 dT = texture2D(uTur, vMapUv); vec2 dH = fract(vMapUv * uN); float dtur = floor(dT.r * 255. / 32. + .5); dKaba = dT.g; ${HAVA}
      if (dtur > .5 && dtur < 1.5 || dtur > 4.5 && dtur < 5.5) diffuseColor.rgb *= .8 + .4 * dH.y;
      ayrinti(dtur, floor(dH.x * 4.), dH.y, vDp, dNg, diffuseColor.rgb, dNw, dKaba);
      if (dtur < .5 || dtur > 1.5 && dtur < 2.5) { diffuseColor.rgb *= .86 + .28 * dg2; if (vDp.z > -9.9) { float dip = (1. - smoothstep(0., .8, vDp.y + (dg1 - .5) * .9)) * (1. - abs(dNg.y)); diffuseColor.rgb *= mix(vec3(1.), vec3(.7, .66, .56), dip); } }`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = dT.b;');
  };
  m.customProgramCacheKey = () => 'palet'; return m;
}

/** Kendi deseni olan yüzeye (halı, çini, kubbe) ayrıntı. fayans: [u, v] karo sayısı, derz kabartması ve sır */
export function desenMal(harita, { tur = TUR.siva, kaba = .8, fayans = null, metal = 0, ek2 = '', ...ek } = {}) {
  const m = std({ map: harita, metalness: metal, ...ek }), uni = { uDizR: dizi.renk, uDizN: dizi.nrp, uFay: { value: new THREE.Vector2(...(fayans || [0, 0])) } };
  m.onBeforeCompile = s => {
    hazirla(s, 'uniform vec2 uFay;\n' + AYRINTI, uni);
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `${BASLA} #include <map_fragment>
      dKaba = ${kaba.toFixed(3)}; ${HAVA} ayrinti(${tur.toFixed(1)}, 0., 0., vDp, dNg, diffuseColor.rgb, dNw, dKaba);
      ${fayans ? `{ vec2 f = fract(vMapUv * uFay) - .5; vec2 hu = floor(vMapUv * uFay); float ko = max(abs(f.x), abs(f.y)), gen = fwidth(vMapUv.x * uFay.x) + fwidth(vMapUv.y * uFay.y); float pah = smoothstep(.455, .49, ko) * (1. - smoothstep(.2, .6, gen));
        vec3 px = dFdx(vDp), py = dFdy(vDp); vec2 ux = dFdx(vMapUv), uy = dFdy(vMapUv); vec3 T_ = normalize(px * uy.y - py * ux.y), B_ = normalize(py * ux.x - px * uy.x); vec2 y = abs(f.x) > abs(f.y) ? vec2(sign(f.x), 0.) : vec2(0., sign(f.y));
        vec2 eg = fract(sin(vec2(dot(hu, vec2(12.7, 78.2)), dot(hu, vec2(39.3, 11.1)))) * 437.5) - .5; dNw = normalize(dNw + (T_ * y.x + B_ * y.y) * pah * .8 + (T_ * eg.x + B_ * eg.y) * .035); diffuseColor.rgb *= 1. - .45 * smoothstep(.482, .5, ko) * (1. - smoothstep(.3, .8, gen)); diffuseColor.rgb *= .93 + .14 * fract(eg.x * 7.); dKaba = mix(dKaba, .7, smoothstep(.48, .5, ko)); }` : ''}
      ${ek2}`);
  };
  m.customProgramCacheKey = () => 'desen' + tur + kaba + !!fayans + ek2; return m;
}

/** Toprak + çakıl + çimen. Köşe rengi ton çarpanı, `ot` özniteliği çimen payı, `cakil` çakıl payı */
export function zeminMal() {
  const a = takimAl('toprak'), b = takimAl('cakilli-toprak'), c = takimAl('cimen'), m = std({ vertexColors: true });
  const uni = { rA: a.renk, nA: a.nrp, rB: b.renk, nB: b.nrp, rC: c.renk, nC: c.nrp };
  m.onBeforeCompile = s => {
    hazirla(s, 'uniform sampler2D rA, nA, rB, nB, rC, nC; varying vec2 vPay;', uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 pay; varying vec2 vPay;').replace('#include <project_vertex>', 'vPay = pay;\n#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `${BASLA}
      vec2 p = vDp.xz; vec4 g1 = texture2D(uGur, p * .037), g2 = texture2D(uGur, p.yx * .19 + .37), g3 = texture2D(uGur, p * .83);
      vec3 cA = texture2D(rA, p / 2.3).rgb * vec3(1.8, 1.86, 1.86), sA = texture2D(nA, p / 2.3).xyz; float uz = smoothstep(.35, .65, g1.r);
      vec3 cA2 = texture2D(rA, p.yx / 3.7 + .21).rgb * vec3(1.8, 1.86, 1.86); cA = mix(cA, cA2, uz);
      float yk = dot(cA, vec3(.33)); vec3 col = cA, nr = sA; float w;
      w = smoothstep(.42, .62, vPay.y + (g2.r - .5) * .55 + (g3.b - .5) * .25);
      if (w > .01) { vec3 cB = texture2D(rB, p / 2.1).rgb * vec3(4.2, 4.1, 4.1), sB = texture2D(nB, p / 2.1).xyz; col = mix(col, cB, w); nr = mix(nr, sB, w); }
      w = smoothstep(.38, .62, vPay.x + (g2.r - .5) * .62 + (g3.b - .5) * .3);
      if (w > .01) { vec3 cC = mix(texture2D(rC, p / 1.7).rgb, texture2D(rC, p.yx / 2.9 + .4).rgb, uz), sC = texture2D(nC, p / 1.7).xyz; cC = mix(vec3(dot(cC, vec3(.3, .59, .11))), cC, 1.2) * mix(vec3(1.35, 1.75, .62), vec3(.9, 1.5, .5), g1.g); col = mix(col, cC, w); nr = mix(nr, sC, w); }
      col *= .7 + .6 * g1.g; col *= .88 + .24 * g2.r;
      dNw = normalize(dNg + vec3(nr.x * 2. - 1., 0., nr.y * 2. - 1.) * .95); dKaba = clamp(nr.z + .06, .5, 1.); diffuseColor.rgb *= col;`);
  };
  m.customProgramCacheKey = () => 'zemin'; return m;
}

/** Avlu döşemesi: eski kireçtaşı; köşe rengi nem/aşınma, `pay.x` ıslaklık */
export function dosemeMal() {
  const a = takimAl('doseme'), m = std({ vertexColors: true }), uni = { rA: a.renk, nA: a.nrp };
  m.onBeforeCompile = s => {
    hazirla(s, 'uniform sampler2D rA, nA; varying vec2 vPay;', uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 pay; varying vec2 vPay;').replace('#include <project_vertex>', 'vPay = pay;\n#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `${BASLA}
      vec2 p = vDp.xz, u = p / 2.75; vec4 g1 = texture2D(uGur, p * .041), g2 = texture2D(uGur, p * .23 + .2); vec3 c = texture2D(rA, u).rgb, sA = texture2D(nA, u).xyz;
      float L = dot(c, vec3(.3, .59, .11)); c = mix(vec3(L) * vec3(1.08, 1., .84), c, .5); c = pow(c, vec3(.5)) * vec3(1.16, 1.09, .98);         // koyu liken lekeleri yumuşasın
      c *= vec3(1.04, 1., .93) * (.86 + .3 * g1.g); c *= .92 + .16 * g2.r; float isl = smoothstep(.35, .65, vPay.x + (g2.r - .5) * .7);
      c *= mix(1., .5, isl); dNw = normalize(dNg + vec3(sA.x * 2. - 1., 0., sA.y * 2. - 1.) * mix(1., .55, isl)); dKaba = mix(sA.z * .92, .16 + .25 * g2.b, isl);
      c = mix(c, c * vec3(.66, .8, .42), smoothstep(.5, .72, vPay.y + (g2.r - .5) * .6) * .75); diffuseColor.rgb *= c;`);
  };
  m.customProgramCacheKey = () => 'doseme'; return m;
}

const RUZGAR = `uniform float uZaman; vec3 esinti(vec3 p, float g) { float a = uZaman * 1.3 + p.x * .35 + p.z * .27, b = uZaman * 3.1 + p.x * 1.9 + p.y * 1.3; return vec3(sin(a) * .6 + sin(b) * .25, sin(b * 1.3) * .12, cos(a * .8) * .5 + cos(b * .9) * .22) * g; }`;
const yaprakDoku = { value: null };
/** Yaprak kartı: çift yüzlü, güneşi arkadan geçiren. salinim: metre */
export function yaprakMal({ salinim = .035 } = {}) {
  const m = std({ map: yaprakDoku.value || (yaprakDoku.value = (() => { const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.image = Object.assign(document.createElement('canvas'), { width: 2, height: 2 }); const x = t.image.getContext('2d'); x.fillStyle = '#6f9a3a'; x.fillRect(0, 0, 2, 2); t.needsUpdate = true; is(resim('yaprak-demeti.webp').then(b => { t.dispose(); t.image = b; t.anisotropy = 4; t.needsUpdate = true; })); return t; })()),
    vertexColors: true, alphaTest: .42, side: THREE.DoubleSide, roughness: .62 }); m.alphaToCoverage = true; m.userData.yaprak = true;
  m.onBeforeCompile = s => {
    s.uniforms.uZaman = ruzgar; s.uniforms.uSal = { value: salinim };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSal;' + RUZGAR).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += esinti(position, uSal);');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal), nonPerturbedNormal = normal; float faceDirection = 1.;')
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
        #if NUM_DIR_LIGHTS > 0
        { float ark = pow(saturate(dot(normalize(vViewPosition), -directionalLights[0].direction) * .5 + .5), 2.); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.15, 1.2, .35) * directionalLights[0].color * (.035 + .16 * ark) * mix(.35, 1., gl_FrontFacing ? 0. : 1.); }
        #endif`);
  };
  m.customProgramCacheKey = () => 'yaprak'; return m;
}
/** Ot: dipte sabit, ucu sallanan örnekli ağ */
export function otMal() {
  const m = std({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 });
  m.onBeforeCompile = s => {
    s.uniforms.uZaman = ruzgar;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + RUZGAR).replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n vec3 yer_ = instanceMatrix[3].xyz; transformed += esinti(yer_, .06) * smoothstep(.0, .22, position.y);\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal), nonPerturbedNormal = normal; float faceDirection = 1.;');
  };
  m.customProgramCacheKey = () => 'ot'; return m;
}
/** Yere dökülmüş yapraklar için 4x2 kareli doku */
export function dokulenMal() {
  const t = new THREE.Texture(Object.assign(document.createElement('canvas'), { width: 2, height: 2 })); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; is(resim('dokulen-yaprak.webp').then(b => { t.dispose(); t.image = b; t.needsUpdate = true; }));
  const m = std({ map: t, alphaTest: .4, side: THREE.DoubleSide, roughness: .8 }); m.alphaToCoverage = true; return m;
}
/** Dalgalı su yüzeyi */
export function suMal() {
  const m = new THREE.MeshStandardMaterial({ color: 0x3f7f86, roughness: .05, metalness: 0, transparent: true, opacity: .82 });
  m.onBeforeCompile = s => {
    hazirla(s, 'uniform float uZaman;', { uZaman: ruzgar });
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `${BASLA} { vec2 p = vDp.xz; vec3 a = texture2D(uGur, p * .9 + uZaman * vec2(.05, .03)).rgb, b = texture2D(uGur, p.yx * 1.3 - uZaman * vec2(.04, .06)).rgb; dNw = normalize(dNg + vec3(a.r - b.g, 0., a.g - b.r) * .55); dKaba = .05; }`);
  };
  m.customProgramCacheKey = () => 'su'; return m;
}
/** Gökyüzü fotoğrafı (üst yarı küre) */
export const gokDoku = { value: tekPx(120, 160, 205, true) };
is(resim('gokyuzu.jpg').then(b => { const t = dokuYap(b, true, false); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 1; gokDoku.value = t; }));

/** Bütün başlangıç dokuları indiğinde (ya da vazgeçildiğinde) çözülür */
export const dokularHazir = new Promise(r => setTimeout(() => { const bekle = n => Promise.all(isler.slice()).then(() => isler.length > n ? bekle(isler.length) : r()); bekle(isler.length); }, 0));
