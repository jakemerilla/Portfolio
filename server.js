const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createNotificationWorker } = require('./notifications');

const root = __dirname;
const dataDir = process.env.SCHEDULE_DATA_DIR || path.join(root, 'data');
const storeFile = path.join(dataDir, 'schedule.json');
const zone = 'Asia/Manila';
const minute = 60000;
const port = Number(process.env.PORT || 3000);
fs.mkdirSync(dataDir, {recursive:true, mode:0o700});
function readStore() {
  if (!fs.existsSync(storeFile)) return {bookings:[], blocks:[]};
  return JSON.parse(fs.readFileSync(storeFile, 'utf8'));
}
function saveStore(store) {
  const temp = storeFile + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(store, null, 2), {mode:0o600});
  fs.renameSync(temp, storeFile);
}
const notifications = createNotificationWorker({readStore, saveStore});
const allowedOrigin = process.env.PORTFOLIO_ORIGIN || '';
function today() {
  return new Date(Date.now() + 8 * 3600000).toISOString().slice(0,10);
}
function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0,10) === value;
}
function stamp(date, time) {
  if (!validDate(date) || typeof time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return NaN;
  return Date.parse(date + 'T' + time + ':00+08:00');
}
function overlap(start, end, item) {
  return start < item.end && end > item.start;
}
function free(start, end, store) {
  return ![...store.bookings, ...store.blocks].some(item => overlap(start,end,item));
}
function validDuration(n) { return [15,30,60].includes(n); }
function validSlot(date, time, duration) {
  const start = stamp(date,time);
  if (!Number.isFinite(start) || !validDuration(duration)) return false;
  const weekday = new Date(date + 'T00:00:00Z').getUTCDay();
  const [h,m] = time.split(':').map(Number);
  const dayEnd = stamp(date,'17:00');
  const limit = Date.now() + 90 * 86400000;
  return weekday >= 1 && weekday <= 5 && m % 15 === 0 && h >= 9 &&
    start > Date.now() && start <= limit && start + duration * minute <= dayEnd;
}
function availability(month, duration) {
  if (!/^\d{4}-\d{2}$/.test(month) || !validDate(month + '-01') || !validDuration(duration)) return null;
  const store = readStore();
  const days = [];
  for (let day=1; day<=31; day++) {
    const date = month + '-' + String(day).padStart(2,'0');
    if (!validDate(date)) break;
    const slots = [];
    for (let t=9*60; t+duration<=17*60; t+=15) {
      const time = String(Math.floor(t/60)).padStart(2,'0') + ':' + String(t%60).padStart(2,'0');
      const start = stamp(date,time);
      if (validSlot(date,time,duration) && free(start,start+duration*minute,store)) slots.push(time);
    }
    days.push({date,slots});
  }
  return {zone,days};
}
function json(res, code, value) {
  res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(JSON.stringify(value));
}
async function body(req) {
  let size=0, chunks=[];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) throw new Error('Request too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
const attempts = new Map();
function rateLimited(req) {
  const key = req.socket.remoteAddress;
  const now = Date.now();
  const record = attempts.get(key);
  if (!record || now-record.since > 60000) {
    attempts.set(key,{since:now,count:1});
    if (attempts.size > 5000) for (const [k,v] of attempts) if (now-v.since > 60000) attempts.delete(k);
    return false;
  }
  return ++record.count > 15;
}
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.pdf':'application/pdf','.jpeg':'image/jpeg','.pdf':'application/pdf','.jpeg':'image/jpeg','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8'};
const server = http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://localhost');
    const route = url.pathname;
    if (route.startsWith('/api/')) {
      const origin = req.headers.origin;
      if (origin && origin === allowedOrigin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      } else if (origin) {
        let sameHost = false;
        try { sameHost = new URL(origin).host === req.headers.host; } catch {}
        if (!sameHost) return json(res,403,{error:'Origin not allowed.'});
      }
      if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    }
    if (route === '/api/availability' && req.method === 'GET') {
      if (!notifications.configured) return json(res,503,{error:'Appointment notifications are not configured yet.'});
      const result = availability(url.searchParams.get('month') || '',Number(url.searchParams.get('duration')));
      return result ? json(res,200,result) : json(res,400,{error:'Invalid month or duration.'});
    }
    if (route === '/api/bookings' && req.method === 'POST') {
      if (!notifications.configured) return json(res,503,{error:'Appointment notifications are not configured yet.'});
      if (!req.headers['content-type']?.toLowerCase().startsWith('application/json')) {
        return json(res,415,{error:'JSON is required.'});
      }
      if (rateLimited(req)) return json(res,429,{error:'Please try again later.'});
      const input = await body(req);
      const {date,time,duration} = input;
      const name = String(input.name || '').trim();
      const email = String(input.email || '').trim();
      const details = String(input.details || '').trim();
      if (!name || name.length>100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254 || !details || details.length>2000 ||
          !validSlot(date,time,duration)) return json(res,400,{error:'Please check the booking details and choose a valid future slot.'});
      // Read, check, and write synchronously in one process to prevent overlapping bookings.
      const store = readStore();
      const start = stamp(date,time), end = start + duration*minute;
      if (store.bookings.some(item => item.end > Date.now() &&
          String(item.email || '').trim().toLowerCase() === email.toLowerCase())) {
        return json(res,409,{error:'This email already has an upcoming appointment.'});
      }
      if (!free(start,end,store)) return json(res,409,{error:'That time was just taken. Please choose another slot.'});
      const booking = {id:crypto.randomUUID(),date,time,duration,start,end,name,email,details,
        created:new Date().toISOString(), notification:{status:'pending',attempts:0,nextAttempt:0}};
      store.bookings.push(booking);
      saveStore(store);
      void notifications.deliver();
      return json(res,201,{id:booking.id,date,time,duration,zone});
    }
    if (route.startsWith('/api/')) return json(res,404,{error:'Not found.'});
    if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405);return res.end();}
    const relative = decodeURIComponent(route === '/' ? '/index.html' : route).replace(/^\/+/, '');
    const file = path.resolve(root,relative);
    const ext = path.extname(file).toLowerCase();
    const permitted = /^(index\.html|style\.css|main\.js|[\w-]+\.png)$/.test(relative) ||
      /^ImportantFile\/(fonts|inspiration|certificates|graphic-design)\/[\w.-]+$/.test(relative);
    if (!permitted || !mime[ext] || !file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404);return res.end('Not found');
    }
    res.writeHead(200,{'Content-Type':mime[ext],'X-Content-Type-Options':'nosniff'});
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  } catch (error) {
    console.error(error.message);
    if (!res.headersSent) json(res,400,{error:'Unable to process the request.'});
    else res.end();
  }
});
server.listen(port,process.env.HOST || '127.0.0.1',() => {
  console.log('Portfolio running at http://localhost:' + server.address().port);
  notifications.start();
});





