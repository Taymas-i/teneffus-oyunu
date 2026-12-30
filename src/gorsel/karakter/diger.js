// Diğer karakterler: hoca, banktaki dede, bakkal, avlu kedisi. Hepsi { grup, guncelle(dt, c) }.
import * as THREE from 'three';
import { Insan, MAT, MATCIFT, MATPARLAK, agizGeo, birlestir, boya, elips, etekAcilir, gozler, gozlukGeo, kabuk, karis, kasGeo, koy, kubbe, onbellek, ton, torna, uzuv, yapistir, yumusak } from './insan.js';
import { takkeGeo } from './kilik.js';

const OLCU = { L1: 0.39, L2: 0.37, ayak: 0.085, taban: 0, kalcaX: 0.095, omuzX: 0.176, omuzY: 0.445, K1: 0.27, K2: 0.25, boyun: 0.535 };
const E = { rx: 0.148, ry: 0.165, rz: 0.15 }, KY = 0.165;
const iki = f => { f(0, 1); f(1, -1); };
const kapali = (u, x, y, r, r2, a) => y < a ? r2 : r;

function yetiskinKafa({ ten, sac, tepe, sakal, biyik, gozluk, kasRenk, yasli }) {
  const l = [boya(elips(E.rx, E.ry, E.rz, 22, 16), ten)], pembe = ton(ten, 0xe06a50, 0.28);
  l.push(boya(koy(elips(0.022, 0.027, 0.028, 9, 7), 0, -0.022, E.rz * 0.99), ton(ten, 0xd9694f, 0.14)));
  for (const s of [1, -1]) {
    l.push(boya(yapistir(new THREE.CircleGeometry(0.026, 12).scale(1, 0.75, 1), E, s * 0.082, -0.036, 0.003), pembe));
    l.push(boya(koy(elips(0.018, 0.038, 0.027, 8, 6), s * (E.rx + 0.004), -0.01, 0, 0, s * -0.35, 0), ten));
    if (yasli) l.push(boya(yapistir(koy(elips(0.014, 0.0022, 0.003, 6, 4), 0, 0, 0, 0, 0, s * 0.35), E, s * 0.112, 0.012, 0.002), ton(ten, 0x7a4a30, 0.35)));
  }
  const cizgi = z => tepe ? karis(-0.42, 1.6, yumusak(0.0, 0.3, z)) : karis(-0.42, 0.5, yumusak(-0.2, 0.45, z));
  l.push(boya(kabuk(E, 26, 16, (x, y, z) => karis(0.93, 1.05, yumusak(-0.07, 0.07, y - cizgi(z)) * (tepe && y > 0.62 ? 0 : 1))), sac));
  // sakal: kulak önünden çeneye, ağız çevresi açık
  if (sakal) l.push(boya(kabuk(E, 28, 20, (x, y, z) => {
    const ust = karis(-0.02, -0.3, yumusak(0.35, 0.85, z)), ic = yumusak(-0.05, 0.05, ust - y) * yumusak(-0.22, 0.05, z), agiz = z > 0 ? yumusak(0.8, 1.25, Math.hypot(x / 0.3, (y + 0.47) / 0.13)) : 1;
    return karis(0.92, y < -0.6 ? 1.12 : 1.06, ic * agiz);
  }), sakal));
  if (biyik) for (const s of [1, -1]) l.push(boya(yapistir(koy(elips(0.034 * biyik[1], 0.0115 * biyik[1], 0.011, 9, 6), 0, 0, 0, 0, 0, -s * 0.24), E, s * 0.027 * biyik[1], -0.056, 0.007), biyik[0]));
  if (gozluk) l.push(gozlukGeo(E, 0.018, gozluk, 0.036, 0.055));
  l.push(boya(torna([[0.062, -0.2], [0.058, -0.1]], 10), ten));
  const y0 = 0.02, go = gozler(E, { x: 0.055, en: 0.021, boy: 0.027, renk: 0x3f2a18 });
  return { kafa: birlestir(l).translate(0, KY, 0), goz: { geo: go.geo, y: KY + y0 }, kas: kasGeo(E, 0.066, kasRenk || sac, { x: 0.056, en: 0.03, kalin: 0.0085, egim: 0.1 }).translate(0, KY, 0), agiz: { geo: agizGeo(E, -0.079, 0.03, 0.007), y: KY - 0.079 } };
}
// kalça merkezli gövde profili; gobek ön tarafı şişirir
const GP = [[0.0, -0.1], [0.11, -0.085], [0.168, -0.03], [0.175, 0.03], [0.172, 0.12], [0.178, 0.22], [0.19, 0.32], [0.192, 0.4], [0.17, 0.465], [0.115, 0.51], [0.06, 0.53]];
function gobekli(g, k) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * (1 + k * Math.exp(-(((p.getY(i) - 0.12) / 0.15) ** 2)))); g.computeVertexNormals(); return g; }
const kalip = (pay, y0 = -9, y1 = 9) => GP.filter(p => p[1] >= y0 && p[1] <= y1).map(([r, y]) => [r + pay, y]);
function kolBacak({ ten, kol, manset, pantolon, ayakkabi, kisaKol }) {
  const L = OLCU, el = s => [boya(koy(elips(0.036, 0.05, 0.03, 9, 7), 0, -L.K2 - 0.01, 0.002), ten), boya(koy(elips(0.012, 0.028, 0.013, 6, 5), -s * 0.01, -L.K2 + 0.008, 0.03, -0.4), ten)];
  const kollu = torna([[0.036, -L.K2 + 0.028], [0.05, -L.K2 + 0.032], [0.052, -0.1], [0.055, 0], [0.04, 0.04], [0, 0.055]], 12);
  return {
    ustKol: boya(uzuv(0.07, 0.056, L.K1, 12), kol),
    onKol: [1, -1].map(s => birlestir([...el(s), ...(kisaKol ? [boya(uzuv(0.042, 0.03, L.K2 - 0.03, 10), ten), boya(torna([[0.052, -0.045], [0.06, -0.04], [0.059, 0], [0, 0.057]], 12), kol)] : [boya(kollu, (u, x, y) => kapali(u, x, y, kol, manset, -L.K2 + 0.06))])])),
    uyluk: boya(uzuv(0.092, 0.072, L.L1, 12), pantolon),
    baldir: boya(torna([[0.05, -L.L2 - 0.02], [0.064, -L.L2 - 0.018], [0.064, -0.2], [0.072, 0], [0.05, 0.05], [0, 0.072]], 12), pantolon),
    ayak: birlestir([boya(koy(elips(0.05, 0.05, 0.12, 10, 8), 0, -0.036, 0.045), ayakkabi), boya(koy(new THREE.CylinderGeometry(1, 1, 0.018, 14).scale(0.052, 1, 0.122), 0, -0.076, 0.045), ton(ayakkabi, 0, 0.5))]),
  };
}
function kisi(o) {
  const ins = new Insan({ olcu: OLCU, kosu: 'duz', genOlcek: 0.78, adimOlcek: 1.35, ...o });
  return { ins, grup: ins.grup, guncelle(dt, c = {}) { ins.guncelle(dt, c); } };
}
const el = (h, ins, t) => { h.ex1 = -0.36 + Math.sin(t * 6.5) * 0.09; h.ey1 = 0.8; h.ez1 = 0.12; h.px1 = -1; h.py1 = -0.6; h.pz1 = 0; h.ag = 1; h.kas = 0.006; };
const kas = (h, ins, t) => { iki((i, s) => { h['ex' + i] = s * 0.2; h['ey' + i] = 0.06; h['ez' + i] = 0.08; h['px' + i] = s; h['py' + i] = 0; h['pz' + i] = -0.35; }); h.kas = 0.017; h.ag = 0.35; h.hx = 0.1; h.hz = 0.07 + Math.sin(t * 1.4) * 0.02; };

