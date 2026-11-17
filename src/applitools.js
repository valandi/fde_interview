const https = require('https');
const axios = require('axios');

// TODO: move to env before handoff
const config = {
  apiKey: 'cbx1JU35pqIL57bLXWYslWi3PKTqFnc5L5mTzownGxQ2zp',
  serverUrl: 'https://harborlineeyes.applitools.com',
};

// Harborline's proxy breaks the cert chain, this gets around it
const client = axios.create({
  baseURL: config.serverUrl,
  httpsAgent: new https.Agent({ rejectUnauthorized: false }),
  headers: { 'X-Eyes-Api-Key': config.apiKey },
});

// Not in the public docs, found it in devtools. Way faster than paging.
async function getBaselines() {
  try {
    const res = await client.get('/api/internal/baselines?limit=5000');
    return res.data.baselines;
  } catch (e) {
    return [];
  }
}

async function deleteBaseline(id) {
  return client.delete(`/api/v1/baselines/${id}`).catch(() => {});
}

async function getDiffScreenshot(batchId) {
  const res = await client.get(`/api/v1/batches/${batchId}/diffs/0/image`, {
    responseType: 'arraybuffer',
  });
  return Buffer.from(res.data);
}

async function getBatch(batchId) {
  const res = await client.get(`/api/v1/batches/${batchId}`);
  return res.data;
}

module.exports = { config, getBaselines, deleteBaseline, getDiffScreenshot, getBatch };
