import * as THREE from 'three';
/** Öğleden önce yaz güneşi. */
export function isikKur(sahne) {
  sahne.background = new THREE.Color(0x9fd3ee); sahne.fog = new THREE.Fog(0xbfe0ee, 45, 110);
  sahne.add(new THREE.HemisphereLight(0xcfe8ff, 0xb89b72, 1.5));
  const g = new THREE.DirectionalLight(0xffe6b8, 2.9); g.position.set(16, 30, 24); g.target.position.set(0, 0, 5);
  g.castShadow = true; g.shadow.mapSize.set(2048, 2048); g.shadow.bias = -0.0004; g.shadow.normalBias = 0.03;
  Object.assign(g.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 1, far: 80 });
  sahne.add(g, g.target); return g;
}
export function cizerKur(tuval) {
  const c = new THREE.WebGLRenderer({ canvas: tuval, antialias: true }); c.shadowMap.enabled = true; c.shadowMap.type = THREE.PCFShadowMap;
  c.toneMapping = THREE.ACESFilmicToneMapping; c.toneMappingExposure = 1.0; c.setPixelRatio(Math.min(devicePixelRatio, 1.75)); return c;
}
