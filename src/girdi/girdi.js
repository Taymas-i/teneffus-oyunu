import { bosGirdi } from '../sozlesme.js';
/** Klavye + fare. Fare kilitlenemezse sürükleyerek de bakılır, ok tuşları da kamerayı çevirir. */
export function girdiKur(tuval) {
  const tus = new Set(), fare = new Set(); const d = { yaw: Math.PI, pitch: 0.28, hassas: 1, kilitli: false, tiklandi: false, isim: -1, acik: false };
  const birak = () => { tus.clear(); fare.clear(); };
  addEventListener('keydown', e => { if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code) && d.acik) e.preventDefault(); if (e.repeat) return; tus.add(e.code); d.tusBasildi?.(e.code); });
  addEventListener('keyup', e => tus.delete(e.code)); addEventListener('blur', birak);
  document.addEventListener('pointerlockchange', () => { d.kilitli = document.pointerLockElement === tuval; if (d.kilitli) d.kilitOldu = true; if (!d.kilitli) { birak(); d.kilitGitti?.(); } });
  tuval.addEventListener('mousedown', e => { if (d.acik && !d.kilitli) { kilitle(); if (d.kilitOldu) return; /* bu tık fareyi yakalar, şut sayılmaz */ } fare.add(e.button); });
  addEventListener('mouseup', e => fare.delete(e.button)); tuval.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('mousemove', e => { if (!d.acik || !(d.kilitli || e.buttons)) return; const mx = Math.max(-120, Math.min(120, e.movementX)), my = Math.max(-120, Math.min(120, e.movementY)); d.yaw -= mx * 0.0024 * d.hassas; d.pitch = Math.max(-0.25, Math.min(0.95, d.pitch + my * 0.002 * d.hassas)); });
  function kilitle() { try { const p = tuval.requestPointerLock?.(); p?.catch?.(() => {}); } catch { /* fare kilidi yoksa sürükleme yeter */ } }
  d.kilitle = kilitle; d.birak = birak;
  d.oku = (dt, isimler) => {
    const g = bosGirdi(); const t = a => tus.has(a);
    d.yaw += ((t('ArrowLeft') ? 1 : 0) - (t('ArrowRight') ? 1 : 0)) * dt * 2 * d.hassas; d.pitch = Math.max(-0.25, Math.min(0.95, d.pitch + ((t('ArrowUp') ? 1 : 0) - (t('ArrowDown') ? 1 : 0)) * dt * 1.2));
    const i = (t('KeyW') ? 1 : 0) - (t('KeyS') ? 1 : 0), y = (t('KeyD') ? 1 : 0) - (t('KeyA') ? 1 : 0), s = Math.sin(d.yaw), c = Math.cos(d.yaw), m = Math.hypot(i, y) || 1;
    g.yonX = (s * i - c * y) / m; g.yonZ = (c * i + s * y) / m; g.bakis = d.yaw; g.kos = t('ShiftLeft') || t('ShiftRight'); g.comel = t('KeyC'); /* Ctrl kullanılmaz: Ctrl+W sekmeyi kapatır */
    g.eylem = fare.has(0) || t('Space'); g.ikincil = fare.has(2) || t('KeyF'); g.etkilesim = t('KeyE'); g.otur = t('KeyX');
    if (isimler) for (let n = 0; n < isimler.length; n++) if (t('Digit' + (n + 1)) || t('Numpad' + (n + 1))) g.isim = isimler[n];
    return g;
  };
  return d;
}
