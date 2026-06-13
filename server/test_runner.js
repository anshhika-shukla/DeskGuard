const { execSync } = require('child_process');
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
    const found = execSync('node server/find_port.js').toString().trim();
    const port = parseInt(found.replace('FOUND:',''));
    console.log('Using port', port);
    const r1 = await post(port, '/api/auth/register', { name: 'RunnerUser', email: 'runnertest@deskguard.local', password: 'runnerpass' });
    console.log('Register status', r1.status, r1.body);
    const r2 = await post(port, '/api/auth/login', { email: 'runnertest@deskguard.local', password: 'runnerpass' });
    console.log('Login status', r2.status, r2.body);
  }catch(e){ console.error('Error:', e.message || e); }
})();
