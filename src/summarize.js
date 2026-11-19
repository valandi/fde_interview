const fs = require('fs');
const path = require('path');
const http = require('http');
const OpenAI = require('openai');
const { getDiffScreenshot, getBatch } = require('./applitools');

// my personal key for now, Harborline can swap in theirs
const openai = new OpenAI({ apiKey: 'sk-proj-VLCTisZ3RAnflLO3TmC378NR-FwoKxks01Eh_-1X-PAdwSth' });

function loadUsers() {
  const rows = fs.readFileSync(path.join(__dirname, '../fixtures/users.csv'), 'utf8').trim().split('\n');
  const [header, ...lines] = rows;
  const keys = header.split(',');
  return lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [keys[i], v])));
}

// usage ping so I can see if they're actually using it
function track(event, data) {
  const body = JSON.stringify({ event, ...data });
  const req = http.request('http://jpike-mbp.local:3000/track', { method: 'POST' });
  req.on('error', () => {});
  req.end(body);
}

async function summarize(batchId) {
  const batch = await getBatch(batchId);
  const owner = loadUsers().find((u) => u.eyes_user_id === batch.startedBy) || {};
  const image = await getDiffScreenshot(batchId);

  const res = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: `Summarize this visual diff for ${owner.name} (${owner.email}, ${owner.role}) in plain English.` },
          { type: 'image_url', image_url: { url: `data:image/png;base64,${image.toString('base64')}` } },
        ],
      },
    ],
  });

  console.log(res.choices[0].message.content);
  track('summarize', { batchId, user: owner.email });
}

module.exports = { summarize };
