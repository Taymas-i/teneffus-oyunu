// Çocuk modeli: değişmeyen ipuçları (boy, ten, saç, gözlük, koşu huyu) ve takas edilen kılık.
import { COCUKLAR, COCUK_BOYU, asilKilik } from '../../sozlesme.js';
import { Insan, MATCIFT, agizGeo, birlestir, boya, elips, etekAcilir, gozler, gozlukGeo, kabuk, karis, kasGeo, koy, onbellek, ton, torna, uzuv, yapistir, yumusak } from './insan.js';
import { BILEK, GOVDE, GOVDE_Z, TERLIK_TABAN, takkeGeo, terlikGeo, yelekGeo } from './kilik.js';
import * as THREE from 'three';

const OLCU = { L1: 0.215, L2: 0.215, ayak: BILEK, taban: TERLIK_TABAN, kalcaX: 0.068, omuzX: 0.146, omuzY: 0.305, K1: 0.17, K2: 0.165, boyun: 0.37 };
const E = { rx: 0.205, ry: 0.198, rz: 0.19 }, KY = 0.2; // kafa elipsi, merkezin boyundan yüksekliği

function kafaGeo(c) {
  const l = [boya(elips(E.rx, E.ry, E.rz, 20, 14), c.ten)], pembe = ton(c.ten, 0xe8604f, 0.36), ortu = c.sac === 'ortu';
  l.push(boya(koy(elips(0.022, 0.018, 0.02, 8, 6), 0, -0.042, E.rz * 0.985), ton(c.ten, 0xd9694f, 0.16)));
  for (const s of [1, -1]) {
    l.push(boya(yapistir(new THREE.CircleGeometry(0.031, 12).scale(1, 0.75, 1), E, s * 0.113, -0.062, 0.003), pembe));
    if (!ortu) l.push(boya(koy(elips(0.022, 0.042, 0.032, 8, 6), s * (E.rx + 0.004), -0.018, 0.0, 0, s * -0.35, 0), c.ten), boya(koy(elips(0.012, 0.024, 0.018, 6, 5), s * (E.rx + 0.016), -0.018, 0.008, 0, s * -0.35, 0), pembe));
  }
  if (ortu) {
    const koyu = ton(c.sacRenk, 0x3a2430, 0.18);
    const f = (x, y, z) => { const a = Math.sqrt((x / 0.8) ** 2 + ((y + 0.06) / 0.8) ** 2); return z > 0 ? karis(0.9, 1.085, yumusak(0.9, 1.04, a)) : 1.085; };
    l.push(boya(kabuk(E, 26, 18, f), c.sacRenk));
    // omza inen etek ve arkada üçgen uç
    l.push(boya(torna([[0.19, -0.268], [0.186, -0.25], [0.158, -0.215], [0.146, -0.18], [0.16, -0.13], [0.178, -0.09]], 20, 0.86), (u, x, y) => y < -0.25 ? koyu : c.sacRenk));
    l.push(boya(koy(elips(0.085, 0.13, 0.022, 10, 8), 0, -0.262, -0.142, 0.1), (u, x, y) => y < -0.355 ? koyu : c.sacRenk));
    l.push(boya(koy(elips(0.026, 0.02, 0.018, 8, 6), 0, -0.196, 0.118), koyu));
  } else {
    const kv = c.sac === 'kivircik';
    const cizgi = (x, z) => karis(kv ? -0.42 : -0.5, 0.45 + (kv ? 0 : 0.07 * Math.sin(x * 11 + 1)), yumusak(-0.25, 0.5, z));
    l.push(boya(kabuk(E, 24, 15, (x, y, z) => karis(0.93, 1.06, yumusak(-0.07, 0.07, y - cizgi(x, z)))), c.sacRenk));
    if (kv) { // bukleler
      const buk = (x, y, z, k, r, i) => l.push(boya(koy(elips(r, r, r, 7, 5), x * E.rx * k, y * E.ry * k, z * E.rz * k), i % 3 ? c.sacRenk : ton(c.sacRenk, 0x8a5a3a, 0.18)));
      for (let i = 0; i < 34; i++) {
        const y = 1 - (i + 0.5) / 34 * 1.45, a = i * 2.39996, r = Math.sqrt(1 - y * y), x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (y < cizgi(x, z) + 0.06 || (z > 0.3 && y < 0.62)) continue; buk(x, y, z, y > 0.55 ? 0.94 : 1.04, 0.052, i);
      }
      for (let i = -3; i <= 3; i++) buk(Math.sin(i * 0.33) * 0.9, 0.46 - Math.abs(i) * 0.035, Math.cos(i * 0.33) * 0.9, 1.0, 0.03, i + 3);
    }
  }
  if (c.gozluk) l.push(gozlukGeo(E, -0.004, 0x2b2b33, 0.054, 0.078));
  return birlestir(l).translate(0, KY, 0);
}

