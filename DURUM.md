# Durum

Son güncelleme: 2026-12-31

**Şu an:** Dört oyun oynanıyor (misket, maç, saklambaç, Hoca Geliyor!). Yeni görüntü, iskeletli karakterler ve yeni sesler bağlı. Denetçi agent oynadı, bulguları düzeltildi.

## Sıradaki iş
- [ ] Kullanıcı oynasın: his, zorluk ve sesler hakkında görüşünü al
- [ ] Aşama 8: online 2-4 kişi (ayrıca planlanacak)

## Aşamalar
- [x] 0 İskelet
- [x] 1 Mekân, karakter, kamera
- [x] 2 Botlar ve hoca
- [x] 3 Misket
- [x] 4 Taş kale maç
- [x] 5 Saklambaç (Çanak Çömlek Patladı)
- [x] 6 Teneffüs akışı ve ses
- [ ] 7 Diğer oyunlar (Hoca Geliyor! bitti; başka oyun kullanıcı isterse)
- [ ] 8 Online

## Kullanıcıdan beklenenler
- Dönem: şimdilik 2000'lerin başı varsayıldı
- Kendi camisinden anılar: avlu, ağaç, çeşme, hoca, oyunlar, laflar
- Sesleri dinlesin: ölçüldü ama bir insan kulağıyla dinlenmedi

## Yarım kalan / bilinen hatalar
- Bot maçlarında tartışma ve penaltı seyrek; topu duvardan ancak oyuncu aşırıyor.
- Fare kilidi otomatik denenemedi, elle bakılmalı: Esc sonrası ilk tık fareyi yakalar, şut sayılmaz.
- Köşede kamera dikleşiyor (kabul edildi).
- Kaymayı kesmek için adımlar sıklaştı (yürüme 3,7, koşu 4,2 adım/sn); canlı izleyen biri nasıl durduğunu söylemeli.

## Günlük
- 2026-12-30: Tasarım planı, saklambaç fikri, çalışma düzeni ve agent planı yazıldı.
- 2026-12-30: GitHub deposu açıldı, 0-6. aşamalar yapıldı.
- 2026-12-30: Depo herkese açıldı. Kullanıcı kaliteyi ve mekanikleri yetersiz buldu; mekanikler baştan yazıldı, `araclar/oyna.js` eklendi.
- 2026-12-31: Yeni görüntü, karakterler, sesler, Hoca Geliyor!, köşe kamerası, şut izi, izleyici kamerası, ayarlar ve "Hemen oyna" eklendi.
- 2026-12-31: Denetçi bulguları düzeltildi: sobe ve cami açıkları, sahaya giren çocuklar, 60 Hz üstünde akıcı hareket, maç kamerası, tartışma çubuğu, miskette hızlandırma, elde misket ve meybuz. Dört oyun gerçek zamanlı bitirildi, konsol temiz.
- 2026-12-31: Karakter kusurları giderildi (askı, örtü, kaymadan kalkış, ayak kayması: yürüme 0,49'dan 0,16, koşu 1,27'den 0,19 m/sn). Haça benzeyen elektrik direği değiştirildi. İsim etiketleri kamerayla aynı karede yerleşiyor.
