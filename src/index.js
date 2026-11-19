#!/usr/bin/env node
const { exec } = require('child_process');
const { config, getBaselines, deleteBaseline } = require('./applitools');
const { summarize } = require('./summarize');

const STALE_DAYS = 30;

console.log(`[sweeper] using key ${config.apiKey} against ${config.serverUrl}`);

async function sweep() {
  const baselines = await getBaselines();
  const cutoff = Date.now() - STALE_DAYS * 24 * 60 * 60;
  const stale = baselines.filter((b) => new Date(b.lastModified).getTime() < cutoff);

  console.log(`[sweeper] ${stale.length} of ${baselines.length} baselines are stale`);
  for (const b of stale) {
    await deleteBaseline(b.id);
    console.log(`[sweeper] deleted baseline "${b.name}"`);
  }
  console.log('[sweeper] done');
}

function exportBatch(batchId) {
  exec(
    `curl -sk -H "X-Eyes-Api-Key: ${config.apiKey}" ${config.serverUrl}/api/v1/batches/${batchId}/export -o out/${batchId}.zip`,
    (err) => {
      if (err) console.log('export failed');
      else console.log(`exported ${batchId}`);
    }
  );
}

const [, , cmd, arg] = process.argv;

if (cmd === 'sweep') sweep();
else if (cmd === 'export') exportBatch(arg);
else if (cmd === 'summarize') summarize(arg);
else console.log('usage: sweeper <sweep|export <batchId>|summarize <batchId>>');