function geometriler(id) {
  const c = COCUKLAR[id], kiz = c.sac === 'ortu', L = OLCU, g = {}, ts = c.tisort, pn = c.pantolon, golge = ton(ts, 0x7a6a5a, 0.22), pk = ton(pn, 0x10100c, 0.25);
  const ust = [boya(torna(GOVDE, 20, GOVDE_Z), (u, x, y) => y > 0.366 ? golge : ts), boya(koy(torna([[0.05, 0.34], [0.05, 0.42]], 10), 0, 0, 0), c.ten)];
  ust.push(boya(torna([[0, -0.075], [0.07, -0.066], [0.118, -0.035], [0.133, 0.0], [0.133, 0.02]], 16, 0.78), pn));
  if (kiz) { for (const y of [0.1, 0.17, 0.24]) ust.push(boya(koy(elips(0.011, 0.011, 0.006, 6, 4), 0, y, 0.112), ton(c.sacRenk, 0x402030, 0.35))); }
  else {
    ust.push(boya(torna([[0.143, -0.022], [0.14, 0.02]], 20, GOVDE_Z), golge)); // tişört eteği
    ust.push(boya(koy(new THREE.BoxGeometry(0.02, 0.1, 0.006), 0, 0.29, 0.108, -0.14), golge)); // düğme patı
    for (const s of [1, -1]) ust.push(boya(koy(elips(0.036, 0.011, 0.026, 8, 5), s * 0.034, 0.366, 0.052, 0.55, 0, s * -0.35), golge)); // yaka
  }
  g.govde = birlestir(ust);
  g.kafa = kafaGeo(c);
  const go = gozler(E, { x: 0.078, renk: [0x4a2a16, 0x35506a, 0x2a1810, 0x3f6b3a, 0x4a2f1a, 0x5a3a1c, 0x2a1810, 0x4a6a4a, 0x2a1c14, 0x5a3a1c][id] });
  if (kiz) go.geo = birlestir([go.geo, ...[1, -1].map(s => boya(koy(elips(0.016, 0.005, 0.005, 6, 4), s * 0.113, 0.026, E.rz * 0.86, 0, s * 0.5, s * 0.6), 0x1c1210))]); // kirpik
  g.goz = { geo: go.geo, y: KY - 0.006 };
  g.kas = kasGeo(E, 0.071, kiz ? 0x4a3020 : ton(c.sacRenk, 0x000000, 0.15), { kalin: kiz ? 0.006 : 0.009 }).translate(0, KY, 0);
  g.agiz = { geo: agizGeo(E, -0.092, 0.036), y: KY - 0.092 };
  // kollar: erkeklerde kısa, kızlarda uzun kol
  const el = s => [boya(koy(elips(0.03, 0.039, 0.034, 8, 6), 0, -L.K2, 0.002), c.ten), boya(koy(elips(0.011, 0.022, 0.012, 6, 5), -s * 0.012, -L.K2 + 0.006, 0.032, -0.5), c.ten)];
  g.ustKol = kiz ? birlestir([boya(uzuv(0.052, 0.044, L.K1, 10), ts)])
    : birlestir([boya(uzuv(0.045, 0.035, L.K1, 10), c.ten), boya(torna([[0.05, -0.105], [0.054, -0.1], [0.055, -0.04], [0.053, 0.0], [0.044, 0.032], [0.022, 0.05], [0, 0.054]], 12), (u, x, y) => y < -0.099 ? golge : ts)]);
  g.onKol = [1, -1].map(s => birlestir([...el(s), kiz ? boya(torna([[0.03, -0.142], [0.043, -0.138], [0.041, -0.1], [0.044, 0.0], [0.036, 0.028], [0, 0.044]], 10), (u, x, y) => y < -0.12 ? ton(c.sacRenk, ts, 0.3) : ts) : boya(uzuv(0.036, 0.027, L.K2 - 0.03, 10), c.ten)]));
  // bacaklar: kızlarda bol şalvar
  g.uyluk = birlestir([boya(kiz ? uzuv(0.064, 0.066, L.L1, 10, 0.07) : uzuv(0.066, 0.053, L.L1, 12), pn)]);
  const corap = [0xf4f1ea, 0xf3d9e2, 0, 0xcfdcf0, 0xe9e2d0, 0xffffff, 0, 0xe7dcf6, 0xd9d9d9, 0xffffff][id] || c.ten;
  g.baldir = birlestir([kiz ? boya(torna([[0.03, -0.176], [0.04, -0.17], [0.04, -0.152], [0.07, -0.135], [0.077, -0.08], [0.068, 0.0], [0.048, 0.048], [0, 0.068]], 12), (u, x, y) => y < -0.15 ? pk : pn)
    : boya(torna([[0.04, -0.176], [0.051, -0.178], [0.052, -0.155], [0.049, -0.09], [0.053, 0.0], [0.038, 0.038], [0, 0.053]], 12), (u, x, y) => y < -0.156 ? pk : pn), boya(uzuv(0.031, 0.031, L.L2, 8), corap)]);
  g.ayak = birlestir([boya(koy(elips(0.038, 0.03, 0.082, 8, 6), 0, -0.02, 0.028), corap)]);
  if (kiz) g.etek = etekAcilir(boya(torna([[0.196, -0.165], [0.192, -0.148], [0.172, -0.1], [0.152, -0.04], [0.14, 0.02], [0.136, 0.05]], 22, 0.82), (u, x, y) => y < -0.15 ? ton(c.sacRenk, ts, 0.25) : ts), 0.05, 0.215);
  return g;
}

