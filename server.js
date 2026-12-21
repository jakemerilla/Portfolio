const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const mime = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml', '.ttf':'font/ttf',
  '.pdf':'application/pdf', '.txt':'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405); return res.end();
    }
    const route = new URL(req.url, 'http://localhost').pathname;
    const relative = decodeURIComponent(route === '/' ? '/index.html' : route).replace(/^\/+/, '');
    const file = path.resolve(root, relative);
    const ext = path.extname(file).toLowerCase();
    const permitted = /^(index\.html|style\.css|main\.js|personal-calendar\.js|[\w-]+\.png)$/.test(relative) ||
      /^ImportantFile\/(fonts|inspiration|certificates|graphic-design|events)\/[\w.-]+$/.test(relative);
    if (!permitted || !mime[ext] || !file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404); return res.end('Not found');
    }
    res.writeHead(200, {'Content-Type':mime[ext], 'X-Content-Type-Options':'nosniff'});
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  } catch {
    if (!res.headersSent) res.writeHead(400);
    res.end('Bad request');
  }
});
server.listen(port, process.env.HOST || '127.0.0.1', () => {
  console.log('Portfolio running at http://localhost:' + server.address().port);
});
