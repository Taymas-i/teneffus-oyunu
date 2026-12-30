// Animasyon denetleyicisi: hareket yakalama kliplerini hıza göre faz eşlemeli karıştırır, üstüne poz,
// tek seferlik vuruş, koşu huyu, eğilme ve bakış katmanlarını ekler. Sim'e dokunmaz, yalnız okur.
import * as THREE from 'three';
import { ATA, KEMIK, NO, YAKALANAN } from './rig.js';
import { KLIP } from './yukle.js';
import { karis, sinirla, yumusak } from './model.js';

const NK = KEMIK.length, YK = YAKALANAN, AYNA = KEMIK.map(k => NO[k.endsWith('L') ? k.slice(0, -1) + 'R' : k.endsWith('R') ? k.slice(0, -1) + 'L' : k]);
export const pozAl = () => ({ q: new Float32Array(NK * 4).map((_, i) => i % 4 === 3 ? 1 : 0), p: new Float32Array(3) });
const kopya = (a, b) => { a.q.set(b.q); a.p.set(b.p); };
/** Klibi t saniyesinde örnekler */
export function ornek(o, ad, t, ayna = false) {
  const k = KLIP[ad]; if (!k) throw new Error('Hareket yok: ' + ad); let f = t / k.sure * (k.dongu ? k.n : k.n - 1), i, j;
  if (k.dongu) { f = ((f % k.n) + k.n) % k.n; i = Math.floor(f) % k.n; j = (i + 1) % k.n; } else { f = sinirla(f, 0, k.n - 1); i = Math.min(k.n - 2, Math.floor(f)); j = i + 1; }
  const u = f - Math.floor(k.dongu ? f : i), a = i * YK * 4, b = j * YK * 4, Q = k.q;
  for (let n = 0; n < YK; n++) { const s = n * 4, h = (ayna ? AYNA[n] : n) * 4; let d = 0; for (let e = 0; e < 4; e++) d += Q[a + s + e] * Q[b + s + e]; const y = d < 0 ? -u : u, v = 1 - u; let x0 = Q[a + s] * v + Q[b + s] * y, x1 = Q[a + s + 1] * v + Q[b + s + 1] * y, x2 = Q[a + s + 2] * v + Q[b + s + 2] * y, x3 = Q[a + s + 3] * v + Q[b + s + 3] * y; const l = 1 / Math.hypot(x0, x1, x2, x3); if (ayna) { x1 = -x1; x2 = -x2; } o.q[h] = x0 * l; o.q[h + 1] = x1 * l; o.q[h + 2] = x2 * l; o.q[h + 3] = x3 * l; }
  for (let e = 0; e < 3; e++) o.p[e] = k.p[i * 3 + e] * (1 - u) + k.p[j * 3 + e] * u; if (ayna) o.p[0] = -o.p[0]; return o;
}
/** a'yı b'ye doğru w kadar çeker; maske kemik başına çarpan */
export function kat(a, b, w, maske) {
  if (w <= 0) return; for (let n = 0; n < NK; n++) { const m = maske ? w * maske[n] : w; if (m <= 0) continue; const s = n * 4; let d = 0; for (let e = 0; e < 4; e++) d += a.q[s + e] * b.q[s + e]; const y = d < 0 ? -m : m, v = 1 - m; let l = 0; for (let e = 0; e < 4; e++) { const x = a.q[s + e] = a.q[s + e] * v + b.q[s + e] * y; l += x * x; } l = 1 / Math.sqrt(l); for (let e = 0; e < 4; e++) a.q[s + e] *= l; }
  const m = maske ? w * maske[0] : w; for (let e = 0; e < 3; e++) a.p[e] = karis(a.p[e], b.p[e], m);
}
const maske = f => Float32Array.from(KEMIK, f);
const UST = maske(k => /bel|gogus|boyun|bas$|koprucuk|kol|el[LR]|parmak/.test(k) ? 1 : 0), SAGKOL = maske(k => /^(koprucuk|ustkol|onkol|el|parmak|basparmak)R$/.test(k) ? 1 : /gogus$|bas$|boyun/.test(k) ? .5 : 0), KOLLAR = maske(k => /ustkol|onkol/.test(k) ? 1 : 0), SOLBACAK = maske(k => /^(uyluk|baldir|ayak|burun)L$/.test(k) ? 1 : 0);
const e1 = new THREE.Euler(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = new THREE.Vector3(), qA = new THREE.Quaternion(), qU = new THREE.Quaternion(), qB = new THREE.Quaternion(), qF = new THREE.Quaternion(), vA = new THREE.Vector3(), vK = new THREE.Vector3(), vB = new THREE.Vector3(), vT = new THREE.Vector3(), nk = [new THREE.Vector3(), new THREE.Vector3()], EKX = new THREE.Vector3(1, 0, 0), BACAK = ['L', 'R'].map(y => ['uyluk', 'baldir', 'ayak', 'burun'].map(k => NO[k + y]));
/** Kemiğe ek dönüş: once = ata ekseninde (dış), değilse kendi ekseninde */
function ekle(o, kemik, x, y, z, ic = false) { if (!x && !y && !z) return; const s = NO[kemik] * 4; q1.setFromEuler(e1.set(x, y, z, 'YXZ')); q2.set(o.q[s], o.q[s + 1], o.q[s + 2], o.q[s + 3]); if (ic) q2.multiply(q1); else q2.premultiply(q1); o.q[s] = q2.x; o.q[s + 1] = q2.y; o.q[s + 2] = q2.z; o.q[s + 3] = q2.w; }

// Koşu huyları (saklambaç ipucu): kad = adım kısalığı, zip = sekme, yat = yalpa, ac = bacak açıklığı, kol = kolun yana açılması, eg = öne eğilme, topla = kolları gövdeye toplama
export const HUY = {
  duz: { kad: .8, zip: 0, yat: 0, ac: 0, kol: .02, eg: .03, topla: 0, diz: 0, bas: 0, fz: [.99, 1.1, 1.45, 1.5, 1.2, 1.05, 1.05, 1.35] },
  seke: { kad: .85, zip: .085, yat: .03, ac: .02, kol: .3, eg: -.07, topla: 0, diz: .2, bas: .06, fz: [1.05, 1.32, 1.58, 1.48, 1.1, 1.1, 1.15, 1.35] },
  yalpa: { kad: .78, zip: 0, yat: .19, ac: .15, kol: .34, eg: -.02, topla: 0, diz: 0, bas: 0, fz: [.96, 1.05, 1.38, 1.43, 1.13, 1, .97, 1.17] },
  kucuk: { kad: .47, zip: .012, yat: .02, ac: 0, kol: -.02, eg: .17, topla: .75, diz: .08, bas: 0, fz: [1.02, 1.02, 1.24, 1.43, 1.47, 1.5, 1.4, 1.28] },
};
// Basan ayak kaymasın diye adım temposu düzeltmesi; hız düğümleri FZV (m/sn, boya bölünmüş)
export const FZV = [.6, 1, 1.8, 2.5, 3.2, 3.75, 4.4, 5], COMELTEMPO = 1.1;
function tempo(t, v) { if (!t) return 1; let i = 0; while (i < FZV.length - 2 && v > FZV[i + 1]) i++; return karis(t[i], t[i + 1], sinirla((v - FZV[i]) / (FZV[i + 1] - FZV[i]), 0, 1)); }
const YER = { cocuk: { dur: 'dur', adim: ['yuru', 'kos', 'depar'], comel: 'comel', comelyuru: 'comelyuru' }, buyuk: { dur: 'b_dur', adim: ['b_yuru', 'b_kos'] } };
const kamera = { x: 0, z: 0, var: false };
/** İsteğe bağlı: her karede kamera yeri verilirse uzaktaki karakterler seyrek güncellenir */
export function karakterKamera(x, z) { kamera.x = x; kamera.z = z; kamera.var = true; }

/** Sönümlü yay (yarı örtük): y = {x, v} */
function yay(y, hedef, dt, hz, sonum, itme = 0) { const w = hz * 6.283; for (let k = dt > .02 ? 2 : 1, h = dt / k; k--;) { y.v = (y.v + (w * w * (hedef - y.x) + itme) * h) / (1 + 2 * sonum * w * h); y.x += y.v * h; } return y.x; }
const yy = () => ({ x: 0, v: 0 }), BOS = ['bos1', 'bos2', 'bos3', 'bos4', 'bos5'], rasgele = Math.random;
/** Kalçayı d kadar indirir, dizleri kırar: ayaklar yerinde kalır */
function cok(o, d, L) { if (d <= 0) return; const a = Math.acos(sinirla(1 - d / L, .5, 1)); o.p[1] -= d; for (const y of ['L', 'R']) { ekle(o, 'uyluk' + y, -a, 0, 0); ekle(o, 'baldir' + y, a * 2, 0, 0); ekle(o, 'ayak' + y, -a, 0, 0); } }

/** Parça çizilirken kameranın yerini öğrenir: uzaktaki karakterler seyrek güncellenir */
export function kameraIzle(m) { m.onBeforeRender = (r, s, k) => { if (k.isPerspectiveCamera) { const e = k.matrixWorld.elements; karakterKamera(e[12], e[14]); } }; }

const GERIL = .14, KALKIS = .34;
export class Oynatici {
  /** o: {R, kemik, ic, olcek, huy, buyuk, tohum, pozlar: {poz: {klip, maske?, hiz?}}, basOlcek} */
  constructor(o) { Object.assign(this, { o, t: (o.tohum || 0) * 1.37, faz: (o.tohum || 0) * .31 % 1, hiz: 0, H: HUY[o.huy || 'duz'], yer: YER[o.buyuk ? 'buyuk' : 'cocuk'], poz: null, pozT: 0, gec: 0, gecSure: .2, A: pozAl(), B: pozAl(), D: pozAl(), son: pozAl(), eski: pozAl(), comel: 0, egX: 0, egZ: 0, yonOnce: null, bakY: 0, bakX: 0, ivme: 0, vOnce: 0, kare: (o.tohum || 0), birik: 0, elW: 0, W: 0, K: 0, donus: 0, frW: 0, frT: 0, yorW: 0, bosW: 0, bosT: 0, bosAd: null, bosBekle: 2 + (o.tohum || 0) * 1.3 % 4, say: o.tohum || 0, yEg: yy(), yYan: yy(), yCok: yy(), sac: [yy(), yy()], ortu: [yy(), yy()], yel: [yy(), yy()], yOnce: 0, dOnce: 0, hOnce: null, hV: 0, xV: 0 }); if (o.basOlcek) o.kemik[NO.bas].scale.setScalar(o.basOlcek); }
  /** Uzaktaysa bazı karelerde atlar; atlanan süre birikir. Dönen değer: bu karede işlenecek süre ya da 0 */
  seyrek(dt, c) { this.birik += dt; this.kare++; if (kamera.var) { const m = Math.hypot((c.x || 0) - kamera.x, (c.z || 0) - kamera.z), n = m > 30 ? 4 : m > 17 ? 2 : 1; if (this.kare % n) return 0; } const d = this.birik; this.birik = 0; return d; }

  yuruyus(o, dt, c) { // hız -> klip karışımı, faz gerçek hıza kilitli
    const Y = this.yer, H = this.H, olc = this.o.olcek, v = this.hiz / olc, yon = this.geri ? -1 : 1, dn = this.o.buyuk ? 0 : yumusak(1.2, 5, Math.abs(this.donus)) * .7, W = this.W = Math.max(yumusak(.06, .55, this.hiz), dn), K = this.K = yumusak(2.2, 4.2, v);
    ornek(o, Y.dur, this.t); this.kn = (this.kn || 0) + ((c.konus ? .85 : 0) - (this.kn || 0)) * (1 - Math.exp(-dt * 6)); if (this.kn > .01) kat(o, ornek(this.B, this.o.buyuk ? 'b_konus' : 'konus', this.t), this.kn, UST);
    const bosta = this.hiz < .05 && !dn && !c.konus && !c.anim && !c.comel && !c.yorgun && !this.o.buyuk && this.elW < .1 && !(c.kikir > .1); // beklerken arada bir gerinir, ayak vurur, uzağa bakar...
    if (this.bosAd) { const k = KLIP[this.bosAd]; this.bosT += dt; this.bosW += ((bosta && this.bosT < k.sure - .25 ? 1 : 0) - this.bosW) * (1 - Math.exp(-dt * (bosta ? 9 : 14))); if (this.bosW > .004) kat(o, ornek(this.B, this.bosAd, this.bosT), this.bosW); else if (this.bosT > .4) this.bosAd = null; }
    else if (bosta) { if ((this.bosBekle -= dt) < 0) { this.bosAd = BOS[Math.floor(rasgele() * BOS.length)]; this.bosT = 0; this.bosBekle = 3.5 + rasgele() * 6; } }
    this.yorW += (((c.yorgun || (c.nefes ?? 1) < .12) && !this.o.buyuk ? 1 : 0) - this.yorW) * (1 - Math.exp(-dt * 5)); const yd = this.yorW * (1 - yumusak(.1, .7, this.hiz)); if (yd > .004) kat(o, ornek(this.B, 'yorgun', this.t), yd);
    if (W > 0) {
      const L = Y.adim.map(a => KLIP[a]), ve = Math.max(L[0].hiz * .75, v * H.kad); let i = 0; while (i < L.length - 2 && ve > L[i + 1].hiz) i++; const u = sinirla((ve - L[i].hiz) / (L[i + 1].hiz - L[i].hiz), 0, 1), S = karis(L[i].hiz, L[i + 1].hiz, u) * karis(L[i].sure, L[i + 1].sure, u);
      this.faz = (this.faz + yon * Math.max(v, dn * 1.1) * tempo(this.o.buyuk ? null : H.fz, v) * dt / S + 1) % 1; ornek(this.B, Y.adim[i], this.faz * L[i].sure); if (u > 0) kat(this.B, ornek(this.D, Y.adim[i + 1], this.faz * L[i + 1].sure), u); kat(o, this.B, W);
      this.huyKat(o, W, yumusak(1.3, 3.2, v));
    }
    if (this.yorW > .01 && W > 0) { const y = this.yorW * W; ekle(o, 'bel', .1 * y, 0, 0); ekle(o, 'gogus', .1 * y, 0, 0); ekle(o, 'bas', -.06 * y, 0, 0); }
    if (this.frW > .004 && !this.o.buyuk) kat(o, ornek(this.B, 'fren', this.t, this.frY), this.frW);
    if (c.top && W > .15 && !c.anim) this.topaUzan(o, c, W);
    if (this.comel > 0 && Y.comel) { const w = yumusak(.05, .4, this.hiz), k = KLIP[Y.comelyuru]; ornek(this.B, Y.comel, this.t); if (w > 0) { this.comelFaz = ((this.comelFaz || 0) + yon * Math.min(v, 1.5) * dt * COMELTEMPO / (k.hiz * k.sure) + 1) % 1; kat(this.B, ornek(this.D, Y.comelyuru, this.comelFaz * k.sure), w); } kat(o, this.B, yumusak(0, 1, this.comel)); ekle(o, 'bas', -.32 * this.comel, 0, 0); ekle(o, 'boyun', -.15 * this.comel, 0, 0); }
  }
  /** Top sürerken öne giden ayak topa uzanır. c.top = {x, z} dünyada top yeri */
  topaUzan(o, c, W) {
    const dx = c.top.x - c.x, dz = c.top.z - c.z, s = Math.sin(c.yon), k = Math.cos(c.yon), on = dx * s + dz * k, yan = dx * k - dz * s, g = W * yumusak(1.25, .75, Math.hypot(dx, dz)) * yumusak(-.1, .2, on); if (g <= 0) return;
    for (const [y, i] of [['L', 1], ['R', -1]]) { const u = Math.cos((this.faz - (i > 0 ? -.06 : .44)) * 6.283), h = g * yumusak(.1, .95, u); if (h <= 0) continue; const a = sinirla(yan - i * .062, -.3, .3); ekle(o, 'uyluk' + y, -.2 * h, 0, a * .9 * h); ekle(o, 'baldir' + y, -.12 * h, 0, 0); ekle(o, 'ayak' + y, .1 * h, i * .32 * h, 0); }
  }
  /** Saç, örtü ucu ve yelek: gecikmeli sallanma. ax/az: yerel ivme, ay: dikey ivme */
  salla(o, dt, ax, ay, az, dw) {
    const v = this.hiz, G = (i, x, z) => { const s = NO[i] * 4; q1.setFromEuler(e1.set(x, 0, z, 'YXZ')); o.q[s] = q1.x; o.q[s + 1] = q1.y; o.q[s + 2] = q1.z; o.q[s + 3] = q1.w; };
    const s = NO.gogus * 4, gx = this.egimX(o, NO.gogus), kx = this.egimX(o, 0), f = gx - kx; // göğsün kalçaya göre öne eğimi: yelek önü gövdeye girmesin
    const H = this.sac, O = this.ortu, L = this.yel, sn = (x, a) => sinirla(x, -a, a);
    yay(H[0], -v * .012, dt, 3.4, .2, sn(-az, 25) * 2.2 + sn(ay, 30) * 1.1); yay(H[1], 0, dt, 3.4, .2, sn(ax, 25) * 2.2 + sn(dw, 14) * 2.2); G('sacU', sn(H[0].x, .2), sn(H[1].x, .2));
    yay(O[0], v * .05, dt, 2.3, .22, sn(az, 25) * 2 - sn(ay, 30) * 1.7); yay(O[1], 0, dt, 2.3, .22, sn(ax, 25) * 2 + sn(dw, 14) * 2.2); const or = O[0].x; G('ortuA', Math.max(-.04, or), sn(O[1].x, .3)); G('ortuO', Math.min(.03, -Math.max(0, f) * .6 - Math.abs(or) * .25 + sn(O[0].v * .012, .12)), sn(O[1].x, .3) * .8);
    yay(L[0], v * .045, dt, 2.7, .25, sn(az, 25) * 1.8 - sn(ay, 30) * 1.5); yay(L[1], 0, dt, 2.7, .25, sn(ax, 25) * 1.8 + sn(dw, 14) * 2); const e = sn(L[1].x, .22), on = -Math.max(0, f) * 1.15 - .08 * yumusak(1, 4, v) + sn(L[0].v * .011, .1);
    G('yelekA', sn(Math.max(-.02 - f * .95, L[0].x - Math.max(0, f) * .25), .55), e * .7); G('yelekL', Math.max(-.5, Math.min(.02, on)), Math.max(-.02, e + .02 * v * .3)); G('yelekR', Math.max(-.5, Math.min(.02, on)), Math.min(.02, e - .02 * v * .3));
  }
  /** Kemiğin model uzayında öne eğimi (radyan) */
  egimX(o, n) { q1.set(0, 0, 0, 1); const z = []; for (let i = n; i >= 0; i = ATA[i]) z.push(i); for (const i of z.reverse()) q1.multiply(q2.set(o.q[i * 4], o.q[i * 4 + 1], o.q[i * 4 + 2], o.q[i * 4 + 3])); v1.set(0, 1, 0).applyQuaternion(q1); return Math.atan2(v1.z, v1.y); }
  huyKat(o, W, K) {
    const H = this.H, f = this.faz * Math.PI * 2, sn = Math.sin(f), cs = Math.cos(f), k = W * (.35 + .65 * K); // f=0: sol ayak önde
    if (H.topla) { ornek(this.D, 'depar', .17); kat(o, this.D, H.topla * K * .8, KOLLAR); }
    const zp = H.zip * k * Math.max(0, Math.abs(cs) - .35) * 1.5; // sekme iki ayak da havadayken o.p[1] += zp; const yt = H.yat * k * -sn; ekle(o, 'kalca', 0, 0, yt * .55); ekle(o, 'bel', H.eg * k * .5, 0, yt * .5); ekle(o, 'gogus', H.eg * k * .5, 0, yt * .45); ekle(o, 'bas', -H.eg * k * .7, 0, -yt * .85 + H.bas * k * sn); o.p[0] += -yt * .16;
    ekle(o, 'uylukL', -H.diz * k * Math.max(0, -sn), 0, H.ac * k); ekle(o, 'uylukR', -H.diz * k * Math.max(0, sn), 0, -H.ac * k); ekle(o, 'ayakL', 0, 0, -H.ac * k); ekle(o, 'ayakR', 0, 0, H.ac * k); ekle(o, 'ustkolL', 0, 0, H.kol * k); ekle(o, 'ustkolR', 0, 0, -H.kol * k);
  }
  /** Kayarak girme: yatış, sallanarak kayma, elden destekle kalkış. Kalkışın sonu sim'deki hareket bittikten sonra da sürer (KALKIS sn) */
  kayis(o, t, s) {
    const B = this.B, D = this.D, a = yumusak(.17, .29, t), b = yumusak(.5, .62, t), kk = sinirla((t - .52) / (s + KALKIS - .1 - .52), 0, 1);
    if (b < 1) { ornek(B, 'kay1', .22 + sinirla(t / .27, 0, 1) * .6); if (a > 0) kat(B, ornek(D, 'kay2', t * 1.6), a); } if (b > 0) { if (b < 1) kat(B, ornek(D, 'kay3', kk * .5), b); else ornek(B, 'kay3', kk * .5); }
    B.p[0] *= .5; B.p[2] = karis(B.p[2], this.o.R.poz[0][2], .7); B.p[1] += .04 * yumusak(0, .24, t) * (1 - yumusak(.6, .95, t));
    const h = yumusak(.06, .2, t) * (1 - yumusak(.42, .72, t)), n = this.tohumF ||= ((this.o.tohum || 0) * 2.4) % 6.28; // kayarken: yerin sarsıntısı, denge için açılan kol, doğrulan gövde
    B.p[1] += h * .012 * Math.abs(Math.sin(t * 27)); ekle(B, 'bel', h * (-.2 + .55 * yumusak(.12, .6, t)) + h * .035 * Math.sin(t * 31), h * .16 * Math.sin(t * 9 + n), h * .1 * Math.sin(t * 13 + n)); ekle(B, 'gogus', h * .04 * Math.sin(t * 29 + 1), h * .14 * Math.sin(t * 9 + n - .6), 0);
    ekle(B, 'bas', h * (.12 - .3 * yumusak(.12, .6, t)), -h * .2 * Math.sin(t * 9 + n - .3), 0); ekle(B, 'ustkolL', 0, h * .25 * Math.sin(t * 11), h * (.5 + .3 * Math.sin(t * 12 + n))); ekle(B, 'ustkolR', 0, h * .2 * Math.sin(t * 10 + 2), -h * (.35 + .3 * Math.sin(t * 14 + 1 + n))); ekle(B, 'onkolL', 0, h * .3 * Math.sin(t * 15), 0);
    ekle(B, 'uylukL', h * .05 * Math.sin(t * 33), 0, 0); ekle(B, 'uylukR', h * .05 * Math.sin(t * 29 + 2) - h * .1 * yumusak(.2, .5, t), 0, 0); ekle(B, 'baldirR', h * .16 * Math.sin(t * 8 + n), 0, 0);
    kat(o, B, yumusak(0, .1, t) * (1 - yumusak(s + KALKIS - .32, s + KALKIS, t)));
  }
  animKat(o, c, dt) { // tek seferlik hareket: t sim'den gelir
    let a = c.anim; if (a?.ad === 'kay') { this.kayT = a.t; this.kayS = a.sure || .95; } else if (this.kayT !== undefined) { if (a || (c.y || 0) > .05 || (this.kayT += dt * (1 + this.W * .6)) > this.kayS + KALKIS) this.kayT = undefined; else a = { ad: 'kay', t: this.kayT, sure: this.kayS }; } if (!a) { this.an = null; return; } const { ad, t } = a, s = a.sure || .5, w = (g, c) => Math.min(yumusak(0, g, t), 1 - yumusak(s - c, s, t)), kos = this.W * yumusak(1.5, 4, this.hiz); this.an = ad;
    if (ad === 'sut' || ad === 'pas') { const u = w(.045, .13); this.o.kos = kos; ornek(this.B, ad, t / s * KLIP[ad].sure); if (kos > 0) { for (let i = NO.uylukL * 4; i < NO.uylukL * 4 + 16; i++) this.D.q[i] = o.q[i]; this.D.p.set(this.B.p); kat(this.B, this.D, kos * .55 * (ad === 'sut' ? .6 : 1), SOLBACAK); } kat(o, this.B, u); }
    else if (ad === 'mudahale') kat(o, ornek(this.B, ad, t / s * KLIP[ad].sure), w(.06, .13));
    else if (ad === 'uzan') kat(o, ornek(this.B, ad, t / s * KLIP[ad].sure, a.yan < 0), w(.06, .16));
    else if (ad === 'zipla') kat(o, ornek(this.B, ad, t / s * KLIP[ad].sure), w(.06, .12));
    else if (ad === 'fiske') kat(o, ornek(this.B, ad, t / s * KLIP[ad].sure), w(.02, .05));
    else if (ad === 'kay') this.kayis(o, t, s, kos);
    else if (ad === 'tokezle') { const u = w(.08, .3); kat(o, ornek(this.B, ad, t / s * KLIP[ad].sure), u, UST); o.p[1] -= .05 * u; o.p[2] += .05 * u * this.o.R.bacak; ekle(o, 'kalca', .22 * u, 0, Math.sin(t * 17) * .09 * u); ekle(o, 'uylukL', -.2 * u, 0, .06 * u); ekle(o, 'uylukR', -.2 * u, 0, -.06 * u); }
    else if (ad === 'calim') { const u = Math.sin(Math.PI * sinirla(t / s, 0, 1)), y = -(a.yan || 1), f = Math.cos(Math.PI * sinirla(t / s, 0, 1)); o.p[0] += -y * .05 * u * f; o.p[1] -= .055 * u; ekle(o, 'kalca', .08 * u, y * .3 * u, -y * .2 * u); ekle(o, 'bel', .1 * u, -y * .25 * u, y * .28 * u * f); ekle(o, 'gogus', 0, -y * .3 * u, y * .16 * u * f); ekle(o, 'uylukL', -.25 * u, 0, .22 * u); ekle(o, 'uylukR', -.25 * u, 0, -.22 * u); ekle(o, 'baldirL', .35 * u, 0, 0); ekle(o, 'baldirR', .35 * u, 0, 0); ekle(o, 'ustkolL', 0, 0, .45 * u); ekle(o, 'ustkolR', 0, 0, -.45 * u); }
  }
  /** Bacak ucunun en alçak noktası yerin altındaysa kalçayı kaldırır */
  yereBas(o, in_ = 0, kosu = false) {
    const R = this.o.R; let en = 1; const sx = Math.sin(this.egX), sz = Math.sin(this.egZ); for (const y of ['L', 'R']) { q1.set(o.q[0], o.q[1], o.q[2], o.q[3]); let h = o.p[1], px = o.p[0], pz = o.p[2]; for (const k of ['uyluk', 'baldir', 'ayak', 'burun']) { const i = NO[k + y], l = R.yerel[i], s = i * 4; v1.set(l[0], l[1], l[2]).applyQuaternion(q1); h += v1.y; px += v1.x; pz += v1.z; q1.multiply(q2.set(o.q[s], o.q[s + 1], o.q[s + 2], o.q[s + 3])); if (k === 'ayak') { v1.set(0, -R.poz[NO.ayakL][1], -.035 * R.bacak / .59).applyQuaternion(q1); en = Math.min(en, h + v1.y - (pz + v1.z) * sx + (px + v1.x) * sz); } if (k === 'burun') { v1.set(0, -R.poz[NO.burunL][1], .03).applyQuaternion(q1); en = Math.min(en, h + v1.y - (pz + v1.z) * sx + (px + v1.x) * sz); } } }
    if (en < 0) o.p[1] -= en; else { if (kosu) in_ = Math.max(in_, yumusak(.075, .02, en)); if (in_ > 0) o.p[1] -= en * in_; } return en;
  }
  /** Basan ayağı yere kilitler: ayak noktasının kaymasını biriktirip bacağı iki kemikli çözümle geri taşır. Savrulan ayağı yerden azıcık kaldırır. */
  ayakKilit(o, dt, c, acik) {
    const R = this.o.R, ic = this.o.ic, sy = Math.sin(c.yon || 0), cy = Math.cos(c.yon || 0), x = c.x || 0, z = c.z || 0, V = Math.max(this.hiz, .6), L = this.kil ||= [0, 1].map(() => ({ n: [new THREE.Vector3(), new THREE.Vector3()], x: 0, z: 0, y: 0, w: 0, var: false }));
    qA.set(o.q[0], o.q[1], o.q[2], o.q[3]);
    for (let i = 0; i < 2; i++) {
      const [iu, ib, ia, it] = BACAK[i], s = L[i], al = (q, n) => q.set(o.q[n * 4], o.q[n * 4 + 1], o.q[n * 4 + 2], o.q[n * 4 + 3]);
      vA.fromArray(R.yerel[iu]).applyQuaternion(qA); vA.x += o.p[0]; vA.y += o.p[1]; vA.z += o.p[2]; qU.copy(qA).multiply(al(q1, iu)); vK.fromArray(R.yerel[ib]).applyQuaternion(qU).add(vA); qB.copy(qU).multiply(al(q1, ib)); vB.fromArray(R.yerel[ia]).applyQuaternion(qB).add(vK); qF.copy(qB).multiply(al(q1, ia));
      nk[0].set(0, -R.poz[NO.ayakL][1], -.035 * R.bacak / .59).applyQuaternion(qF).add(vB); nk[1].fromArray(R.yerel[it]).applyQuaternion(qF).add(vB); nk[1].add(v1.set(0, -R.poz[NO.burunL][1], .03).applyQuaternion(q2.copy(qF).multiply(al(q1, it))));
      for (const p of nk) { p.multiply(ic.scale).applyQuaternion(ic.quaternion); const a = p.x, b = p.z; p.x = a * cy + b * sy + x; p.z = b * cy - a * sy + z; }
      const e = nk[0].y < nk[1].y ? 0 : 1, h = nk[e].y, dx = nk[e].x - s.n[e].x, dz = nk[e].z - s.n[e].z, m = Math.hypot(dx, dz); s.n[0].copy(nk[0]); s.n[1].copy(nk[1]);
      if (!s.var || m > .6 || dt <= 0) { s.var = true; s.x = s.z = s.y = s.w = 0; continue; }
      const dur = yumusak(.95 * V, .5 * V, m / dt), w = acik * yumusak(.036, .018, h) * dur, son = Math.exp(-dt * (w > .5 ? (this.W < .1 ? 2 : 0) : 15 * (1 - w)));
      s.x = (s.x - dx * w) * son; s.z = (s.z - dz * w) * son; const u = Math.hypot(s.x, s.z), en = .2 * ic.scale.y; if (u > en) { s.x *= en / u; s.z *= en / u; }
      s.y += (acik * this.W * (1 - dur) * Math.max(0, .03 - h) - s.y) * (1 - Math.exp(-dt * 45)); if (u < 5e-4 && s.y < 5e-4) continue;
      // hedef: bilek + düzeltme (model uzayında)
      v1.set(s.x * cy - s.z * sy, s.y, s.x * sy + s.z * cy).applyQuaternion(q2.copy(ic.quaternion).invert()).divide(ic.scale); vT.copy(vB).add(v1).sub(vA); vB.sub(vA); vK.sub(vA);
      const a = vK.length(), b = v1.copy(vB).sub(vK).length(), d0 = vB.length(), d1 = Math.min(vT.length(), (a + b) * .9985), ac = d => Math.acos(sinirla((a * a + b * b - d * d) / (2 * a * b), -1, 1)), fl = ac(d0) - ac(d1);
      al(q1, ib).multiply(q2.setFromAxisAngle(EKX, fl)); o.q[ib * 4] = q1.x; o.q[ib * 4 + 1] = q1.y; o.q[ib * 4 + 2] = q1.z; o.q[ib * 4 + 3] = q1.w;
      qB.copy(qU).multiply(q1); vB.fromArray(R.yerel[ia]).applyQuaternion(qB).add(vK).normalize(); q2.setFromUnitVectors(vB, vT.normalize()); qU.premultiply(q2); qB.premultiply(q2);
      q2.copy(qA).invert().multiply(qU); o.q[iu * 4] = q2.x; o.q[iu * 4 + 1] = q2.y; o.q[iu * 4 + 2] = q2.z; o.q[iu * 4 + 3] = q2.w; q2.copy(qB).invert().multiply(qF); o.q[ia * 4] = q2.x; o.q[ia * 4 + 1] = q2.y; o.q[ia * 4 + 2] = q2.z; o.q[ia * 4 + 3] = q2.w;
    }
  }
  guncelle(dt, c) {
    this.t += dt; const o = this.A, k = this.o, vx = c.vx || 0, vz = c.vz || 0, v = Math.hypot(vx, vz), yon = c.yon || 0; this.hiz += (v - this.hiz) * (1 - Math.exp(-dt * 16)); if (v < .02 && this.hiz < .05) this.hiz = 0;
    const ileri = vx * Math.sin(yon) + vz * Math.cos(yon); if (v > .2) this.geri = ileri < -.25 * v;
    if (this.yonOnce === null) this.yonOnce = yon; const dy = sinirla(Math.atan2(Math.sin(yon - this.yonOnce), Math.cos(yon - this.yonOnce)) / Math.max(dt, 1e-3), -14, 14); this.yonOnce = yon; this.donus += (dy - this.donus) * (1 - Math.exp(-dt * 14));
    if (c.fren && ileri > .3 * v) { if (this.frT <= 0) this.frY = this.faz < .25 || this.faz > .75 ? false : true; this.frT = .15; } else this.frT -= dt; this.frW += ((this.frT > 0 ? .92 : 0) - this.frW) * (1 - Math.exp(-dt * (this.frT > 0 ? 24 : 9)));
    const poz = c.poz || 'normal', P = k.pozlar?.[poz], tam = P && !P.maske, yeni = tam ? poz : 'yer'; this.comel += ((c.comel && !tam ? 1 : 0) - this.comel) * (1 - Math.exp(-dt * 13)); if (this.comel < .004) this.comel = 0;
    if (this.poz !== yeni) { if (yeni === 'sevin' || yeni === 'uzul') this.say++; if (this.poz !== null) { kopya(this.eski, this.son); this.gec = this.gecSure = yeni === 'otur' || this.poz === 'otur' || yeni === 'nisan' || this.poz === 'nisan' ? .28 : .18; } this.poz = yeni; this.pozT = (k.tohum || 0) * .13 % .4 * (yeni === 'sevin' ? 1 : 0); }
    this.pozT += dt;
    if (tam) { const kl = P.cesit ? P.cesit[this.say % P.cesit.length] : P.klip; this.bosAd = null; this.bosW = 0; ornek(o, kl, P.cesit ? this.pozT * (P.hiz || 1) : this.t); this.W = this.K = 0; } else this.yuruyus(o, dt, c);
    this.elW += ((P?.maske ? 1 : 0) - this.elW) * (1 - Math.exp(-dt * 12)); if (P?.maske) this.elKlip = P; if (this.elW > .01 && this.elKlip) kat(o, ornek(this.B, this.elKlip.klip, this.t), this.elW, this.elKlip.maske);
    if (this.gec > 0) { this.gec = Math.max(0, this.gec - dt); kat(o, this.eski, yumusak(0, 1, this.gec / this.gecSure)); } kopya(this.son, o);
    // şut dolarken gerilir: vuran bacak geride, gövde yana döner
    this.srj = (this.srj || 0) + ((c.anim ? 0 : c.sarj || 0) - (this.srj || 0)) * (1 - Math.exp(-dt * (c.anim ? 30 : 11))); if (this.srj > .01 && !tam) { ornek(this.B, 'sut', GERIL * KLIP.sut.sure); kat(o, this.B, yumusak(0, .5, this.srj) * (1 - this.W * .75)); ekle(o, 'gogus', 0, -.18 * this.srj, 0); ekle(o, 'bas', 0, .14 * this.srj, 0); }
    this.animKat(o, c, dt); const havada = (c.y || 0) > .02 || c.anim || this.kayT !== undefined;
    // kollar gövdeye girmesin (yakalanan veri ince yetişkinden)
    if (!tam && !k.buyuk) { const w = .075 * (1 - this.elW * .5); ekle(o, 'ustkolL', 0, 0, w); ekle(o, 'ustkolR', 0, 0, -w); } if (k.ekPoz) k.ekPoz(o, ekle, this, c);
    // nefes, kıkırdama
    const yor = c.yorgun ? 1 : yumusak(.6, .1, c.nefes ?? 1) * .7, nf = Math.sin(this.t * karis(1.9, 7.5, yor)) * karis(.012, .05, yor), kk = sinirla(c.kikir || 0, 0, 1), ss = Math.sin(this.t * 29) * kk; ekle(o, 'gogus', -nf + kk * .1 + ss * .02, 0, 0); ekle(o, 'koprucukL', 0, 0, nf * .8 + (ss * .5 + .5) * kk * .16); ekle(o, 'koprucukR', 0, 0, -nf * .8 - (ss * .5 + .5) * kk * .16); ekle(o, 'bas', nf * .6 + kk * .12 + ss * .035, 0, Math.sin(this.t * 7) * kk * .05);
    // bakış
    let by = 0, bx = 0; if (c.bak && typeof c.bak === 'object') { const dx = c.bak.x - (c.x || 0), dz = c.bak.z - (c.z || 0), m = Math.hypot(dx, dz); by = Math.atan2(Math.sin(Math.atan2(dx, dz) - yon), Math.cos(Math.atan2(dx, dz) - yon)); by = Math.abs(by) > 2.3 ? 0 : sinirla(by, -1.15, 1.15); bx = sinirla(Math.atan2(k.olcek * 1.1 - (c.bak.y ?? .15), Math.max(.4, m)), -.3, .55) * .8; } else if (poz === 'normal' && !c.konus) { const s = this.t * .37 + (k.tohum || 0) * 2.1; by = (Math.sin(s) + Math.sin(s * 2.3 + 1)) * .19 * (1 - this.W); bx = Math.sin(s * 1.7) * .05 * (1 - this.W); }
    if (poz === 'say' || poz === 'uzul') by = bx = 0; const kb = 1 - Math.exp(-dt * 8); this.bakY += (by - this.bakY) * kb; this.bakX += (bx - this.bakX) * kb; ekle(o, 'gogus', 0, this.bakY * .18, 0); ekle(o, 'boyun', this.bakX * .3, this.bakY * .3, 0); ekle(o, 'bas', this.bakX * .7, this.bakY * .5, 0, true);
    // eğilme: dönüşte içe, hızlanırken öne, frende geriye (yere göre döner, ayak kaymaz)
    const h = Math.max(dt, 1e-3), iv = (ileri - this.vOnce) / h, yan = vx * Math.cos(yon) - vz * Math.sin(yon), iy = (yan - this.xV) / h; this.vOnce = ileri; this.xV = yan; const serbest = tam || c.anim && c.anim.ad !== 'calim' ? 0 : 1;
    const hz = sinirla(-dy * this.hiz * .021, -.26, .26) * serbest, hx = (sinirla(iv * .014, -.2, .13) - (c.fren ? .1 : 0)) * serbest * (1 - .65 * this.frW); this.egZ = yay(this.yYan, hz, dt, 2.5, .62); this.egX = yay(this.yEg, hx, dt, 2.3, .5); k.ic.rotation.set(this.egX, 0, this.egZ); if (this.egX < -.03) ekle(o, 'bel', -this.egX * .5, 0, 0);
    { // ağırlığın oturması: durunca ve yere inince dizler yaylanır
      const y = c.y || 0; if (this.yOnce > .04 && y <= .04) this.yCok.v += .55; this.yOnce = y; const ds = serbest && !this.o.buyuk ? sinirla(-iv, 0, 18) * .0022 * (1 - yumusak(2.6, 4, this.hiz)) : 0; yay(this.yCok, ds, dt, 2.6, .42); cok(o, sinirla(this.yCok.x, 0, .09) * k.R.bacak / .59 * (y > .05 ? 0 : 1) * (1 - .8 * this.comel), k.R.L1 + k.R.L2); }
    { // etek kemikleri: öndeki en öne giden bacağı, arkadaki en geride kalanı izler
      let on = 0, ar = 0; for (const y of ['uylukL', 'uylukR']) { const s = NO[y] * 4; v1.set(0, -1, 0).applyQuaternion(q1.set(o.q[s], o.q[s + 1], o.q[s + 2], o.q[s + 3])); const a = Math.atan2(v1.z, Math.max(.02, -v1.y)); on = Math.max(on, a); ar = Math.min(ar, a); }
      let s = NO.etekO * 4; o.q[s] = -Math.sin(on * .55 + .012); o.q[s + 3] = Math.cos(on * .55 + .012); s = NO.etekA * 4; o.q[s] = -Math.sin(ar * .525); o.q[s + 3] = Math.cos(ar * .525); o.q[s + 1] = o.q[s + 2] = 0; }
    this.yereBas(o, havada || poz === 'sevin' ? 0 : Math.max(1 - this.W, this.frW, .6 * (1 - this.K)), !(havada || tam)); this.ayakKilit(o, dt, c, havada || tam ? 0 : 1 - this.frW); { const y = (c.y || 0) + o.p[1], hv = this.hOnce === null ? 0 : (y - this.hOnce) / h, ay = (hv - this.hV) / h; this.hOnce = y; this.hV = hv; const dw = (dy - this.dOnce) / h * .12; this.dOnce = dy; this.salla(o, Math.min(dt, .05), iy, ay, iv, dw); } const Kk = k.kemik; for (let n = 0; n < NK; n++) Kk[n].quaternion.fromArray(o.q, n * 4); Kk[0].position.set(o.p[0], o.p[1], o.p[2]);
  }
}
export const MASKE = { UST, SAGKOL };
export { ekle };
