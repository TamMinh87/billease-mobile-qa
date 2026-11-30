# BillEase Mobile: Bug Report

App **4.72.1 (1164305)** · Android 16, Pixel 9 Pro XL emulator · tested 2026-11-27.
iOS has not been tested yet, so the iOS column reads "Not verified" rather than "Not affected".

> **Status: to be confirmed with the team.** These are findings from black-box testing of the production app, without access to the product specs, designs or developers. Each bug and observation should be reviewed with the product, design and dev team to confirm whether it is a bug or intended behaviour before it is prioritised. Severity and priority are my proposals.

| ID | Title | Feature | Severity | Priority | Android | iOS | Status |
|---|---|---|---|---|---|---|---|
| BUG-001 | "This field is required" under Password stays after the user types a password | Login | Low | P3 | Affected | Not verified | To confirm |
| BUG-002 | Empty Login submit flags only Mobile/Email, not Password | Login | Low | P4 | Affected | Not verified | To confirm |
| BUG-003 | No feedback when Login / Reset is tapped while offline | Login, Forgot Password | Medium | P2 | Affected | Not verified | To confirm |
| BUG-004 | Consent checkbox does not expose its checked state to accessibility | Sign Up | Medium | P2 | Affected | Not verified | To confirm |
| BUG-005 | Account recovery: entered email not carried over; reused test tags | Forgot Password | Low | P4 | Affected | Not verified | To confirm |
| BUG-006 | Different error wording for the same empty mobile/email field | All three | Low | P4 | Affected | Not verified | To confirm |
| BUG-007 | Email validator accepts malformed addresses | All three | Low | P3 | Affected | Not verified | To confirm |
| BUG-008 | Revealed password can be copied to the clipboard | Login | Low | P3 | Affected | Not verified | To confirm |

---

### BUG-001: Stale "This field is required" under Password

- **Severity / Priority:** Low / P3
- **Platform:** Android (iOS not verified)
- **Preconditions:** Fresh start → Get started → Log in
- **Steps**
  1. Enter `test.qa@example.com` in Mobile/Email.
  2. Leave Password empty and tap **Log in**.
  3. "This field is required" appears under Password (correct).
  4. Type any password, e.g. `WrongPass123`.
- **Expected:** The error clears as soon as the field has a value (as Forgot Password does with live validation).
- **Actual:** The red border and "This field is required" stay visible while the field has 12 characters. They clear only on the next submit.
- **Evidence:** `evidence/android/05-login-stale-required-error.png`
- **Automated:** `TC-LOGIN-010` (fails until fixed)

### BUG-002: Empty Login submit flags only the first field

- **Severity / Priority:** Low / P4 (UX consistency)
- **Platform:** Android
- **Steps:** Log in screen → leave both fields empty → **Log in**.
- **Expected:** Both fields are flagged, as on Sign Up (TC-SU-002 shows all three errors at once).
- **Actual:** Only Mobile/Email shows "This field is required". The Password error appears only after Mobile/Email is fixed and the form is submitted again, so the user needs extra round trips.
- **Evidence:** `evidence/android/04-login-empty-submit-only-first-error.png`

### BUG-003: Silent failure when offline

- **Severity / Priority:** Medium / P2
- **Platform:** Android
- **Steps**
  1. Turn on airplane mode.
  2. Log in screen → `billease.qa.candidate@example.com` / `NotARealPass2026` → **Log in**.
  3. Separately: Forgot password → **Reset** with the same email.
- **Expected:** A clear "No internet connection" message with a retry option.
- **Actual:** Nothing happens: no message, no spinner, no error dialog (screens captured at 1s, 2s, 3s and 6s). The user can't tell whether the tap registered.
- **Evidence:** `evidence/android/13-login-offline-no-feedback.png`, `evidence/android/14-forgot-offline-no-feedback.png`
- **Note:** A `mainErrorDialogComposeView` host exists in the layout but shows nothing in this case.

### BUG-004: Consent checkbox not announced as checked/unchecked

- **Severity / Priority:** Medium / P2 (accessibility on a legal consent control)
- **Platform:** Android
- **Steps**
  1. Sign Up screen → tick the consent checkbox (it turns red with a tick).
  2. Inspect the node with the accessibility tree / UI Automator (or turn on TalkBack).
- **Expected:** The node is `checkable=true`, `checked=true`, and TalkBack says "checked".
- **Actual:** Two nested `android.view.View` nodes both tagged `checkBox`, each with `checkable="false" checked="false"` while the box is visibly ticked. Screen-reader users can't tell whether they have consented. Automation can't assert the state either.
- **Evidence:** `evidence/android/12-signup-invalid-checkbox-checked.png`, `evidence/android/12-signup-checkbox-node.xml`
- **Automated:** `TC-SU-007` (fails until fixed)
- **Suggested fix:** Use `Modifier.toggleable(role = Role.Checkbox)` or a Material `Checkbox` with semantics, and make the test tag unique.

### BUG-005: Account recovery flow, UX and testability

- **Severity / Priority:** Low / P4
- **Platform:** Android
- **Steps:** Forgot password → `billease.qa.candidate@example.com` → **Reset** → **CONTINUE**.
- **Observations**
  1. The "Your account information" form leaves **Email** empty even though the user just typed it (expected: prefilled).
  2. The intro screen's buttons use test tags `ComposeHost_WelcomeScreen_userEmail_btn_continue/cancel`. These look copied from another screen, which makes test reports and locators misleading.
  3. Product question, not necessarily a bug: an unknown identifier goes straight to a manual ID-based recovery. A neutral "If an account exists, we've sent instructions" message would avoid sending users who mistyped into a heavy recovery flow.
