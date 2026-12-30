# Karakter verisi

| Dosya | İçerik | Kaynak | Lisans |
|---|---|---|---|
| `hareket.bin` | İskelet hareketleri (yalnız eklem dönüşleri) | Aşağıdaki iki paket + bu projede elle yazılan hareketler | CC0 1.0 |
| `govde.bin` | Çocuk, yetişkin ve kedi gövdeleri, saç, giysi, yüz | Bu projenin kendi üretimi | Projenin kendisi |

## Hareketlerin kaynağı
- Quaternius, Universal Animation Library (Standard): https://quaternius.com/packs/universalanimationlibrary.html
- Quaternius, Universal Animation Library 2 (Standard): https://quaternius.com/packs/universalanimationlibrary2.html
- Lisans: CC0 1.0, https://creativecommons.org/publicdomain/zero/1.0/ (paketlerin içindeki `License.txt`). Atıf zorunlu değil, yine de yazıldı.

Paketlerden **yalnız hareket verisi** alındı: bekleme, konuşma, yürüme, koşma, depar, çömelme, çömelik yürüme, kayma ve dans. Paketlerdeki manken modeli kullanılmadı ve depoda yok.
Yapılan değişiklik: çocuk ve yetişkin iskeletine aktarma, döngü düzeltme, seyreltme, 16 bite sıkıştırma.

Elle yazılan hareketler (`araclar/karakter-poz.mjs`): şut, pas, müdahale, uzanma, zıplama, tökezleme, fren, fiske, misket duruşu, bağdaş, sayma, sevinme, üzülme, el sallama, yorgunluk, bekleme çeşitleri.
Kedinin yürüyüşü veriden değil, kodla hesaplanır (`src/gorsel/karakter/kedi.js`).

## Yeniden üretme
```
node araclar/karakter-govde.mjs [parça adı süzgeci]   # govde.bin, dış dosya gerekmez
node araclar/karakter-klip.mjs KAYNAK_KLASORU         # hareket.bin; içinde ual1/ ve ual2/ açılmış paketler olmalı
```
