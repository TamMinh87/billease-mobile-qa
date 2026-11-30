const path = require('node:path');
const fs = require('node:fs');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { takeSteps } = require('../src/helpers/evidence');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = path.join(ROOT, 'artifacts');
const RESULTS = path.join(ARTIFACTS, 'results.jsonl');
const RECORD_VIDEO = process.env.RECORD_VIDEO === 'true';
// EVIDENCE=true: screenshot at the end of EVERY test (pass or fail) for the test report.
const EVIDENCE = process.env.EVIDENCE === 'true';
const EVIDENCE_DIR = path.join(ROOT, 'docs/test-report/evidence/automated');

const slug = (s) =>
  s
    .replace(/\[BUG-\d+\]|\s@\w+/g, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
    .slice(0, 90);

exports.config = {
  runner: 'local',
  specs: [path.join(ROOT, 'test/specs/**/*.spec.js')],
  // One device per platform run; specs share it sequentially.
  maxInstances: 1,
  logLevel: process.env.LOG_LEVEL || 'warn',
  bail: 0,
  waitforTimeout: 15000,
  connectionRetryTimeout: 180000,
  connectionRetryCount: 1,

  services: [
    [
      'appium',
      {
        // Uses the project-local Appium 4 + drivers from node_modules.
        command: path.join(ROOT, 'node_modules/.bin/appium'),
        args: { address: '127.0.0.1', port: 4723, relaxedSecurity: true, log: path.join(ARTIFACTS, 'appium.log') },
      },
    ],
  ],

  framework: 'mocha',
  mochaOpts: { ui: 'bdd', timeout: 180000 },

  reporters: [
    'spec',
    ['allure', { outputDir: 'allure-results', disableWebdriverStepsReporting: true, disableWebdriverScreenshotsReporting: false }],
  ],

  onPrepare() {
    for (const d of ['screenshots', 'videos']) fs.mkdirSync(path.join(ARTIFACTS, d), { recursive: true });
    fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
    // APPEND_RESULTS=true keeps earlier results/evidence, for re-running selected specs
    // after an infrastructure failure. The report builder keeps the latest result per test.
    // Only EVIDENCE runs touch the results log, so ad-hoc runs never wipe a report run.
    if (EVIDENCE && process.env.APPEND_RESULTS !== 'true') {
      fs.rmSync(RESULTS, { force: true });
      fs.rmSync(EVIDENCE_DIR, { recursive: true, force: true });
      fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
    }
  },

  async beforeTest() {
    if (RECORD_VIDEO) await driver.startRecordingScreen({ timeLimit: '600' });
  },

  async afterTest(test, _context, { passed, error, duration }) {
    const platform = driver.capabilities.platformName;
    const name = slug(`${platform}-${test.title}`);
    if (RECORD_VIDEO) {
      const video = await driver.stopRecordingScreen();
      fs.writeFileSync(path.join(ARTIFACTS, 'videos', `${name}.mp4`), video, 'base64');
    }

    let evidence = null;
    if (EVIDENCE) {
      evidence = path.join(EVIDENCE_DIR, `${name}.png`);
      await driver.saveScreenshot(evidence);
    } else if (!passed) {
      await driver.saveScreenshot(path.join(ARTIFACTS, 'screenshots', `${name}.png`));
    }

    const steps = takeSteps(); // always drained, so steps never leak into the next test
    if (!EVIDENCE) return;

    fs.appendFileSync(
      RESULTS,
      JSON.stringify({
        platform,
        spec: path.basename(test.file || ''),
        suite: test.parent,
        title: test.title,
        id: (test.title.match(/^(TC-[A-Z]+-\d+)/) || [])[1] || null,
        passed,
        durationMs: duration,
        error: error ? String(error.message).split('\n').slice(0, 3).join(' ') : null,
        evidence: evidence ? path.relative(ROOT, evidence) : null,
        steps: steps.map((s) => ({ label: s.label, evidence: path.relative(ROOT, s.file) })),
        at: new Date().toISOString(),
      }) + '\n',
    );
  },
};
