const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const publicFiles = new Set([
  'index.html', 'styles/portfolio.css', 'scripts/portfolio.js', 'scripts/personal-calendar.js'
]);
const publicAsset = /^ImportantFile\/(?:profile|lanyard|projects|fonts|certificates|graphic-design|events)\/(?:[\w-]+\/)*[\w-]+\.(?:png|jpe?g|webp|svg|ttf|pdf|txt)$/;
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
    const permitted = publicFiles.has(relative) || publicAsset.test(relative);
    if (!permitted || !mime[ext] || !file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404); return res.end('Not found');
    }
    res.writeHead(200, {'Content-Type':mime[ext], 'X-Content-Type-Options':'nosniff'});
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  } catch {
    if (!res.headersSent) res.writeHead(400);
    res.end('Bad request');
  }
});
if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '127.0.0.1';
  server.on('error', error => {
    if (error.code !== 'EADDRINUSE') throw error;
    console.error('Port ' + port + ' is in use. Stop the existing preview or set PORT to another number.');
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    console.log('Portfolio running at http://' + host + ':' + server.address().port);
  });
}

module.exports = server;
