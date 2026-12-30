import * as THREE from 'three';
import { ADIM, bosGirdi, COCUKLAR } from './sozlesme.js';
import { NOKTA } from './sim/harita.js';
import { rastgele } from './sim/rastgele.js';
import { teneffusKur, teneffusAdim, zilCal, etkilesimBul, serbesteDon, oyunuBirak, oyunBaslat, gorunen, hocaKizsin, OYUNLAR } from './sim/teneffus.js';
import { saklananlar } from './oyunlar/saklambac.js';
import { takim } from './oyunlar/mac.js';
import { isikKur, cizerKur } from './gorsel/isik.js'; import { kameraKur } from './gorsel/kamera.js'; import { oyunGorselKur } from './gorsel/oyun-gorsel.js';
import { camiYap } from './gorsel/mekan/cami.js'; import { avluYap } from './gorsel/mekan/avlu.js';
import { cocukYap } from './gorsel/karakter/cocuk.js'; import { hocaYap, dedeYap, bakkalciYap, kediYap } from './gorsel/karakter/diger.js';
import { girdiKur } from './girdi/girdi.js'; import { arayuzKur, KURAL, sonucHtml, ozetHtml } from './arayuz/arayuz.js'; import { cal, sesAc, sesDegis, ses, ortamGuncelle } from './ses/ses.js';

const BEN = 0, param = new URLSearchParams(location.search), tuval = document.getElementById('tuval'), cizer = cizerKur(tuval), sahne = new THREE.Scene();
isikKur(sahne); const kam = kameraKur(), girdi = girdiKur(tuval), ui = arayuzKur(document.getElementById('arayuz'));
const mekan = [camiYap(), avluYap()]; for (const m of mekan) sahne.add(m.grup);
const cocukG = COCUKLAR.map((_, i) => cocukYap(i)), diger = { hoca: hocaYap(), dede: dedeYap(), bakkal: bakkalciYap(), kedi: kediYap() };
for (const c of [...cocukG, ...Object.values(diger)]) sahne.add(c.grup); const og = oyunGorselKur(sahne);
function boyut() { cizer.setSize(innerWidth, innerHeight, false); kam.k.aspect = innerWidth / innerHeight; kam.k.updateProjectionMatrix(); } addEventListener('resize', boyut); boyut();

const kayit = (() => { try { return { misket: 0, gol: 0, gun: 0, ...JSON.parse(localStorage.getItem('teneffus') || '{}') }; } catch { return { misket: 0, gol: 0, gun: 0 }; } })();
const kaydet = () => { try { localStorage.setItem('teneffus', JSON.stringify(kayit)); } catch { /* gizli pencere */ } };
let w = teneffusKur(Date.now() >>> 0), basladi = false, durdu = false, birikim = 0, isimler = [], adimSayac = {}, gecis = false, zilSay = 0, gordu = {}, menuAci = 0, agir = 0;
const v3 = new THREE.Vector3(), izdus = (x, y, z) => { v3.set(x, y, z).project(kam.k); return v3.z > 1 || Math.abs(v3.x) > 1.1 || Math.abs(v3.y) > 1.2 ? null : { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight }; };
const ad = i => COCUKLAR[i].ad, kimde = i => (i === BEN ? 'Sen' : ad(i)), rs = d => d[Math.floor(Math.random() * d.length)];

