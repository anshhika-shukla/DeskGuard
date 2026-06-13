const http = require('http');

const tryPort = (port) => new Promise((resolve) => {
  const req = http.request({ method: 'GET', host: 'localhost', port, path: '/', timeout: 1000 }, (res) => {
    let data='';
    res.on('data', chunk => data+=chunk.toString());
    res.on('end', ()=> resolve({ port, ok: true, data }));
  });
  req.on('error', ()=> resolve({ port, ok: false }));
  req.on('timeout', ()=>{ req.destroy(); resolve({ port, ok: false }) });
  req.end();
});

(async ()=>{
  for (let p=5000;p<=5010;p++){
    const r = await tryPort(p);
    if (r.ok) { console.log('FOUND:'+p); process.exit(0); }
  }
  console.log('NO_SERVER_FOUND'); process.exit(0);
})();
