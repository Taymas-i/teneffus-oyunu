# Durum

Son güncelleme: 2026-12-30

**Şu an:** Mekanikler baştan yazıldı (hareket, maç, misket, saklambaç). İki agent görüntüyü ve iskeletli karakterleri yapıyor.

## Sıradaki iş
- [ ] Yeni grafikleri bağla (`src/gorsel/grafik.js`, `varlik/doku/`)
- [ ] Yeni karakterleri bağla (`src/gorsel/karakter/yukle.js`, `varlik/karakter/`)
- [ ] Denetçi agent baştan sona yeniden oynasın, bulguları düzelt
- [ ] Kullanıcı oynasın, his ve zorluk hakkında görüşünü al
- [ ] Aşama 7: Hoca Geliyor! (cami içi)

## Aşamalar
- [x] 0 İskelet
- [x] 1 Mekân, karakter, kamera
- [x] 2 Botlar ve hoca
- [x] 3 Misket
- [x] 4 Taş kale maç
- [x] 5 Saklambaç (Çanak Çömlek Patladı)
- [x] 6 Teneffüs akışı ve ses
- [ ] 7 Diğer oyunlar
- [ ] 8 Online

## Kullanıcıdan beklenenler
- Dönem: şimdilik 2000'lerin başı varsayıldı
- Kendi camisinden anılar: avlu, ağaç, çeşme, hoca, oyunlar, laflar

## Yarım kalan / bilinen hatalar
- Grafik ve karakter agentlarının dosyaları yarım olabilir: `src/gorsel/karakter/{bolge,model,rig,yukle}.js`, `araclar/karakter-*`, `varlik/`.
- Bot maçlarında tartışma, duvar ve penaltı seyrek çıkıyor.

## Günlük
- 2026-12-30: Tasarım planı, saklambaç fikri, çalışma düzeni ve agent planı yazıldı.
- 2026-12-30: GitHub deposu açıldı, 0-6. aşamalar yapıldı.
- 2026-12-30: Depo herkese açıldı. Kullanıcı kaliteyi ve mekanikleri yetersiz buldu; mekanikler baştan yazıldı, `araclar/oyna.js` eklendi.
