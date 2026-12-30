// Bütün sesler tarayıcıda üretilir, dosya yok: cisim tınısı (kip toplamı), süzülmüş gürültü, çocuk sesi (ünlü süzgeçleri), yankı.
let ac, ana, gurultu, yankiAvlu, yankiCami, cikis, ortam = null, icerde = 0;
export const ses = { acik: true, kaynak: null, dinleyici: { x: 0, z: 0, yaw: 0 } };
const rs = (a, b) => a + Math.random() * (b - a);
export function sesAc() { if (ac) { ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (A) sesKur(new A()); }
/** Bağlamı kurar. Denemede OfflineAudioContext verilebilir. */
export function sesKur(b, sessizOrtam) {
  ac = b; ana = ac.createGain(); ana.gain.value = ses.acik ? .8 : 0; const k = ac.createDynamicsCompressor(); k.threshold.value = -9; k.ratio.value = 8; k.attack.value = .002; k.release.value = .15; ana.connect(k); k.connect(ac.destination);
  gurultu = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const oda = (sure, ses0, on) => { const n = Math.floor(ac.sampleRate * sure), t = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const v = t.getChannelData(c); let a = 0; for (let i = 0; i < n; i++) { const s = i / n, q = .15 + .75 * s; a += (Math.random() * 2 - 1 - a) * (1 - q); v[i] = i < on * ac.sampleRate ? 0 : a * (1 - s) ** 2.6; } } const cv = ac.createConvolver(), g = ac.createGain(); cv.buffer = t; g.gain.value = ses0; cv.connect(g); g.connect(ana); return { gir: cv, g }; };
  yankiAvlu = oda(.75, .35, .018); yankiCami = oda(2.4, 0, .03); cikis = ana; if (!sessizOrtam) ortamKur();
}
export function sesDegis() { ses.acik = !ses.acik; if (ana) ana.gain.setTargetAtTime(ses.acik ? .8 : 0, ac.currentTime, .05); return ses.acik; }
function zarf(v, t, sure, atak = .003) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(.0002, v), t + atak); g.gain.exponentialRampToValueAtTime(0.0001, t + atak + sure); g.connect(cikis); return g; }
function ton(f, sure, v = .2, { f2, tip = 'sine', gec = 0, atak } = {}) { const t = ac.currentTime + gec, o = ac.createOscillator(); o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure); o.connect(zarf(v, t, sure, atak)); o.start(t); o.stop(t + sure + .1); }
function hisir(sure, v, f, { q = 1, tip = 'bandpass', gec = 0, f2, atak } = {}) { const t = ac.currentTime + gec, s = ac.createBufferSource(); s.buffer = gurultu; const b = ac.createBiquadFilter(); b.type = tip; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + sure); b.Q.value = q; s.connect(b); b.connect(zarf(v, t, sure, atak)); s.start(t, Math.random()); s.stop(t + sure + .1); }
/** Vurulan cismin tınısı: [oran, sönüm sn, güç] kipleri */
function cisim(f, kip, v, gec = 0) { for (const [o, s, g] of kip) ton(f * o * rs(.995, 1.005), s * 2.6, v * g, { gec, atak: .001 }); }
const CAM = [[1, .09, 1], [1.62, .06, .7], [2.51, .045, .5], [3.9, .02, .35]], PLASTIK = [[1, .13, 1], [1.58, .07, .45], [2.24, .045, .3], [3.4, .02, .15]], TAS = [[1, .05, 1], [2.3, .03, .6], [4.1, .02, .4]], ZIL = [[1, .3, .8], [1.73, .22, 1], [2.52, .16, .7], [3.31, .1, .45]], COMLEK = [[1, .16, 1], [2.13, .1, .7], [3.4, .06, .5], [5.2, .03, .3]];
// çocuk sesi: ünlülerin tını tepeleri (Hz)
const UNLU = { a: [1020, 1700, 3400], e: [640, 2450, 3500], i: [400, 3050, 3800], o: [640, 1150, 3300], u: [430, 1250, 3200] };
/** perde: [[sn, Hz], ...]  unlu: başlangıç ve bitiş ünlüsü */
function insan(perde, unlu, v, { gec = 0, nefes = .12, atak = .03 } = {}) {
  const t = ac.currentTime + gec, sure = perde.at(-1)[0], o = ac.createOscillator(), n = ac.createBufferSource(), ng = ac.createGain(), g = zarf(v, t, sure, atak), lfo = ac.createOscillator(), lg = ac.createGain(); g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + atak); g.gain.setValueAtTime(v, t + sure * .65); g.gain.linearRampToValueAtTime(.0001, t + sure);
  o.type = 'sawtooth'; perde.forEach(([s, f], i) => i ? o.frequency.linearRampToValueAtTime(f, t + s) : o.frequency.setValueAtTime(f, t)); lfo.frequency.value = rs(5, 7); lg.gain.value = perde[0][1] * .012; lfo.connect(lg); lg.connect(o.frequency); n.buffer = gurultu; n.loop = true; ng.gain.value = nefes;
  const A = UNLU[unlu[0]], B = UNLU[unlu.at(-1)]; A.forEach((f, i) => { const b = ac.createBiquadFilter(), w = ac.createGain(); b.type = 'bandpass'; b.Q.value = [6, 9, 9][i]; b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(B[i], t + sure * .7); w.gain.value = [1, .55, .22][i] * 2.2; o.connect(b); n.connect(ng); ng.connect(b); b.connect(w); w.connect(g); });
  for (const k of [o, n, lfo]) { k.start(t); k.stop(t + sure + .05); }
}
function dongu(f, q, v, tip = 'bandpass') { const s = ac.createBufferSource(); s.buffer = gurultu; s.loop = true; const b = ac.createBiquadFilter(); b.type = tip; b.frequency.value = f; b.Q.value = q; const g = ac.createGain(); g.gain.value = v; s.connect(b); b.connect(g); g.connect(ana); s.start(0, Math.random()); return g; }
function ortamKur() {
  const bocek = dongu(4700, 9, .05), lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 13; lg.gain.value = .03; lfo.connect(lg); lg.connect(bocek.gain); lfo.start(); // ağustos böceği
  ortam = { bocek, lg, su: dongu(1300, .8, 0), su2: dongu(2600, 1.5, 0), ruzgar: dongu(320, .6, .03, 'lowpass'), yaprak: dongu(3400, .5, 0) };
}
/** Sesin çıkış yolunu kurar: sağ-sol yönü ve mekânın yankısı */
function yolla(pan, uzak, is) { const p = ac.createStereoPanner(), g = ac.createGain(), y = ac.createGain(); y.gain.value = 2.4; p.pan.value = pan; p.connect(y); y.connect(ana); g.gain.value = .25 + Math.min(.75, uzak / 16); p.connect(g); g.connect(yankiAvlu.gir); g.connect(yankiCami.gir); const e = cikis; cikis = p; try { is(); } finally { cikis = e; } setTimeout(() => { p.disconnect(); g.disconnect(); y.disconnect(); }, 5000); }
/** Dinleyicinin yerine göre ortam: şadırvan suyu, içerideki serin sessizlik, uzak çocuk sesi, serçe */
export function ortamGuncelle(p, dt) {
  if (!ac || !ortam) return; const t = ac.currentTime, ic = p.z < -10.5, su = Math.max(0, 1 - Math.hypot(p.x, p.z) / 11), ce = Math.max(0, 1 - Math.hypot(p.x + 14.5, p.z - 17.2) / 6), s = Math.max(su, ce) ** 2, esinti = .6 + .4 * Math.sin(t * .37) * Math.sin(t * .23 + 1);
  const ayar = (g, v, k = .4) => g.gain.setTargetAtTime(v, t, k); ayar(ortam.bocek, ic ? .006 : p.z > 7 ? .045 : .024); ayar(ortam.lg, ic ? .004 : p.z > 7 ? .028 : .015); ayar(ortam.su, s * .09 * (ic ? .2 : 1), .2); ayar(ortam.su2, s * .04 * (ic ? .2 : 1), .2); ayar(ortam.ruzgar, ic ? .006 : .034 * esinti); ayar(ortam.yaprak, ic ? 0 : (p.z > 7 ? .014 : .007) * esinti);
  if (ic !== !!icerde) { icerde = ic ? 1 : 0; ayar(yankiAvlu.g, ic ? 0 : .35, .25); ayar(yankiCami.g, ic ? .5 : 0, .25); }
  if (Math.random() < dt * .2) yolla(rs(-.9, .9), 14, () => { const f = rs(300, 430), v = ic ? .012 : .035; insan([[0, f], [.12, f * 1.3], [.38, f * 1.1]], rs(0, 1) < .5 ? 'ea' : 'ie', v); if (Math.random() < .5) insan([[0, f * 1.25], [.3, f * .9]], 'oa', v * .8, { gec: .5 }); }); // uzakta oynayan çocuklar
  if (Math.random() < dt * .3 && !ic) yolla(rs(-1, 1), 9, () => { const f = rs(3300, 4300), n = 2 + Math.floor(rs(0, 4)); for (let i = 0; i < n; i++) ton(f * rs(.94, 1.06), .05, .02, { f2: f * rs(1.12, 1.3), gec: i * rs(.09, .13), atak: .008 }); }); // serçe
  if (Math.random() < dt * .035 && !ic) yolla(rs(-1, 1), 13, () => { for (let k = 0; k < 2; k++) [[0, 470, .16], [.2, 560, .34], [.6, 440, .2]].forEach(([g, f, s]) => ton(f, s, .02, { f2: f * .93, gec: g + k * 1.05, atak: .04 })); }); // kumru
}
const sap = (v, z) => { // terlik: taşta şapır, toprakta hışır, halıda boğuk
  if (z < -10.2) return hisir(.07, .035 * v, 260, { tip: 'lowpass' }); ton(rs(85, 110), .05, .1 * v, { f2: 55 });
  if (z > 7) { hisir(.1, .06 * v, rs(500, 800), { q: .6 }); for (let i = 0; i < 3; i++) hisir(.015, .05 * v, rs(2200, 4200), { q: 2, gec: rs(.005, .07) }); } else { hisir(.025, .09 * v, rs(1500, 2300), { q: .9 }); hisir(.03, .06 * v, rs(900, 1300), { q: 1.2, gec: .055 }); }
};
const cocuklar = (n, v, sure, b, unlu) => { for (let i = 0; i < n; i++) { const f = rs(290, 480), g = rs(0, .16); insan([[0, f], [sure * .2, f * b], [sure * rs(.8, 1.1), f * b * .86]], unlu, v, { gec: g, nefes: .2, atak: .06 }); } };
const S = {
  ayak: v => { ton(rs(70, 80), .16, .5 * v, { f2: 42 }); hisir(.05, .16 * v, 420, { tip: 'lowpass' }); hisir(.03, .06 * v, 1900, { gec: .07 }); }, kapi: () => { hisir(.5, .09, 700, { q: 7, f2: 1150, atak: .15 }); ton(95, .14, .35, { f2: 55, gec: .45 }); },
  adim: (v, z) => sap(v, z), tik: v => cisim(rs(2900, 3900), CAM, .08 + .3 * v), atis: () => { hisir(.05, .14, 2100, { f2: 700 }); cisim(3100, CAM, .06, .02); }, dustu: v => cisim(rs(2300, 2800), CAM, .22 * v),
  sut: v => { ton(150, .12, .55, { f2: 52 }); cisim(rs(250, 290), PLASTIK, .28 + .2 * v); hisir(.035, .3 + .25 * v, 1500, { q: .7 }); }, dokun: v => { cisim(rs(290, 350), PLASTIK, .07 * v); hisir(.02, .05 * v, 1300); }, pas: v => { ton(170, .07, .3 * v, { f2: 80 }); cisim(rs(270, 310), PLASTIK, .2 * v); hisir(.025, .16 * v, 1400); },
  kay: v => { hisir(.55, .28 * v, 1300, { q: .45, f2: 380, atak: .03 }); for (let i = 0; i < 9; i++) hisir(.02, .1 * v, rs(2000, 4500), { q: 2, gec: rs(0, .4) }); }, sek: v => { cisim(rs(240, 300), PLASTIK, .08 + .3 * v); hisir(.03, .1 * v, 700); }, tok: v => { ton(130, .08, .3 * v, { f2: 70 }); cisim(260, PLASTIK, .2 * v); }, direk: v => { cisim(780, TAS, .35 * v); cisim(330, PLASTIK, .25 * v); hisir(.05, .25 * v, 2400); },
  gol: () => { cocuklar(8, .055, 1.5, 1.35, 'oo'); cocuklar(5, .05, 1.1, 1.2, 'ea'); for (let i = 0; i < 14; i++) hisir(.03, .1, rs(1100, 1900), { q: 1.3, gec: .5 + i * .09 + rs(0, .04) }); }, uzul: () => { insan([[0, 400], [.25, 380], [.75, 250]], 'aa', .07); insan([[0, 340], [.6, 230]], 'oo', .045, { gec: .1 }); }, sevin: () => { cocuklar(3, .055, .6, 1.4, 'ea'); [523, 659, 784].forEach((f, i) => ton(f, .3, .07, { gec: i * .09, tip: 'triangle' })); },
  zil: () => { for (let i = 0; i < 34; i++) { const g = i * .058 + rs(0, .004); cisim(1720, ZIL, .085, g); hisir(.012, .06, 4200, { gec: g }); } }, say: () => { cisim(900, TAS, .2); ton(520, .12, .08, { tip: 'triangle' }); }, basla: () => { [392, 523, 659].forEach((f, i) => ton(f, .22, .11, { gec: i * .1, tip: 'triangle' })); },
  patladi: () => { ton(120, .35, .5, { f2: 45 }); hisir(.25, .5, 2600, { q: .4, f2: 700 }); for (let i = 0; i < 12; i++) cisim(rs(700, 2100), COMLEK, .15, rs(0, .1) + i * .03); cocuklar(4, .045, .9, 1.4, 'aa'); }, bagir: v => { const f = rs(330, 430); insan([[0, f], [.1, f * 1.25], [.2, f * 1.1]], 'ea', .13 * v, { nefes: .25 }); insan([[0, f * 1.35], [.12, f * 1.45], [.32, f]], 'ea', .15 * v, { gec: .2, nefes: .25 }); },
  kikir: v => { const f = rs(420, 520); for (let i = 0; i < 7; i++) insan([[0, f * (1.15 - i * .04)], [.07, f * (1 - i * .04)]], 'ii', .12 * v * (1 - i * .08), { gec: i * .115, nefes: .5, atak: .012 }); }, kilik: v => { hisir(.16, .16 * v, 2600, { q: .5, f2: 1100, atak: .03 }); hisir(.14, .12 * v, 1700, { q: .5, f2: 3000, gec: .13, atak: .03 }); },
  su: () => { hisir(1, .1, 1800, { q: .6, atak: .1 }); for (let i = 0; i < 12; i++) ton(rs(500, 1100), .05, .07, { f2: rs(1200, 1900), gec: i * .08 + rs(0, .04) }); }, miyav: () => insan([[0, 620], [.15, 780], [.55, 520]], 'ia', .1, { nefes: .05, atak: .08 }), dugme: () => { cisim(1150, TAS, .14); hisir(.012, .08, 3000); }, cagri: () => { insan([[0, 165], [.12, 190], [.42, 170]], 'oa', .16, { nefes: .08 }); insan([[0, 185], [.2, 205], [.65, 150]], 'aa', .17, { gec: .5, nefes: .08 }); },
};
/** cal('sut', guc, uzaklik). ses.kaynak {x, z} verilmişse ses o yönden gelir. */
export function cal(ad, v = 1, uzak = 0) {
  if (!ac || !ses.acik || uzak > 26 || !S[ad]) return; const k = ses.kaynak, d = ses.dinleyici; let pan = 0;
  if (k && k.x !== undefined && uzak > .8) { const dx = k.x - d.x, dz = k.z - d.z, m = Math.hypot(dx, dz) || 1; pan = Math.max(-.85, Math.min(.85, -(dx * Math.cos(d.yaw) - dz * Math.sin(d.yaw)) / m * Math.min(1, m / 4))); }
  const y = v / (1 + (uzak / 7) ** 2); yolla(pan, uzak, () => S[ad](y, k?.z ?? d.z));
}
export const SESLER = Object.keys(S);
