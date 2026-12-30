import { COCUKLAR } from '../sozlesme.js';
const ad = i => COCUKLAR[i]?.ad ?? '';
const TUS = (t, y) => `<span><kbd>${t}</kbd>${y}</span>`;
const YARDIM = {
  serbest: TUS('WASD', 'yürü') + TUS('Fare', 'bak') + TUS('Shift', 'koş') + TUS('E', 'katıl, otur') + TUS('Esc', 'duraklat'),
  misket: TUS('Fare', 'nişan') + TUS('A D', 'yer değiştir') + TUS('Sol tık', 'basılı tut, bırakınca at'),
  mac: TUS('WASD', 'koş') + TUS('Shift', 'depar') + TUS('Sol tık', 'şut (basılı tut)') + TUS('Sağ tık', 'pas') + TUS('Fare', 'nişan'),
  ebe: TUS('WASD', 'ara') + TUS('Fare', 'bak') + TUS('1 2 3', 'ortaya alıp ismini bağır') + TUS('Shift', 'koş'),
  sakli: TUS('E', 'kılık değiş / takas / otur') + TUS('Sağ tık', 'terliğini şaşırtma bırak') + TUS('C', 'çömel') + TUS('Shift', 'dururken: kıkırdamayı tut'),
};
export const KURAL = {
  misket: ['Misket', ['Sırayla atılır. Daireden çıkardığın misket senin olur.', 'Misket alırsan bir atış daha yaparsın.', 'Ortada misket kalmayınca en çok toplayan kazanır.']],
  mac: ['Taş Kale Maç', ['Sen ve Zeynep mavi takımdasınız, sağdaki kaleye hücum edersiniz.', '3 korner 1 penaltı. Duvardan aşıran topu alıp gelir.', 'Üst direk yok: yüksekten giren topta sol tıka üst üste bas, çok bağıran haklı çıkar.', 'Hoca çağırınca son golü atan kazanır.']],
  saklambac: ['Çanak Çömlek Patladı!', ['Saklanırken kılık değiştir: ebe seni görse bile tanımasın.', 'Ebe yanlış isim bağırırsa çanak çömlek patlar, baştan sayar.', 'Ebe seni doğru bilirse şadırvandaki sobe yerine ondan önce koş.', 'Boyu, saçı, gözlüğü ve gülüşü değişmez. Ebeyken bunlara bak.', 'İki tur oynanır: önce saklanırsın, sonra ebe olursun.']],
};
export function arayuzKur(kok) {
  kok.innerHTML = `<div id="oyunici" class="gizli"><div class="tahta saat"><b></b><small>teneffüs</small></div><div class="tahta skor gizli"></div><div class="nokta gizli"></div><div id="balonlar"></div><div class="guc gizli"><i></i></div><div class="isimler gizli"></div><div class="nefes gizli"></div><div class="istem gizli"></div><div class="yardim"></div><div class="karanlik gizli"><div><span>Gözlerini kapadın, sayıyorsun</span><b></b><span>Önüm, arkam, sağım, solum sobe…</span></div></div><div class="duyuru gizli"><b></b><span></span></div></div><div id="ekranlar"></div><div class="perde"></div>`;
  const q = s => kok.querySelector(s), el = { ic: q('#oyunici'), saat: q('.saat b'), saatK: q('.saat'), skor: q('.skor'), nokta: q('.nokta'), guc: q('.guc'), gucI: q('.guc i'), isim: q('.isimler'), nefes: q('.nefes'), istem: q('.istem'), yardim: q('.yardim'), kar: q('.karanlik'), karB: q('.karanlik b'), duy: q('.duyuru'), balon: q('#balonlar'), ekran: q('#ekranlar'), perde: q('.perde') };
  const son = new Map(), yaz = (e, h) => { if (son.get(e) !== h) { son.set(e, h); e.innerHTML = h; } }, goster = (e, v) => e.classList.toggle('gizli', !v);
  let duySure = 0; const balonlar = new Map(), isimlik = [];
  const a = { el, ekranAcik: false };
  a.duyuru = (b, s = '', sn = 2.2) => { el.duy.children[0].textContent = b; el.duy.children[1].textContent = s; goster(el.duy.children[1], !!s); goster(el.duy, true); el.duy.classList.remove('gel'); void el.duy.offsetWidth; el.duy.classList.add('gel'); duySure = sn; };
  a.balon = (id, yazi, sn = 2) => { let b = balonlar.get(id); if (!b) { b = { e: document.createElement('div') }; b.e.className = 'balon'; el.balon.append(b.e); balonlar.set(id, b); } b.e.textContent = yazi; b.sn = sn; };
  a.perde = async f => { el.perde.classList.add('kapali'); await new Promise(r => setTimeout(r, 300)); f(); await new Promise(r => setTimeout(r, 90)); el.perde.classList.remove('kapali'); };
  a.ekran = (html, golge = true) => { a.ekranAcik = !!html; el.ekran.innerHTML = html ? `<div class="ekran ${golge ? 'golgeli' : ''}">${html}</div>` : ''; el.ekran.querySelector('button')?.focus({ preventScroll: true }); return el.ekran; };
  a.kapat = () => a.ekran('');
  a.temizle = () => { for (const b of balonlar.values()) b.e.remove(); balonlar.clear(); goster(el.duy, false); duySure = 0; };
  a.guncelle = (dt, w, ben, cocuklar, izdus, istem, ek) => {
    goster(el.ic, w.mod !== 'ozet' && ek.basladi); const o = w.oyun, k = Math.max(0, w.kalan), dk = `${Math.floor(k / 60)}:${String(Math.floor(k % 60)).padStart(2, '0')}`;
    yaz(el.saat, w.mod === 'cagri' ? 'Derse!' : dk); el.saatK.classList.toggle('az', k < 60); if (duySure > 0 && (duySure -= dt) <= 0) goster(el.duy, false);
    goster(el.istem, !!istem && !a.ekranAcik); if (istem) yaz(el.istem, `<kbd>E</kbd> ${istem}`);
    const sk = o?.ad === 'saklambac' ? o : null, mk = o?.ad === 'misket' ? o : null, mc = o?.ad === 'mac' ? o : null, ebe = sk && sk.ebe === ben;
    yaz(el.yardim, YARDIM[sk ? (ebe ? 'ebe' : 'sakli') : o?.ad ?? 'serbest']); goster(el.skor, !!o);
    if (mk) yaz(el.skor, mk.puan.map((p, i) => `<span class="k ${i === mk.sira && mk.faz !== 'bitti' ? 'aktif' : ''}">${i === ben ? 'Sen' : ad(i)}<b>${p}</b></span>`).join('') + `<small>ortada ${mk.misketler.length}</small>`);
    if (mc) { const s = Math.max(0, Math.ceil(mc.kalan)); yaz(el.skor, `<span class="t0">Sen + Zeynep</span><span class="buyuk"><span class="t0">${mc.skor[0]}</span> : <span class="t1">${mc.skor[1]}</span></span><span class="t1">Kerem + Emre</span><small>${mc.sonGol ? 'son golü atan kazanır!' : s + ' sn'}${mc.korner[0] || mc.korner[1] ? ` · korner ${mc.korner[0]}-${mc.korner[1]}` : ''}</small>`); }
    if (sk) yaz(el.skor, `<small>Tur ${Math.min(2, sk.tur + 1)}/2 · Ebe: <b>${ebe ? 'sen' : ad(sk.ebe)}</b></small>` + sk.puan.map((p, i) => `<span class="k ${sk.durum[i] && sk.durum[i].hal === 'sobelendi' ? 'sonuk' : ''}">${i === ben ? 'Sen' : ad(i)}<b>${p}</b></span>`).join('') + `<small>${Math.max(0, Math.ceil(sk.kalan))} sn</small>`);
    goster(el.nokta, !!(mc || (ebe && sk.faz === 'ara'))); const guc = mk && mk.sira === ben && mk.basili ? mk.guc : mc && mc.guc[ben] > .02 ? mc.guc[ben] : 0; goster(el.guc, guc > 0); if (guc) el.gucI.style.width = guc * 100 + '%';
    if (mc?.tartisma && mc.tartisma.bekle <= 0) { const t = mc.tartisma, b = t.sayi[t.takim], c = t.sayi[1 - t.takim]; goster(el.guc, true); el.gucI.style.width = 100 * (b + 1) / (b + c + 2) + '%'; }
    goster(el.isim, !!ebe && sk.faz !== 'turSonu'); if (ebe) yaz(el.isim, ek.isimler.map((i, n) => `<div class="${sk.durum[i].hal === 'sakli' ? '' : 'yok'}"><kbd>${n + 1}</kbd>${ad(i)}</div>`).join(''));
    goster(el.kar, !!ebe && sk.faz === 'say'); if (ebe) yaz(el.karB, String(Math.max(1, Math.ceil(sk.say))));
    const sq = sk && !ebe && sk.durum[ben]; goster(el.nefes, !!sq && sq.hal === 'sakli'); if (sq) yaz(el.nefes, `Kıkırdama<i style="--v:${(cocuklar[ben].kikir || 0).toFixed(2)};--r:var(--kirmizi)"></i>Nefes<i style="--v:${sq.nefes.toFixed(2)};--r:var(--mavi)"></i>${sk.faz === 'say' ? `<b>Ebe sayıyor: ${Math.ceil(sk.say)}</b>` : `Şaşırtma hakkı: ${sq.saskinHak}`}`);
    // baloncuk ve isimler: saklambaçta isim yok
    for (const [id, b] of balonlar) { if ((b.sn -= dt) <= 0) { b.e.remove(); balonlar.delete(id); continue; } const n = id === 'hoca' ? w.hoca : id === 'dede' ? w.dede : id === 'bakkal' ? w.bakkal : id === 'kedi' ? w.kedi : cocuklar[id], y = id === 'hoca' ? 2 : id === 'kedi' ? .5 : 1.55, p = izdus(n.x, n.poz === 'otur' ? y - .45 : y, n.z); goster(b.e, !!p); if (p) { b.e.style.left = p.x + 'px'; b.e.style.top = p.y + 'px'; } }
    for (let i = 0; i < 10; i++) { let e = isimlik[i]; if (!e) { e = isimlik[i] = document.createElement('div'); e.className = 'isimlik'; e.textContent = ad(i); el.balon.append(e); } const c = cocuklar[i], u = Math.hypot(c.x - cocuklar[ben].x, c.z - cocuklar[ben].z); const p = i !== ben && !sk && !balonlar.has(i) && !a.ekranAcik && u < (o ? (i < 4 ? 20 : 0) : 6) ? izdus(c.x, c.poz === 'otur' ? 1.1 : 1.55, c.z) : null; goster(e, !!p); if (p) { e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; e.style.color = mc ? (i < 2 ? '#a9d4ff' : '#ffcb94') : '#fff'; } }
  };
  a.ad = ad; return a;
}
export const sonucHtml = (s, ben) => { const mac = s.oyun === 'mac'; return `<div class="tahta kart"><h2>${s.kazandi ? 'Kazandın!' : mac && s.takim < 0 ? 'Berabere' : 'Bu sefer olmadı'}</h2><p>${mac ? `${s.baslik}: ${s.skor[0]} - ${s.skor[1]}` : s.baslik}</p><table>${s.sira.map(i => `<tr class="${i === ben ? 'ben' : ''}"><td>${i === ben ? 'Sen' : ad(i)}</td><td>${s.puan[i]} ${s.birim}</td></tr>`).join('')}</table><button class="dugme" data-is="devam">Avluya dön</button></div>`; };
export const ozetHtml = (o, toplam) => { const m = [...o.oyunlar.map(x => `${x.ad}: <b>${x.puan}</b> ${x.birim}${x.kazandi ? ', kazandım!' : ''}`)]; if (!o.oyunlar.length) m.push('Bugün hiç oyun oynamadım, hep gezdim.'); if (o.suIcti) m.push(`Şadırvandan <b>${o.suIcti}</b> kere su içtim.`); if (o.meybuz) m.push(`<b>${o.meybuz}</b> meybuz yedim, dilim boyandı.`); if (o.kedi) m.push('Kediyi sevdim.'); return `<div class="defter"><h2>Bugün teneffüste</h2><ul>${m.map(x => `<li>${x}</li>`).join('')}</ul><div class="alt">Kesemde <b>${toplam.misket}</b> misket, bu yaz <b>${toplam.gol}</b> gol</div><p style="text-align:center;margin:18px 0 0"><button class="dugme" data-is="yeni">Yarınki teneffüs</button></p></div>`; };
