# Teneffüs (çalışma adı): Tasarım Planı

Durum: v0.4, ilk sürüm kodlandı.
[K] = karar verildi, [Ö] = öneri, henüz konuşulmadı.

## 1. Fikir
Yaz Kur'an kursu. Zil çalıyor, teneffüs başlıyor. Çocuklar cami avlusuna dağılıp
oyun oynuyor. Süre bitince zil tekrar çalıyor ve herkes derse dönüyor.

- [K] Ana hedef: oynayanı çocukluğuna götürmek. Bir özellik bu duyguya hizmet etmiyorsa girmez.
- [K] Kamera karakterin arkasında, 3D
- [K] Şimdilik 1 oyuncu + botlar. İleride online 2-4 kişi, herkes kendi ekranında.
- [K] Hoca oyunun parçası
- [K] Yerelde, tarayıcıda çalışır

## 2. Akış [Ö]
1. Ders biter, zil çalar. Cami içinde rahlenin başındasın.
2. Ayakkabılıktan ayakkabını giyip avluya çıkarsın.
3. Avluda serbest dolaşırsın. Oyun kuran çocukların yanına gidip katılırsın.
4. Teneffüs yaklaşık 10 dakika, 2-3 oyuna yeter.
5. Hoca kapıya çıkıp çağırır. Son golü, son misketi yetiştirme telaşı başlar.
6. Derse dönülür, günün özeti gösterilir: kazandığın misketler, attığın goller.

Menüden mini oyun seçmek yerine avluda yürüyerek katılmak, duygunun yarısını taşır.

## 3. Oyunlar
### Misket [K] (iç avlu, 1-4 kişi)
- Taş zeminde tebeşirle çizilmiş daire, ortada 16 misket.
- Önce herkes çizgiye atar. En yakın duran başlar.
- Çömelip nişan alırsın, basılı tutup gücü ayarlarsın, bırakınca atarsın. En çok 9 atış.
- El titrer. Nefes tutunca durulur, ama nefes sınırlıdır.
- Havadan atış öndeki misketlerin üstünden geçer. Atışa ileri ya da geri dönüş verilebilir.
- Daireden çıkardığın misket senin olur. Çıkarırsan bir daha atarsın (üst üste en çok 2).
- Baş misketin dairede kalırsa bir misketi geri koyarsın.
- Ortada misket kalmayınca biter. En çok toplayan kazanır.

### Taş kale maç [K] (dış avlu, 2'ye 2)
- Kaleler ikişer taş. Üst direk yok. 120 saniye ya da 5 gol.
- Top ayağa yapışık değildir: dokunarak sürülür. Depar atınca açılır ve kaptırılabilir.
- Şut (falso ve aşırtma), yönlü pas, çalım, ayak uzatma, kayarak müdahale, kalede uzanma.
- Depar nefesle sınırlıdır. Yön değiştirmek ve durmak zaman alır.
- Mahalle kuralları:
  - 3 korner 1 penaltı
  - Top taşın üstünden geçerse "gol!" / "değil!" tartışması. Kısa bir tuş yarışı karar verir.
  - Top duvarı aşarsa atan alır
  - Süre berabere biterse, ya da hoca çağırdığında fark 2 ve altındaysa: "son golü atan kazanır"
- Bakkalın camına veya dedenin bankına top gelirse tepki verirler.

### Hoca Geliyor! [Ö] (cami içi, 1-4 kişi)
- Hoca kısa süre dışarı çıkar. Renkli camların ışığı halıya motif motif düşer: kırmızı lale,
  mavi yıldız, sarı güneş, yeşil yaprak.
- Söylenen renge koşulur. Her ışığa bir çocuk sığar, yer hep bir eksiktir.
- Ayak sesi duyulunca kendi minderine dönüp oturulur. Bazen gelen hoca değil kedidir.
- Işık bulamayan ya da ayakta kalan bir hak kaybeder (3 hak). Son kalan ya da en çok tur dayanan kazanır.
- Çorapla halıda kayılır. Mihrap ve minber oyun alanının dışındadır. Hoca kızmaz, gülümseyerek uyarır.