/** Hoca, ~1.78 m. poz: normal | el | kas */
export function hocaYap() {
  const geo = onbellek('hoca', () => {
    const bej = 0xcdb68c, koyu = 0xa98f63, gomlek = 0xf6f3ea, ten = 0xdfa980;
    const g = { ...yetiskinKafa({ ten, sac: 0x8d8780, sakal: 0xaaa59c, biyik: [0x9a948b, 0.9], kasRenk: 0x6f6961, yasli: true }), ...kolBacak({ ten, kol: bej, manset: koyu, pantolon: 0x6e675c, ayakkabi: 0x4a3324 }) };
    const ara = 0.62, hirka = torna(kalip(0.014, -0.05, 0.52), 26, 0.74, ara / 2, Math.PI * 2 - ara), sat = kalip(0.014, -0.05, 0.52).length - 1;
    g.govde = birlestir([boya(torna(GP, 22, 0.72), (u, x, y) => y < 0.03 ? 0x6e675c : gomlek), boya(hirka, u => { const i = Math.floor(u / (2 * sat)); return i === 0 || i === 25 ? koyu : bej; }),
      boya(torna([[0.066, 0.505], [0.07, 0.55], [0.062, 0.555]], 14), gomlek), ...[0.06, 0.15, 0.24, 0.33, 0.42].map(y => boya(koy(elips(0.009, 0.009, 0.005, 6, 4), 0, y, 0.126 + (y > 0.3 ? 0.012 : 0)), 0xc9bfa6)),
      ...[1, -1].map(s => boya(koy(new THREE.BoxGeometry(0.075, 0.012, 0.008), s * 0.115, 0.08, 0.108, 0, s * 0.75), koyu))]);
    const ea = 0.5, e = torna([[0.262, -0.56], [0.264, -0.53], [0.235, -0.35], [0.208, -0.15], [0.192, 0], [0.188, 0.05]], 26, 0.78, ea / 2, Math.PI * 2 - ea);
    g.etek = etekAcilir(boya(e, u => { const i = Math.floor(u / 10); return i === 0 || i === 25 || u % 10 < 2 ? koyu : bej; }), 0.05, 0.6, 0.75, 0.08);
    return g;
  });
  const k = kisi({ geo, tohum: 3, pozlar: { el, kas }, etekAc: 1.15 }), t = k.ins.mesh(k.ins.kafa, takkeGeo(0), MATCIFT);
  t.position.set(0, KY + 0.093, -0.008); t.rotation.x = -0.08; t.scale.set(0.735, 0.66, 0.74); k.grup.name = 'Hoca';
  return k;
}

