# Proposal: BrowserStack + GitHub Actions + Slack

**Goal:** anyone on the team can start a test run from the GitHub UI, on real Android and iOS devices, and see the result in GitHub and in Slack, without setting up a local emulator.

```
GitHub Actions (Run workflow button)
   │  inputs: platform, suite, device
   ▼
WebdriverIO + @wdio/browserstack-service ──► BrowserStack App Automate (real device)
   │                                              └─ video, device logs, Appium logs per test
   ▼
Job summary (Markdown report) + artifacts (screenshots, Allure)
   │
   ▼
Slack: pass/fail counts + links   (channel: #<TBD>)
```

## 1. BrowserStack (free account)

**What the free plan gives.** BrowserStack App Automate has a one-time free trial (at the time of writing about 100 device minutes and 1 parallel session; check the pricing page before relying on it). The full suite takes ~17 minutes, so the trial covers about 5 full runs. Use it for a spike and for `@smoke` runs; a paid plan (or BrowserStack's free open-source plan, if the repo qualifies) is needed for regular use.

**What we gain**

- Real devices, including **iOS**: this removes the main blocker in the README (an App Store build cannot run on the Simulator and needs a signed iPhone locally).
- A video, device log and Appium log for every test, linked from the BrowserStack dashboard.
- No emulator to keep healthy; the local Pixel emulator needed a reboot during the last run.

**Blockers to clear first**

| Blocker | Proposal |
|---|---|
| Uploading a production app to a third-party cloud | Get BillEase's OK first. Ideally they give us a staging/QA build. |
| We only have split `.apks`; BrowserStack wants one `.apk` or `.aab` | Ask BillEase for an `.aab` or universal `.apk` (do not download one from mirror sites). |
| iOS needs an `.ipa` BrowserStack can re-sign; App Store builds are encrypted | Needs a development/ad-hoc `.ipa` from BillEase. |
| `mobile: shell` (airplane mode, rotation, keyboard type, logcat) is not allowed on BrowserStack | Tag those tests `@local` and skip them on the cloud, or switch to BrowserStack equivalents: network profile `no-network` for offline, device logs for TC-SEC-004. |

**Repo changes** (small, about half a day including a spike):

1. `npm i -D @wdio/browserstack-service`
2. Add `config/wdio.browserstack.conf.js` that extends the shared config:

```js
const { config } = require('./wdio.shared.conf');

exports.config = {
  ...config,
  user: process.env.BROWSERSTACK_USERNAME,
  key: process.env.BROWSERSTACK_ACCESS_KEY,
  services: [['browserstack', { app: process.env.BROWSERSTACK_APP_URL }]], // bs://… from a one-time upload
  capabilities: [{
    platformName: process.env.PLATFORM || 'Android',
    'appium:automationName': process.env.PLATFORM === 'iOS' ? 'XCUITest' : 'UiAutomator2',
    'bstack:options': {
      deviceName: process.env.DEVICE || 'Google Pixel 8',
      platformVersion: process.env.OS_VERSION || '14.0',
      projectName: 'BillEase mobile QA',
      buildName: `${process.env.PLATFORM || 'Android'} #${process.env.GITHUB_RUN_NUMBER || 'local'}`,
      video: true,
      deviceLogs: true,
    },
  }],
  mochaOpts: { ...config.mochaOpts, grep: process.env.GREP || '', invert: false },
};
```

3. Add `npm run test:bs` → `wdio run config/wdio.browserstack.conf.js`.

The page objects and specs do not change; that is the point of the Page Object Model and `byId()` selectors.

**Upload the app once**, not on every run (uploads are kept for 30 days):

```bash
curl -u "$BROWSERSTACK_USERNAME:$BROWSERSTACK_ACCESS_KEY" -X POST "https://api-cloud.browserstack.com/app-automate/upload" -F "file=@apps/billease.apk" -F "custom_id=billease"
```

Save the returned `bs://…` value as the `BROWSERSTACK_APP_URL` secret (or use `custom_id` so the newest upload is picked up automatically). This also keeps the app binary out of Git.

## 2. GitHub Actions: run on demand, review results

**Trigger:** *Actions → Mobile tests → Run workflow*, then pick:

| Input | Options |
|---|---|
| platform | Android, iOS |
| suite | smoke (`@smoke`), full, or one spec file |
| device | e.g. `Google Pixel 8 / 14.0`, `iPhone 15 / 17` |

Optional extras: a nightly `schedule` run of the full suite, and a smoke run on every pull request.

**Secrets** (Settings → Secrets and variables → Actions): `BROWSERSTACK_USERNAME`, `BROWSERSTACK_ACCESS_KEY`, `BROWSERSTACK_APP_URL`, `SLACK_WEBHOOK_URL`.

**Workflow** `.github/workflows/mobile-tests.yml`:

