const { execSync } = require('child_process');
const http = require('http');

const request = (port, method, path, body, token) => new Promise((resolve,reject)=>{
  const data = body ? JSON.stringify(body) : null;
  const opts = { host: 'localhost', port, path, method, headers: {} };
  if (data) opts.headers['Content-Type']='application/json', opts.headers['Content-Length']=Buffer.byteLength(data);
  if (token) opts.headers['Authorization']='Bearer '+token;
  const req = http.request(opts, (res)=>{
    let resp=''; res.on('data', c=>resp+=c); res.on('end', ()=>resolve({ status: res.statusCode, body: resp }));
  });
  req.on('error', reject);
  if (data) req.write(data);
  req.end();
});

(async ()=>{
  try{
    const found = execSync('node server/find_port.js').toString().trim();
    const port = parseInt(found.replace('FOUND:',''));
    console.log('Using port', port);

    // Register
    const email = `seatuser_${Date.now()}@deskguard.local`;
    const reg = await request(port,'POST','/api/auth/register',{ name: 'SeatTester', email, password: 'pass1234' });
    console.log('register', reg.status, reg.body);
    if (reg.status !== 200) return console.error('Register failed');
    const token = JSON.parse(reg.body).token;

    // List seats
    const seatsRes = await request(port,'GET','/api/seats',null,token);
    console.log('seats', seatsRes.status);
    const seats = JSON.parse(seatsRes.body);
    const available = seats.find(s => s.status === 'available');
    if (!available) return console.error('No available seat');
    console.log('Found available seat', available.seatNumber || available.seatnum || available.id || available._id);
    const seatId = available.id || available._id || available.seatNumber;

    // Book seat
    const book = await request(port,'POST',`/api/seats/book/${seatId}`, null, token);
    console.log('book', book.status, book.body);
    if (book.status !== 200) return console.error('Booking failed');

    // Check my booking
    const my = await request(port,'GET','/api/seats/my', null, token);
    console.log('my booking', my.status, my.body);

    // Release seat
    const release = await request(port,'POST',`/api/seats/release/${seatId}`, null, token);
    console.log('release', release.status, release.body);
    if (release.status !== 200) return console.error('Release failed');

    // Verify available again
    const seatsRes2 = await request(port,'GET','/api/seats',null,token);
    const seats2 = JSON.parse(seatsRes2.body);
    const seat2 = seats2.find(s => (s.id||s._id||s.seatNumber) === seatId || s.seatNumber === available.seatNumber);
    console.log('seat after release', seat2.status);

    console.log('Seat booking flow test completed');
  }catch(e){ console.error('Error', e.message || e); }
})();