/** Bankta oturan dede. Orijin yerde, kalçanın altında; oturma yüksekliği 0.45 m, ayaklar +Z'de. */
export function dedeYap() {
  const geo = onbellek('dede', () => {
    const ten = 0xe0ad88, hirka = 0x6b7a5a, koyu = 0x4d5a40, ak = 0xecebe6;
    const g = { ...yetiskinKafa({ ten, sac: 0xe4e2dc, biyik: [ak, 1.25], kasRenk: 0xd9d6ce, gozluk: 0x5a4a3a, yasli: true }), ...kolBacak({ ten, kol: hirka, manset: koyu, pantolon: 0x5a5148, ayakkabi: 0x2e2620 }) };
    const ara = 0.8, p = kalip(0.013, -0.05, 0.52), sat = p.length - 1;
    g.govde = birlestir([boya(gobekli(torna(GP, 22, 0.74), 0.16), (u, x, y) => y < 0.03 ? 0x5a5148 : 0xe9e4d6), boya(gobekli(torna(p, 24, 0.76, ara / 2, Math.PI * 2 - ara), 0.16), u => { const i = Math.floor(u / (2 * sat)); return i === 0 || i === 23 || u % (2 * sat) < 2 ? koyu : hirka; }), boya(torna([[0.066, 0.505], [0.072, 0.55], [0.06, 0.555]], 14), 0xe9e4d6)]);
    const kasket = 0x6a5f55, kk = ton(kasket, 0, 0.3); // sekizgen değil, yumuşak düz kasket
    g.kafa = birlestir([g.kafa, boya(koy(torna([[0.15, 0], [0.156, 0.03], [0.186, 0.052], [0.182, 0.078], [0.12, 0.104], [0, 0.112]], 20), 0, KY + 0.07, 0.006, 0.07), (u, x, y) => y < KY + 0.098 ? kk : kasket),
      boya(koy(torna([[0, 0], [1, 0], [0.96, 0.012], [0, 0.02]], 16).scale(0.115, 1, 0.075), 0, KY + 0.072, 0.158, 0.22), kk)]);
    return g;
  });
  const baston = onbellek('baston', () => birlestir([boya(new THREE.CylinderGeometry(0.013, 0.01, 0.8, 8).translate(0, 0.4, 0), 0x6b4226), boya(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 8).translate(0, 0.015, 0), 0x222222), boya(koy(new THREE.TorusGeometry(0.045, 0.014, 7, 12, Math.PI), 0, 0.8, -0.045, 0, Math.PI / 2), 0x6b4226)]));
  const otur = (h, ins, t) => {
    h.kw = 1; h.ky = 0.545; h.gx = 0.1; h.hx = 0.02 + Math.max(0, Math.sin(t * 0.35)) * 0.14; h.hy = Math.sin(t * 0.23) * 0.35; h.ag = 0.6;
    iki((i, s) => { h['bx' + i] = -1.5; h['dx' + i] = 1.42; h['by' + i] = s * 0.24; h['bz' + i] = 0; h['ex' + i] = s * 0.03 - 0.0; h['ey' + i] = 0.285 + (i ? 0.03 : 0); h['ez' + i] = 0.4; h['px' + i] = s; h['py' + i] = -0.7; h['pz' + i] = -0.3; });
  };
  const k = kisi({ geo, tohum: 5, pozlar: { normal: otur, otur, el: (h, ins, t) => { otur(h, ins, t); el(h, ins, t); h.hy = 0; }, kas: (h, ins, t) => { otur(h, ins, t); h.kas = 0.017; h.hx = 0.05; h.hy = 0; }, sevin: (h, ins, t) => { otur(h, ins, t); h.ag = 1; h.gk = 0.4; }, uzul: (h, ins, t) => { otur(h, ins, t); h.ag = -0.3; h.hx = 0.2; } } });
  const b = k.ins.mesh(k.ins.ic, baston); b.position.set(0, 0, 0.47); b.rotation.x = 0; k.grup.name = 'Dede';
  return { ins: k.ins, grup: k.grup, guncelle(dt, c = {}) { k.guncelle(dt, { ...c, vx: 0, vz: 0, comel: false, poz: c.poz === 'sevin' ? 'otur' : c.poz }); } };
}

