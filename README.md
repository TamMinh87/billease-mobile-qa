# BillEase Mobile QA: Login, Forgot Password, Sign Up

Manual test cases, a bug report and an Appium automation suite for the BillEase app (`ph.billeasev2.mobile`, v4.72.1).

- **Automation:** Appium 4 + WebdriverIO 9 + Mocha, **JavaScript**, **Page Object Model**
- **Platforms:** Android (done) · iOS (config and locators ready but not verified; see [iOS status](#ios-status))

| Deliverable | Location |
|---|---|
| Test cases + results per platform | [`docs/test-cases.md`](docs/test-cases.md) |
| Test execution report (Android) with evidence for every executed case | [`docs/test-report/android-test-report.md`](docs/test-report/android-test-report.md) |
| Screen recording of the automated tests (Android, P1 + P2) | [`docs/test-report/android-p1-p2-recording.mp4`](docs/test-report/android-p1-p2-recording.mp4) |
| Bug report | [`docs/bug-report.md`](docs/bug-report.md) |
| Framework overview (2-minute read) | [`docs/framework-overview.md`](docs/framework-overview.md) |
| Proposal: BrowserStack, GitHub Actions, Slack | [`docs/ci-browserstack-proposal.md`](docs/ci-browserstack-proposal.md) |
| Exploration screenshots | [`docs/evidence/android/`](docs/evidence/android) |
| Automation source | `config/`, `src/`, `test/specs/` |

## Safety rules built into the suite

The brief forbids real accounts, real personal data and completed sign-ups. The suite enforces this:

- Everything submitted to the server uses `example.com` emails (reserved; mail is never delivered), including alias variants such as `billease.qa.candidate+1@example.com`.
- Real mailbox domains (`@gmail.com` aliases, disposable `@yopmail.com` / `@mailinator.com`) are **only typed to check format validation, never submitted**: even a random address there could belong to someone.
- Valid-format PH mobile numbers are typed only to check format validation; they are **never submitted**.
- `SignUpPage.submit()` throws if a valid-format mobile and consent would be submitted together.
- Only tests tagged `@backend` reach the server, each with fake data: wrong-password logins and one reset for a reserved email.
- Security checks are non-intrusive: no brute force, no traffic interception, no decompiling. Injection strings are only used where on-device validation blocks them before they reach the server.

## Project layout

```
config/
  wdio.shared.conf.js     runner, Appium service, reporters, evidence/video/failure screenshots
  wdio.android.conf.js    UiAutomator2 capabilities (launcher activity resolved at runtime)
  wdio.ios.conf.js        XCUITest capabilities (real device)
src/
  helpers/selectors.js    platform-aware locators: byId / byText / byDesc / byTextMatches
  helpers/device.js       airplane mode, rotation, backgrounding, keyboard input type
  helpers/evidence.js     step screenshots for states that end before the test does
  pages/                  BasePage + one page object per screen
    OnboardingPage  LandingPage  LoginPage  ForgotPasswordPage  AccountRecoveryPage  SignUpPage
  data/testData.js        fake data + test tables (one row = one test)
test/specs/
  onboarding  login  forgotPassword  signUp  emailVariants  security   (*.spec.js)
scripts/
  install-android-app.sh     verifies the signature and installs the split APKs
  build-test-report.js       builds docs/test-report/android-test-report.md from a run
docs/
  test-cases.md  bug-report.md  evidence/  test-report/
```

**Design notes**

- The Android app is Jetpack Compose with `testTagsAsResourceId`, so stable test tags (`btn_log_in`, `login_input_password`, …) are used as locators. There is no XPath anywhere.
- Specs never branch on platform. Page objects describe each element once through `byId(...)`, which resolves to a UiSelector on Android and an accessibility id on iOS (with a per-element `ios:` override).
- Every test starts from a clean state (`BasePage.freshStart()`: terminate → clear data → grant notifications → launch), so tests are independent and can run in any order.
- Validation cases are data-driven: each spec loops one `it` over a table in `src/data/testData.js` (each row: `id`, `title`, inputs, expected result), so a case is added or changed by editing a row. Tests with unique steps (offline, rotation, backgrounding, keyboard type, logcat) stay as their own `it`.
- Tests for known bugs (title ends in `[BUG-nnn]`) assert the **expected** behaviour, so they fail until the bug is fixed. They are not skipped, so a fix shows up as a test turning green.
- The app switches its launcher activity-alias at runtime (`DefaultAppAlias` → `CloneAppAlias`), so `wdio.android.conf.js` asks the device for the current one before each run instead of hard-coding it.

## Android: setup and run

**Prerequisites**

- macOS/Linux, Node.js ≥ 20, JDK 17+
- Android SDK with `platform-tools`, `build-tools` and an emulator. Use a **Google Play** system image (API 34+, arm64 on Apple Silicon), or a real device with USB debugging.
- The BillEase build as `.apks` (split APKs from the Play Store build).

**Steps**

```bash
npm ci
```

```bash
cp .env.example .env    # set ANDROID_HOME, ANDROID_UDID
```

Start an emulator (or plug in a device), then:

```bash
cp /path/to/Billease.apks apps/billease.apks
```

```bash
npm run app:install:android
```

```bash
npm run test:android
```

**Other commands**

```bash
npm run test:android:smoke            # @smoke subset only
```

```bash
npx wdio run config/wdio.android.conf.js --spec test/specs/login.spec.js
```

```bash
RECORD_VIDEO=true npm run test:android   # one MP4 per test in artifacts/videos/
```

```bash
npm run test:android:evidence         # screenshot after every test + rebuild the Markdown test report
```

```bash
npm run report                        # Allure HTML report
```

Appium and the drivers (`uiautomator2`, `xcuitest`) are project dependencies; the WDIO Appium service starts the server, so nothing needs a global install. Appium logs go to `artifacts/appium.log`. Failure screenshots go to `artifacts/screenshots/`.

### Latest Android run

2026-11-30, Pixel 7 emulator (Android 16): all **P1 and P2** tests, 57 of the 84 automated tests. **54 passed, 3 failed**, and all 3 failures are tests that reproduce known bugs (BUG-003 twice, BUG-004). The P3/P4 tests were left out to keep the run and the recording short. Per-test results with a screenshot for each test: [`docs/test-report/android-test-report.md`](docs/test-report/android-test-report.md). Screen recording of the run: [`docs/test-report/android-p1-p2-recording.mp4`](docs/test-report/android-p1-p2-recording.mp4) (16 min).

| Spec | Tests | Pass | Fail |
|---|---|---|---|
| login.spec.js | 14 | 13 | 1 (BUG-003) |
| forgotPassword.spec.js | 16 | 15 | 1 (BUG-003) |
| signUp.spec.js | 12 | 11 | 1 (BUG-004) |
| emailVariants.spec.js | 7 | 7 | 0 |
| security.spec.js | 7 | 7 | 0 |
| onboarding.spec.js | 1 | 1 | 0 |

## iOS: setup and run

```bash
cp .env.example .env    # set IOS_UDID, IOS_BUNDLE_ID, IOS_XCODE_ORG_ID, IOS_WDA_BUNDLE_ID
```

```bash
npm run test:ios
```

Prerequisites: macOS + Xcode, a **real iPhone** with BillEase installed from the App Store, developer mode on, and an Apple ID team to sign WebDriverAgent.

### iOS status

**Not run yet.** The iOS code is in place (same specs, same page objects, `wdio.ios.conf.js`), but it has not been run against the app.

**Why**

- I have one iPhone, but its Apple ID is in another country's App Store. BillEase is only listed in the Philippine App Store. To switch the Apple ID to the PH store I would have to leave the Family Sharing group I host and cancel my active subscriptions, which I can't do for this assessment.
- An App Store build is encrypted and runs on real devices only, so the iOS Simulator is not an option either.

**What this means**

- The iOS locators are **a guess**. They assume the iOS app uses the same test tags as the Android app (`btn_log_in`, `login_input_password`, …), exposed as accessibility identifiers. Where that turns out to be wrong, the fix is an `ios:` override in the page object, for example `byId('btn_log_in', { ios: '~loginButton' })`. Specs and test data do not change.
- The device helpers (airplane mode, rotation, keyboard type, logcat) use `adb`, so those tests are Android-only for now.

**How to unblock**

With an iOS build from BillEase I can check the locators and run the suite:

- An `.ipa` (development or ad-hoc) runs on real iPhones on BrowserStack, so no local device or App Store region is needed. See [`docs/ci-browserstack-proposal.md`](docs/ci-browserstack-proposal.md).
- A simulator `.app` build would also let the suite run locally on the iOS Simulator.

Running locally on a real iPhone also needs WebDriverAgent signed with an Apple developer team. A free personal team works, but its profiles last 7 days.

## Automation coverage

**Approach:** automate every runnable case where an automated check is reliable and repeatable, at all priorities, not only P1. Priority decides what runs first (`@smoke`) and what blocks a release, not whether a case is automated. The validation, negative and navigation cases these flows consist of are cheap to automate and are where regressions happen.

| Bucket | Cases | How |
|---|---|---|
| Automated (Appium) | 46 of 79 cases (84 tests once data-driven cases expand) | `test/specs/` |
| Manual by choice | 12 | Reliability or side effects, see below |
| Not run | 3 | Lockout ×2 (needs own account), certificate pinning (no interception of production traffic) |
| Blocked | 18 | Need a test account or OTP, or would break the brief's rules |

**Kept manual on purpose**

| Case | Why |
|---|---|
| TC-LOGIN-017 Help | Every run would open a real support chat on production |
| TC-SU-009 Privacy/T&C links | Inline text links have no accessibility node; coordinate taps break across devices and font sizes |
| TC-SEC-006/007 password copy | The copy/paste toolbar is drawn by the OS outside the app's UI tree |
| TC-SEC-008 Recents thumbnail, TC-SEC-009 screenshots | Launcher UI / visual judgement |
| TC-SEC-010…013 manifest checks | One-off read of the release APK manifest; they only change with a new build |
| TC-X-005 error wording | A cross-screen consistency judgement; each message is still asserted in its own flow's tests |

**Blocked (would automate with a test build):** successful login, OTP flows, single-device / new-device login, completing sign-up, lockout, session timeout. These need test accounts and a fixed OTP, which the brief rules out on production.

## TODO

**iOS**

- [ ] Get an iOS build from BillEase: an `.ipa` for BrowserStack, or a simulator `.app`. The App Store build is out of reach (PH store only; see [iOS status](#ios-status)).
- [ ] Check every screen in Appium Inspector and add `ios:` locator overrides where the IDs differ from Android.
- [ ] Run the suite on iOS and record the results in `docs/test-cases.md`.

**CI and cloud devices** (plan: [`docs/ci-browserstack-proposal.md`](docs/ci-browserstack-proposal.md))

- [ ] Confirm BrowserStack free-plan limits. The ~100 minutes / 1 parallel figures in the proposal are not verified.
- [ ] Get BillEase's OK to upload the app to BrowserStack.
- [ ] Get installable builds from BillEase: a single `.apk`/`.aab` for Android and a development/ad-hoc `.ipa` for iOS. The Play Store split `.apks` and the App Store build cannot be uploaded.
- [ ] Make the `mobile: shell` tests (offline, rotation, keyboard type, logcat) cloud-ready. Either tag them `@local` and skip them on BrowserStack, or use BrowserStack's network profiles and device logs instead.
- [ ] Add `config/wdio.browserstack.conf.js` and `npm run test:bs`.
- [ ] Add the GitHub Actions workflow (manual trigger, job summary, artifacts).
- [ ] Add the Slack notification once the channel is chosen. The channel is a placeholder for now.

## With a test build I would add

- A staging build with test accounts and a fixed OTP, to automate the happy paths (login, reset, sign-up up to KYC).
- CI: GitHub Actions on an Android emulator for PRs, plus BrowserStack/real-device runs for releases.
- Unique test tags on every control (e.g. separate tags for the consent checkbox, and the account-recovery buttons named after their own screen).