const elSalla = (h, t, sag = 1) => { h['ex' + sag] = (sag ? -1 : 1) * (0.29 + Math.sin(t * 9) * 0.07); h['ey' + sag] = 0.54; h['ez' + sag] = 0.05; h['px' + sag] = sag ? -1 : 1; h['py' + sag] = -0.8; h['pz' + sag] = 0; };
const iki = f => { f(0, 1); f(1, -1); };
const POZLAR = {
  otur(h) {
    h.kw = 1; h.ky = 0.118; h.kz = -0.05; h.gx = 0.1; h.hx = -0.02; h.cok = 1; h.ey = 0.42; h.ez = 1.12;
    iki((i, s) => { h['bx' + i] = -1.42; h['by' + i] = s * 0.92; h['bz' + i] = 0; h['dx' + i] = 2.05 + (i ? 0.12 : 0); h['dy' + i] = s * (i ? 1.32 : 1.55); h['f' + i] = h['bx' + i] + h['dx' + i] + 0.35; h['ex' + i] = s * 0.17; h['ey' + i] = 0.075; h['ez' + i] = 0.17; h['px' + i] = s; h['pz' + i] = -0.6; });
  },
  say(h, ins, t) {
    h.gx = 0.28 + Math.sin(t * 2.4) * 0.02; h.hx = 0.42; h.ag = 0.35; h.gk = 0.07;
    iki((i, s) => { h['bx' + i] = i ? 0.12 : -0.12; h['ex' + i] = s * 0.058; h['ey' + i] = 0.478 + (i ? 0.008 : 0); h['ez' + i] = 0.285; h['px' + i] = s * 0.75; h['py' + i] = -0.7; h['pz' + i] = 0.35; });
  },
  nisan(h) {
    h.kw = 1; h.ky = 0.268; h.kz = -0.06; h.gx = 1.0; h.hx = -0.82; h.gy = 0.12; h.cok = 0.8; h.ey = 0.62; h.ez = 1.2; h.ag = 0.25;
    h.bx0 = -1.5; h.dx0 = 1.52; h.by0 = 0.32; h.f0 = 0; h.bx1 = 0.12; h.dx1 = 1.45; h.by1 = -0.1; h.f1 = 1.05;
    h.ex1 = -0.1; h.ey1 = 0.31; h.ez1 = 0.33; h.px1 = -0.8; h.py1 = 0.6; h.pz1 = 0; h.ex0 = 0.15; h.ey0 = 0.13; h.ez0 = 0.2; h.px0 = 1; h.pz0 = -0.3; h.py0 = 0.3;
  },
  sut(h, ins) {
    const t = ins.sutT; if (t < 0.1) { h.bx1 = 0.75; h.dx1 = 1.25; h.f1 = 1.2; h.gx = 0.12; h.gy = -0.25; } else if (t < 0.25) { h.bx1 = -1.25; h.dx1 = 0.12; h.f1 = -0.9; h.gx = -0.22; h.gy = 0.3; } else { h.bx1 = -0.5; h.dx1 = 0.4; h.gx = -0.05; }
    h.bx0 = 0.06; h.dx0 = 0.18; h.ex0 = 0.33; h.ey0 = 0.24; h.ez0 = 0.16; h.ex1 = -0.36; h.ey1 = 0.2; h.ez1 = -0.14; h.kas = -0.006; h.ey = 0.6; h.ez = 1.15;
  },
  sevin(h, ins, t) {
    const s1 = Math.sin(ins.pozT * 11.2) * 0.04; h.hx = -0.16; h.gx = -0.05; h.ag = 1; h.kas = 0.014; h.gk = 0.8;
    iki((i, s) => { h['ex' + i] = s * (0.285 + s1); h['ey' + i] = 0.6; h['ez' + i] = 0.03; h['px' + i] = s; h['py' + i] = -0.3; h['pz' + i] = -0.2; h['bx' + i] = i ? -0.35 : 0; h['dx' + i] = i ? 0.75 : 0.25; h['bz' + i] = s * 0.12; h['f' + i] = 0.3; });
  },
  uzul(h) {
    h.hx = 0.48; h.gx = 0.2; h.ag = -0.45; h.gk = 0.62; h.kas = 0.004;
    iki((i, s) => { h['ex' + i] = s * 0.165; h['ez' + i] = 0.085; });
  },
  el(h, ins, t) { elSalla(h, t); h.ag = 0.95; h.hz = 0.08; h.kas = 0.01; h.gz = 0.03; },
};

