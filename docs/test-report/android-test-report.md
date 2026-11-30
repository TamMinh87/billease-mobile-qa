# BillEase Android: Test Execution Report

| | |
|---|---|
| App | BillEase 4.72.1 (`ph.billeasev2.mobile`) |
| Device | Pixel 7 QA emulator, Android 16, Google Play image |
| Automation | Appium 4 (UiAutomator2) + WebdriverIO 9 + Mocha, JavaScript, Page Object Model |
| Automated run | 2026-11-30T13:36:03.950Z → 2026-11-30T16:08:26.437Z (UTC) |
| Test case catalogue | [`../test-cases.md`](../test-cases.md) |
| Bug report | [`../bug-report.md`](../bug-report.md) |
| Rules followed | No real account, no completed sign-up, no real personal data or credentials. Server submissions use `example.com` only; valid-format mobile numbers are never submitted. |

## Summary

| | Tests | Pass | Fail | Notes |
|---|---|---|---|---|
| Automated (Appium) | 57 | 54 | 3 | 3 of 3 failures reproduce known bugs; 378.4s of test time |
| Manual | 12 | 8 | 2 | 2 observation(s) |
| Not run | 3 | | | reasons below |
| Blocked | 18 | | | need a test account or would break the brief's rules |

Every executed case has evidence: a screenshot taken at the **end** of each automated test (pass or fail), and screenshots or tool output for manual cases. Failing tests assert the *expected* behaviour, so their screenshot shows the defect.

## Automated results

### login.spec.js: 13/14 passed

| # | Test | Result | Time | Evidence |
|---|---|---|---|---|
| 1 | TC-LOGIN-001 shows Login screen with all elements | Pass | 0.3s | [screenshot](evidence/automated/android-tc-login-001-shows-login-screen-with-all-elements.png) |
| 2 | TC-LOGIN-002 requires mobile/email when both fields are empty | Pass | 7.8s | [screenshot](evidence/automated/android-tc-login-002-requires-mobile-email-when-both-fields-are-empty.png) |
| 3 | TC-LOGIN-003 requires password when only identifier is filled | Pass | 7.6s | [screenshot](evidence/automated/android-tc-login-003-requires-password-when-only-identifier-is-filled.png) |
| 4 | TC-LOGIN-006 shows a generic error for unregistered credentials | Pass | 8.8s | [screenshot](evidence/automated/android-tc-login-006-shows-a-generic-error-for-unregistered-credentials.png) |
| 5 | TC-LOGIN-004 rejects invalid identifier "abc" (plain text) | Pass | 7.4s | [screenshot](evidence/automated/android-tc-login-004-rejects-invalid-identifier-abc-plain-text.png) |
| 6 | TC-LOGIN-004 rejects invalid identifier "a@b" (email without TLD) | Pass | 7.2s | [screenshot](evidence/automated/android-tc-login-004-rejects-invalid-identifier-a-b-email-without-tld.png) |
| 7 | TC-LOGIN-004 rejects invalid identifier "a@b.c" (single-char TLD) | Pass | 6.9s | [screenshot](evidence/automated/android-tc-login-004-rejects-invalid-identifier-a-b-c-single-char-tld.png) |
| 8 | TC-LOGIN-004 rejects invalid identifier "0912345678" (09 prefix, 10 digits (too short)) | Pass | 7.2s | [screenshot](evidence/automated/android-tc-login-004-rejects-invalid-identifier-0912345678-09-prefix-10-digits-too-short.png) |
| 9 | TC-LOGIN-004 rejects invalid identifier "091234567890" (09 prefix, 12 digits (too long)) | Pass | 7.4s | [screenshot](evidence/automated/android-tc-login-004-rejects-invalid-identifier-091234567890-09-prefix-12-digits-too-long.png) |
| 10 | TC-LOGIN-004 rejects invalid identifier "9123456789" (missing leading 0) | Pass | 7.2s | [screenshot](evidence/automated/android-tc-login-004-rejects-invalid-identifier-9123456789-missing-leading-0.png) |
| 11 | TC-LOGIN-004 rejects invalid identifier "08123456789" (not a 09 mobile prefix) | Pass | 7.8s | [screenshot](evidence/automated/android-tc-login-004-rejects-invalid-identifier-08123456789-not-a-09-mobile-prefix.png) |
| 12 | TC-LOGIN-005 masks the password by default and toggles visibility | Pass | 4.3s | [screenshot](evidence/automated/android-tc-login-005-masks-the-password-by-default-and-toggles-visibility.png) |
| 13 | TC-LOGIN-012 tells the user when there is no internet connection | **Fail** ([BUG-003](../bug-report.md)) | 23.7s | [offline-after-tapping-log-in](evidence/automated/step-1796054282557-offline-after-tapping-log-in.png) · [end of test](evidence/automated/android-tc-login-012-tells-the-user-when-there-is-no-internet-connection.png) |
| 14 | TC-LOGIN-007 Forgot password link opens Forgot password with identifier carried over | Pass | 3.9s | [screenshot](evidence/automated/android-tc-login-007-forgot-password-link-opens-forgot-password-with-identifier-carried-ov.png) |

