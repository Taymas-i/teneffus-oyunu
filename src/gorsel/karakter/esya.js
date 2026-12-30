// Yere, duvara, askıya konan kılık parçaları. Çocukların giydiğiyle aynı geometri ve desen.
import * as THREE from 'three';
import { onbellek } from './model.js';
import { TERLIK_TABAN, takkeGeo, takkeMal, terlikGeo, terlikMal, yelekGeo, yelekMal } from './kilik.js';

function mesh(geo, mal, ata) { const m = new THREE.Mesh(geo, mal); m.castShadow = m.receiveShadow = true; ata.add(m); return m; }
/** Orijin alt orta */
export function takkeYap(id) { const g = new THREE.Group(); mesh(takkeGeo(id), takkeMal(id), g); return g; }
/** Askıda durur; orijin yaka (üst orta), aşağı ~0.4 m sarkar, önü +Z */
export function yelekYap(id) { const g = new THREE.Group(), geo = onbellek('yelekAski', () => { const y = yelekGeo(false, true).clone().translate(0, -.94, 0).scale(.95, .92, .6); y.computeVertexNormals(); return y; }); mesh(geo, yelekMal(id), g); return g; }
/** Çift, yerde; orijin y=0, burunlar +Z */
export function terlikYap(id) { const g = new THREE.Group(), geo = onbellek('terlikYer' + id, () => { const y = terlikGeo(id, true).clone(), p = y.attributes.position; for (let i = 0; i < p.count; i++) { const s = p.getX(i) > 0 ? 1 : -1; p.setX(i, p.getX(i) - s * .038 + s * p.getZ(i) * .1); } return y.translate(0, TERLIK_TABAN, 0); }); mesh(geo, terlikMal(), g); return g; }
