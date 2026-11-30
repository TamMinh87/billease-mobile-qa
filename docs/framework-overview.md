# Framework overview

_About 2 minutes to read._

## Project structure

```
test/specs/*.spec.js   what to check     (Mocha `it` blocks)
src/data/testData.js   which inputs      (one row = one test)
src/pages/*.js         how to do it      (one Page Object per screen)
src/helpers/           device tricks     (offline, rotation, keyboard, screenshots)
config/                where to run      (Android / iOS capabilities, reporters)
```

Appium 4 drives the app; WebdriverIO 9 + Mocha run the tests. Page objects locate elements with `byId('btn_log_in')`, which becomes a UiSelector on Android and an accessibility id on iOS.

**Platforms**

- **Android:** locators were taken from the real app (v4.72.1) and the suite runs on Android.
- **iOS:** locators are **a guess**. They assume the iOS app uses the same IDs as Android, as accessibility identifiers. The suite has not been run on iOS.

**Why iOS was not run:** BillEase is only in the Philippine App Store. My iPhone's Apple ID is in another region. Switching it to PH would mean leaving the Family Sharing group I host and cancelling active subscriptions. App Store builds also can't run on the iOS Simulator. With an iOS build from BillEase (an `.ipa` for BrowserStack real devices, or a Simulator `.app`), I can check the locators and run the suite.

Every test starts clean (`freshStart()`: stop app, clear data, launch), so tests can run alone or in any order.

## Data-driven tests

Repeating cases are rows in `testData.js`, and one `it` loops over them:

```js
for (const row of loginValidation) {
  it(`${row.id} ${row.title}`, async () => { /* type, submit, check row.error */ });
}
```

**To add a case, add a row.** No new code. Tests with unique steps (offline, rotation, backgrounding) stay as their own `it`.

| Spec | Test methods | Data rows | Tests at runtime |
|---|---|---|---|
| onboarding | 2 | 0 | 2 |
| login | 12 | 9 | 20 |
| forgotPassword | 8 | 11 | 18 |
| signUp | 5 | 10 | 14 |
| emailVariants | 2 | 22 | 22 |
| security | 3 | 6 | 8 |
| **Total** | **32** | **58** | **84** |

## What the tests cover

| Area | Checks |
|---|---|
| Login | screen elements, empty/invalid input, password mask toggle, wrong-credential error, links, offline, backgrounding, rotation |
| Forgot Password | identifier carried over, format rules, reset request for a fake address, offline, recovery form |
| Sign Up | required fields, mobile/email format, consent, keyboard types (never submitted with valid data) |
| Email formats | aliases, disposable domains, RFC edge cases (format only); example.com variants on Login |
| Security | password masking, injection strings, very long input, no credentials in logcat |

Test IDs (`TC-LOGIN-004`, …) match [`test-cases.md`](test-cases.md). A title ending in `[BUG-nnn]` asserts the **correct** behaviour, so it fails until that bug in [`bug-report.md`](bug-report.md) is fixed. `@smoke` marks the quick subset; `@backend` marks tests that call the server.

## Safety

Only fake `example.com` emails reach the server. Real mailbox domains and valid PH mobile numbers are typed for format checks only. `SignUpPage.submit()` refuses a valid mobile together with ticked consent, so a sign-up can never complete.

## Running and reporting

```bash
npm run test:android            # all tests
```

```bash
npm run test:android:smoke      # @smoke only
```

```bash
npm run test:android:evidence   # screenshot per test + docs/test-report/android-test-report.md
```

Setup steps are in the [README](../README.md); cloud and CI plans are in [`ci-browserstack-proposal.md`](ci-browserstack-proposal.md).
