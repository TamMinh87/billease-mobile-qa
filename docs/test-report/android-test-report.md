# BillEase Android: Test Execution Report

| | |
|---|---|
| App | BillEase 4.72.1 (`ph.billeasev2.mobile`) |
| Device | Pixel 7 QA emulator, Android 16, Google Play image |
| Automation | Appium 4 (UiAutomator2) + WebdriverIO 9 + Mocha, JavaScript, Page Object Model |
| Automated run | 2026-11-30T13:36:03.950Z → 2026-11-30T15:43:05.321Z (UTC) |
| Test case catalogue | [`../test-cases.md`](../test-cases.md) |
| Bug report | [`../bug-report.md`](../bug-report.md) |
| Rules followed | No real account, no completed sign-up, no real personal data or credentials. Server submissions use `example.com` only; valid-format mobile numbers are never submitted. |

## Summary

| | Tests | Pass | Fail | Notes |
|---|---|---|---|---|
| Automated (Appium) | 11 | 11 | 0 | 0 of 0 failures reproduce known bugs; 50.2s of test time |
| Manual | 12 | 8 | 2 | 2 observation(s) |
| Not run | 3 | | | reasons below |
| Blocked | 18 | | | need a test account or would break the brief's rules |

Every executed case has evidence: a screenshot taken at the **end** of each automated test (pass or fail), and screenshots or tool output for manual cases. Failing tests assert the *expected* behaviour, so their screenshot shows the defect.

## Automated results

### login.spec.js: 4/4 passed

| # | Test | Result | Time | Evidence |
|---|---|---|---|---|
| 1 | TC-LOGIN-001 shows Login screen with all elements | Pass | 0.3s | [screenshot](evidence/automated/android-tc-login-001-shows-login-screen-with-all-elements.png) |
| 2 | TC-LOGIN-002 requires mobile/email when both fields are empty | Pass | 7.8s | [screenshot](evidence/automated/android-tc-login-002-requires-mobile-email-when-both-fields-are-empty.png) |
| 3 | TC-LOGIN-003 requires password when only identifier is filled | Pass | 7.6s | [screenshot](evidence/automated/android-tc-login-003-requires-password-when-only-identifier-is-filled.png) |
| 4 | TC-LOGIN-006 shows a generic error for unregistered credentials | Pass | 8.8s | [screenshot](evidence/automated/android-tc-login-006-shows-a-generic-error-for-unregistered-credentials.png) |

### signUp.spec.js: 3/3 passed

| # | Test | Result | Time | Evidence |
|---|---|---|---|---|
| 1 | TC-SU-001 shows Sign Up screen with all elements | Pass | 0.3s | [screenshot](evidence/automated/android-tc-su-001-shows-sign-up-screen-with-all-elements.png) |
| 2 | TC-SU-002 shows all required-field errors when submitted empty | Pass | 6.9s | [screenshot](evidence/automated/android-tc-su-002-shows-all-required-field-errors-when-submitted-empty.png) |
| 3 | TC-SU-006 requires consent even when the other fields are filled | Pass | 7.0s | [screenshot](evidence/automated/android-tc-su-006-requires-consent-even-when-the-other-fields-are-filled.png) |

### security.spec.js: 2/2 passed

| # | Test | Result | Time | Evidence |
|---|---|---|---|---|
| 1 | TC-SEC-001 password field is a secure text input | Pass | 0.0s | [screenshot](evidence/automated/android-tc-sec-001-password-field-is-a-secure-text-input.png) |
| 2 | TC-SEC-004 does not write the email or password to logcat | Pass | 8.5s | [screenshot](evidence/automated/android-tc-sec-004-does-not-write-the-email-or-password-to-logcat.png) |

### forgotPassword.spec.js: 2/2 passed

| # | Test | Result | Time | Evidence |
|---|---|---|---|---|
| 1 | TC-FP-001 shows Forgot password screen with input and Reset button | Pass | 0.1s | [screenshot](evidence/automated/android-tc-fp-001-shows-forgot-password-screen-with-input-and-reset-button.png) |
| 2 | TC-FP-003 does not leave the screen when Reset is tapped with an empty field | Pass | 2.7s | [screenshot](evidence/automated/android-tc-fp-003-does-not-leave-the-screen-when-reset-is-tapped-with-an-empty-field.png) |

## Manual checks

