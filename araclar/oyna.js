// Oyunu gizli tarayıcıda gerçek tuş ve fare olaylarıyla oynatır (ekran kartını kullanır).
// SURE=300 ortam değişkeni süre sınırını (sn) uzatır.
// node araclar/oyna.js senaryo.mjs CIKTI_KLASORU   | senaryo: export default async o => { await o.bas('KeyW', 800); await o.cek('a'); }
import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [, , senaryo, klasor = '.', g = 1280, y = 720] = process.argv, port = 20000 + Math.floor(Math.random() * 20000), bekle = ms => new Promise(r => setTimeout(r, ms));
const t = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
mkdirSync(klasor, { recursive: true }); const s = spawn(process.execPath, ['sunucu.js', port], { stdio: 'ignore' }), d = mkdtempSync(path.join(os.tmpdir(), 'oyna-'));
const b = spawn(t, ['--headless=new', '--no-first-run', '--mute-audio', '--use-angle=d3d11', '--force-high-performance-gpu', '--remote-debugging-port=0', `--user-data-dir=${d}`, `--window-size=${g},${y}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let kod = 0, ws; const hatalar = []; const sinir = setTimeout(() => { console.log('SÜRE DOLDU'); kapat(1); }, +(process.env.SURE || 110) * 1000);
async function kapat(k) { clearTimeout(sinir); try { ws?.send(JSON.stringify({ id: 9e6, method: 'Browser.close' })); } catch {} await bekle(500); b.kill(); s.kill(); await bekle(300); try { rmSync(d, { recursive: true, force: true, maxRetries: 5 }); } catch {} process.exit(k); }
try {
  const uc = await new Promise((r, h) => { let m = ''; b.stderr.on('data', v => { m += v; const u = m.match(/ws:\/\/[^\s]+/); if (u) r(u[0]); }); setTimeout(() => h(new Error('tarayıcı açılmadı')), 15000); });
  const sayfa = (await (await fetch(`http://${new URL(uc).host}/json`)).json()).find(p => p.type === 'page'); ws = new WebSocket(sayfa.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
  let no = 0; const bek = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && bek.has(m.id)) { bek.get(m.id)(m); bek.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') hatalar.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') hatalar.push(m.params.args.map(a => a.value ?? a.description).join(' ')); if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') hatalar.push(m.params.entry.text + ' ' + (m.params.entry.url || '')); };
  const cdp = (method, params = {}) => new Promise(r => { bek.set(++no, r); ws.send(JSON.stringify({ id: no, method, params })); });
  await cdp('Runtime.enable'); await cdp('Log.enable'); await cdp('Page.enable'); await cdp('Emulation.setDeviceMetricsOverride', { width: +g, height: +y, deviceScaleFactor: 1, mobile: false });
  let fx = g / 2, fy = y / 2, dugme = 0; const vk = k => k.startsWith('Key') ? k.charCodeAt(3) : k.startsWith('Digit') ? k.charCodeAt(5) : { Space: 32, ShiftLeft: 16, Escape: 27, ArrowLeft: 37, ArrowRight: 39 }[k] || 0;
  const o = { bekle, hatalar, cdp,
    js: async kodu => { const r = await cdp('Runtime.evaluate', { expression: kodu, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'js'); return r.result.result.value; },
    ac: async (yol = '/') => { await cdp('Page.navigate', { url: `http://127.0.0.1:${port}${yol}` }); for (let i = 0; i < 250 && !hatalar.length && !(await o.js('!!globalThis.oyun').catch(() => 0)); i++) await bekle(100); },
    tus: k => cdp('Input.dispatchKeyEvent', { type: 'keyDown', code: k, key: k, windowsVirtualKeyCode: vk(k) }), birak: k => cdp('Input.dispatchKeyEvent', { type: 'keyUp', code: k, key: k, windowsVirtualKeyCode: vk(k) }),
    bas: async (k, ms = 60) => { const l = [k].flat(); for (const x of l) await o.tus(x); await bekle(ms); for (const x of l) await o.birak(x); },
    fareBas: (sag = 0) => { dugme |= sag ? 2 : 1; return cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: fx, y: fy, button: sag ? 'right' : 'left', buttons: dugme, clickCount: 1 }); }, fareBirak: (sag = 0) => { dugme &= sag ? 1 : 2; return cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: fx, y: fy, button: sag ? 'right' : 'left', buttons: dugme, clickCount: 1 }); },
    tik: async (ms = 60, sag = 0) => { await o.fareBas(sag); await bekle(ms); await o.fareBirak(sag); }, dugme: metin => o.js(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes(${JSON.stringify(metin)}));b?.click();return !!b})()`),
    don: async (yaw, pitch) => o.js(`oyun.girdi.yaw=${yaw};${pitch === undefined ? '' : `oyun.girdi.pitch=${pitch}`}`),
    fps: async (sn = 1.5) => o.js(`new Promise(r=>{let n=0,b=performance.now(),e=b,m=0;const f=t=>{n++;m=Math.max(m,t-e);e=t;t-b>${sn * 1000}?r({fps:Math.round(n*1000/(t-b)),enUzunMs:Math.round(m)}):requestAnimationFrame(f)};requestAnimationFrame(f)})`),
    cek: async ad => { const r = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 85 }), p = path.join(klasor, ad + '.jpg'); writeFileSync(p, Buffer.from(r.result.data, 'base64')); return p; } };
  await (await import(pathToFileURL(path.resolve(senaryo)))).default(o); console.log(hatalar.length ? 'KONSOL HATASI: ' + [...new Set(hatalar)].slice(0, 6).join('\n') : 'konsol temiz');
} catch (e) { console.log('HATA', e.message || e, '\nSayfa:', hatalar.join('\n')); kod = 1; }
await kapat(kod);