// ---- ekranlar
function menu() {
  ui.ekran(`<div class="tahta baslik"><h1>Teneffüs</h1><p>Zil çaldı, avlu bizim.<br>Misket, taş kale maç, saklambaç.</p><button class="dugme" data-is="basla">Başla</button><br><button class="dugme ikinci" data-is="ses">Ses: ${ses.acik ? 'açık' : 'kapalı'}</button></div>`, false);
}
function duraklat() { if (!basladi || durdu || ui.ekranAcik || gecis) return; durdu = true; girdi.acik = false; ui.ekran(`<div class="tahta kart"><h2>Mola</h2><p>Avlu seni bekliyor.</p><button class="dugme" data-is="surdur">Devam et</button><br>${w.oyun ? '<button class="dugme ikinci" data-is="birak">Oyundan çık</button>' : ''}<button class="dugme ikinci" data-is="ses">Ses: ${ses.acik ? 'açık' : 'kapalı'}</button></div>`); }
function oynat() { durdu = false; ui.kapat(); girdi.acik = true; girdi.birak(); girdi.kilitle(); }
function kural(k) { durdu = true; girdi.acik = false; document.exitPointerLock?.(); const [b, m] = KURAL[k]; ui.ekran(`<div class="tahta kart"><h2>${b}</h2><ul class="kurallar">${m.map(x => `<li>${x}</li>`).join('')}</ul><button class="dugme" data-is="surdur">Oynayalım</button></div>`); }
document.getElementById('arayuz').addEventListener('click', e => {
  const is = e.target.closest?.('[data-is]')?.dataset.is; if (!is) return; sesAc(); cal('dugme');
  if (is === 'basla') { basladi = true; oynat(); girdi.yaw = Math.PI; kam.sifirla(); zilSay = 2.6; ui.duyuru('Ders bitiyor…', 'Zil çalmak üzere', 2.4); }
  if (is === 'surdur') oynat(); if (is === 'ses') { sesDegis(); e.target.textContent = `Ses: ${ses.acik ? 'açık' : 'kapalı'}`; }
  if (is === 'birak') { oyunuBirak(w); ui.temizle(); oynat(); }
  if (is === 'devam') { serbesteDon(w); oynat(); }
  if (is === 'yeni') { ui.perde(() => { w = teneffusKur(Date.now() >>> 0); ui.temizle(); oynat(); girdi.yaw = Math.PI; girdi.pitch = .28; kam.sifirla(); zilSay = 2.6; }); }
});
girdi.kilitGitti = () => { if (basladi && !durdu && !ui.ekranAcik && w.mod !== 'sonuc' && w.mod !== 'ozet') duraklat(); };
girdi.tusBasildi = k => { if (k === 'Escape' || k === 'KeyP') { if (!durdu) duraklat(); } if (k === 'KeyM') sesDegis(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && !param.get('dene')) duraklat(); });

