# Teneffüs Oyunu

Yaz Kur'an kursu teneffüsünde cami avlusunda oynanan çocukluk oyunları.
Tarayıcıda 3D, kamera karakterin arkasında. 1 oyuncu + 3 bot, ileride online 2-4 kişi.

Kullanıcıyla Türkçe, kısa ve sade konuş.

## Dosyalar
- `CLAUDE.md`: çalışma düzeni, şema, aşamalar, agent planı (bu dosya)
- `DURUM.md`: nerede kaldık, sırada ne var
- `TASARIM.md`: oyunun kendisi: kurallar, mekân, karakterler, saygı çizgisi

@DURUM.md

## Oturum düzeni (her bilgisayarda aynı)
**Başlarken**
1. `DURUM.md` oku. İşin gerektirdiği `TASARIM.md` bölümünü oku.
2. `DURUM.md` ile gerçek dosyaları karşılaştır. Uyuşmuyorsa dosyalara güven, kullanıcıya söyle.
3. Adında bilgisayar adı geçen kopya dosya varsa (`dosya-LAPTOP.js` gibi) OneDrive
   çakışmasıdır. Silme, hangisinin doğru olduğunu kullanıcıya sor.
4. Kullanıcı "devam" derse `DURUM.md` içindeki "Sıradaki iş"ten başla.

**Çalışırken**: her biten adımda `DURUM.md` güncelle, oturum sonunu bekleme.

**Bitirirken**: yarım kalan işi dosya adıyla ve bilinen hatalarla `DURUM.md` dosyasına yaz.
Kullanıcı yeni karar verdiyse `TASARIM.md` dosyasına [K] olarak işle.

## Şema

```
 girdi kaynakları            oyun                       sunum
 +-------------+      +------------------+      +------------------+
 | klavye/fare |--+   | sim/  kurallar   |      | gorsel/  Three.js|
 | bot         |--+-->| konum, puan, süre|----->| kamera, model    |
 | (internet)  |--+   | ekranı bilmez    | olay | ses/  arayuz/    |
 +-------------+      +------------------+      +------------------+
```

Planlanan klasörler:
```
index.html            giriş
sunucu.js             paketsiz küçük yerel sunucu (Node)
lib/                  Three.js dosyaları
src/ana.js            döngü, parçaları bağlar
src/sozlesme.js       ortak veri biçimleri ve ölçüler
src/girdi/            klavye-fare
src/sim/              hareket, çarpışma, teneffüs akışı
src/oyunlar/          misket.js, mac.js, saklambac.js, hoca-geliyor.js
src/bot/              her oyun için bot kararı
src/gorsel/           mekan/, karakter/, kamera, ışık, grafik.js (son işlem zinciri)
varlik/               dokular ve karakter verisi, KAYNAKLAR.md (hepsi CC0 ya da kendi üretimimiz)
src/arayuz/           ekran yazıları, özet
src/ses/              sesler
test/                 sim ve oyun kuralı testleri (node --test)
```

### Değişmez kurallar
- `sim`, `oyunlar`, `bot` Three.js ve DOM kullanmaz. Online'ı mümkün kılan budur.
- Her çocuk aynı girdiyle yönetilir: `{yonX, yonZ, bakis, kos, comel, eylem, ikincil, etkilesim, otur, isim}`
- Sim sabit adımla çalışır (saniyede 60). Rastgelelik tohumlu üreteçten gelir.
- Her oyun aynı arayüzü verir: `kur(oyuncular, tohum)`, `adim(durum, girdiler, dt)`,
  `bittiMi(durum)`, `sonuc(durum)`
- Botlar sadece bir oyuncunun görebileceği bilgiyi kullanır.
- Ölçü birimi metre. Y yukarı, kıble yönü -Z.
- Derleme adımı ve `node_modules` yok (klasör OneDrive içinde).
- `TASARIM.md` "Saygı çizgisi" bölümü her görsel, ses ve metin için geçerlidir.

## Aşamalar
Her aşama oynanabilir bir şeyle biter. Kullanıcı 2026-12-30'da ilk sürüm (0-6) için
ara onay istemediğini söyledi; sonunda bir denetçi agent oyunu oynayarak kontrol eder.

| # | Aşama | Bitti sayılır |
|---|---|---|
| 0 | İskelet: sunucu, `sozlesme.js`, boş sahne, test düzeni | Sayfa açılıyor, zeminde kutu yürüyor |
| 1 | Mekân + karakter + arkadan kamera | Cami içinden dış avluya takılmadan yürünüyor |
| 2 | Botlar, hoca, avludaki çocuklar | Avlu canlı, hoca dolaşıyor |
| 3 | Misket | 4 kişiyle baştan sona bir oyun |
| 4 | Taş kale maç | 2'ye 2 maç, mahalle kurallarıyla |
| 5 | Saklambaç (Çanak Çömlek Patladı) | Kılık, isim bağırma, sobe, patlama çalışıyor |
| 6 | Teneffüs akışı, ses, gün özeti | Zilden zile tam bir teneffüs |
| 7 | Hoca Geliyor! ve diğer oyunlar | Sırayla, her biri ayrı |
| 8 | Online 2-4 kişi | Ayrıca planlanacak |

