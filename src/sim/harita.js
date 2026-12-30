// Mekânın tek doğru kaynağı. Görseller bu ölçülere uyar, çarpışma ve görüş bunu kullanır.
// Zemin her yerde y=0 (basamak yok).
export const BOLGE = {
  cami:    { x0: -7,  x1: 7,  z0: -24, z1: -10 },
  cemaat:  { x0: -9,  x1: 9,  z0: -10, z1: -7 },
  icAvlu:  { x0: -9,  x1: 9,  z0: -7,  z1: 7 },
  disAvlu: { x0: -15, x1: 15, z0: 7,   z1: 29 },
};
export const DUVAR = 0.4;          // duvar kalınlığı
export const CAMI_KAPI = 1.3;      // kapı yarı genişliği (z=-10)
export const AVLU_KAPI = 1.8;      // iç/dış avlu kapısı yarı genişliği (z=7)
export const CAMI_YUKSEK = 6;      // iç duvar yüksekliği; kubbe tepesi ~10
export const AVLU_DUVAR = 2.6;     // iç avlu duvarı
export const DIS_DUVAR = 1.7;      // dış avlu duvarı

export const NOKTA = {
  sadirvan: { x: 0, z: 0, r: 1.7 },
  misket:   { x: 3.9, z: 3.6, r: 1.0 },      // tebeşir daire
  saha:     { x: 3, z: 20, yariBoy: 9, yariEn: 6, kaleYari: 1.7 }, // uzun eksen X, kaleler x=-6 ve x=12
  cinar:    { x: -10, z: 13.5, r: 0.7 },
  bakkal:   { x: 13.6, z: 10.2 },
  sobe:     { x: 0, z: 2.05 },               // ebenin saydığı yer, şadırvanın +Z yüzü
  kapiCami: { x: 0, z: -8.6 },
  hocaYeri: { x: 0, z: -20 },
};
export const RAHLELER = [-4, -1.35, 1.35, 4].flatMap(x => [-17.2, -14.6].map(z => ({ x, z }))); // çocuk rahlenin +Z tarafında, kıbleye bakarak oturur