### Saklambaç: "Çanak Çömlek Patladı!" [K: saklambaç, Ö: bu mekanik] (iç + dış avlu, 1-4 kişi)
Gerçek sokak kuralından geliyor: ebe yanlış isim söylerse "çanak çömlek patladı!"
denir ve ebe baştan sayar. Yani mesele görünmemek değil, **tanınmamak**.

- Ebe şadırvanın sütununda gözünü kapatıp sayar.
- Saklananlar sayım sırasında kılık karıştırır: askıdan ve ayakkabılıktan başkasının
  yeleğini, şapkasını, terliğini giyer. Arkadaşıyla da değiş tokuş yapabilir.
- Şaşırtmaca kurulabilir: perdenin altından görünen boş terlik, duvarın üstünde
  duran şapka, çalının arkasına asılmış yelek.
- Avluda başka çocuklar da vardır. Aralarına oturup onlardan biri gibi davranabilirsin.
- Ebe birini görünce ismini seçip bağırır:
  - Doğruysa ikisi de sütuna koşar. Önce dokunan "sobe!" der.
  - Yanlışsa veya boş terliğe bağırdıysa: "Çanak çömlek patladı!" Herkes yer ve kılık
    değiştirir, ebe yeniden (daha kısa) sayar.
- Ebenin ipuçları: boy, koşma biçimi, gülme sesi, saç, gözlük. Kıyafet yalan söyler,
  bunlar söylemez.
- Saklanan uzun süre kıpırdamazsa kıkırdamaya başlar. Tuşla tutabilir, ama nefesi sınırlıdır.
- Üst üste 2 patlatma olursa ebe bir ipucu alır, tur uzayıp sıkmaz.
- Saklanan, ebenin onu ne kadar tanıdığını ekrandaki göstergeden görür.
- Puan: sobelemek 1, sobelenmeden kurtulmak 2. Ebeye yanlış isim söyletmek de puan verir.
- İsim etiketi hiçbir ekranda görünmez. Bu, ileride online için de geçerli.
- Botlar: ebe bot sadece gördüğü ipuçlarıyla tahmin eder, gerçek kimliği okumaz.

### Sonraya
Dokuz kiremit, yakan top, mendil kapmaca, yüksekten ebelemece, körebe, taso,
gazoz kapağı, seksek, ip atlama, beş taş

### İlk sürüm [K]
Misket + Taş kale maç + Saklambaç. "Hoca Geliyor!" hemen arkasından.
Hoca ilk sürümde de vardır: avluda dolaşır ve teneffüsü bitirir.

## 4. Duygu listesi [Ö]
Çocukluğu hatırlatacak küçük ayrıntılar:
- Ses: ağustos böceği, şadırvan suyu, top sesi, terlik şapırtısı, uzaktan çocuk bağırışı
- Işık: öğleden önce güneşi, çınarın yere düşen gölgesi, camiye girince serinlik ve loşluk
- Şadırvandan su içmek, yüz yıkamak, arkadaşına su sıçratmak
- Karışmış ayakkabılar, tek kalmış terlik
- Bakkaldan meybuz, leblebi tozu, sakızdan çıkan kâğıt
- Duvara dayalı bisikletler, avlu kedisi, banktaki dede
- Laflar: "Çantam saysın", "Mızıkçılık yapma", "Top benim, ben giderim"

## 5. Mekân
Tek ve bütün bir model. Arkadan kamera olduğu için içeriden de gezilecek ayrıntıda.