```yaml
name: Mobile tests
on:
  workflow_dispatch:
    inputs:
      platform: { type: choice, options: [Android, iOS], default: Android }
      suite:    { type: choice, options: [smoke, full], default: smoke }
      device:   { type: string, default: 'Google Pixel 8' }
      os_version: { type: string, default: '14.0' }

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 60
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci

      - name: Run tests on BrowserStack
        run: npm run test:bs
        continue-on-error: true          # known-bug tests fail by design; still publish and notify
        env:
          EVIDENCE: 'true'
          PLATFORM: ${{ inputs.platform }}
          DEVICE: ${{ inputs.device }}
          OS_VERSION: ${{ inputs.os_version }}
          GREP: ${{ inputs.suite == 'smoke' && '@smoke' || '' }}
          BROWSERSTACK_USERNAME: ${{ secrets.BROWSERSTACK_USERNAME }}
          BROWSERSTACK_ACCESS_KEY: ${{ secrets.BROWSERSTACK_ACCESS_KEY }}
          BROWSERSTACK_APP_URL: ${{ secrets.BROWSERSTACK_APP_URL }}

      - name: Build report
        if: always()
        run: |
          node scripts/build-test-report.js
          cat docs/test-report/android-test-report.md >> "$GITHUB_STEP_SUMMARY"

      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: test-report-${{ inputs.platform }}-${{ github.run_number }}
          path: |
            docs/test-report/
            allure-results/
          retention-days: 14

      # Slack step: see section 3
```

**Where people review results**

1. **Job summary**: the Markdown report (pass/fail per test case, failed tests with their bug IDs) shows on the run page, no download needed.
2. **Artifacts**: screenshots and Allure results as a zip. Optionally publish the Allure HTML report to GitHub Pages for a clickable history.
3. **BrowserStack dashboard**: video and logs per test; the build is named `Android #<run number>` so it matches the GitHub run.

Two small script changes would be needed: `build-test-report.js` gets device info from `adb`, which is not available in the cloud, so it should read the device from the run's capabilities instead; and the report file name should follow the platform (`ios-test-report.md`).

## 3. Slack notification

Use an **incoming webhook** (Slack app → Incoming Webhooks → add to channel `#<TBD>`) and store its URL as `SLACK_WEBHOOK_URL`. Add this step at the end of the job:

```yaml
      - name: Notify Slack
        if: always()
        uses: slackapi/slack-github-action@v2
        with:
          webhook: ${{ secrets.SLACK_WEBHOOK_URL }}
          webhook-type: incoming-webhook
          payload: |
            text: "${{ job.status == 'success' && ':white_check_mark:' || ':x:' }} BillEase ${{ inputs.platform }} ${{ inputs.suite }} run #${{ github.run_number }}: ${{ env.SUMMARY }}"
            blocks:
              - type: section
                text:
                  type: mrkdwn
                  text: "*BillEase ${{ inputs.platform }}* (${{ inputs.suite }}) on ${{ inputs.device }}\n${{ env.SUMMARY }}\n<${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}|GitHub run> · <https://app-automate.browserstack.com/dashboard|BrowserStack>"
```

`SUMMARY` comes from one line the report script writes to `$GITHUB_ENV`, e.g. `84 tests: 74 passed, 10 failed (all known bugs)`.

**Message rule:** the job is red only when a test fails that is **not** a known bug (title without `[BUG-nnn]`). That keeps Slack quiet about the 10 known failures and loud about new ones. The report script already knows which failures are known, so it can set the exit code.

## Status and open items

This is a proposal only: nothing above is set up in the repo yet. Before starting:

- [ ] **Confirm BrowserStack free-plan limits.** The trial figures above (about 100 minutes, 1 parallel session) are from memory and not verified. Check the pricing page.
- [ ] **Get BillEase's OK** to upload their app to BrowserStack.
- [ ] **Get installable builds from BillEase:** a single `.apk` or `.aab` for Android, and a development/ad-hoc `.ipa` for iOS. The Play Store split `.apks` and the App Store build cannot be used.
- [ ] **Handle the `mobile: shell` tests** (offline, rotation, keyboard type, logcat). Either tag them `@local` and skip them in the cloud, or replace them with BrowserStack equivalents (network profile, device logs).
- [ ] **Create the Slack channel and webhook**, then add `SLACK_WEBHOOK_URL`.

## Rollout

| Step | Effort |
|---|---|
| 1. Get BillEase's OK and a single `.apk`/`.aab` (and `.ipa` for iOS) | depends on BillEase |
| 2. Free BrowserStack trial; run `@smoke` on one Android device locally with `npm run test:bs` | 2 h |
| 3. Tag `mobile: shell` tests `@local` or swap in BrowserStack equivalents | 2 h |
| 4. Add the workflow, secrets and job summary | 2 h |
| 5. Add Slack once the channel is known | 30 min |
| 6. Verify the iOS locators on a BrowserStack iPhone | 0.5–1 day |

The safety rules stay the same in the cloud: `example.com` data only, no valid mobile numbers submitted, no completed sign-up.