const k = (ad, x0, x1, z0, z1, h) => ({ t: 'k', ad, x0, x1, z0, z1, h });
const d = (ad, x, z, r, h) => ({ t: 'd', ad, x, z, r, h });
const D = DUVAR;
export const ENGEL = [
  // cami duvarları
  k('duvar', -7 - D, -7, -24 - D, -10, 6), k('duvar', 7, 7 + D, -24 - D, -10, 6),
  k('duvar', -7, 7, -24 - D, -24, 6),
  k('duvar', -9 - D, -CAMI_KAPI, -10 - D / 2, -10 + D / 2, 6), k('duvar', CAMI_KAPI, 9 + D, -10 - D / 2, -10 + D / 2, 6),
  // cami içi
  k('mihrap', -1.3, 1.3, -24, -23.3, 4), k('minber', 3.6, 5, -24, -20.4, 3.2), k('kursu', -5.6, -4.4, -23.4, -22.2, 1.6),
  k('dolap', -7, -6.7, -20.95, -19.35, 2), k('dolap', -7, -6.7, -14.75, -13.15, 2), d('samdan', -1.62, -23.6, 0.18, 1.2), d('samdan', 1.62, -23.6, 0.18, 1.2),
  k('tahta', -3.4, -1.6, -20.6, -20.4, 1.9),
  ...RAHLELER.map(r => k('rahle', r.x - 0.35, r.x + 0.35, r.z - 0.2, r.z + 0.2, 0.45)),
  // iç avlu + son cemaat yeri dış duvarları
  k('duvar', -9 - D, -9, -10, 7 + D, AVLU_DUVAR), k('duvar', 9, 9 + D, -10, 7 + D, AVLU_DUVAR),
  k('duvar', -9, -AVLU_KAPI, 7 - D / 2, 7 + D / 2, AVLU_DUVAR), k('duvar', AVLU_KAPI, 9, 7 - D / 2, 7 + D / 2, AVLU_DUVAR),
  // son cemaat yeri: sütunlar, ayakkabılıklar
  ...[-7.6, -4.6, -1.9, 1.9, 4.6, 7.6].map(x => d('sutun', x, -7, 0.24, 3.4)),
  k('ayakkabilik', -6.4, -3.2, -9.7, -9.25, 1.25), k('ayakkabilik', 3.2, 6.4, -9.7, -9.25, 1.25),
  // revak sütunları
  ...[-3.6, 0, 3.6].flatMap(z => [d('sutun', -6.9, z, 0.2, 3), d('sutun', 6.9, z, 0.2, 3)]),
  d('sadirvan', 0, 0, 1.7, 3),
  k('sedir', -8.9, -8.1, 1, 4.2, 0.5), k('saksi', -8.7, -7.9, 5.7, 6.5, 1.3), k('saksi', 8, 8.8, -5.6, -4.8, 1.3),
  k('perde', -8.8, -7.0, -3.05, -2.85, 1.7),  // ipte asılı kilim/perde: altı 25 cm açık
  // dış avlu duvarları
  k('duvar', -15 - D, -15, 7, 29 + D, DIS_DUVAR), k('duvar', 15, 15 + D, 7, 29 + D, DIS_DUVAR),
  k('duvar', -15, 15, 29, 29 + D, DIS_DUVAR),
  k('duvar', -15 - D, -9, 7 - D / 2, 7 + D / 2, DIS_DUVAR), k('duvar', 9, 15 + D, 7 - D / 2, 7 + D / 2, DIS_DUVAR),
  d('cinar', -10, 13.5, 0.7, 7), k('bakkal', 12.6, 15, 8, 12.4, 3),
  k('cesme', -15, -14.2, 16.4, 18, 2.1), k('bank', -9.6, -7.6, 28, 28.6, 0.5), k('bank', 2, 4, 27.9, 28.5, 0.5),
  k('bisiklet', -14.8, -14, 20.5, 24, 1), d('cali', -13.2, 26.8, 0.8, 1.2), d('cali', -11.4, 27.6, 0.7, 1.2), d('cali', -5.2, 8.95, 0.7, 1.2),
  k('odun', 5.6, 8.2, 7.5, 8.4, 1.3), k('kasa', 11.2, 12.2, 12.8, 13.6, 1.1),
];

/** Kılık takası için askı noktaları ve saklanma yerleri (saklambaç + bot kullanır) */
export const ASKILAR = [{ x: -4.8, z: -8.8 }, { x: 4.8, z: -8.8 }, { x: -7.6, z: 5 }, { x: -13.6, z: 19.4 }];
export const SAKLAN = [
  { x: -7.9, z: -3.6 }, { x: -7.6, z: -7.6 }, { x: 7.7, z: -7.7 }, { x: -8.3, z: 5.2 }, { x: 8.4, z: -6.2 },
  { x: -10.6, z: 14.6 }, { x: -13.6, z: 27.9 }, { x: -5.3, z: 7.7 }, { x: 8.8, z: 7.7 }, { x: 11.9, z: 11.6 },
  { x: -14.4, z: 18.6 }, { x: -14.4, z: 25 }, { x: 11.7, z: 14.2 }, { x: 8.2, z: 0 }, { x: -8.2, z: 0 },
];
/** Avlu çocuklarının takıldığı yerler */
export const TAKILMA = [
  { x: -8, z: 2.6 }, { x: -3.6, z: -5 }, { x: 4, z: -5 }, { x: 6, z: 0.5 }, { x: -4.6, z: 4.6 }, { x: -8.4, z: 11.8 },
  { x: -9, z: 15.6 }, { x: 11.6, z: 9.6 }, { x: -8.6, z: 27.3 }, { x: -12.5, z: 17.2 }, { x: -11, z: 22 }, { x: 0, z: 10.4 },
];