```
            KIBLE
   +----------------------+
   |   mihrap    minber   |
   |      CAMİ İÇİ        |   kubbe, avize, halı, rahleler
   |  (ders halkası)      |
   +------- kapı ---------+
   |   son cemaat yeri    |   sütunlar, ayakkabılık
   +----------------------+
   |  revak         revak |
   |      İÇ AVLU         |   ortada şadırvan, misket dairesi
   |      şadırvan        |
   +------- kapı ---------+
   |      DIŞ AVLU        |   çınar, banklar, çeşme,
   |  toprak futbol alanı |   bisikletler, bakkal
   +----------------------+
```

- Cami: küçük mahalle camisi, tek kubbe, tek minare. Gerçek bir caminin kopyası değil.
- İç tasarım: kırmızı desenli halı, çini kuşağı, renkli camlardan ışık, ahşap minber,
  ders tahtası, rahleler, minderler
- Yaklaşık ölçü: cami içi 14x14 m, iç avlu 18x14 m, dış avlu 30x22 m
- İçeride tavan yüksek ve sütun az olmalı, yoksa kamera duvara takılır.

## 6. Karakterler
- 4 çocuk: renk ve siluetle hemen ayrılır (saç biçimi, örtü, gözlük, boy)
- [K] Takke çok az: çocukların çoğu başı açık, sadece Ömer takkeli. Karakterler ayrıntılı, hareketler akıcı olmalı.
- Botların huyu olur: biri hep şut çeker, biri mızıkçıdır, biri çok iyi misket atar
- Hoca: babacan. Kızınca kaşını kaldırır, bazen cebinden şeker verir, bazen topa bir kere vurur.
- Yan karakterler: kedi, dede, bakkal

## 7. Saygı çizgisi [Ö]
- Namaz, ezan, dua ve Kur'an oyun mekaniği veya şaka konusu olmaz.
- Okunabilir ayet yazılmaz. Kitaplar kapalı durur, yere düşmez.
- Cami içinde top oynanmaz. Mihrap ve minber oyun alanı dışıdır.
- Hoca küçük düşürülmez, korku figürü de olmaz.

## 8. Kontroller [Ö]
| Tuş | İş |
|---|---|
| WASD, Fare | Yürü; kamera ve nişan |
| Shift | Koş. Misket nişanında ve saklanırken: nefes tut |
| Space | Serbest gezerken zıpla |
| E | Katıl, konuş, su iç. Saklambaç: kılık değiştir |
| X | Otur, kalk |
| Sol tık | Şut, misket atışı: basılı tut, bırak |
| Sağ tık | Pas. Misket: havadan at. Saklambaç: şaşırtma bırak |
| A D (şutta) | Falso |
| C | Çömel. Top sendeyken çalım, şutta aşırtma |
| E (topsuz) | Ayak uzat; koşarken kay; kendi kalende uzan |
| 1 2 3 | Ebeyken karşındakinin ismini bağır |

Oyun kolu sonradan eklenebilir.

## 9. Teknik [Ö]
- Three.js ile tarayıcıda 3D, low-poly, sıcak renkler
- Derleme adımı yok. Klasör OneDrive içinde olduğu için `node_modules` istemiyoruz;
  Three.js projeye dosya olarak konur, küçük bir yerel sunucuyla açılır.
- Online'a hazırlık: baştan her çocuk aynı "girdi" biçimiyle yönetilir
  (yön, koş, eylem). Girdi oyuncudan, bottan veya ileride internetten gelebilir.
  Oyun kuralları ekrandan ve kameradan ayrı tutulur.
- Online'ın kendisi ilk sürümde yok. Sonradan sunucu işi ayrıca gerekir.

## 10. Yapım sırası
Aşamalar ve agent planı `CLAUDE.md` içinde, nerede kaldığımız `DURUM.md` içinde.

## 11. Açık sorular
- Hangi yıllar? 90'lar, 2000'ler veya 2010'lar. Eşyaları, bakkalı ve oyunları belirler.
- Senin caminde nasıldı? Avlu, ağaç, çeşme, hoca, oynadığınız oyunların adı ve kuralı