### signUp.spec.js: 11/12 passed

| # | Test | Result | Time | Evidence |
|---|---|---|---|---|
| 1 | TC-SU-001 shows Sign Up screen with all elements | Pass | 0.3s | [screenshot](evidence/automated/android-tc-su-001-shows-sign-up-screen-with-all-elements.png) |
| 2 | TC-SU-002 shows all required-field errors when submitted empty | Pass | 6.9s | [screenshot](evidence/automated/android-tc-su-002-shows-all-required-field-errors-when-submitted-empty.png) |
| 3 | TC-SU-006 requires consent even when the other fields are filled | Pass | 7.0s | [screenshot](evidence/automated/android-tc-su-006-requires-consent-even-when-the-other-fields-are-filled.png) |
| 4 | TC-SU-003 rejects invalid mobile and email formats | Pass | 8.0s | [screenshot](evidence/automated/android-tc-su-003-rejects-invalid-mobile-and-email-formats.png) |
| 5 | TC-SU-004 rejects invalid mobile "0912345678" | Pass | 7.4s | [screenshot](evidence/automated/android-tc-su-004-rejects-invalid-mobile-0912345678.png) |
| 6 | TC-SU-004 rejects invalid mobile "091234567890" | Pass | 6.5s | [screenshot](evidence/automated/android-tc-su-004-rejects-invalid-mobile-091234567890.png) |
| 7 | TC-SU-004 rejects invalid mobile "08123456789" | Pass | 6.8s | [screenshot](evidence/automated/android-tc-su-004-rejects-invalid-mobile-08123456789.png) |
| 8 | TC-SU-005 rejects invalid email "a@b" | Pass | 7.7s | [screenshot](evidence/automated/android-tc-su-005-rejects-invalid-email-a-b.png) |
| 9 | TC-SU-005 rejects invalid email "qa@" | Pass | 7.5s | [screenshot](evidence/automated/android-tc-su-005-rejects-invalid-email-qa.png) |
| 10 | TC-SU-005 rejects invalid email "@example.com" | Pass | 7.6s | [screenshot](evidence/automated/android-tc-su-005-rejects-invalid-email-example-com.png) |
| 11 | TC-SU-005 rejects invalid email "qa example@example.com" | Pass | 6.4s | [screenshot](evidence/automated/android-tc-su-005-rejects-invalid-email-qa-example-example-com.png) |
| 12 | TC-SU-007 consent checkbox exposes its checked state to accessibility | **Fail** ([BUG-004](../bug-report.md)) | 0.3s | [screenshot](evidence/automated/android-tc-su-007-consent-checkbox-exposes-its-checked-state-to-accessibility.png) |

### security.spec.js: 7/7 passed

| # | Test | Result | Time | Evidence |
|---|---|---|---|---|
| 1 | TC-SEC-001 password field is a secure text input | Pass | 0.0s | [screenshot](evidence/automated/android-tc-sec-001-password-field-is-a-secure-text-input.png) |
| 2 | TC-SEC-004 does not write the email or password to logcat | Pass | 8.5s | [screenshot](evidence/automated/android-tc-sec-004-does-not-write-the-email-or-password-to-logcat.png) |
| 3 | TC-SEC-002 rejects SQL injection string "' OR '1'='1" on the device and stays stable | Pass | 7.5s | [screenshot](evidence/automated/android-tc-sec-002-rejects-sql-injection-string-or-1-1-on-the-device-and-stays-stable.png) |
| 4 | TC-SEC-002 rejects SQL comment string "admin'--" on the device and stays stable | Pass | 7.4s | [screenshot](evidence/automated/android-tc-sec-002-rejects-sql-comment-string-admin-on-the-device-and-stays-stable.png) |
| 5 | TC-SEC-002 rejects XSS string "&lt;script&gt;alert(1)&lt;/script&gt;" on the device and stays stable | Pass | 7.6s | [screenshot](evidence/automated/android-tc-sec-002-rejects-xss-string-script-alert-1-script-on-the-device-and-stays-stable.png) |
| 6 | TC-SEC-002 rejects template injection string "${7*7}" on the device and stays stable | Pass | 7.2s | [screenshot](evidence/automated/android-tc-sec-002-rejects-template-injection-string-7-7-on-the-device-and-stays-stable.png) |
| 7 | TC-SEC-002 rejects path traversal string "../../etc/passwd" on the device and stays stable | Pass | 6.9s | [screenshot](evidence/automated/android-tc-sec-002-rejects-path-traversal-string-etc-passwd-on-the-device-and-stays-stable.png) |