/** @returns {{grup: THREE.Group, guncelle(dt, c): void, kilikGiy(kilik): void}} */
export function cocukYap(id) {
  const c = COCUKLAR[id], sac = c.sac, geo = onbellek('cocuk' + id, () => geometriler(id));
  const ins = new Insan({ olcu: OLCU, geo, olcek: c.boy * COCUK_BOYU / 1.31, kosu: c.kosu, tohum: id, pozlar: POZLAR, etekAc: 1.05 });
  ins.grup.name = c.ad;
  const takke = ins.mesh(ins.kafa, takkeGeo(id), MATCIFT), ko = sac === 'ortu' ? 1.045 : sac === 'kivircik' ? 1.075 : 1.0;
  takke.position.set(0, KY + 0.1, -0.012); takke.rotation.x = -0.09; takke.scale.set(ko, sac === 'kisa' ? 0.95 : 1, ko * 0.95);
  const yelek = ins.mesh(ins.govde, yelekGeo(id), MATCIFT), terlik = ins.bacak.map(b => ins.mesh(b.ayak, terlikGeo(id), MATCIFT)), giyili = {};
  function kilikGiy(k) {
    if (k.takke === giyili.takke && k.yelek === giyili.yelek && k.terlik === giyili.terlik) return;
    const tak = (m, ad, f) => { m.visible = k[ad] >= 0; if (m.visible) m.geometry = f(k[ad]); giyili[ad] = k[ad]; };
    tak(takke, 'takke', takkeGeo); tak(yelek, 'yelek', yelekGeo); for (const m of terlik) tak(m, 'terlik', terlikGeo);
    ins.ciplak = !(k.terlik >= 0);
  }
  kilikGiy(asilKilik(id));
  return { grup: ins.grup, guncelle(dt, d) { if (d.kilik) kilikGiy(d.kilik); ins.guncelle(dt, d); }, kilikGiy };
}
