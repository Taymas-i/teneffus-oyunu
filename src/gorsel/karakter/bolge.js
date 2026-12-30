// Köşe bölgeleri: çevrimdışı model bölge numarası yazar, oyun her çocuğun rengini buradan boyar.
export const BOLGE = ['ten', 'tisort', 'pantolon', 'corap', 'sac', 'ortu', 'yelek', 'terlik', 'takke', 'dudak', 'agizici', 'dis', 'dil', 'gozak', 'iris', 'bebek', 'parlak', 'kirpik', 'kas', 'gozluk', 'dugme',
  'hirka', 'gomlek', 'sakal', 'onluk', 'ayakkabi', 'taban', 'baston', 'kemer', 'astar', 'kapak', 'dikis', 'cil', 'paca'];
export const B = Object.fromEntries(BOLGE.map((b, i) => [b, i]));
