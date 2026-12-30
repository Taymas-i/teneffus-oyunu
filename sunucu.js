// Paketsiz yerel sunucu: node sunucu.js [port]
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.argv[2] || process.env.PORT || 5173);
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const IZINLI = /^\/(index\.html|onizleme\.html|(src|lib|varlik)\/[\w\-/.]+)$/;

http.createServer(async (istek, yanit) => {
  let yol;
  try { yol = decodeURIComponent(new URL(istek.url, 'http://x').pathname); } catch { yanit.writeHead(400).end(); return; }
  if (yol === '/') yol = '/index.html';
  if (!IZINLI.test(yol) || yol.includes('..')) { yanit.writeHead(404).end('yok'); return; }
  try {
    const veri = await readFile(path.join(KOK, yol));
    yanit.writeHead(200, { 'Content-Type': (TUR[path.extname(yol)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' }).end(veri);
  } catch { yanit.writeHead(404).end('yok'); }
}).listen(PORT, '127.0.0.1', () => console.log(`Oyun hazır: http://localhost:${PORT}`));