| ID | Check | Result | Notes | Evidence | Why not automated |
|---|---|---|---|---|---|
| TC-LOGIN-017 | Help link opens support | Pass | In-app chat opens and asks for consent + name. Nothing was entered. | [view](evidence/manual/TC-LOGIN-017-help-chat.png) | Each run would open a real support chat on production. |
| TC-SU-009 | Privacy Policy / T&C links | Pass | Both links open the right document. | [1](evidence/manual/TC-SU-009-privacy-policy.png) · [2](evidence/manual/TC-SU-009-terms-and-conditions.png) | Links are inline spans with no accessibility node; tapping them needs coordinates, which break with font size and screen width. |
| TC-SEC-006 | Masked password cannot be copied | Pass | Long-press offers only Paste / Read aloud; Read aloud gets asterisks. | [view](evidence/manual/TC-SEC-006-masked-password-no-copy.png) | The text-selection toolbar is drawn by the OS outside the app's UI tree. |
| TC-SEC-007 | Revealed password cannot be copied | **Fail** (BUG-008) | Cut/Copy offered; password copied and pasted into Mobile/Email; Read aloud shows it. | [1](evidence/manual/TC-SEC-007-1-copy-menu-on-revealed-password.png) · [2](evidence/manual/TC-SEC-007-2-password-pasted-into-email-field.png) · [3](evidence/manual/TC-SEC-007-3-read-aloud-shows-password.png) | OS text-selection toolbar; see TC-SEC-006. |
| TC-SEC-008 | App switcher thumbnail hides content | Pass | Thumbnail blanked with email filled and password revealed. | [view](evidence/manual/TC-SEC-008-recents-thumbnail-blanked.png) | The Recents screen belongs to the launcher and needs a visual check. |
| TC-SEC-009 | Screenshots on credential screens | Observation (OBS-001) | Screenshots are allowed: the revealed password in TC-SEC-007-1 was captured with a normal screenshot. | [view](evidence/manual/TC-SEC-007-1-copy-menu-on-revealed-password.png) | Product/security decision; the evidence is the screenshot itself. |
| TC-SEC-010 | No cleartext HTTP | Pass |  | [view](evidence/manual/TC-SEC-010-013-manifest-check.txt) | One-off manifest read of the release APK (aapt) |
| TC-SEC-011 | Backup disabled | Pass |  | [view](evidence/manual/TC-SEC-010-013-manifest-check.txt) | One-off manifest read of the release APK (aapt) |
| TC-SEC-012 | Release build not debuggable | Pass |  | [view](evidence/manual/TC-SEC-010-013-manifest-check.txt) | One-off manifest read of the release APK (aapt) |
| TC-SEC-013 | No test/debug entry points in release | Observation (OBS-002) |  | [view](evidence/manual/TC-SEC-010-013-manifest-check.txt) | One-off manifest read of the release APK (aapt) |
| TC-X-005 | Consistent error wording across flows | **Fail** (BUG-006) | Three different messages for the same empty field. | [1](evidence/manual/TC-X-005-1-login-empty-error.png) · [2](evidence/manual/TC-X-005-2-forgot-password-empty-error.png) · [3](evidence/manual/TC-X-005-3-signup-empty-errors.png) | A copy/consistency judgement across screens; each message is asserted in its own automated test. |
| TC-EM-001/002 (Sign Up) | Email variants on the Sign Up field | Pass | Same validator as Login/Forgot Password, including the BUG-007 cases. Probed with an invalid mobile and consent unticked, so no registration could start. | [view](evidence/manual/TC-EM-001-002-signup-email-format-probe.txt) | The automated email-variant tests use the Forgot Password field (same validator, no risk of submitting a sign-up). |

## Not run

| ID | Case | Reason |
|---|---|---|
| TC-LOGIN-016 | Lockout / rate limiting | Needs own test account; repeated failed logins against production could lock out a real user. |
| TC-SEC-014 | Lockout after repeated failures | Same as TC-LOGIN-016. |
| TC-SEC-016 | Certificate pinning | Intercepting production traffic is out of scope for this exercise. |

## Blocked (no evidence by design)

| ID | Case | Reason |
|---|---|---|
| TC-LOGIN-013 | Successful login (email) | No test account; real credentials are forbidden. |
| TC-LOGIN-014 | Successful login (mobile) | No test account. |
| TC-LOGIN-015 | Get one time code | Would send an OTP. |
| TC-LOGIN-020 | Session persists after restart | No test account. |
| TC-FP-009 | Registered email: reset sent | No test account. |
| TC-FP-010 | Registered mobile: OTP | Would send an OTP to a real number. |
| TC-FP-011 | New password rules | Needs the OTP step. |
| TC-FP-012 | Old password rejected after reset | Needs the OTP step. |
| TC-SU-011 | Valid data: OTP step | Would send an OTP / start a real sign-up (forbidden). |
| TC-SU-012 | Already-registered mobile/email | Needs real data. |
| TC-SU-013 | Offline submit with valid data | Valid data could be submitted once the network is back. |
| TC-EM-006 | Sign-up with plus-alias / disposable email | Needs a completed sign-up (forbidden). |
| TC-EM-008 | Login with alias of a registered account | No test account. |
| TC-SEC-015 | Session timeout / token invalidation | No test account. |
| TC-LOGIN-021 | Login on a second device ends the first session | No test account; needs two devices. Single-device rule to confirm with the team. |
| TC-LOGIN-022 | New device needs extra verification | No test account; needs the OTP. |
| TC-LOGIN-023 | Reinstall on the same device | No test account. |
| TC-SEC-017 | Old session token rejected after login on another device | No test account; needs two devices. |

## How to reproduce

```bash
npm run app:install:android
npm run test:android:evidence   # EVIDENCE=true run + rebuilds this report
```

_Generated by `scripts/build-test-report.js`._
