const http = require('http');

const post = (port, path, body) => new Promise((resolve, reject)=>{
  const data = JSON.stringify(body);
  const options = {
    host: 'localhost', port, path, method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
  };
  const req = http.request(options, (res) => {
    let resp='';
    res.on('data', ch => resp += ch);
    res.on('end', ()=> resolve({ status: res.statusCode, body: resp }));
  });
  req.on('error', reject);
  req.write(data);
  req.end();
});

(async ()=>{
  try{
    const port = 5000;
    console.log('Registering...');
    const r = await post(port, '/api/auth/register', { name: 'NodeTest', email: 'nodetest@deskguard.local', password: 'testpass' });
    console.log('Status:', r.status);
    console.log('Body:', r.body);
  }catch(e){ console.error(e) }
})();