## Agent planı
Kullanıcı bu projede aşağıdaki plana göre agent çalıştırılmasını istedi.
Aynı anda **en fazla 3** yapan agent. Ana oturum yöneticidir: sözleşmeyi yazar, işi böler,
birleştirir, tarayıcıda dener, `DURUM.md` dosyasını günceller.

| Aşama | Aynı anda | Kim ne yapar (sadece kendi klasörüne yazar) |
|---|---|---|
| 0 | 0 | Ana oturum tek başına. Ortak temel bölünmez. |
| 1 | 3 | A: cami dışı ve içi (`gorsel/mekan/cami*`) · B: iç ve dış avlu (`gorsel/mekan/avlu*`) · C: çocuk modeli ve animasyon (`gorsel/karakter/`). Kamera ve hareket ana oturumda. |
| 2 | 2 | A: bot dolaşma ve yol bulma (`bot/`) · B: hoca, dede, kedi modelleri (`gorsel/karakter/`) |
| 3-5 | 2 | Her oyunda A: kurallar + test (`oyunlar/`, `test/`) · B: görsel ve arayüz (`gorsel/`, `arayuz/`). Kurallar bitince bot ana oturumda. |
| 6 | 2 | A: ses (`ses/`) · B: özet ekranı (`arayuz/`). Akış ana oturumda. |
| 7 | 2 | 3-5 ile aynı |

Aşama 1, 3, 4, 5 sonunda ayrıca **1 denetçi**: kod değiştirmez, sadece kural hatası,
performans ve saygı çizgisi için bakıp rapor verir.

### Agent kuralları
- Agent başlamadan önce ana oturum `sozlesme.js` içindeki ilgili kısmı yazmış olmalı.
- Göreve şunları yaz: amaç, yazabileceği klasör, okuyacağı `TASARIM.md` bölümü, bitti ölçütü.
- İki agent aynı dosyaya yazmaz. `ana.js`, `sozlesme.js`, `DURUM.md` sadece ana oturumundur.
- Agent raporu kanıt değildir. Ana oturum testleri çalıştırır, tarayıcıda dener.
- Küçük düzeltme için agent açma.

## Komutlar
- Çalıştır: `node sunucu.js`, sonra http://localhost:5173
- Test: `node --test`
- Ekran görüntüsü (Edge/Chrome ile): `node araclar/cek.js "/index.html?dene=mac&sn=12" cikti.png`
  - `dene` = ders, misket, mac, saklambac, hoca veya serbest; `sn` kadar botla ileri sarar.
    Ek: `dur=FAZ`, `ebe=ID`, `yaw`, `pitch`, `x`, `z`, `tohum`
  - Tek model: `/onizleme.html?m=mekan/cami.js&f=camiYap&k=0,2,-11&b=0,2,-20`
- Gerçek tuşlarla oynat, görüntü ve FPS al (ekran kartıyla, hızlı): `node araclar/oyna.js senaryo.mjs cikti/`
  - `SURE=60` süre sınırı (sn). Bu araç Edge'i görünmez açar, kullanıcının ekranını meşgul etmez.
- Karakter verisini yeniden üret: `araclar/karakter-*.mjs` (ayrıntı `varlik/karakter/KAYNAK.md`)
- Tarayıcı konsolunda `oyun` nesnesi durumu verir (`oyun.w`).

## GitHub
Herkese açık depo: https://github.com/Taymas-i/teneffus-oyunu. Çalışma dalı `ilk-surum`.
Herkese açık depoya kişisel bilgi ve CC0 olmayan dosya koyma. Başlarken `git pull`, bitirirken commit + push. Kod ile OneDrive kopyası uyuşmazsa GitHub'a güven.

## Bilinmesi gerekenler
- Ölçü değişikliği sadece `src/sim/harita.js` içinde yapılır; görseller ve botlar oradan okur.
- Oyunların `kur` sırasında eklediği olaylar arayüze ulaşmaz; başlangıç duyurusu `mod` olayından yapılır.
- Görüntü kalitesi karta göre seçilir (NVIDIA yüksek, AMD orta); menüden ya da `?kalite=dusuk|orta|yuksek` ile değişir.
- Çocuk nesnesinde `y` zıplama yüksekliğidir, başka bir şey için kullanma.
- Botu gerçek zamanlı oynatırken `dt` için gerçek kare süresini ver; sabit 1/60 yüksek FPS'te botu hızlandırır.
