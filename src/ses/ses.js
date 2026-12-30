// Bütün sesler tarayıcıda üretilir, dosya yok.
let ac, ana, gurultu, ortam = null; export const ses = { acik: true };
export function sesAc() {
  if (ac) { ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); ana = ac.createGain(); ana.gain.value = ses.acik ? .8 : 0; const k = ac.createDynamicsCompressor(); ana.connect(k); k.connect(ac.destination);
  gurultu = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ortamKur();
}
export function sesDegis() { ses.acik = !ses.acik; if (ana) ana.gain.setTargetAtTime(ses.acik ? .8 : 0, ac.currentTime, .05); return ses.acik; }
function zarf(v, t, sure, atak = .004) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + atak); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); g.connect(ana); return g; }
function ton(f, sure, v = .2, { f2, tip = 'sine', gec = 0, atak } = {}) { const t = ac.currentTime + gec, o = ac.createOscillator(); o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure); o.connect(zarf(v, t, sure, atak)); o.start(t); o.stop(t + sure + .05); }
function hisir(sure, v, f, { q = 1, tip = 'bandpass', gec = 0, f2 } = {}) { const t = ac.currentTime + gec, s = ac.createBufferSource(); s.buffer = gurultu; const b = ac.createBiquadFilter(); b.type = tip; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + sure); b.Q.value = q; s.connect(b); b.connect(zarf(v, t, sure)); s.start(t, Math.random()); s.stop(t + sure + .05); }
function dongu(f, q, v, tip = 'bandpass') { const s = ac.createBufferSource(); s.buffer = gurultu; s.loop = true; const b = ac.createBiquadFilter(); b.type = tip; b.frequency.value = f; b.Q.value = q; const g = ac.createGain(); g.gain.value = v; s.connect(b); b.connect(g); g.connect(ana); s.start(); return g; }
function ortamKur() {
  const bocek = dongu(4700, 9, .05), lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 13; lg.gain.value = .03; lfo.connect(lg); lg.connect(bocek.gain); lfo.start(); // ağustos böceği
  ortam = { bocek, su: dongu(1300, .8, 0), su2: dongu(2600, 1.5, 0), ruzgar: dongu(320, .6, .03, 'lowpass') };
}
/** Dinleyicinin yerine göre ortam: şadırvan suyu, içerideki sessizlik, uzak çocuk sesi */
export function ortamGuncelle(p, dt) {
  if (!ac || !ortam) return; const t = ac.currentTime, ic = p.z < -10.5, su = Math.max(0, 1 - Math.hypot(p.x, p.z) / 11), ce = Math.max(0, 1 - Math.hypot(p.x + 14.5, p.z - 17.2) / 6), s = Math.max(su, ce) ** 2;
  ortam.bocek.gain.setTargetAtTime(ic ? .008 : p.z > 7 ? .05 : .028, t, .4); ortam.su.gain.setTargetAtTime(s * .09 * (ic ? .2 : 1), t, .2); ortam.su2.gain.setTargetAtTime(s * .04 * (ic ? .2 : 1), t, .2); ortam.ruzgar.gain.setTargetAtTime(ic ? .006 : .03, t, .4);
  if (Math.random() < dt * .22) { const f = 520 + Math.random() * 380; ton(f, .28, ic ? .006 : .02, { f2: f * 1.35, tip: 'triangle', atak: .05 }); if (Math.random() < .5) ton(f * 1.2, .3, ic ? .005 : .016, { f2: f * .9, tip: 'triangle', gec: .3, atak: .05 }); }
  if (Math.random() < dt * .3 && !ic) for (let i = 0; i < 3; i++) ton(2900 + Math.random() * 900, .07, .018, { f2: 3800, gec: i * .1 }); // serçe
}
const S = {
  adim: v => hisir(.06, .05 * v, 700 + Math.random() * 400, { q: .8 }), tik: v => { ton(2600 + Math.random() * 900, .07, .1 + .25 * v, { tip: 'triangle' }); ton(5200, .03, .1 * v); }, atis: () => hisir(.09, .12, 1800, { f2: 700 }),
  sut: v => { ton(170, .14, .5, { f2: 60 }); hisir(.06, .25 + .2 * v, 900); }, dokun: v => ton(210 + Math.random() * 40, .06, .1 * v, { f2: 120 }), kay: v => hisir(.5, .3 * v, 1100, { q: .5, f2: 400 }), pas: () => { ton(200, .09, .32, { f2: 90 }); hisir(.04, .15, 1000); }, sek: v => ton(230, .1, .1 + .25 * v, { f2: 130 }), tok: () => ton(150, .1, .3, { f2: 80 }), direk: () => { ton(420, .12, .3, { f2: 260, tip: 'square' }); hisir(.08, .3, 2200); },
  gol: () => { for (let i = 0; i < 7; i++) { const f = 420 + Math.random() * 380; ton(f, .9 + Math.random() * .4, .05, { f2: f * 1.3, tip: 'sawtooth', atak: .1, gec: Math.random() * .15 }); } hisir(1.1, .16, 1300, { q: .5 }); }, uzul: () => ton(440, .5, .1, { f2: 220, tip: 'triangle' }), sevin: () => [523, 659, 784].forEach((f, i) => ton(f, .22, .14, { gec: i * .09, tip: 'triangle' })),
  zil: () => { for (let i = 0; i < 26; i++) { ton(1480, .09, .12, { gec: i * .07, tip: 'square' }); ton(2210, .09, .07, { gec: i * .07 }); } }, say: () => ton(520, .1, .16, { tip: 'triangle' }), basla: () => [392, 523].forEach((f, i) => ton(f, .16, .16, { gec: i * .12, tip: 'triangle' })),
  patladi: () => { hisir(.35, .6, 2600, { q: .4, f2: 500 }); for (let i = 0; i < 9; i++) ton(900 + Math.random() * 2600, .22, .12, { gec: Math.random() * .3, tip: 'triangle' }); ton(110, .4, .5, { f2: 45 }); }, bagir: () => ton(480 + Math.random() * 200, .18, .16, { f2: 720, tip: 'sawtooth', atak: .02 }), kikir: v => { for (let i = 0; i < 6; i++) ton(780 + (i % 2) * 160 + Math.random() * 60, .08, .13 * v, { gec: i * .1, f2: 620, tip: 'triangle' }); },
  kilik: () => { hisir(.22, .2, 2400, { q: .5, f2: 900 }); }, su: () => { for (let i = 0; i < 6; i++) hisir(.12, .2, 900 + Math.random() * 1600, { q: 3, gec: i * .07 }); }, miyav: () => { ton(620, .45, .12, { f2: 420, tip: 'sawtooth', atak: .08 }); ton(1240, .4, .04, { f2: 840, atak: .08 }); }, dugme: () => ton(660, .07, .1, { tip: 'triangle' }), cagri: () => { [392, 330].forEach((f, i) => ton(f, .55, .16, { gec: i * .5, tip: 'triangle', atak: .05 })); },
};
/** cal('sut', guc, uzaklik) */
export function cal(ad, v = 1, uzak = 0) { if (!ac || !ses.acik || uzak > 22) return; S[ad]?.(v * Math.max(.1, 1 - uzak / 22)); }