- **Evidence:** `evidence/android/08-account-recovery.png`, `evidence/android/09-account-recovery-form.png`

### BUG-006: Inconsistent empty-field error wording

- **Severity / Priority:** Low / P4
- **Platform:** Android
- **Actual:** The same empty mobile/email field gets three different messages:
  - Login: "This field is required"
  - Forgot Password: "Please enter a valid email or mobile number."
  - Sign Up: "Please enter mobile number" / "Please enter email"
- **Expected:** Consistent copy (a content/design-system decision).
- **Evidence:** `evidence/android/04-…`, `07-…`, `11-…`

### BUG-007: Email validator accepts malformed addresses

- **Severity / Priority:** Low / P3 (data quality; bad emails stored at sign-up can't receive statements or reset links)
- **Platform:** Android. The same validator is used on Login, Forgot Password and Sign Up.
- **Steps:** Forgot password (or Sign Up with an invalid mobile and consent unticked, so nothing is submitted) → type each value.
- **Expected:** Rejected per RFC 5321/5322.
- **Actual:** Accepted:

  | Value | Problem |
  |---|---|
  | `.bq7x3k@example.com` | local part starts with a dot |
  | `bq..7x3k@example.com` | consecutive dots in local part |
  | `bq7x3k@-example.com` | domain label starts with a hyphen |
  | `bq7x3k@127.0.0.1` | IP literal without brackets |

  The validator is also inconsistent: a **trailing** dot (`bq7x3k.@example.com`) and `..` in the **domain** are correctly rejected.
- **Automated:** `TC-SEC-007` (4 data-driven tests, fail until fixed)

### BUG-008: Revealed password can be copied to the clipboard

- **Severity / Priority:** Low / P3 (OWASP MASVS-PLATFORM / MASTG: sensitive input should not be exposed to the clipboard)
- **Platform:** Android
- **Steps**
  1. Log in screen → type a password → tap the eye to reveal it.
  2. Long-press the password → **Copy**.
  3. Long-press Mobile/Email → **Paste**.
- **Expected:** Cut/Copy are not offered for the password field, even when it's revealed (as when it's masked).
- **Actual:** Cut/Copy/Paste/Read aloud are offered. The password is placed on the system clipboard (readable by the keyboard and other apps with clipboard access) and was pasted into the Mobile/Email field. "Read aloud" opens Android Reading mode, which shows the password in plain text.
- **Masked state is fine:** only Paste / Read aloud are offered, and Read aloud gets asterisks.
- **Evidence:** `evidence/android/16-password-copy-menu-when-revealed.png`, `17-password-read-aloud-when-revealed.png`, `18-password-masked-no-copy.png`
- **Suggested fix:** Give the password field an empty text-toolbar / custom `TextToolbar` that hides copy and cut, regardless of visibility.

---

## Security observations (no bug filed)

| ID | Observation | Risk | Suggestion |
|---|---|---|---|
| OBS-001 | No `FLAG_SECURE` on Login / Forgot Password / Sign Up: screenshots and screen recording capture the revealed password. (The app-switcher thumbnail **is** blanked.) | Low | Security-team decision; many fintech apps set `FLAG_SECURE` on credential screens |
| OBS-002 | The release manifest declares a `billeasetest2://` URL scheme on the exported `MainActivity`, and the exported MoEngage `MoEDebuggerActivity` (host `debugger`). Neither link was opened. | Low | Remove test schemes from release builds; confirm the MoEngage debugger is disabled server-side |
| OBS-003 | Debug-level app logs in production (`D ResourceId: Visible IDs for …`). No credentials or PII were found in them. | Info | Strip debug logs from release builds |
| OBS-005 | Keyboard hints: the Login password field also sets `TYPE_TEXT_FLAG_AUTO_CORRECT` (`0x8081`), and the Forgot Password field is plain text (`0x8001`) rather than email/phone, so the user gets a generic keyboard. Evidence: `test-report/evidence/manual/TC-SU-010-keyboard-input-types.txt` | Info | Drop auto-correct on password fields; use an email-type keyboard on Forgot Password, as Login does |
| OBS-004 | Plus-aliases (`x+1@`, `x+2@`) and disposable domains (`@yopmail.com`, `@mailinator.com`) are accepted on the device at Sign Up. Whether the server normalises aliases or blocks disposable domains could **not** be tested (it needs a completed sign-up, which the brief forbids). | Unknown | Confirm with the team; relevant for duplicate accounts and promo abuse in a BNPL product |

**Passed security checks:** `allowBackup=false`; cleartext HTTP disabled (`cleartextTrafficPermitted=false`); release build not debuggable; no email/password in logcat; generic login error (no account enumeration); injection strings rejected on the device; 1,000-character input handled; app-switcher thumbnail blanked; Play Integrity checks in use.

## Other observations

- **No `FLAG_SECURE` on credential screens:** see OBS-001.
- **Help opens an in-app chat** that asks for consent and the user's full name before helping. Nothing was entered.
- **The app is portrait-locked.** Rotation has no effect (accepted as by design).
- **Good:** wrong credentials give a generic message ("Unable to sign in. Please check your credentials and try again.") that does not reveal whether the account exists.