// ---- olaylar
const LAF = { misketAldi: ['Benim oldu!', 'Hop, geldi!', 'Nasıl attım ama!'], iska: ['Tüh!', 'Kaydı ya…', 'Sayılmaz, taş vardı!'], golSevinc: ['Goool!', 'Doksana!', 'Attım!'], golUzul: ['Kaleci nerdeydi?', 'Ofsayttı o!', 'Of ya…'], cocuk: ['Maç yapalım mı?', 'Çantam saysın!', 'Top benim, ben giderim.', 'Misketlerimi evde unuttum.', 'Bugün hava çok sıcak.', 'Mızıkçılık yok ama!', 'Zil çalmasa keşke.', 'Terliğimin teki yok!'], hoca: ['Aferin, terlemeden oynayın.', 'Su içmeyi unutmayın.', 'Al bakalım, sana bir akide şekeri.', 'Koşarken dikkat evladım.'], dede: ['Biz de burada misket oynardık.', 'Topa sert vurma evladım.', 'Gel otur, soluklan.'], bakkal: ['Vişneli mi, limonlu mu?', 'Paranın üstü sakız olsun mu?', 'Eriyor, çabuk ye!'] };
function olay(o) {
  const c = gorunen(w)[BEN], u = o.x !== undefined ? Math.hypot(o.x - c.x, o.z - c.z) : 0;
  switch (o.tur) {
    case 'zil': cal('zil'); ui.duyuru('Teneffüs!', 'Avluda sarı okların yanına git, E ile katıl', 4); break;
    case 'mod':
      if (o.mod === 'oyun') { ui.temizle(); const k = w.oyunAd; isimler = []; kam.sifirla(); kamYon(); if (!gordu[k]) { gordu[k] = 1; kural(k); } if (k === 'misket') ui.duyuru('Çizgiye at', 'En yakın duran başlar', 2.6); if (k === 'saklambac') turDuyur(); cal('basla'); }
      if (o.mod === 'sonuc') { document.exitPointerLock?.(); girdi.acik = false; const s = w.sonuc; if (w.oyunAd === null) { if (s.oyun === 'misket') kayit.misket += s.puan[BEN]; if (s.oyun === 'mac') kayit.gol += s.puan[BEN]; kaydet(); } ui.temizle(); ui.ekran(sonucHtml(s, BEN)); cal(s.kazandi ? 'sevin' : 'uzul'); }
      if (o.mod === 'ozet') { document.exitPointerLock?.(); girdi.acik = false; kayit.gun++; kaydet(); ui.temizle(); setTimeout(() => ui.ekran(ozetHtml(w.ozet, kayit)), 700); }
      if (o.mod === 'serbest' || o.mod === 'cagri') { kam.sifirla(); isimler = []; } break;
    case 'cagri': cal('cagri'); ui.duyuru('Hoca çağırıyor!', 'Camiye gir, ders başlıyor', 4); ui.balon('hoca', 'Haydi çocuklar, derse!', 5); break;
    case 'e_su': cal('su'); og.patlat(c.x + Math.sin(c.yon) * .5, .9, c.z + Math.cos(c.yon) * .5, [0x9fdcff, 0xd8f3ff], 18, 1.6); ui.balon(BEN, 'Ohh, buz gibi!'); break;
    case 'e_kedi': cal('miyav'); ui.balon('kedi', 'Mırr…'); break; case 'e_bakkal': ui.balon('bakkal', rs(LAF.bakkal), 2.6); cal('sevin'); break;
    case 'e_hoca': ui.balon('hoca', rs(LAF.hoca), 2.8); break; case 'e_dede': ui.balon('dede', rs(LAF.dede), 3); break; case 'e_cocuk': ui.balon(o.id, rs(LAF.cocuk), 2.6); break;
    case 'atis': cal('atis'); break; case 'dustu': cal('sek', .6, u); og.patlat(o.x, .03, o.z, [0xd8d2c2], 5, .8); break; case 'baslayan': ui.duyuru(`${o.kim === BEN ? 'Sen başlıyorsun' : ad(o.kim) + ' başlıyor'}`, 'Sıra: ' + o.siralar.map(kimde).join(', '), 2); break; case 'icerde': ui.duyuru('Baş misket içeride kaldı', `${kimde(o.kim)} bir misketi geri koydu`, 1.9); cal('uzul'); break; case 'tik': cal('tik', o.guc, u); break; case 'sira': siraDuyur(o.kim); break; case 'tekrar': if (o.kim === BEN) ui.duyuru('Bir daha at!', '', 1.2); break;
    case 'misketAldi': cal('sevin'); og.patlat(NOKTA.misket.x, .2, NOKTA.misket.z, [0xffd45c, 0xe2543f, 0x4fa3f0], 16); if (o.kim === BEN) ui.duyuru(`${o.adet} misket!`, 'Kesene girdi', 1.5); ui.balon(o.kim, rs(LAF.misketAldi)); break;
    case 'iska': ui.balon(o.kim, rs(LAF.iska)); break;
    case 'sut': cal('sut', o.guc, u); og.patlat(o.x, .05, o.z, [0xcdb488, 0xb79c6c], 7, 1.1); break; case 'pas': cal('pas', 1, u); break; case 'dokun': cal('dokun', 1, u); break; case 'kontrol': cal('dokun', 1.6, u); break; case 'kapti': cal('pas', .8, u); if (o.kim === BEN) ui.duyuru(o.kayarak ? 'Kayarak aldın!' : 'Kaptın!', '', .9); break;
    case 'kay': cal('kay', 1, u); og.patlat(o.x, .05, o.z, [0xcdb488, 0xb79c6c, 0xe0cda0], 16, 1.8); break; case 'uzan': cal('kay', .6, u); og.patlat(o.x, .05, o.z, [0xcdb488, 0xb79c6c], 10, 1.4); break; case 'kurtardi': cal('tok', 1.4, u); ui.duyuru('Kurtardı!', kimde(o.kim), 1.2); break;
    case 'calim': cal('adim', 2, u); break; case 'calimYedi': if (o.kimden === BEN) ui.duyuru('Çalımladın!', '', 1); ui.balon(o.kim, 'Hoppala!', 1.2); break; case 'carpti': cal('tok', .8, u); ui.balon(o.kime, rs(['Ah!', 'Yavaş ya!', 'Topa gelsene!']), 1.3); break; case 'sek': cal('sek', o.guc, u); break; case 'tok': cal('tok', 1, u); break; case 'direk': cal('direk', 1, u); ui.duyuru('Taştan döndü!', '', 1.2); break;
    case 'gol': cal('gol'); kam.sars = 1; agir = 1.1; { const t = w.oyun.top; og.patlat(t.x, .4, t.z, [0xffffff, o.takim ? 0xf59a3a : 0x4fa3f0, 0xffd45c], 34, 4); } ui.duyuru('GOOOL!', o.kendi ? `${kimde(o.kim)} kendi kalesine attı` : `${kimde(o.kim)} ${o.kim === BEN ? 'attın' : 'attı'}`, 2.3); w.oyun.cocuklar.forEach((_, i) => { if (i !== BEN && Math.random() < .6) ui.balon(i, rs(takim(i) === o.takim ? LAF.golSevinc : LAF.golUzul)); }); break;
    case 'korner': ui.duyuru('Korner!', `${o.takim ? 'Turuncu' : 'Mavi'} takım: ${o.sayi}. korner${o.sayi === 2 ? ', bir daha olursa penaltı' : ''}`, 1.8); break; case 'penalti': ui.duyuru('3 korner 1 penaltı!', o.kim === BEN ? 'Fareyle nişan al, basılı tut, bırak' : `${kimde(o.kim)} atıyor`, 2.6); kamYon(); break;
    case 'aut': ui.duyuru('Aut', '', .9); break; case 'tac': ui.duyuru('Taç', o.takim ? 'Turuncu kullanıyor' : 'Mavi kullanıyor', 1); break; case 'duvar': ui.duyuru('Top duvarı aştı!', `Atan alır: ${kimde(o.kim)}`, 2.6); ui.balon(o.kim, 'Tamam, ben alıyorum…', 2.6); cal('uzul'); break;
    case 'sonAtis': cal('cagri'); ui.duyuru('Hoca çağırıyor!', 'Atışı eksik olan son kez atar', 2.6); break; case 'sonTur': cal('cagri'); ui.duyuru('Hoca çağırıyor!', 'Bu son tur, 30 saniye', 2.6); break; case 'sonGol': cal('cagri'); ui.duyuru('Son golü atan kazanır!', 'Hoca kapıda bekliyor', 3); break; case 'bakkal': cal('tok', 1, u); hocaKizsin(w); ui.balon('bakkal', 'Cama dikkat, çocuklar!', 2.6); break; case 'dede': cal('tok', 1, u); ui.balon('dede', 'Hoop, top bana geldi!', 2.6); break;
    case 'tartisma': ui.duyuru('Gol mü, değil mi?', 'Sol tıka üst üste bas, bağır!', 4); break; case 'bagir': cal('bagir', .7); ui.balon(o.kim, o.gol ? 'GOL!' : 'DEĞİL!', .5); break; case 'karar': ui.temizle(); if (!o.gol) ui.duyuru('Gol değil!', 'Çok bağıran haklı çıktı', 1.8); break;
    case 'turBasi': turDuyur(); break; case 'say': cal('say'); break; case 'onumArkam': cal('basla'); ui.duyuru('Önüm arkam sağım solum sobe!', w.oyun.ebe === BEN ? 'Bul, yakından bak, ismini bağır' : 'Ebe geliyor, tanınma!', 2.4); if (w.oyun.ebe === BEN) { girdi.yaw = 0; kam.sifirla(); } break;
    case 'kilik': cal('kilik', 1, u); if (o.kim === BEN) ui.duyuru({ takke: 'Takke değişti', yelek: 'Yelek değişti', terlik: 'Terlik değişti' }[o.parca], '', .9); break; case 'takas': cal('kilik', 1, u); if (o.kim === BEN) ui.duyuru('Kılık takası!', `${ad(o.diger)} ile değiştin`, 1.3); break; case 'saskin': cal('adim'); if (o.kim === BEN) ui.duyuru('Şaşırtma kuruldu', 'Ebe buna bağırırsa çanak çömlek patlar', 1.6); break;
    case 'kikir': cal('kikir', 1, u); if (o.kim === BEN) ui.duyuru('Kıkırdadın!', 'Shift ile nefesini tut', 1.5); if (u < 9 || o.kim === BEN) ui.balon(o.kim, 'Kih kih…', 1.2); break;
    case 'bosBagir': cal('bagir', .5); ui.balon(BEN, `${ad(o.isim)}!`, 1); ui.duyuru('Orada kimse yok', 'Çocuğu ekranın ortasına al', 1.2); break;
    case 'dogru': cal('bagir'); ui.balon(w.oyun.ebe, `${ad(o.isim)}, gördüm seni!`, 1.8); if (o.isim === BEN) ui.duyuru('Tanındın, KOŞ!', 'Sobe yerine ebeden önce dokun', 2.4); else if (w.oyun.ebe === BEN) ui.duyuru(`${ad(o.isim)}, doğru!`, 'Sobe yerine ondan önce koş', 2.2); break;
    case 'patladi': cal('patladi'); kam.sars = 1; og.patlat(o.x, .9, o.z, [0xc4693a, 0xe0a070, 0x8d4a28, 0xf0d9b8], 30, 3.2); ui.duyuru('Çanak çömlek patladı!', o.gercek === null ? `Boş ${rs(['terliğe', 'kıyafete'])} “${ad(o.isim)}” diye bağırdı` : `“${ad(o.isim)}” sandı, ${o.gercek === BEN ? 'sen çıktın' : ad(o.gercek) + ' çıktı'}`, 2.6); break;
    case 'sobelendi': cal('uzul'); ui.duyuru(o.kim === BEN ? 'Sobelendin!' : `${ad(o.kim)} sobelendi`, '', 1.6); ui.balon(o.ebe, 'Sobe!', 1.5); break; case 'kurtuldu': cal('sevin'); ui.duyuru(o.kim === BEN ? 'Sobe! Kurtuldun!' : `${ad(o.kim)} kurtuldu`, '', 1.6); ui.balon(o.kim, 'Sobe!', 1.5); break;
    case 'ipucu': ui.duyuru('Avludan bir ses…', `Biri ${o.yer}!`, 2.4); break; case 'turSonu': ui.duyuru('Tur bitti', '', 2.5); break;
  }
}
function siraDuyur(i) { if (i === BEN) { ui.duyuru('Sıra sende', 'Basılı tut, bırakınca atar', 1.6); cal('basla'); } kamYon(); }
function turDuyur() { const o = w.oyun; isimler = [0, 1, 2, 3].filter(i => i !== o.ebe); if (o.ebe === BEN) ui.duyuru('Ebe sensin', 'Yüze bak, kıyafete aldanma', 2.4); else ui.duyuru(`Ebe: ${ad(o.ebe)}`, 'Askıdan kılık değiştir, saklan!', 3); kamYon(); }
/** Oyuna göre kameranın baktığı yön */
function kamYon() { const o = w.oyun; if (!o) return; const c = o.cocuklar[BEN]; if (o.ad === 'misket' && o.faz === 'cizgi') { girdi.yaw = 0; girdi.pitch = .4; } else if (o.ad === 'misket') { girdi.yaw = Math.atan2(NOKTA.misket.x - c.hx, NOKTA.misket.z - c.hz); girdi.pitch = o.sira === BEN ? .4 : .42; } else if (o.ad === 'mac') { girdi.yaw = Math.PI / 2; girdi.pitch = .3; } else { girdi.yaw = o.ebe === BEN ? 0 : Math.PI * .5 * (Math.random() < .5 ? 1 : -1); girdi.pitch = .25; } }

