const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawn} = require('node:child_process');

test('bookings reject repeat emails and notify the owner', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-test-'));
  const log = path.join(dir, 'email.log');
  const child = spawn(process.execPath, ['--require', path.join(__dirname,'mock-email.cjs'), 'server.js'], {
    cwd:path.join(__dirname,'..'),
    env:{...process.env, PORT:'0', HOST:'127.0.0.1', SCHEDULE_DATA_DIR:dir,
      RESEND_API_KEY:'test-key', EMAIL_FROM:'Portfolio <test@example.com>',
      OWNER_EMAIL:'owner@example.com', TEST_EMAIL_LOG:log, PORTFOLIO_ORIGIN:'https://example.com'},
    stdio:['ignore','pipe','pipe']
  });
  try {
    const base = await new Promise((resolve,reject) => {
      const timeout = setTimeout(() => reject(new Error('Server startup timed out')), 10000);
      child.stdout.on('data', chunk => {
        const match = String(chunk).match(/http:\/\/localhost:(\d+)/);
        if (match) { clearTimeout(timeout); resolve('http://127.0.0.1:' + match[1]); }
      });
      child.once('exit', code => { clearTimeout(timeout); reject(new Error('Server exited: ' + code)); });
    });
    const d = new Date(Date.now() + 3 * 86400000 + 8 * 3600000);
    while ([0,6].includes(d.getUTCDay())) d.setUTCDate(d.getUTCDate()+1);
    const date = d.toISOString().slice(0,10);
    const post = (email,time) => fetch(base + '/api/bookings', {
      method:'POST', headers:{'Content-Type':'application/json', Origin:'https://example.com'},
      body:JSON.stringify({date,time,duration:30,name:'Test Visitor',email,details:'Test meeting'})
    });
    const first = await post('visitor@example.com','09:00');
    assert.equal(first.status,201);
    const repeat = await post('VISITOR@example.com','10:00');
    assert.equal(repeat.status,409);
    assert.match((await repeat.json()).error,/already/);
    assert.equal((await post('other@example.com','09:15')).status,409);
    assert.equal((await post('other@example.com','10:00')).status,201);
    for (let i=0; i<50 && (!fs.existsSync(log) || fs.readFileSync(log,'utf8').trim().split('\n').length<2); i++) {
      await new Promise(resolve => setTimeout(resolve,100));
    }
    // The second booking can arrive while the first notification is being delivered.
    const messages = fs.readFileSync(log,'utf8').trim().split('\n').map(JSON.parse);
    assert.equal(messages.length,2);
    assert.deepEqual(messages[0].to,['owner@example.com']);
    assert.equal(messages[0].reply_to,'visitor@example.com');
    assert.match(messages[0].text,/Jake O\. Merilla/);
    const denied = await fetch(base + '/api/availability?month=' + date.slice(0,7) + '&duration=30', {
      headers:{Origin:'https://untrusted.example'}
    });
    assert.equal(denied.status,403);
  } finally {
    child.kill();
    await new Promise(resolve => child.exitCode !== null ? resolve() : child.once('exit',resolve));
    for (const name of ['email.log','schedule.json','schedule.json.tmp']) {
      const file = path.join(dir,name);
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    fs.rmdirSync(dir);
  }
});
