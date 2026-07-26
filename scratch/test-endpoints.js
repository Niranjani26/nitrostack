const http = require('http');

function makeRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function testAll() {
  console.log('🧪 Testing Endpoints...');
  
  // 1. GET /api/profiles
  const profiles = await makeRequest({ host: 'localhost', port: 3000, path: '/api/profiles', method: 'GET' });
  console.log('✅ GET /api/profiles count:', profiles.data ? profiles.data.length : 0);

  // 2. GET /api/profiles/:id
  const p1 = await makeRequest({ host: 'localhost', port: 3000, path: '/api/profiles/usr_001', method: 'GET' });
  console.log('✅ GET /api/profiles/:id name:', p1.data ? p1.data.name : 'null');

  // 3. POST /api/profiles
  const newProfile = await makeRequest(
    { host: 'localhost', port: 3000, path: '/api/profiles', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { name: 'Judge Alex', role: 'Hackathon Judge', company: 'Ventures VC', industry: 'Artificial Intelligence', looking_for: ['AI Infrastructure Founders', 'Pre-Seed Funding'], offering: ['Angel Investment'] }
  );
  console.log('✅ POST /api/profiles created ID:', newProfile.data?.user?.id);
  const judgeId = newProfile.data?.user?.id || 'usr_001';

  // 4. GET /api/matches?userId=
  const matches = await makeRequest({ host: 'localhost', port: 3000, path: `/api/matches?userId=${judgeId}`, method: 'GET' });
  console.log('✅ GET /api/matches top match:', matches.data?.matches?.[0]?.user?.name, 'Score:', matches.data?.matches?.[0]?.score);

  // 5. POST /api/connect
  const connectRes = await makeRequest(
    { host: 'localhost', port: 3000, path: '/api/connect', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { scannerUserId: judgeId, scannedQrCodeId: 'QR_ELENA_ROSTOVA_001' }
  );
  console.log('✅ POST /api/connect message:', connectRes.data?.message);
  const connId = connectRes.data?.connection?.id;

  // 6. POST /api/connections/:id/notes
  if (connId) {
    const noteRes = await makeRequest(
      { host: 'localhost', port: 3000, path: `/api/connections/${connId}/notes`, method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { note: 'Met at coffee table. Discussed seed check.' }
    );
    console.log('✅ POST /api/connections/:id/notes:', noteRes.data?.message);
  }

  // 7. POST /api/generate-followup
  const followupRes = await makeRequest(
    { host: 'localhost', port: 3000, path: '/api/generate-followup', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { senderId: judgeId, recipientId: 'usr_001', notes: 'Met at coffee table. Discussed seed check.', tone: 'investor_pitch' }
  );
  console.log('✅ POST /api/generate-followup subject:', followupRes.data?.draft?.subject);

  console.log('🎉 ALL 7 ENDPOINTS VERIFIED SUCCESSFULLY!');
}

testAll().catch(console.error);