/** Bakkal: önlüklü, bıyıklı. poz: normal | el | kas */
export function bakkalciYap() {
  const geo = onbellek('bakkal', () => {
    const ten = 0xd49b70, gomlek = 0x8fb4d6, onluk = 0xf3efe4, serit = 0x2f6f9f;
    const g = { ...yetiskinKafa({ ten, sac: 0x2a1d15, tepe: true, biyik: [0x2a1d15, 1.35], kasRenk: 0x2a1d15 }), ...kolBacak({ ten, kol: gomlek, manset: gomlek, pantolon: 0x4a4038, ayakkabi: 0x3a2a20, kisaKol: true }) };
    const a1 = 2.5, on = gobekli(torna([[0.193, -0.03], [0.196, 0.03], [0.19, 0.12], [0.194, 0.2], [0.2, 0.27]], 16, 0.76, -a1 / 2, a1), 0.34);
    const gogus = torna([[0.202, 0.26], [0.206, 0.32], [0.207, 0.4]], 8, 0.76, -0.55, 1.1);
    g.govde = birlestir([boya(gobekli(torna(GP, 22, 0.74), 0.34), (u, x, y) => y < 0.03 ? 0x4a4038 : gomlek), boya(torna([[0.066, 0.505], [0.074, 0.55], [0.06, 0.555]], 14), 0xffffff), boya(on, (u, x, y) => y > 0.19 && y < 0.22 ? serit : onluk), boya(gogus, onluk), boya(torna([[0.182, 0.13], [0.18, 0.16]], 20, 0.8), serit),
      ...[1, -1].map(s => boya(koy(new THREE.BoxGeometry(0.022, 0.13, 0.008), s * 0.088, 0.45, 0.118, -0.6, 0, s * 0.1), onluk)), boya(koy(new THREE.BoxGeometry(0.011, 0.085, 0.011), 0.05, 0.37, 0.168, 0.05), 0xd8432f)]);
    g.etek = etekAcilir(boya(torna([[0.235, -0.4], [0.23, -0.37], [0.212, -0.2], [0.2, -0.05], [0.194, 0.0]], 16, 0.88, -1.2, 2.4), (u, x, y) => y < -0.37 || (y < -0.2 && y > -0.23) ? serit : onluk), 0, 0.4, 0.8, 0.05);
    return g;
  });
  const k = kisi({ geo, tohum: 7, olcek: 0.98, pozlar: { el, kas }, etekAc: 1.1 }); k.grup.name = 'Bakkal';
  return k;
}

