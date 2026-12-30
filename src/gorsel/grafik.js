// Görüntü kalitesi: WebGL2 + kendi son işlem zinciri.
//  1) Dolaylı ışık: hareketsiz mekândan bir kez "gökyüzü görünürlüğü" hacmi (3B doku) ve güneşli zemin haritası pişirilir.
//     Bütün ışıklı malzemeler (karakterler dahil) kendiliğinden kullanır: revak altı, cami içi, ağaç gölgesi gerçekten loştur.
//  2) Kare: sahne (HDR, çoklu örnekleme) -> yarım çözünürlük ortam kapatması -> parıltı -> filmsel ton + sıcak renk düzeltme + keskinlik.
// Çözünürlük cizer'den okunur: cizer.setPixelRatio()/setSize() ile dışarıdan değiştirilebilir.
import * as THREE from 'three';
import { UFUK, GUNES, gokYap } from './isik.js';
import { dokularHazir, anizotropi, kanca } from './mekan/malzeme.js';

export const KALITE = {
  dusuk: { ornek: 0, ao: 0, parilti: 0, golge: 1024, golgeAra: 3, aniz: 2, keskin: .25 },
  orta: { ornek: 4, ao: 8, parilti: 1, golge: 2048, golgeAra: 2, aniz: 4, keskin: .2 },
  yuksek: { ornek: 4, ao: 20, parilti: 1, golge: 4096, golgeAra: 1, aniz: 16, keskin: .16 },
};

