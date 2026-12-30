// ORTAK SÖZLEŞME. Sadece ana oturum değiştirir.
// Birim metre, Y yukarı, kıble -Z. Açı t: ileri = (sin t, cos t). t=0 iken +Z'ye bakılır,
// yani modeller +Z'ye bakacak şekilde yapılır ve rotation.y = yon atanır.

export const ADIM = 1 / 60;

/** Her çocuk (oyuncu, bot, ileride internet) bu girdiyle yönetilir. yonX/yonZ dünya ekseninde. */
export function bosGirdi() {
  return { yonX: 0, yonZ: 0, bakis: 0, kos: false, comel: false, eylem: false, ikincil: false, etkilesim: false, otur: false, isim: -1 };
}

/** Kıyafet parçaları takas edilebilir; değer = parçanın asıl sahibinin id'si, -1 = yok */
/** Kılık parçaları. takke = başlık yuvası: 6 numara takke, diğerleri şapka; -1 başı açık (çoğu çocuk). */
export function asilKilik(id) { return { takke: id === 6 ? 6 : -1, yelek: id, terlik: id }; }

/** poz: 'normal' | 'otur' | 'say' (gözünü kapatıp sayar) | 'nisan' (çömelip misket) | 'sut' | 'sevin' | 'uzul' | 'el' (el sallar) */
/** c.anim: tek seferlik hareket { ad, t, sure }. t'yi SİM ilerletir, bitince null yapar; görsel yalnız okur.
 *  Vuruş/temas anı t = VURUS[ad]. */
export const ANIM = { sut: 0.5, pas: 0.36, mudahale: 0.42, kay: 0.95, uzan: 0.85, calim: 0.36, tokezle: 0.75, zipla: 0.7, fiske: 0.45 };
export const VURUS = { sut: 0.13, pas: 0.09, fiske: 0.12 };
export function yeniCocuk(id, x, z, yon = 0) {
  return { id, x, z, y: 0, yon, vx: 0, vz: 0, vy: 0, comel: false, poz: 'normal', anim: null, nefes: 1, kilik: asilKilik(id) };
}

// id 0-3 oynayan dört çocuk, 4-9 avludaki diğerleri. takke/yelek/terlik = parçanın rengi (başlığı çoğu çocuk takmaz, askıda durur).
// boy ölçek, kosu animasyon huyu: kıyafet değişse de bunlar değişmez (saklambaç ipucu).
export const COCUKLAR = [
  { ad: 'Yusuf',  boy: 1.00, ten: 0xe8b48a, sac: 'kisa',     sacRenk: 0x3a2418, gozluk: false, tisort: 0xf2efe6, pantolon: 0x35507a, takke: 0xffffff, yelek: 0xd8432f, terlik: 0x2b6cb0, kosu: 'duz' },
  { ad: 'Zeynep', boy: 0.95, ten: 0xf0c4a0, sac: 'ortu',     sacRenk: 0xf3a6b8, gozluk: false, tisort: 0xf7e3ea, pantolon: 0x7a4b7e, takke: 0xffd166, yelek: 0x2a9d8f, terlik: 0xe76f9b, kosu: 'seke' },
  { ad: 'Kerem',  boy: 1.10, ten: 0xc98f62, sac: 'kivircik', sacRenk: 0x1d1410, gozluk: false, tisort: 0xdfe9d8, pantolon: 0x4a4a3f, takke: 0x3d8b4f, yelek: 0xf4a21d, terlik: 0x5b3a21, kosu: 'yalpa' },
  { ad: 'Emre',   boy: 0.88, ten: 0xf3cba8, sac: 'kisa',     sacRenk: 0xa8642c, gozluk: true,  tisort: 0xdbe7f5, pantolon: 0x6b5a45, takke: 0x4b5fc4, yelek: 0x7b4fc9, terlik: 0xd8432f, kosu: 'kucuk' },
  { ad: 'Hamza',  boy: 1.05, ten: 0xd9a273, sac: 'kisa',     sacRenk: 0x2a1c14, gozluk: false, tisort: 0xe9dcc0, pantolon: 0x3d4f3a, takke: 0xe9e2d0, yelek: 0x8a9a5b, terlik: 0x444444, kosu: 'duz' },
  { ad: 'Meryem', boy: 0.92, ten: 0xeebd97, sac: 'ortu',     sacRenk: 0x9ad0c2, gozluk: true,  tisort: 0xfdf3d6, pantolon: 0x4d6a8a, takke: 0xf2efe6, yelek: 0xc86b4a, terlik: 0xf4a21d, kosu: 'seke' },
  { ad: 'Ömer',   boy: 0.98, ten: 0xb97d52, sac: 'kivircik', sacRenk: 0x241811, gozluk: false, tisort: 0xf0e1e1, pantolon: 0x55483a, takke: 0xb03a48, yelek: 0x3f7fb5, terlik: 0x2a9d8f, kosu: 'yalpa' },
  { ad: 'Ayşe',   boy: 0.90, ten: 0xf1c7a5, sac: 'ortu',     sacRenk: 0xb7a3e0, gozluk: false, tisort: 0xe5f1ea, pantolon: 0x8a4a5a, takke: 0xffffff, yelek: 0xe0b03c, terlik: 0x7b4fc9, kosu: 'kucuk' },
  { ad: 'Bilal',  boy: 1.12, ten: 0xcf9a6d, sac: 'kisa',     sacRenk: 0x15100d, gozluk: true,  tisort: 0xd7dde6, pantolon: 0x2f3e55, takke: 0x5a4632, yelek: 0x4c9a6a, terlik: 0x2b6cb0, kosu: 'duz' },
  { ad: 'Esma',   boy: 0.93, ten: 0xe6b38c, sac: 'ortu',     sacRenk: 0xf2cf7e, gozluk: false, tisort: 0xf5dede, pantolon: 0x3f6d64, takke: 0xe58fb0, yelek: 0x5f7fd0, terlik: 0xffffff, kosu: 'seke' },
];
export const COCUK_BOYU = 1.35; // boy=1 iken takke dahil metre

// Oyun modülü arayüzü (src/oyunlar/*.js), Three.js ve DOM kullanmaz:
//   kur(oyuncuSayisi, tohum) -> durum { cocuklar: [], olaylar: [], sure, ... }
//   adim(durum, girdiler, dt)  girdiler[id]; durum.olaylar'a {tur, ...} ekler
//   bittiMi(durum) -> bool ;  sonuc(durum) -> { sira: [id...], puan: {id: n}, baslik }
