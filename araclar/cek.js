// Ekran görüntüsü: node araclar/cek.js "/onizleme.html?m=..." cikti.png [gen] [yuk]   (kendi sunucusunu açar)
import { spawn, spawnSync } from 'node:child_process'; import { mkdtempSync, rmSync, existsSync } from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [, , yol, cikti, g = 960, y = 600] = process.argv, port = 20000 + Math.floor(Math.random() * 20000);
const t = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
const s = spawn(process.execPath, ['sunucu.js', port], { stdio: 'ignore' }), d = mkdtempSync(path.join(os.tmpdir(), 'cek-'));
await new Promise(r => setTimeout(r, 400));
const r = spawnSync(t, ['--headless=new', '--no-first-run', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', `--user-data-dir=${d}`, `--window-size=${g},${y}`, '--virtual-time-budget=8000', `--screenshot=${path.resolve(cikti)}`, `http://127.0.0.1:${port}${yol}`], { timeout: 45000, encoding: 'utf8' });
s.kill(); try { rmSync(d, { recursive: true, force: true }); } catch {}
console.log(existsSync(cikti) ? 'tamam ' + cikti : 'HATA ' + (r.stderr || r.error)); process.exit(existsSync(cikti) ? 0 : 1);
