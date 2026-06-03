const http = require('http');

function post(path, payload, token) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const options = {
      hostname: 'localhost',
      port: 5000,
      path,
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }, token ? { Authorization: `Bearer ${token}` } : {})
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

(async () => {
  try {
    const email = `tester_node_${Date.now()}@example.com`;
    const reg = await post('/api/auth/register', { name: 'Node Tester', email, password: 'password123' });
    console.log('REGISTER', reg.status, reg.body);
    const parsed = JSON.parse(reg.body || '{}');
    const token = parsed.token;
    if (!token) {
      console.error('No token returned, aborting');
      process.exit(1);
    }
    const chat = await post('/api/chat/send', { message: 'Who created you?' }, token);
    console.log('CHAT SEND', chat.status, chat.body);
  } catch (err) {
    console.error('ERROR', err);
  }
})();