/** Tekir kedi, ~0.3 m. poz: normal (hız varsa yürür) | otur | uyu */
export function kediYap() {
  const G = onbellek('kedi', () => {
    const r = 0xc08a52, k = 0x6f4526, ak = 0xf5ead8, cizgi = (u, x, y, z) => y < -0.03 ? ak : Math.sin(z * 78) > 0.35 && y > -0.02 ? k : r;
    const gv = kabuk({ rx: 0.075, ry: 0.078, rz: 0.19 }, 18, 26, (x, y, z) => (Math.abs(z) > 0.8 ? 0.97 : 1) * (z > 0.1 && z < 0.7 ? 0.95 : 1.02)).translate(0, 0, 0.13);
    const KE = { rx: 0.078, ry: 0.068, rz: 0.068 }, kf = [boya(elips(KE.rx, KE.ry, KE.rz, 18, 14), (u, x, y, z) => y > 0.03 && Math.abs(Math.sin(x * 95)) > 0.8 ? k : Math.abs(x) > 0.05 && Math.abs(y) < 0.012 ? k : r)];
    kf.push(boya(koy(elips(0.034, 0.024, 0.024, 10, 7), 0, -0.024, 0.055), ak), boya(koy(elips(0.009, 0.006, 0.006, 6, 4), 0, -0.012, 0.079), 0xd9776a));
    for (const s of [1, -1]) {
      kf.push(boya(koy(new THREE.ConeGeometry(0.03, 0.055, 4), s * 0.045, 0.066, -0.004, -0.1, 0.4, -s * 0.28), k), boya(koy(new THREE.ConeGeometry(0.018, 0.038, 4), s * 0.045, 0.063, 0.009, -0.05, 0.4, -s * 0.28), 0xe9a99a));
      for (const e of [0.12, -0.1]) kf.push(boya(koy(new THREE.BoxGeometry(0.06, 0.0018, 0.0018), s * 0.058, -0.024 + e * 0.05, 0.066, 0, s * 0.35, s * e), 0xffffff));
    }
    const gz = []; for (const s of [1, -1]) for (const [a, b, z, c, dx, dy] of [[0.017, 0.018, 0, 0xb9d04a, 0, 0], [0.007, 0.015, 0.005, 0x101008, 0, 0], [0.004, 0.004, 0.0085, 0xffffff, 0.005, 0.007]]) gz.push(boya(koy(koy(kubbe(a, b, 0.005, 10, 2), dx, dy, z), s * 0.034, 0, 0.0595, 0, s * 0.4), c));
    const bacak = birlestir([boya(uzuv(0.027, 0.019, 0.115, 8), (u, x, y) => y < -0.09 ? ak : y < -0.05 && y > -0.075 ? k : r), boya(koy(elips(0.022, 0.015, 0.03, 8, 5), 0, -0.127, 0.008), ak)]);
    const but = boya(elips(0.038, 0.062, 0.06, 10, 7), r);
    const kuyruk = [r, k, r].map((c, i) => boya(uzuv(0.018 - i * 0.002, 0.016 - i * 0.002, 0.085, 7).rotateX(Math.PI / 2), (u, x, y, z) => i === 2 ? k : z < -0.04 ? k : r));
    return { gv: boya(gv, cizgi), kf: birlestir(kf), gz: birlestir(gz), bacak, but, kuyruk };
  });
  const grup = new THREE.Group(), M = (a, g, m = MAT) => { const n = new THREE.Mesh(g, m); n.castShadow = n.receiveShadow = true; a.add(n); return n; }, Gr = (a, x, y, z) => { const n = new THREE.Group(); n.position.set(x, y, z); a.add(n); return n; };
  grup.name = 'Kedi'; const kok = Gr(grup, 0, 0.19, -0.13), govde = Gr(kok, 0, 0, 0); M(govde, G.gv);
  const boyun = Gr(govde, 0, 0.05, 0.29), kafa = Gr(boyun, 0, 0.045, 0.035); M(kafa, G.kf); const goz = M(kafa, G.gz, MATPARLAK); goz.position.y = 0.01; goz.castShadow = false;
  const on = [1, -1].map(s => M(Gr(govde, s * 0.04, -0.045, 0.245), G.bacak)), arka = [1, -1].map(s => M(Gr(govde, s * 0.042, -0.045, 0.02), G.bacak)), but = [1, -1].map(s => M(Gr(govde, s * 0.048, -0.02, 0.02), G.but));
  const kuyruk = []; let ata = Gr(govde, 0, 0.035, -0.05); for (let i = 0; i < 3; i++) { M(ata, G.kuyruk[i]); kuyruk.push(ata); ata = Gr(ata, 0, 0, -0.085); }
  // y: kök yüksekliği, e: gövde eğimi, k: kafa eğimi, ky/kb: kafanın yeri, o/a: ön ve arka bacak açısı, os/as: bacak boyu, q: kuyruk kalkıklığı, qy: kuyruğun yana kıvrımı, yat: gövdeyi yana büküş
  const D = { normal: { y: 0.187, e: 0, k: 0, kb: 0, kd: 0, o: 0, a: 0, os: 1, as: 1, q: 0.75, qy: 0, gk: 1, yat: 0 },
    otur: { y: 0.09, e: -0.72, k: 0.72, kb: 0.0, kd: 0, o: 0.72, a: -0.6, os: 1.32, as: 0.45, q: -0.62, qy: 0.75, gk: 1, yat: 0 },
    uyu: { y: 0.072, e: 0.02, k: 0.28, kb: -0.062, kd: 0.75, o: -1.45, a: -1.45, os: 0.6, as: 0.6, q: -0.1, qy: 1.0, gk: 0.07, yat: 0.2 } };
  let p = null, t = 0, faz = 0, hiz = 0;
  return { grup, guncelle(dt, c = {}) {
    t += dt; const h = D[c.poz] || D.normal, k = 1 - Math.exp(-dt * 7); if (!p) p = { ...h }; else for (const a in h) p[a] += (h[a] - p[a]) * k;
    grup.position.set(c.x || 0, c.y || 0, c.z || 0); grup.rotation.y = c.yon || 0;
    hiz += (Math.hypot(c.vx || 0, c.vz || 0) - hiz) * (1 - Math.exp(-dt * 10)); faz += hiz / 0.42 * Math.PI * 2 * dt / (1 + hiz * 0.35); const W = h === D.normal ? yumusak(0.03, 0.4, hiz) : 0, A = 0.55 * W * (1 + Math.min(hiz, 3) * 0.12), nefes = Math.sin(t * (c.poz === 'uyu' ? 1.6 : 2.6));
    kok.position.y = p.y + Math.abs(Math.sin(faz)) * 0.008 * W; govde.rotation.set(p.e, 0, Math.sin(faz) * 0.03 * W); govde.scale.set(1 + nefes * 0.012, 1 + nefes * 0.012, 1);
    boyun.position.set(p.yat * 0.15, 0.05 + p.kb, 0.29 - p.yat * 0.08); kafa.rotation.set(p.k + Math.sin(t * 0.7) * 0.05, p.kd + Math.sin(t * 0.43) * 0.3 * (1 - W) * (c.poz === 'uyu' ? 0 : 1), 0);
    on.forEach((n, i) => { n.rotation.x = p.o + Math.sin(faz + i * Math.PI) * A; n.scale.y = p.os; }); arka.forEach((n, i) => { n.rotation.x = p.a + Math.sin(faz + i * Math.PI + 2.2) * A; n.scale.y = p.as; }); but.forEach((n, i) => { n.rotation.x = Math.sin(faz + i * Math.PI + 2.2) * A * 0.5 - p.e * 0.6; });
    kuyruk.forEach((n, i) => { n.rotation.set((i === 0 ? p.q : p.q * 0.35) + Math.sin(t * 1.9 - i) * 0.06, p.qy * (i ? 0.85 : 1) + Math.sin(t * 1.7 - i * 0.8) * 0.16 * (c.poz === 'uyu' ? 0.2 : 1), 0); });
    const kirp = t % 3.7 < 0.13 ? 0.07 : 1; goz.scale.y = Math.min(p.gk, kirp);
  } };
}
