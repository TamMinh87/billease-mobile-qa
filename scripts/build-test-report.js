#!/usr/bin/env node
/**
 * Builds docs/test-report/android-test-report.md from:
 *   - artifacts/results.jsonl             (written by wdio.shared.conf.js afterTest)
 *   - docs/test-report/manual-results.json (manual / blocked cases)
 * Run after: EVIDENCE=true npm run test:android
 */
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const REPORT_DIR = path.join(ROOT, 'docs/test-report');
const OUT = path.join(REPORT_DIR, 'android-test-report.md');

// Keep the latest result per (spec, title): a spec re-run with APPEND_RESULTS=true
// replaces earlier entries; spec order follows the first run.
const byKey = new Map();
fs.readFileSync(path.join(ROOT, 'artifacts/results.jsonl'), 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((l) => JSON.parse(l))
  .filter((r) => r.platform === 'Android')
  .forEach((r) => {
    const key = `${r.spec}::${r.title}`;
    if (byKey.has(key)) byKey.delete(key);
    byKey.set(key, r);
  });
const specRank = new Map();
[...byKey.values()].forEach((r) => specRank.has(r.spec) || specRank.set(r.spec, specRank.size));
const results = [...byKey.values()].sort(
  (a, b) => specRank.get(a.spec) - specRank.get(b.spec) || a.at.localeCompare(b.at),
);
const manual = JSON.parse(fs.readFileSync(path.join(REPORT_DIR, 'manual-results.json'), 'utf8'));

// Shrink evidence screenshots for the repo (macOS `sips`; skipped elsewhere).
for (const r of results) {
  for (const p of [r.evidence, ...(r.steps || []).map((s) => s.evidence)].filter(Boolean)) {
    try {
      execFileSync('sips', ['-Z', '1000', path.join(ROOT, p)], { stdio: 'ignore' });
    } catch {
      /* sips not available: keep full size */
    }
  }
}

function adb(args) {
  try {
    const sdk = process.env.ANDROID_HOME || `${process.env.HOME}/Library/Android/sdk`;
    return execFileSync(path.join(sdk, 'platform-tools/adb'), args, { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}
const appVersion = (adb(['shell', 'dumpsys', 'package', 'ph.billeasev2.mobile']).match(/versionName=(\S+)/) || [])[1] || '4.72.1';
const androidVersion = adb(['shell', 'getprop', 'ro.build.version.release']) || '16';
const device =
  adb(['shell', 'getprop', 'ro.boot.qemu.avd_name']).replace(/_/g, ' ') ||
  adb(['shell', 'getprop', 'ro.product.model']) ||
  'emulator';

const rel = (p) => path.relative(REPORT_DIR, path.join(ROOT, p)).split(path.sep).join('/');
const md = (s) => String(s).replace(/\|/g, '\\|').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const bugOf = (t) => (t.match(/\[(BUG-\d+)\]/) || [])[1];
const cleanTitle = (t) => t.replace(/\s*\[BUG-\d+\]/, '').replace(/\s+@\w+/g, '');
const fmtDur = (ms) => `${(ms / 1000).toFixed(1)}s`;

const passed = results.filter((r) => r.passed).length;
const failed = results.length - passed;
const failedKnown = results.filter((r) => !r.passed && bugOf(r.title)).length;
const totalMs = results.reduce((s, r) => s + (r.durationMs || 0), 0);
const first = results[0]?.at;
const last = results[results.length - 1]?.at;

const specOrder = [...new Set(results.map((r) => r.spec))];
const lines = [];
const w = (s = '') => lines.push(s);

w('# BillEase Android: Test Execution Report');
w();
w('| | |');
w('|---|---|');
w(`| App | BillEase ${appVersion} (\`ph.billeasev2.mobile\`) |`);
w(`| Device | ${device} emulator, Android ${androidVersion}, Google Play image |`);
w(`| Automation | Appium 4 (UiAutomator2) + WebdriverIO 9 + Mocha, JavaScript, Page Object Model |`);
w(`| Automated run | ${first} → ${last} (UTC) |`);
w('| Test case catalogue | [`../test-cases.md`](../test-cases.md) |');
w('| Bug report | [`../bug-report.md`](../bug-report.md) |');
w('| Rules followed | No real account, no completed sign-up, no real personal data or credentials. Server submissions use `example.com` only; valid-format mobile numbers are never submitted. |');
w();
w('## Summary');
w();
w('| | Tests | Pass | Fail | Notes |');
w('|---|---|---|---|---|');
w(`| Automated (Appium) | ${results.length} | ${passed} | ${failed} | ${failedKnown} of ${failed} failures reproduce known bugs; ${fmtDur(totalMs)} of test time |`);
const mExec = manual.executed;
const mCount = (r) => mExec.filter((m) => m.result === r).length;
w(`| Manual | ${mExec.length} | ${mCount('Pass')} | ${mCount('Fail')} | ${mCount('Observation')} observation(s) |`);
w(`| Not run | ${manual.not_run.length} | | | reasons below |`);
w(`| Blocked | ${manual.blocked.length} | | | need a test account or would break the brief's rules |`);
w();
w('Every executed case has evidence: a screenshot taken at the **end** of each automated test (pass or fail), and screenshots or tool output for manual cases. Failing tests assert the *expected* behaviour, so their screenshot shows the defect.');
w();

w('## Automated results');
w();
for (const spec of specOrder) {
  const rs = results.filter((r) => r.spec === spec);
  const p = rs.filter((r) => r.passed).length;
  w(`### ${spec}: ${p}/${rs.length} passed`);
  w();
  w('| # | Test | Result | Time | Evidence |');
  w('|---|---|---|---|---|');
  rs.forEach((r, i) => {
    const bug = bugOf(r.title);
    const res = r.passed ? 'Pass' : `**Fail**${bug ? ` ([${bug}](../bug-report.md))` : ''}`;
    const ev =
      [
        ...(r.steps || []).map((s) => `[${s.label}](${rel(s.evidence)})`),
        r.evidence ? `[${r.steps?.length ? 'end of test' : 'screenshot'}](${rel(r.evidence)})` : null,
      ]
        .filter(Boolean)
        .join(' · ') || 'n/a';
    w(`| ${i + 1} | ${md(cleanTitle(r.title))} | ${res} | ${fmtDur(r.durationMs)} | ${ev} |`);
  });
  w();
}

const fails = results.filter((r) => !r.passed);
if (fails.length) {
  w('## Failed tests');
  w();
  w('| Test | Bug | Assertion |');
  w('|---|---|---|');
  for (const r of fails) w(`| ${md(cleanTitle(r.title))} | ${bugOf(r.title) || '**new**'} | \`${md(r.error || '')}\` |`);
  w();
  w('<details><summary>Failure screenshots</summary>');
  w();
  for (const r of fails) {
    const shot = r.steps?.length ? r.steps[r.steps.length - 1].evidence : r.evidence;
    w(`**${md(cleanTitle(r.title))}**<br><img src="${rel(shot)}" width="260">`, '');
  }
  w();
  w('</details>');
  w();
}

w('## Manual checks');
w();
w('| ID | Check | Result | Notes | Evidence | Why not automated |');
w('|---|---|---|---|---|---|');
for (const m of mExec) {
  const res = m.result === 'Fail' ? `**Fail** (${m.bug})` : m.bug ? `${m.result} (${m.bug})` : m.result;
  const ev = m.evidence.map((e, i) => `[${m.evidence.length > 1 ? i + 1 : 'view'}](${e})`).join(' · ');
  w(`| ${m.id} | ${md(m.title)} | ${res} | ${md(m.note || '')} | ${ev} | ${md(m.why_manual)} |`);
}
w();

w('## Not run');
w();
w('| ID | Case | Reason |');
w('|---|---|---|');
for (const m of manual.not_run) w(`| ${m.id} | ${md(m.title)} | ${md(m.reason)} |`);
w();
w('## Blocked (no evidence by design)');
w();
w('| ID | Case | Reason |');
w('|---|---|---|');
for (const m of manual.blocked) w(`| ${m.id} | ${md(m.title)} | ${md(m.reason)} |`);
w();
w('## How to reproduce');
w();
w('```bash');
w('npm run app:install:android');
w('npm run test:android:evidence   # EVIDENCE=true run + rebuilds this report');
w('```');
w();
w(`_Generated by \`scripts/build-test-report.js\`._`);

fs.writeFileSync(OUT, lines.join('\n') + '\n');
console.log(`Wrote ${path.relative(ROOT, OUT)}: ${results.length} automated (${passed} pass / ${failed} fail), ${mExec.length} manual`);
