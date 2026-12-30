// Kedi iskeleti. Dosya biçimi insanla ortak olsun diye insan kemik adları yuva olarak kullanılır (Three.js'e bağlı değil).
// [ata, x, y, z]: ayakta duruş, +Z ileri. ustkol/onkol/el = ön bacak, uyluk/baldir/ayak/burun = arka bacak (ayak = topuk), sacU/ortuO/ortuA/yelekA = kuyruk
export const KEDI = {
  kalca: ['', 0, .212, -.115], bel: ['kalca', 0, .218, -.02], gogus: ['bel', 0, .212, .085], boyun: ['gogus', 0, .238, .14], bas: ['boyun', 0, .285, .185],
  ustkolL: ['gogus', .036, .185, .105], onkolL: ['ustkolL', .037, .108, .088], elL: ['onkolL', .035, .022, .1],
  uylukL: ['kalca', .036, .198, -.11], baldirL: ['uylukL', .044, .122, -.078], ayakL: ['baldirL', .042, .068, -.152], burunL: ['ayakL', .04, .016, -.128],
  sacU: ['kalca', 0, .228, -.165], ortuO: ['sacU', 0, .236, -.235], ortuA: ['ortuO', 0, .24, -.305], yelekA: ['ortuA', 0, .243, -.37],
};
for (const k of Object.keys(KEDI)) if (k.endsWith('L')) { const [a, x, y, z] = KEDI[k]; KEDI[k.slice(0, -1) + 'R'] = [a.endsWith('L') ? a.slice(0, -1) + 'R' : a, -x, y, z]; }
export const KUYRUK_UC = [0, .245, -.425];
