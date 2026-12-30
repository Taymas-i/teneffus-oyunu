// Yere, duvara, askıya konan kılık parçaları. Çocukların giydiğiyle aynı geometri.
import * as THREE from 'three';
import { COCUKLAR, COCUK_BOYU } from '../../sozlesme.js';
import { MATCIFT } from './insan.js';
import { BILEK, TERLIK_TABAN, takkeGeo, terlikGeo, yelekGeo } from './kilik.js';

function mesh(geo, ata) { const m = new THREE.Mesh(geo, MATCIFT); m.castShadow = m.receiveShadow = true; ata.add(m); return m; }
/** Orijin alt orta */
export function takkeYap(id) { const g = new THREE.Group(); mesh(takkeGeo(id), g); return g; }
/** Askıda durur; orijin yaka (üst orta), aşağı 0.38 m sarkar, önü +Z */
export function yelekYap(id) { const g = new THREE.Group(), m = mesh(yelekGeo(id), g); m.position.y = -0.384; m.scale.z = 0.62; return g; }
/** Çift, yerde; orijin y=0, burunlar +Z */
export function terlikYap(id) {
  const g = new THREE.Group();
  for (const s of [1, -1]) { const m = mesh(terlikGeo(id), g); m.position.set(s * 0.062, BILEK + TERLIK_TABAN, -0.02); m.rotation.y = s * 0.09; }
  return g;
}