/** Ekran dışındaki topun yönünü kenarda gösterir */
function yonOku(p) { v3.set(p.x, p.y, p.z).project(kam.k); const arka = v3.z > 1; let x = v3.x * (arka ? -1 : 1), y = v3.y * (arka ? -1 : 1); if (!arka && Math.abs(x) < .97 && Math.abs(y) < .95) return null; if (arka) y = -Math.abs(y) - .3; const m = Math.max(Math.abs(x) / .92, Math.abs(y) / .8, .001); x /= m; y /= m; return { x: (x + 1) / 2 * innerWidth, y: (1 - y) / 2 * innerHeight, aci: Math.atan2(x, y) }; }
function simAdim(g) {
  teneffusAdim(w, g, ADIM); const l = w.olaylar; w.olaylar = []; for (const o of l) olay(o);
}
const ayak = (cs, dt) => { const b = cs[BEN]; cs.forEach((c, i) => { const v = Math.hypot(c.vx, c.vz); if (v < .6 || c.poz === 'nisan') return; adimSayac[i] = (adimSayac[i] || 0) + v * dt; if (adimSayac[i] > .75) { adimSayac[i] = 0; cal('adim', v / 4, Math.hypot(c.x - b.x, c.z - b.z) * 2.2); } }); };

function ciz(dt) {
  const cs = gorunen(w), ben = cs[BEN], o = w.oyun, t = performance.now() / 1000;
  cocukG.forEach((g, i) => { const c = cs[i]; g.guncelle(dt, c.z < -10.2 && c.kilik ? { ...c, kilik: { ...c.kilik, terlik: -1 } } : c); g.grup.visible = true; /* camide terlik çıkar */ }); diger.hoca.guncelle(dt, w.hoca); diger.kedi.guncelle(dt, w.kedi); diger.dede.guncelle(dt, w.dede); diger.bakkal.guncelle(dt, w.bakkal); for (const m of mekan) m.guncelle?.(dt, t);
  og.guncelle(dt, w, BEN, kam.k.position);
  if (!basladi) { menuAci += dt * .06; const r = 15; kam.k.position.set(Math.sin(menuAci + 2.6) * r, 7.5, 6 + Math.cos(menuAci + 2.6) * r * .9 + 4); kam.k.lookAt(0, 2.2, -4); }
  else {
    if (o?.ad === 'misket' && o.sira === BEN && o.faz === 'nisan') { const m = Math.atan2(NOKTA.misket.x - ben.x, NOKTA.misket.z - ben.z), f = Math.atan2(Math.sin(girdi.yaw - m), Math.cos(girdi.yaw - m)); girdi.yaw = m + Math.max(-.9, Math.min(.9, f)); }
    const mk = o?.ad === 'misket'; girdi.hassas = mk ? .45 : 1; const mn = mk && (o.faz === 'cizgi' || o.sira === BEN && o.faz === 'nisan'); kam.uzak = mk ? 2 : o?.ad === 'mac' ? 5.4 : o?.ad === 'saklambac' && o.ebe === BEN ? 2.7 : 3.6; kam.yuk = mn ? 1.85 : o?.ad === 'mac' ? 1.75 : 1.35; kam.omuz = o?.ad === 'saklambac' && o.ebe === BEN ? -.45 : mn ? -.95 : 0; kam.fov = mn && !(o.faz === 'cizgi' && o.cizgi[BEN].top) ? 41 : 58;
    kam.guncelle(dt, ben, girdi.yaw, girdi.pitch, o?.ad === 'mac' && o.top.y > -1 ? o.top : null);
    // misket yuvarlanırken kamera dairenin yanına iner
    const cz = mk && o.faz === 'cizgi', yuv = mk && (cz ? o.cizgi[BEN].top : o.faz !== 'bitti' && !(o.faz === 'nisan' && o.sira === BEN)), mz = NOKTA.misket.z + (cz ? .7 : 0); yakinCekim += ((yuv ? 1 : 0) - yakinCekim) * (dene ? 1 : 1 - Math.exp(-dt * 4)); if (mk && yakinCekim > .01) { const a = cz ? .7 : o.aci[o.sira] + .8, h = new THREE.Vector3(NOKTA.misket.x + Math.sin(a) * 2, o.faz === 'nisan' ? 1.45 : 1.05, mz + Math.cos(a) * 2), q = kam.k.quaternion.clone(); kam.k.position.lerp(h, yakinCekim); kam.k.lookAt(NOKTA.misket.x, .1, mz); kam.k.quaternion.slerp(q, 1 - yakinCekim); }
    cocukG[BEN].grup.visible = !kam.yakin;
  }
  const e = basladi && !durdu && !ui.ekranAcik ? etkilesimBul(w) : null; ui.guncelle(dt, w, BEN, cs, izdus, e?.yazi, { basladi, isimler, yonOku }); cizer.render(sahne, kam.k);
}
let yakinCekim = 0; let son = performance.now(), olcu = Math.min(devicePixelRatio, 1.75), ust = olcu, iyi = 0, sayK = 0, sayT = 0, kareNo = 0;
// Yavaş bilgisayarda çözünürlüğü kendiliğinden düşürür, gölgeyi iki karede bir çizer
function hizAyari(ms) {
  if (ms > 200 || document.hidden) return; sayK++; sayT += ms; if (sayT < 1500) return; const fps = 1000 * sayK / sayT; sayK = sayT = 0;
  if (fps < 45 && olcu > .8) { olcu = Math.max(.8, olcu * .88); cizer.setPixelRatio(olcu); boyut(); iyi = 0; } else if (fps > 57 && olcu < ust && ++iyi > 5) { olcu = Math.min(ust, olcu * 1.1); cizer.setPixelRatio(olcu); boyut(); iyi = 0; }
}
cizer.shadowMap.autoUpdate = false;
function kare(z) {
  hizAyari(z - son); cizer.shadowMap.needsUpdate = kareNo++ % 2 === 0;
  const dt = Math.min(.1, (z - son) / 1000); son = z;
  if (basladi && !durdu && !gecis) {
    if (zilSay > 0 && (zilSay -= dt) <= 0) zilCal(w);
    const g = girdi.acik ? girdi.oku(dt, w.oyun?.ad === 'saklambac' && w.oyun.ebe === BEN ? isimler : null) : bosGirdi(); birikim += dt * (agir > 0 ? .35 : 1); agir = Math.max(0, agir - dt); while (birikim >= ADIM && !durdu) { simAdim(g); birikim -= ADIM; } if (durdu) birikim = 0;
    const cs = gorunen(w); ayak(cs, dt); ortamGuncelle(cs[BEN], dt);
  }
  ciz(dt); requestAnimationFrame(kare);
}
// Geliştirme: ?dene=mac&sn=20[&ebe=1][&yaw=..] botla ileri sarar, ekran görüntüsü için durur
const dene = param.get('dene');
if (dene) {
  basladi = true; girdi.acik = false; gordu = { misket: 1, mac: 1, saklambac: 1 }; w = teneffusKur(+param.get('tohum') || 3); if (dene !== 'ders') { zilCal(w); if (OYUNLAR[dene]) oyunBaslat(w, dene); }
  const r = rastgele(4), b = {}, n = Math.round((+param.get('sn') || 0) * 60); for (let i = 0; i < n; i++) { const g = w.oyun ? OYUNLAR[w.oyunAd].bot(w.oyun, BEN, b, r, ADIM) : bosGirdi(); if (w.oyun?.ad === 'misket' && w.oyun.sira === BEN && w.oyun.faz === 'nisan') girdi.yaw = w.oyun.nisan ?? girdi.yaw; simAdim(g); if (param.get('dur') && w.oyun && w.oyun.faz === param.get('dur') && (!param.get('ebe') || w.oyun.ebe === +param.get('ebe'))) break; if (i % 6 === 0) gorunen(w).forEach((c, k) => cocukG[k].guncelle(.1, c)); }
  if (param.get('x')) { const c = w.cocuklar[BEN]; c.x = +param.get('x'); c.z = +param.get('z'); c.poz = 'normal'; } if (param.get('yaw')) girdi.yaw = +param.get('yaw'); if (param.get('pitch')) girdi.pitch = +param.get('pitch'); kam.sifirla(); durdu = true; cizer.shadowMap.autoUpdate = true;
  for (let i = 0; i < 3; i++) ciz(.016); document.title = `cizim=${cizer.info.render.calls} ucgen=${cizer.info.render.triangles}`;
  const p = document.createElement('div'); p.style.cssText = 'position:fixed;right:8px;top:60px;font:12px monospace;color:#fff;background:#0007'; p.textContent = document.title; document.body.append(p); addEventListener('resize', () => ciz(.001)); setTimeout(() => ciz(.001), 300);
} else { menu(); requestAnimationFrame(kare); }
globalThis.oyun = { get w() { return w; }, girdi, ui, simAdim, zilCal, oyunBaslat, serbesteDon, hocaKizsin, saklananlar, kam, cizer, OYUNLAR };