### forgotPassword.spec.js: 15/16 passed

| # | Test | Result | Time | Evidence |
|---|---|---|---|---|
| 1 | TC-FP-001 shows Forgot password screen with input and Reset button | Pass | 0.1s | [screenshot](evidence/automated/android-tc-fp-001-shows-forgot-password-screen-with-input-and-reset-button.png) |
| 2 | TC-FP-003 does not leave the screen when Reset is tapped with an empty field | Pass | 2.7s | [screenshot](evidence/automated/android-tc-fp-003-does-not-leave-the-screen-when-reset-is-tapped-with-an-empty-field.png) |
| 3 | TC-FP-002 shows a validation error when the field is cleared | Pass | 32.0s | [screenshot](evidence/automated/android-tc-fp-002-shows-a-validation-error-when-the-field-is-cleared.png) |
| 4 | TC-FP-004 rejects invalid identifier "abc" (plain text) | Pass | 3.1s | [screenshot](evidence/automated/android-tc-fp-004-rejects-invalid-identifier-abc-plain-text.png) |
| 5 | TC-FP-004 rejects invalid identifier "a@b" (email without TLD) | Pass | 3.0s | [screenshot](evidence/automated/android-tc-fp-004-rejects-invalid-identifier-a-b-email-without-tld.png) |
| 6 | TC-FP-004 rejects invalid identifier "a@b.c" (single-char TLD) | Pass | 2.9s | [screenshot](evidence/automated/android-tc-fp-004-rejects-invalid-identifier-a-b-c-single-char-tld.png) |
| 7 | TC-FP-004 rejects invalid identifier "0912345678" (09 prefix, 10 digits (too short)) | Pass | 2.8s | [screenshot](evidence/automated/android-tc-fp-004-rejects-invalid-identifier-0912345678-09-prefix-10-digits-too-short.png) |
| 8 | TC-FP-004 rejects invalid identifier "091234567890" (09 prefix, 12 digits (too long)) | Pass | 2.9s | [screenshot](evidence/automated/android-tc-fp-004-rejects-invalid-identifier-091234567890-09-prefix-12-digits-too-long.png) |
| 9 | TC-FP-004 rejects invalid identifier "9123456789" (missing leading 0) | Pass | 2.9s | [screenshot](evidence/automated/android-tc-fp-004-rejects-invalid-identifier-9123456789-missing-leading-0.png) |
| 10 | TC-FP-004 rejects invalid identifier "08123456789" (not a 09 mobile prefix) | Pass | 2.9s | [screenshot](evidence/automated/android-tc-fp-004-rejects-invalid-identifier-08123456789-not-a-09-mobile-prefix.png) |
| 11 | TC-FP-005 accepts valid format "09123456789" (local 09XXXXXXXXX) without error | Pass | 4.1s | [screenshot](evidence/automated/android-tc-fp-005-accepts-valid-format-09123456789-local-09xxxxxxxxx-without-error.png) |
| 12 | TC-FP-005 accepts valid format "+639123456789" (E.164 +63) without error | Pass | 4.1s | [screenshot](evidence/automated/android-tc-fp-005-accepts-valid-format-639123456789-e-164-63-without-error.png) |
| 13 | TC-FP-005 accepts valid format "639123456789" (63 without plus) without error | Pass | 4.2s | [screenshot](evidence/automated/android-tc-fp-005-accepts-valid-format-639123456789-63-without-plus-without-error.png) |
| 14 | TC-FP-005 accepts valid format "qa.candidate@example.com" (email) without error | Pass | 4.2s | [screenshot](evidence/automated/android-tc-fp-005-accepts-valid-format-qa-candidate-example-com-email-without-error.png) |
| 15 | TC-FP-006 unregistered email leads to Account recovery, Cancel returns to landing | Pass | 4.9s | [screenshot](evidence/automated/android-tc-fp-006-unregistered-email-leads-to-account-recovery-cancel-returns-to-landing.png) |
| 16 | TC-FP-008 tells the user when there is no internet connection | **Fail** ([BUG-003](../bug-report.md)) | 20.5s | [offline-after-tapping-reset](evidence/automated/step-1796054625641-offline-after-tapping-reset.png) · [end of test](evidence/automated/android-tc-fp-008-tells-the-user-when-there-is-no-internet-connection.png) |

