// Güneş, gökyüzü ve sis. Dolaylı ışığı grafik.js sahneden pişirir; yarı küre ışığı yalnızca pişmeden önce (veya eski çiziciyle) geçerlidir.
import * as THREE from 'three';
import { gokDoku } from './mekan/malzeme.js';

export const GUNES = new THREE.Vector3(13, 28, 14).normalize();       // güneşe doğru yön: öğleye yakın, 56 derece (misket dairesi güneşte kalır)
export const UFUK = new THREE.Color(0xb4d2ea);
const GOK_GLSL = `vec3 gokRenk(vec3 d) {
  vec2 u = vec2(atan(d.z, d.x) * .15915494 + uDon, clamp(1. - acos(clamp(d.y, -1., 1.)) / 3.14159265 * 1.88235, .002, .998));
  vec3 c = textureLod(uGok, u, 0.).rgb; float L = dot(c, vec3(.3, .59, .11)); c = mix(vec3(L), c, 1.12) * vec3(.98, 1.05, 1.1); c *= 1.15 + 1.6 * L * L;
  c = mix(c, uUfuk, 1. - smoothstep(-.02, .2, d.y)); return c; }`;
/** Gökyüzü kubbesi; doku inene kadar düz mavi */
export function gokYap() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: true, uniforms: { uGok: gokDoku, uUfuk: { value: UFUK }, uDon: { value: .597 - Math.atan2(GUNES.z, GUNES.x) / (Math.PI * 2) } },
    vertexShader: 'varying vec3 y; void main() { y = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 y; uniform sampler2D uGok; uniform vec3 uUfuk; uniform float uDon; ${GOK_GLSL}
      void main() { vec3 d = normalize(y); gl_FragColor = vec4(gokRenk(d) + vec3(1., .9, .7) * (pow(max(dot(d, vec3(${GUNES.toArray().map(v => v.toFixed(5)).join()})), 0.), 900.) * 6.), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
  const n = new THREE.Mesh(new THREE.SphereGeometry(100, 40, 24), m); n.name = 'gokyuzu'; n.frustumCulled = false; n.renderOrder = 1000; n.userData.pisme = false; return n; // en son çizilir, boş kalan yeri doldurur
}
/** Öğleden önce yaz güneşi. Güneş ışığını döndürür. */
export function isikKur(sahne) {
  sahne.background = null; sahne.fog = new THREE.Fog(UFUK.getHex(), 38, 135);
  const h = new THREE.HemisphereLight(0xcfe4ff, 0xb89b72, 1.5), gok = gokYap(); h.name = 'yari-kure'; sahne.add(h, gok);
  const g = new THREE.DirectionalLight(0xffe2b4, 5.2); g.name = 'gunes'; g.target.position.set(0, 0, 3); g.position.copy(g.target.position).addScaledVector(GUNES, 42);
  g.castShadow = true; g.shadow.mapSize.set(2048, 2048); g.shadow.bias = -0.0005; g.shadow.normalBias = 0.035; g.shadow.radius = 2;
  Object.assign(g.shadow.camera, { left: -28, right: 28, top: 27, bottom: -27, near: 1, far: 90 });
  sahne.add(g, g.target); return g;
}
/** Eski, son işlemsiz çizici (önizleme ve yedek) */
export function cizerKur(tuval) {
  const c = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' }); c.shadowMap.enabled = true; c.shadowMap.type = THREE.PCFShadowMap;
  c.toneMapping = THREE.ACESFilmicToneMapping; c.toneMappingExposure = 0.8; c.setPixelRatio(Math.min(devicePixelRatio, 1.75)); return c;
}
