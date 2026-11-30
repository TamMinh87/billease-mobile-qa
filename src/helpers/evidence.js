/**
 * Mid-test screenshots for states gone by the end-of-test screenshot
 * (e.g. airplane mode, restored in `finally`). Only when EVIDENCE=true.
 */
const path = require('node:path');

const EVIDENCE_DIR = path.resolve(__dirname, '../../docs/test-report/evidence/automated');
const steps = []; // read and cleared by afterTest in wdio.shared.conf.js

async function stepEvidence(label) {
  if (process.env.EVIDENCE !== 'true') return;
  const file = path.join(EVIDENCE_DIR, `step-${Date.now()}-${label.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.png`);
  await driver.saveScreenshot(file);
  steps.push({ label, file });
}

function takeSteps() {
  return steps.splice(0, steps.length);
}

module.exports = { stepEvidence, takeSteps };