### onboarding.spec.js: 1/1 passed

| # | Test | Result | Time | Evidence |
|---|---|---|---|---|
| 1 | TC-X-002 "Get started" leads to the landing screen with Log in and Sign up | Pass | 5.9s | [screenshot](evidence/automated/android-tc-x-002-get-started-leads-to-the-landing-screen-with-log-in-and-sign-up.png) |

### emailVariants.spec.js: 7/7 passed

| # | Test | Result | Time | Evidence |
|---|---|---|---|---|
| 1 | TC-EM-001 accepts plus-alias "bq7x3k+1@gmail.com" | Pass | 4.0s | [screenshot](evidence/automated/android-tc-em-001-accepts-plus-alias-bq7x3k-1-gmail-com.png) |
| 2 | TC-EM-001 accepts plus-alias with dot "bq7x3k+tag.2@gmail.com" | Pass | 5.7s | [screenshot](evidence/automated/android-tc-em-001-accepts-plus-alias-with-dot-bq7x3k-tag-2-gmail-com.png) |
| 3 | TC-EM-001 accepts dotted Gmail alias "b.q.7.x.3.k@gmail.com" | Pass | 5.4s | [screenshot](evidence/automated/android-tc-em-001-accepts-dotted-gmail-alias-b-q-7-x-3-k-gmail-com.png) |
| 4 | TC-EM-001 accepts upper case "BQ7X3K@GMAIL.COM" | Pass | 5.6s | [screenshot](evidence/automated/android-tc-em-001-accepts-upper-case-bq7x3k-gmail-com.png) |
| 5 | TC-EM-007 gives the generic error for plus-alias "billease.qa.candidate+1@example.com" | Pass | 9.8s | [screenshot](evidence/automated/android-tc-em-007-gives-the-generic-error-for-plus-alias-billease-qa-candidate-1-example-c.png) |
| 6 | TC-EM-007 gives the generic error for second plus-alias "billease.qa.candidate+2@example.com" | Pass | 10.1s | [screenshot](evidence/automated/android-tc-em-007-gives-the-generic-error-for-second-plus-alias-billease-qa-candidate-2-ex.png) |
| 7 | TC-EM-007 gives the generic error for upper case "BILLEASE.QA.CANDIDATE@EXAMPLE.COM" | Pass | 9.3s | [screenshot](evidence/automated/android-tc-em-007-gives-the-generic-error-for-upper-case-billease-qa-candidate-example-com.png) |

## Failed tests

| Test | Bug | Assertion |
|---|---|---|
| TC-LOGIN-012 tells the user when there is no internet connection | BUG-003 | `expect(received).toBe(expected) // Object.is equality  Expected: true` |
| TC-SU-007 consent checkbox exposes its checked state to accessibility | BUG-004 | `expect(received).toBe(expected) // Object.is equality  Expected: "true"` |
| TC-FP-008 tells the user when there is no internet connection | BUG-003 | `expect(received).toBe(expected) // Object.is equality  Expected: true` |

<details><summary>Failure screenshots</summary>

**TC-LOGIN-012 tells the user when there is no internet connection**<br><img src="evidence/automated/step-1796054282557-offline-after-tapping-log-in.png" width="260">
**TC-SU-007 consent checkbox exposes its checked state to accessibility**<br><img src="evidence/automated/android-tc-su-007-consent-checkbox-exposes-its-checked-state-to-accessibility.png" width="260">
**TC-FP-008 tells the user when there is no internet connection**<br><img src="evidence/automated/step-1796054625641-offline-after-tapping-reset.png" width="260">

</details>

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
