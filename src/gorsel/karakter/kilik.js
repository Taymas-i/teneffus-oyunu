// Değişen kılık parçalarının geometrisi. Hem çocukların üstünde hem esya.js'de aynı geometri kullanılır.
import { COCUKLAR } from '../../sozlesme.js';
import { birlestir, boya, elips, koy, onbellek, ton, torna, yuzey } from './insan.js';

// Gövde kalıbı: kalça ekleminden yukarı [yarıçap, y]; yelek bunun biraz dışından geçer
export const GOVDE = [[0.137, 0.0], [0.136, 0.08], [0.138, 0.16], [0.144, 0.23], [0.143, 0.29], [0.128, 0.335], [0.092, 0.366], [0.05, 0.378]];
export const GOVDE_Z = 0.76;
const K2 = [0xb9c4cc, 0xe76f9b, 0xf4e3b0, 0xf2efe6, 0x8a7a5c, 0x4d8f86, 0xf4d8a0, 0x7b4fc9, 0xd9b26a, 0xffffff]; // takkenin ikinci rengi

/** Takke; orijin alt orta, yarıçap ~0.18, yükseklik ~0.135 */
export const takkeGeo = id => onbellek('takke' + id, () => {
  const r = COCUKLAR[id].takke, r2 = K2[id], koyu = ton(r, 0x40301f, 0.2), n = 24;
  const g = torna([[0.172, 0.0], [0.181, 0.004], [0.182, 0.026], [0.18, 0.05], [0.174, 0.076], [0.158, 0.1], [0.122, 0.119], [0.065, 0.129], [0, 0.132]], n);
  const desen = (i, j) => { // i: çevre dilimi, j: 0 iç kenar .. 7 tepe
    if (j <= 1) return j === 1 && id !== 4 ? ton(r, r2, id === 0 ? 0.6 : 1) : koyu;
    switch (id) {
      case 0: return (j === 3 && i % 2) || (j >= 5 && i % 6 === 0) ? r2 : r;       // beyaz örgü, delik sırası
      case 1: return j === 3 && i % 3 === 0 ? r2 : j === 7 ? r2 : r;               // çiçekli şerit
      case 2: return j === 3 && i % 2 || j === 4 && !(i % 2) ? r2 : r;             // dama kuşak
      case 3: return j === 3 || j === 5 ? r2 : r;                                  // iki beyaz halka
      case 4: return j === 2 || j === 6 ? r2 : r;                                  // sade, kahve halka
      case 5: return i % 4 < 2 && j < 5 ? r2 : r;                                  // geniş dikey çubuk
      case 6: return i % 6 === 0 ? r2 : r;                                         // altı dilim
      case 7: return j === 3 ? r2 : j === 5 && i % 2 ? r2 : r;                     // mor kuşak
      case 8: return i % 2 && j === 2 || j === 4 ? r2 : r;                         // hardal kuşak
      default: return (i + j) % 4 === 0 ? r2 : r;                                  // çapraz benek
    }
  };
  return birlestir([boya(g, u => desen(Math.floor(u / 16), Math.floor(u % 16 / 2))), boya(koy(elips(0.018, 0.012, 0.018, 8, 5), 0, 0.132, 0), r2)]);
});

/** Önü açık yelek; orijin gövdenin kalça noktası */
export const yelekGeo = id => onbellek('yelek' + id, () => {
  const r = COCUKLAR[id].yelek, koyu = ton(r, 0x20140c, 0.35), acik = ton(r, 0xfff6df, 0.7), n = 24, ara = 0.95, pr = [];
  const ys = [-0.012, 0.012, 0.055, 0.1, 0.145, 0.19, 0.235, 0.28, 0.315, 0.345, 0.366, 0.378];
  for (const y of ys) { let i = GOVDE.findIndex(p => p[1] >= y); if (i < 1) i = 1; const [a, b] = [GOVDE[i - 1], GOVDE[i]], k = Math.max(0, (y - a[1]) / (b[1] - a[1])); pr.push([a[0] + (b[0] - a[0]) * k + (y < 0.05 ? 0.024 : 0.016), y + 0.006]); }
  pr[pr.length - 1][0] = 0.07;
  const m = pr.length - 1, g = torna(pr, n, GOVDE_Z + 0.03, ara / 2, Math.PI * 2 - ara);
  const desen = (i, j) => { // arkası n/2 dolayında
    const d = Math.abs(i - (n - 1) / 2);
    if (i === 0 || i === n - 1 || j === 0 || j >= m - 1) return id === 1 || id === 9 ? acik : koyu;
    switch (id) {
      case 0: return j === 4 || j === 5 ? 0xfff3e0 : r;                          // göğüste beyaz bant
      case 1: return j === 2 && i % 2 ? 0xffd166 : r;                            // etekte sarı benek
      case 2: return j >= 6 ? koyu : r;                                          // koyu omuz
      case 3: return i % 4 === 1 ? acik : r;                                     // dikey çizgi
      case 4: return j === 3 && d > 6 || d < 0.6 ? koyu : r;                     // sırt dikişi, cep
      case 5: return (i + j) % 4 === 0 || (i - j + 40) % 4 === 0 ? acik : r;     // baklava
      case 6: return j === 1 || j === 3 || j === 5 ? 0xe8f1f7 : r;               // denizci çizgisi
      case 7: return d < 2 && j > 3 && j < 7 ? 0x7b4fc9 : r;                     // sırtta mor yama
      case 8: return i % 6 < 3 !== j % 4 < 2 ? koyu : r;                         // kareli
      default: return j === 6 && i % 2 ? acik : d < 1 && j === 4 ? acik : r;     // omuzda benek
    }
  };
  return boya(g, u => desen(Math.floor(u / (2 * m)), Math.floor(u % (2 * m) / 2)));
});

export const TERLIK_TABAN = 0.02, BILEK = 0.05;
/** Tek terlik; orijin ayak bileği (yer: -BILEK - TERLIK_TABAN) */
export const terlikGeo = id => onbellek('terlik' + id, () => {
  const r = COCUKLAR[id].terlik, koyu = ton(r, 0x1a120c, 0.4), acik = r === 0xffffff ? 0xe58fb0 : 0xf7f2e6, y0 = -BILEK - TERLIK_TABAN;
  const taban = torna([[0, 0], [0.92, 0], [1, 0.3], [0.97, 1], [0, 1]], 16).scale(0.049, TERLIK_TABAN + 0.003, 0.106);
  const p = taban.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) p.setX(i, p.getX(i) * 0.86);
  const bant = yuzey(10, 4, (u, v) => { const a = Math.PI * u, z = 0.028 + v * 0.062, k = 1 - v * 0.14; return [-Math.cos(a) * 0.047 * k, y0 + 0.014 + Math.sin(a) ** 0.8 * (0.068 - v * 0.014), z]; });
  const cizgi = [2, 1, 3, 2, 0, 1, 3, 2, 1, 2][id];
  return birlestir([boya(koy(taban, 0, y0, 0.022), (u, x, y) => y > y0 + 0.02 ? ton(r, 0xffffff, 0.25) : koyu),
    boya(bant, u => { const j = Math.floor(u / 20); return (cizgi === 1 && j === 1) || (cizgi === 2 && (j === 1 || j === 2)) || (cizgi === 3 && Math.floor(u % 20 / 2) % 3 === 1) ? acik : r; })]);
});