// ---------- 1) dolaylı ışık
const KUTU = { min: new THREE.Vector3(-17.2, -.3, -26), boy: new THREE.Vector3(34.4, 12, 57), n: [120, 28, 200] };  // hücre ~ 0.29 x 0.43 x 0.285 m
const pisik = { uGiVar: { value: 0 }, uGiHacim: { value: null }, uGiZemin: { value: null }, uGiGok: { value: new THREE.Color(.62, .82, 1.12).multiplyScalar(5.4) }, uGiSek: { value: new THREE.Color(1.0, .8, .56).multiplyScalar(8) }, uGiIc: { value: new THREE.Color(1, .92, .82).multiplyScalar(1.15) } };
const v3 = v => `vec3(${v.toArray().map(x => x.toFixed(4)).join()})`;
const GI_BILDIR = `varying vec3 vGiP; uniform float uGiVar; uniform mediump sampler3D uGiHacim; uniform sampler2D uGiZemin; uniform vec3 uGiGok, uGiSek, uGiIc;
const vec3 GI0 = ${v3(KUTU.min)}, GIB = ${v3(KUTU.boy)};`;
const GI_UYGULA = `#include <lights_fragment_maps>
if (uGiVar > .5) {
  vec3 gn = inverseTransformDirection(normal, viewMatrix), gp = vGiP + gn * .24, gu = (gp - GI0) / GIB; vec4 gh = texture(uGiHacim, gu.xzy);
  float dis = clamp(max(max(abs(gu.x - .5), abs(gu.z - .5)) * 2., gu.y) * 12. - 11., 0., 1.); gh = mix(gh, vec4(0., .75, 0., .5), dis);
  float gg = max(gh.a + dot(gh.xyz, gn) * .6667, 0.), gz = mix(texture(uGiZemin, ((vGiP.xz + gn.xz * 1.1) - GI0.xz) / GIB.xz).r, .85, dis);
  float ic = smoothstep(7.1, 6.9, abs(vGiP.x)) * smoothstep(-10., -10.5, vGiP.z) * smoothstep(-24.2, -24., vGiP.z);
  irradiance = uGiGok * gg + uGiSek * gz * (.52 - .48 * gn.y) * (.35 + .65 * exp(-max(vGiP.y, 0.) * .22)) + uGiIc * ic * (.8 - .25 * gn.y);
  #ifdef STANDARD
    vec3 gr = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix); float gs = clamp(gh.a * 1.3 + dot(gh.xyz, gr) * .8, 0., 1.); radiance = radiance * gs + uGiIc * ic * .16 + uGiSek * gz * .1 * (1. - gs);
  #endif
}`;
function giYama(s) {
  if (!s.fragmentShader?.includes('#include <lights_fragment_maps>') || s.vertexShader.includes('vGiP')) return;
  Object.assign(s.uniforms, pisik);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGiP;').replace('#include <fog_vertex>', `#include <fog_vertex>
  { vec4 q = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
    q = instanceMatrix * q;
  #endif
    vGiP = (modelMatrix * q).xyz; }`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GI_BILDIR).replace('#include <lights_fragment_maps>', GI_UYGULA);
}
kanca.ek = giYama; // bütün ışıklı malzemelere eklenir (bkz. malzeme.js)

const TAM_V = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const tamGeo = new THREE.BufferGeometry(); tamGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tamGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const tamKam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tamAg = new THREE.Mesh(tamGeo); tamAg.frustumCulled = false;
const gec = (parca, uni, ek = {}) => new THREE.ShaderMaterial({ vertexShader: TAM_V, fragmentShader: parca, uniforms: uni, depthTest: false, depthWrite: false, toneMapped: false, ...ek });
function tamCiz(c, m, hedef, katman = 0) { tamAg.material = m; c.setRenderTarget(hedef, katman); c.render(tamAg, tamKam); }

/** Hareketsiz gruplardan (userData.pisir) gökyüzü görünürlüğü ve güneşli zemin haritası üretir. ~100-250 ms, bir kez. */
function pisir(c, sahne, hafif) {
  const kok = sahne.children.filter(n => n.userData.pisir); if (!kok.length) return false;
  const [nx, ny, nz] = KUTU.n, sut = 7, sat = Math.ceil(ny / sut), D = hafif ? 512 : 1024, eski = { oto: c.autoClear, golge: c.shadowMap.enabled }; c.autoClear = false; c.shadowMap.enabled = false;
  const derin = new THREE.WebGLRenderTarget(D, D, { depthTexture: new THREE.DepthTexture(D, D, THREE.UnsignedIntType), generateMipmaps: false }), HF = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false };
  derin.depthTexture.minFilter = derin.depthTexture.magFilter = THREE.NearestFilter;
  const atlas = new THREE.WebGLRenderTarget(nx * sut, nz * sat, HF), ps = new THREE.Scene(), duz = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false }), kart = new Map();
  for (const k of kok) { k.updateMatrixWorld(true); k.traverse(n => { if (!n.isMesh || n.isInstancedMesh || n.userData.pisme === false) return; const m = n.material; if (m.transparent) return; let b = duz; if (m.alphaTest) { if (!kart.has(m)) kart.set(m, new THREE.MeshBasicMaterial({ map: m.map, alphaTest: m.alphaTest, side: THREE.DoubleSide, colorWrite: false })); b = kart.get(m); } const y = new THREE.Mesh(n.geometry, b); y.matrixAutoUpdate = false; y.matrix.copy(n.matrixWorld); y.frustumCulled = false; ps.add(y); }); }
  const R = 36, kam = new THREE.OrthographicCamera(-R, R, R, -R, 0, 2 * R + 20), orta = new THREE.Vector3(0, 3, 2.5), uni = { d: { value: derin.depthTexture }, pv: { value: new THREE.Matrix4() }, y: { value: new THREE.Vector3() }, a: { value: 1 } };
  const YON = hafif ? 24 : 72, KONUM = `vec3 g0 = ${v3(KUTU.min)}, gb = ${v3(KUTU.boy)};`;
  const birik = gec(`uniform sampler2D d; uniform mat4 pv; uniform vec3 y; uniform float a; void main() { ${KONUM} vec2 px = gl_FragCoord.xy - .5; vec2 kr = floor(px / vec2(${nx}., ${nz}.)); vec2 ic = px - kr * vec2(${nx}., ${nz}.) + .5; float k = kr.x + kr.y * ${sut}.;
    vec3 p = g0 + gb * vec3(ic.x / ${nx}., (k + .5) / ${ny}., ic.y / ${nz}.); vec3 q = (pv * vec4(p, 1.)).xyz * .5 + .5; float g = q.z - .0015 < texture2D(d, q.xy).r ? a : 0.; gl_FragColor = vec4(y * 1.5 * g, .5 * g); }`, uni, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true });
  const bak = y => { kam.position.copy(orta).addScaledVector(y, R + 8); kam.up.set(Math.abs(y.y) > .9 ? 1 : 0, Math.abs(y.y) > .9 ? 0 : 1, 0); kam.lookAt(orta); kam.updateMatrixWorld(); uni.pv.value.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse); uni.y.value.copy(y); c.setRenderTarget(derin); c.clear(); c.render(ps, kam); };
  c.setRenderTarget(atlas); c.setClearColor(0, 0); c.clear(); uni.a.value = 1 / YON; const y = new THREE.Vector3();
  for (let i = 0; i < YON; i++) { const h = (i + .5) / YON, t = i * 2.39996323, s = Math.sqrt(1 - h * h); y.set(Math.cos(t) * s, h, Math.sin(t) * s); bak(y); tamCiz(c, birik, atlas); }
  const hacim = new THREE.WebGL3DRenderTarget(nx, nz, ny, HF); hacim.texture.wrapR = THREE.ClampToEdgeWrapping; const ku = { a: { value: atlas.texture }, k: { value: 0 } };
  const kopya = gec(`uniform sampler2D a; uniform float k; void main() { gl_FragColor = texelFetch(a, ivec2(gl_FragCoord.xy) + ivec2(int(mod(k, ${sut}.)) * ${nx}, int(floor(k / ${sut}.)) * ${nz}), 0); }`, ku);
  for (let k = 0; k < ny; k++) { ku.k.value = k; tamCiz(c, kopya, hacim, k); }
  // güneşli zemin: tek yön, sonra iki geçişli geniş bulanıklık
  bak(GUNES.clone()); const zx = 172, zz = 285, z1 = new THREE.WebGLRenderTarget(zx, zz, HF), z2 = new THREE.WebGLRenderTarget(zx, zz, HF);
  tamCiz(c, gec(`varying vec2 u; uniform sampler2D d; uniform mat4 pv; void main() { ${KONUM} float t = 0.; for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i % 2), float(i / 2)) * .1 - .05; vec3 p = vec3(g0.x + gb.x * u.x + o.x, .06, g0.z + gb.z * u.y + o.y), q = (pv * vec4(p, 1.)).xyz * .5 + .5; t += q.z - .001 < texture2D(d, q.xy).r ? .25 : 0.; } gl_FragColor = vec4(t); }`, uni), z1);
  for (const [a, b, yx, yy] of [[z1, z2, 1 / zx, 0], [z2, z1, 0, 1 / zz]]) tamCiz(c, gec(`varying vec2 u; uniform sampler2D a; void main() { float t = 0., w = 0.; for (int i = -16; i <= 16; i++) { float k = exp(-float(i * i) / 90.); t += k * texture2D(a, u + vec2(${yx.toFixed(6)}, ${yy.toFixed(6)}) * float(i)).r; w += k; } gl_FragColor = vec4(t / w); }`, { a: { value: a.texture } }), b);
  pisik.uGiHacim.value?.dispose?.(); pisik.uGiHacim.value = hacim.texture; pisik.uGiZemin.value = z1.texture; pisik.uGiVar.value = 1;
  derin.depthTexture.dispose(); derin.dispose(); atlas.dispose(); z2.dispose(); c.setRenderTarget(null); c.autoClear = eski.oto; c.shadowMap.enabled = eski.golge; const h = sahne.getObjectByName('yari-kure'); if (h) h.visible = false; return true;
}
/** Gökyüzü + sıcak zemin yansımasından ortam haritası */
function ortamYap(c) {
  const s = new THREE.Scene(), g = gokYap(); s.add(g, new THREE.Mesh(new THREE.SphereGeometry(50, 24, 10, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), new THREE.MeshBasicMaterial({ color: new THREE.Color(.62, .5, .36), side: THREE.BackSide, toneMapped: false })));
  g.material.toneMapped = false; const p = new THREE.PMREMGenerator(c), t = p.fromScene(s, 0, .1, 200).texture; p.dispose(); return t;
}

// ---------- 2) son işlem
const DERIN = `uniform sampler2D uDer; uniform vec4 uKam; uniform vec2 uYak; float uzak(vec2 u) { float z = textureLod(uDer, u, 0.).r; return uYak.x * uYak.y / (uYak.y - z * (uYak.y - uYak.x)); } vec3 yer(vec2 u) { float z = uzak(u); return vec3((u * 2. - 1.) * uKam.xy * z, -z); }`;
const AO = n => `varying vec2 u; ${DERIN} uniform vec2 uPx; void main() { vec3 p = yer(u); if (-p.z > 70.) { gl_FragColor = vec4(1., 1., 0., 1.); return; }
  vec3 r1 = yer(u + vec2(uPx.x, 0.)) - p, l1 = p - yer(u - vec2(uPx.x, 0.)), t1 = yer(u + vec2(0., uPx.y)) - p, b1 = p - yer(u - vec2(0., uPx.y)); vec3 n = normalize(cross(abs(r1.z) < abs(l1.z) ? r1 : l1, abs(t1.z) < abs(b1.z) ? t1 : b1));
  float f = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831853, R = .62, e = 0., ra = min(R * uKam.z / -p.z, .16);
  for (int i = 0; i < ${n}; i++) { float k = (float(i) + .5) / ${n}., a = f + float(i) * 2.39996; vec2 o = vec2(cos(a), sin(a) * uKam.w) * ra * k; vec3 v = yer(u + o) - p; float d2 = dot(v, v), nv = dot(v, n) - .012 + p.z * .0012; e += max(nv, 0.) / sqrt(d2 + .0004) * clamp(1. - d2 / (R * R), 0., 1.); }
  gl_FragColor = vec4(clamp(1. - e * 2.1 / ${n}., 0., 1.), clamp(-p.z / 70., 0., 1.), 0., 1.); }`;
const AO_YAY = `varying vec2 u; uniform sampler2D a; uniform vec2 y; void main() { vec2 c = texture2D(a, u).rg; float t = c.r, w = 1.; for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec2 s = texture2D(a, u + y * float(i)).rg; float k = exp(-float(i * i) * .12) * max(0., 1. - abs(s.g - c.g) * 70. / (.12 + c.g * 2.5)); t += s.r * k; w += k; } gl_FragColor = vec4(t / w, c.g, 0., 1.); }`;
const IN = ilk => `varying vec2 u; uniform sampler2D a; uniform vec2 p; vec3 o(vec2 k) { vec3 c = min(texture2D(a, u + k * p).rgb, vec3(24.)); ${ilk ? 'float L = max(c.r, max(c.g, c.b)); c *= smoothstep(1.15, 2.6, L);' : ''} return c; }
  void main() { vec3 A = o(vec2(-1., -1.)), B = o(vec2(1., -1.)), C = o(vec2(-1., 1.)), D = o(vec2(1., 1.)); ${ilk ? 'float w1 = 1. / (1. + A.g), w2 = 1. / (1. + B.g), w3 = 1. / (1. + C.g), w4 = 1. / (1. + D.g); gl_FragColor = vec4((A * w1 + B * w2 + C * w3 + D * w4) / (w1 + w2 + w3 + w4), 1.);' : 'gl_FragColor = vec4((A + B + C + D) * .25, 1.);'} }`;
const CIK = `varying vec2 u; uniform sampler2D a; uniform vec2 p; void main() { vec3 t = texture2D(a, u).rgb * 4.; for (int i = 0; i < 4; i++) { float x = i < 2 ? -1. : 1., y = i % 2 == 0 ? -1. : 1.; t += texture2D(a, u + vec2(x, y) * p).rgb + texture2D(a, u + (i < 2 ? vec2(x * (i == 0 ? 1. : -1.), 0.) : vec2(0., i == 2 ? 1. : -1.)) * p).rgb * 2.; } gl_FragColor = vec4(t / 16. * .85, 1.); }`;
const SON = (ao, par) => `varying vec2 u; uniform sampler2D uRenk, uAo, uPar; uniform vec2 uPx; uniform float uPoz, uKes, uT;
  vec3 aces(vec3 c) { const mat3 G = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777), C = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602); c = G * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081); return C * c; }
  vec3 al(vec2 k) { return max(texture2D(uRenk, u + k * uPx).rgb, 0.); }
  void main() { vec3 c = al(vec2(0.)); vec3 k1 = al(vec2(1., 0.)), k2 = al(vec2(-1., 0.)), k3 = al(vec2(0., 1.)), k4 = al(vec2(0., -1.)), en = min(c, min(min(k1, k2), min(k3, k4))), ust = max(c, max(max(k1, k2), max(k3, k4)));
    c = clamp(c + (c - (k1 + k2 + k3 + k4) * .25) * uKes * 2., en, ust);
    ${ao ? 'float L0 = dot(c, vec3(.3, .59, .11)), a = texture2D(uAo, u).r; a = mix(a, 1., smoothstep(.8, 2.6, L0) * .55); c *= mix(vec3(a * a * .5 + a * .5) * vec3(1.03, 1., .97), vec3(1.), a);' : ''}
    ${par ? 'c += texture2D(uPar, u).rgb * vec3(1., .93, .82) * .1;' : ''}
    c = aces(c * uPoz); c = pow(max(c, 0.), vec3(1. / 2.2)); float L = dot(c, vec3(.3, .59, .11));
    c = mix(vec3(L), c, 1.09); c = mix(c, c * c * (3. - 2. * c), .16);                                   // canlılık, hafif S eğrisi
    c *= mix(vec3(.965, .985, 1.05), vec3(1.035, 1.005, .945), smoothstep(.12, .75, L));                  // gölge serin, ışık sıcak
    vec2 v = (u - .5) * vec2(1.05, .95); c *= 1. - dot(v, v) * .38; c += (fract(52.9829 * fract(dot(gl_FragCoord.xy + uT, vec2(.0671, .00583)))) - .5) / 255. * 1.6;
    gl_FragColor = vec4(c, 1.); }`;

/** Son işlemli çizici. Dönüş: { cizer, boyut(w,h), ciz(sahne, kamera, dt), kalite(ad?), bilgi() } */
export async function grafikKur(tuval, { kalite: ilkKalite, bekle = 4000 } = {}) {
  const c = new THREE.WebGLRenderer({ canvas: tuval, antialias: false, alpha: false, stencil: false, depth: false, powerPreference: 'high-performance' }), gl = c.getContext(), ex = gl.getExtension('WEBGL_debug_renderer_info'), kart = ex ? gl.getParameter(ex.UNMASKED_RENDERER_WEBGL) : '';
  c.shadowMap.enabled = true; c.shadowMap.type = THREE.PCFShadowMap; c.shadowMap.autoUpdate = false; c.info.autoReset = false; c.toneMapping = THREE.NoToneMapping; c.outputColorSpace = THREE.LinearSRGBColorSpace; c.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  gl.getExtension('EXT_color_buffer_float');
  const HF = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }, st = new THREE.Vector2();
  const yazilim = /swiftshader|llvmpipe|basic render/i.test(kart);
  let ad = ilkKalite || (yazilim ? 'dusuk' : /nvidia|geforce|rtx|radeon rx|arc\b|apple m/i.test(kart) ? 'yuksek' : 'orta'), K = KALITE[ad], ana, aoA, aoB, par = [], m = {}, W = 0, H = 0, no = 0, pisti = 0, ortam = null, sonGolge = 0, poz = 0, ekPoz = 1;
  const at = l => { for (const r of l) { r?.depthTexture?.dispose(); r?.dispose(); } };
  function kur() {
    const eskiM = m; at([ana, aoA, aoB, ...par]); m = {}; par = []; aoA = aoB = null;
    const dt = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter; ana = new THREE.WebGLRenderTarget(W, H, { ...HF, depthBuffer: true, depthTexture: dt, samples: K.ornek, stencilBuffer: false });
    if (K.ao) { const w = Math.ceil(W / 2), h = Math.ceil(H / 2), a = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false, type: THREE.HalfFloatType, format: THREE.RGFormat }; aoA = new THREE.WebGLRenderTarget(w, h, a); aoB = new THREE.WebGLRenderTarget(w, h, a);
      m.ao = gec(AO(K.ao), { uDer: { value: dt }, uKam: { value: new THREE.Vector4() }, uYak: { value: st.clone() }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) } }); m.yayX = gec(AO_YAY, { a: { value: aoA.texture }, y: { value: new THREE.Vector2(1 / w, 0) } }); m.yayY = gec(AO_YAY, { a: { value: aoB.texture }, y: { value: new THREE.Vector2(0, 1 / h) } }); }
    if (K.parilti) { let w = W, h = H; for (let i = 0; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); par.push(new THREE.WebGLRenderTarget(w, h, HF)); } m.in0 = gec(IN(true), { a: { value: null }, p: { value: new THREE.Vector2() } }); m.in1 = gec(IN(false), { a: { value: null }, p: { value: new THREE.Vector2() } }); m.cik = gec(CIK, { a: { value: null }, p: { value: new THREE.Vector2() } }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }); }
    m.son = gec(SON(!!K.ao, !!K.parilti), { uRenk: { value: ana.texture }, uAo: { value: aoA?.texture }, uPar: { value: par[0]?.texture }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) }, uPoz: { value: 1 }, uKes: { value: K.keskin }, uT: { value: 0 } });
    for (const k in eskiM) eskiM[k].dispose(); // yenileri derlenmiş programı devralsın diye en son
  }
  const g = {
    cizer: c, pisik,
    boyut(w, h) { c.setSize(w, h, false); },
    kalite(yeni) { if (yeni && KALITE[yeni]) { ad = yeni; K = KALITE[ad]; W = 0; sonGolge = 0; anizotropi(K.aniz); } return ad; },
    /** Mekân değişirse yeniden pişirir */
    yenidenPisir() { pisti = 0; },
    poz(k) { ekPoz = k; },
    bilgi() { return { kalite: ad, kart, en: W, boy: H, cizim: c.info.render.calls, ucgen: c.info.render.triangles, pisti: !!pisti }; },
    /** İlk kareden önce çağrılırsa (await) gölgeleyiciler paralel derlenir, ilk kare takılmaz */
    async hazirla(sahne, kamera) { if (!pisti) { pisti = pisir(c, sahne, yazilim) ? 1 : 0; ortam ||= ortamYap(c); sahne.environment = ortam; sahne.environmentIntensity = .9; } await c.compileAsync(sahne, kamera); },
    ciz(sahne, kamera, dt = .016) {
      c.getDrawingBufferSize(st); if (st.x !== W || st.y !== H) { W = Math.max(2, st.x); H = Math.max(2, st.y); kur(); }
      if (!pisti) { pisti = pisir(c, sahne, yazilim) ? 1 : 0; ortam ||= ortamYap(c); sahne.environment = ortam; sahne.environmentIntensity = .9; c.setRenderTarget(null); }
      if (sonGolge !== K.golge) { sonGolge = K.golge; sahne.traverse(n => { if (n.isDirectionalLight && n.castShadow) { n.shadow.mapSize.set(K.golge, K.golge); n.shadow.radius = K.golge > 2048 ? 2.6 : 1.6; n.shadow.map?.dispose(); n.shadow.map = null; } }); no = 0; }
      c.info.reset(); c.shadowMap.needsUpdate = no++ % K.golgeAra === 0;
      c.setRenderTarget(ana); c.setClearColor(UFUK, 1); c.clear(); c.render(sahne, kamera);
      const cizim = { ...c.info.render };
      if (m.ao) { const t = Math.tan(kamera.fov * Math.PI / 360) / kamera.zoom, u = m.ao.uniforms; u.uKam.value.set(t * kamera.aspect, t, .5 / (t * kamera.aspect), W / H); u.uYak.value.set(kamera.near, kamera.far); tamCiz(c, m.ao, aoA); tamCiz(c, m.yayX, aoB); tamCiz(c, m.yayY, aoA); }
      if (par.length) { for (let i = 0; i < par.length; i++) { const k = i ? m.in1 : m.in0, a = i ? par[i - 1] : ana; k.uniforms.a.value = a.texture; k.uniforms.p.value.set(1 / a.width, 1 / a.height); tamCiz(c, k, par[i]); } const oto = c.autoClear; c.autoClear = false; for (let i = par.length - 1; i > 0; i--) { m.cik.uniforms.a.value = par[i].texture; m.cik.uniforms.p.value.set(1 / par[i].width, 1 / par[i].height); tamCiz(c, m.cik, par[i - 1]); } c.autoClear = oto; }
      // göz uyumu: cami içine girince yavaşça açılır
      const p = kamera.getWorldPosition(tmp), ic = Math.min(1, Math.max(0, (-9.4 - p.z) / 1.6)) * (Math.abs(p.x) < 7.2 && p.z > -24.4 && p.y < 11 ? 1 : 0), dis = Math.min(1, Math.max(0, (p.z - 6) / 3)), h = 1.0 + .32 * ic - .2 * dis; // güneşli dış avluda göz kısılır
      poz = poz && dt < .5 ? poz + (h - poz) * (1 - Math.exp(-dt * 2.2)) : h; if (no < 3) poz = h;
      m.son.uniforms.uPoz.value = poz * ekPoz; m.son.uniforms.uT.value = (no * 5.588) % 64; tamCiz(c, m.son, null); Object.assign(c.info.render, { calls: cizim.calls, triangles: cizim.triangles });
    },
  }; const tmp = new THREE.Vector3();
  anizotropi(K.aniz); await Promise.race([dokularHazir, new Promise(r => setTimeout(r, bekle))]); return g;
}
