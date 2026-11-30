# BillEase Mobile: Test Cases and Execution Results

Scope: **Login**, **Forgot Password**, **Sign Up**.

## Test environment

| | Android | iOS |
|---|---|---|
| Device | Automated run: Pixel 7 emulator (1080×2400). Manual checks and exploration: Pixel 9 Pro XL emulator. Both Google Play image, arm64 | _not run yet_ |
| OS | Android 16 (API 36) | |
| App | BillEase 4.72.1 (versionCode 1164305), `ph.billeasev2.mobile` | |
| Network | Wi-Fi (production backend) | |
| Executed | 2026-11-27 – 2026-11-30 (automated P1 + P2 run: 2026-11-30) | |

## Ground rules applied (from the brief)

- No real account is created and no sign-up is completed.
- Only fake data is used. Emails are on `example.com` (reserved, never delivered).
- **Valid-format PH mobile numbers are never submitted.** One could belong to a real person and trigger an SMS/OTP. Cases that need this are marked **Blocked (rule)**.
- Calls that reach the server are kept to one per run (fake credentials, reserved email), to avoid rate limits or lockouts on production.

## Legend

- **Result:** Pass · Fail (see bug) · Blocked (reason) · Not run
- **Auto:** automated test ID, `Manual`, or `No` (with reason)
- **Priority:** P1 critical · P2 high · P3 medium · P4 low

---

## 1. Login

| ID | Title | Pri | Steps | Expected | Android | iOS | Auto |
|---|---|---|---|---|---|---|---|
| TC-LOGIN-001 | Login screen shows all elements | P1 | Fresh start → Get started → Log in | Mobile/Email, Password (with Show-password eye), Forgot password?, Log in, Sign Up, Help, Back are visible | Pass | Not run | TC-LOGIN-001 |
| TC-LOGIN-002 | Empty submit | P1 | Leave both fields empty → Log in | Required error shown; user stays on Login | Pass | Not run | TC-LOGIN-002 |
| TC-LOGIN-003 | Password required | P1 | Enter a valid-format email, leave Password empty → Log in | "This field is required" under Password | Pass | Not run | TC-LOGIN-003 |
| TC-LOGIN-004 | Invalid identifier formats (data-driven ×7) | P2 | Enter each invalid value (see `src/data/testData.js`) + any password → Log in | "Invalid email or mobile" | Pass | Not run | TC-LOGIN-004 |
| TC-LOGIN-005 | Password masked + visibility toggle | P2 | Type password → tap eye → tap eye again | Masked by default → plain text with "Hide password" → masked again | Pass | Not run | TC-LOGIN-005 |
| TC-LOGIN-006 | Unregistered credentials | P1 | `billease.qa.candidate@example.com` / fake password → Log in | Generic "Unable to sign in…" that does not reveal whether the account exists; "Get one time code" offered | Pass | Not run | TC-LOGIN-006 |
| TC-LOGIN-007 | Forgot password link | P2 | Enter identifier → Forgot password? | Forgot password screen opens with the identifier carried over | Pass | Not run | TC-LOGIN-007 |
| TC-LOGIN-008 | Sign Up link | P3 | Tap Sign Up | Sign Up screen opens | Pass | Not run | TC-LOGIN-008 |
| TC-LOGIN-009 | Back navigation | P3 | Tap ← | Returns to landing screen | Pass | Not run | TC-LOGIN-009 |
| TC-LOGIN-010 | Required error clears after input | P3 | Fill identifier only → Log in → type a password | Error under Password disappears once a value is entered | **Fail – BUG-001** | Not run | TC-LOGIN-010 |
| TC-LOGIN-011 | All field errors shown together | P4 | Both empty → Log in | Errors under both Mobile/Email and Password (as Sign Up does) | **Fail – BUG-002** | Not run | TC-LOGIN-011 |
| TC-LOGIN-012 | Offline login | P2 | Airplane mode on → valid-format fake credentials → Log in | Clear "no internet" message | **Fail – BUG-003** | Not run | TC-LOGIN-012 |
| TC-LOGIN-013 | Successful login | P1 | Registered credentials → Log in | Lands on Home | **Blocked** (no test account; brief forbids real credentials) | Blocked | No |
| TC-LOGIN-014 | Login with mobile number | P1 | Registered mobile + password | Lands on Home | **Blocked** (no test account) | Blocked | No |
| TC-LOGIN-015 | Get one time code | P2 | After failed login → Get one time code | OTP request screen; code sent | **Blocked (rule)**: would send an OTP | Blocked | No |
| TC-LOGIN-016 | Lockout / rate limiting | P2 | Repeated wrong passwords on one account | Lockout or throttle after N attempts with a clear message | **Not run**: needs a test account; repeated attempts against production are out of bounds | Not run | No |
| TC-LOGIN-017 | Help link | P4 | Tap Help | Support opens | Pass: in-app chat opens, asks for consent + name (nothing entered) | Not run | Manual |
| TC-LOGIN-018 | Background / resume keeps input | P3 | Enter data → Home → reopen app | Same screen, input kept | Pass | Not run | TC-LOGIN-018 |
| TC-LOGIN-019 | Orientation | P4 | Rotate to landscape | Layout works, or app stays portrait-locked | Pass (portrait-locked) | Not run | TC-LOGIN-019 |
| TC-LOGIN-020 | Session persists after restart | P2 | Log in → kill app → reopen | Still logged in (or biometric/PIN prompt) | **Blocked** (no test account) | Blocked | No |
| TC-LOGIN-021 | Login on a second device ends the first session | P1 | Log in on device A → log in with the same account on device B → use the app on A | A is logged out with a clear message (or the agreed rule: both allowed / B refused). Rule to confirm with the team | **Blocked** (no test account, needs 2 devices) | Blocked | No |
| TC-LOGIN-022 | New device needs extra verification | P1 | Log in on a device never used with the account | OTP or device-binding step before access | **Blocked** (no test account, needs OTP) | Blocked | No |
| TC-LOGIN-023 | Reinstall on the same device | P2 | Log in → uninstall → reinstall → log in | Treated as same or new device per the agreed rule, consistently | **Blocked** (no test account) | Blocked | No |

## 2. Forgot Password

| ID | Title | Pri | Steps | Expected | Android | iOS | Auto |
|---|---|---|---|---|---|---|---|
| TC-FP-001 | Screen shows input + Reset | P1 | Login → Forgot password? | Mobile/email input, Reset, Back visible | Pass | Not run | TC-FP-001 |
| TC-FP-002 | Error when field is cleared | P2 | Type a value → clear it | "Please enter a valid email or mobile number." | Pass | Not run | TC-FP-002 |
| TC-FP-003 | Empty Reset blocked | P1 | Empty field → Reset | Error shown, stays on screen | Pass | Not run | TC-FP-003 |
| TC-FP-004 | Invalid formats (data-driven ×7) | P2 | Enter each invalid value | Inline validation error | Pass | Not run | TC-FP-004 |
| TC-FP-005 | Valid formats accepted (×4, typed only) | P2 | `09123456789`, `+639123456789`, `639123456789`, email | No validation error (**not submitted**) | Pass | Not run | TC-FP-005 |
| TC-FP-006 | Unregistered email → Account recovery | P2 | Reserved `example.com` email → Reset → Continue → Cancel | Account recovery intro → "Your account information" form → Cancel returns to landing. Recovery form is **not** submitted. | Pass (see BUG-005 for UX notes) | Not run | TC-FP-006 |
| TC-FP-007 | Back navigation | P3 | Tap ← | Returns to Login | Pass | Not run | TC-FP-007 |
| TC-FP-008 | Offline Reset | P2 | Airplane mode → Reset | Clear "no internet" message | **Fail – BUG-003** | Not run | TC-FP-008 |
| TC-FP-009 | Registered email → reset link/OTP sent | P1 | Registered identifier → Reset | Reset OTP/link sent, next step shown | **Blocked** (no test account) | Blocked | No |
| TC-FP-010 | Registered mobile → OTP | P1 | Registered mobile → Reset | OTP screen | **Blocked (rule)** | Blocked | No |
| TC-FP-011 | New password rules + confirm | P1 | Complete reset with weak/mismatched passwords | Password policy enforced | **Blocked** (needs OTP) | Blocked | No |
| TC-FP-012 | Old password rejected after reset | P1 | Reset → log in with old password | Rejected | **Blocked** | Blocked | No |
| TC-FP-013 | Recovery form prefilled | P4 | Unregistered email → Reset → Continue | Email field prefilled with the identifier entered | **Fail – BUG-005** | Not run | TC-FP-013 |

## 3. Sign Up

| ID | Title | Pri | Steps | Expected | Android | iOS | Auto |
|---|---|---|---|---|---|---|---|
| TC-SU-001 | Screen shows all elements | P1 | Landing → Sign up | Mobile, Email, consent checkbox + text with Privacy Policy and T&C links, Sign up, Back | Pass | Not run | TC-SU-001 |
| TC-SU-002 | Empty submit shows all errors | P1 | Sign up with everything empty | "Please enter mobile number", "Please enter email", "Please tick checkbox…" | Pass | Not run | TC-SU-002 |
| TC-SU-003 | Invalid mobile + email | P2 | `abc` / `abc` + consent → Sign up | "Invalid number", "Invalid email address"; no consent error | Pass | Not run | TC-SU-003 |
| TC-SU-004 | Invalid mobile formats (×3) | P2 | Short / long / wrong prefix | "Invalid number" | Pass | Not run | TC-SU-004 |
| TC-SU-005 | Invalid email formats (×4) | P2 | `a@b`, `qa@`, `@example.com`, with a space | "Invalid email address" | Pass | Not run | TC-SU-005 |
| TC-SU-006 | Consent required | P1 | Fill fields, consent unticked → Sign up | "Please tick checkbox…" | Pass | Not run | TC-SU-006 |
| TC-SU-007 | Checkbox state exposed to accessibility | P2 | Tick consent → inspect a11y node / TalkBack | `checkable=true`, `checked=true`; TalkBack reads "checked" | **Fail – BUG-004** | Not run | TC-SU-007 |
| TC-SU-008 | Back navigation | P3 | Tap ← | Returns to landing | Pass | Not run | TC-SU-008 |
| TC-SU-009 | Privacy Policy / T&C links | P2 | Tap each link | Correct document opens | Pass | Not run | Manual (inline links have no accessibility node) |
| TC-SU-010 | Mobile keyboard type | P3 | Focus Mobile | Numeric/phone keyboard | Pass (Mobile numeric `0x2`, Email `0x21`) | Not run | TC-SU-010 |
| TC-SU-011 | Valid data → OTP step | P1 | Valid mobile + email + consent → Sign up | OTP screen | **Blocked (rule)**: would send an OTP / start a real sign-up | Blocked | No (guarded in code) |
| TC-SU-012 | Already-registered mobile/email | P2 | Existing account's details | "Already registered" + route to Login | **Blocked** (needs real data) | Blocked | No |
| TC-SU-013 | Offline submit | P2 | Airplane mode → valid-looking data → Sign up | "No internet" message | **Blocked (rule)**: valid data would be submitted once back online | Blocked | No |

## 4. Cross-cutting (all three features)

| ID | Title | Pri | Android | iOS | Auto |
|---|---|---|---|---|---|
| TC-X-001 | First launch: notification permission prompt; "Don't allow" lets the user continue | P3 | Pass | Not run | TC-X-001 |
| TC-X-002 | Onboarding "Get started" → landing calculator with Log in / Sign up | P2 | Pass | Not run | TC-X-002 |
| TC-X-003 | Screenshots/recording of credential screens allowed (no `FLAG_SECURE`) | P4 | Observation (see TC-SEC-009) | Not run | No |
| TC-X-004 | Same identifier rules on Login and Forgot Password | P3 | Pass (same accept/reject results) | Not run | TC-LOGIN-004, TC-FP-004 |
| TC-X-005 | Consistent error wording across flows | P4 | **Fail – BUG-006** | Not run | Manual |

## 5. Email variants

Real mailbox domains (Gmail, disposable inboxes) are **format-checked only, never submitted**: even a random address there could belong to someone. Server submissions use `example.com` only.

| ID | Title | Pri | Steps | Expected | Android | iOS | Auto |
|---|---|---|---|---|---|---|---|
| TC-EM-001 | Plus-alias, dotted Gmail, upper-case formats accepted | P2 | Type `bq7x3k+1@gmail.com`, `bq7x3k+tag.2@gmail.com`, `b.q.7.x.3.k@gmail.com`, `BQ7X3K@GMAIL.COM` (Forgot Password + Sign Up) | Accepted as valid format | Pass | Not run | TC-EM-001 |
| TC-EM-002 | Disposable-domain formats | P3 | Type `@yopmail.com`, `@mailinator.com`, `@10minutemail.com` | Format accepted (whether sign-up blocks them is a server rule; see TC-EM-006) | Pass (accepted) | Not run | TC-EM-002 |
| TC-EM-003 | Other valid shapes | P4 | Subdomain + ccTLD, long TLD, `_`/`-` in local part | Accepted | Pass | Not run | TC-EM-003 |
| TC-EM-004 | Malformed emails rejected | P3 | No TLD, `@@`, `..` in domain, trailing dot, `[IP]`, `%` | Rejected | Pass | Not run | TC-EM-004 |
| TC-EM-005 | Malformed emails that should be rejected | P3 | Leading dot, consecutive dots in local part, domain starting with `-`, bare IP | Rejected | **Fail – BUG-007** (accepted on Login, Forgot Password and Sign Up) | Not run | TC-EM-005 |
| TC-EM-006 | Sign-up with plus-alias / disposable email | P2 | Complete sign-up with `x+1@…`, then `x+2@…` / with `@yopmail.com` | Product decision: aliases normalised for duplicate checks; disposable domains blocked | **Blocked (rule)**: needs a completed sign-up | Blocked | No |
| TC-EM-007 | Login with alias variants of one (unregistered) address | P2 | Log in with `billease.qa.candidate+1@example.com`, `+2@…`, upper case | Same generic error each time, no difference that reveals anything | Pass | Not run | TC-EM-007 |
| TC-EM-008 | Login with alias of a registered account | P2 | Registered `x@…` → log in as `x+1@…` | Rejected (aliases are different identities for login) | **Blocked** (no test account) | Blocked | No |

## 6. Security (basic, non-intrusive)

Scope limits: production app and backend, so no brute force, no traffic interception or SSL-pinning bypass, no decompiling. Injection strings are only used where client-side validation rejects them, so they never reach the server. The manifest was read for configuration flags only.

| ID | Title | Pri | Steps | Expected | Android | iOS | Auto |
|---|---|---|---|---|---|---|---|
| TC-SEC-001 | Password field is a secure input | P1 | Inspect password node | `password=true`, masked by default | Pass | Not run | TC-SEC-001 |
| TC-SEC-002 | Injection strings handled (×5) | P2 | SQLi / XSS / template / path traversal strings in both fields → Log in | Rejected on the device ("Invalid email or mobile"), no crash, not sent to server | Pass | Not run | TC-SEC-002 |
| TC-SEC-003 | Very long input (1,000 chars) | P3 | Paste 1,000 chars into both fields → Log in | No crash; validation error | Pass (no length cap, but stable) | Not run | TC-SEC-003 |
| TC-SEC-004 | No credentials in device logs | P1 | Log in with fake credentials; read app logcat | Email/password never logged | Pass (305 app log lines, 0 matches) | Not run | TC-SEC-004 |
| TC-SEC-005 | No account enumeration via Login | P1 | Wrong credentials | Generic message | Pass | Not run | TC-LOGIN-006, TC-EM-007 |
| TC-SEC-006 | Masked password cannot be copied | P2 | Long-press masked password | No Cut/Copy | Pass (only Paste / Read aloud, which reads asterisks) | Not run | Manual |
| TC-SEC-007 | Revealed password cannot be copied | P3 | Show password → long-press → Copy → paste elsewhere | No Cut/Copy for the password field | **Fail – BUG-008** | Not run | Manual |
| TC-SEC-008 | App switcher thumbnail hides content | P2 | Fill email, reveal password → Recents | Thumbnail blanked | Pass | Not run | Manual |
| TC-SEC-009 | Screenshots on credential screens | P4 | Screenshot Login with revealed password | Blocked (`FLAG_SECURE`) or accepted risk | Observation: allowed | Not run | No |
| TC-SEC-010 | No cleartext HTTP | P1 | Read network security config | `cleartextTrafficPermitted=false` | Pass | Not run | Manual (manifest read) |
| TC-SEC-011 | Backup disabled | P2 | Read manifest | `allowBackup=false` | Pass | Not run | Manual (manifest read) |
| TC-SEC-012 | Release build not debuggable | P1 | Read manifest | No `debuggable=true` | Pass | Not run | Manual (manifest read) |
| TC-SEC-013 | No test/debug entry points in release | P3 | Read manifest deep links / exported activities | None | **Observation – OBS-002** (`billeasetest2://`, MoEngage debugger) | Not run | Manual (manifest read) |
| TC-SEC-014 | Lockout after repeated failures | P1 | N wrong passwords on one account | Lockout/throttle | **Not run**: needs own test account; would risk locking real users | Not run | No |
| TC-SEC-015 | Session timeout / logout invalidates token | P1 | — | — | **Blocked** (no test account) | Blocked | No |
| TC-SEC-016 | Certificate pinning | P2 | Proxy with a user-installed CA | Connection refused | **Not run**: interception of production traffic is out of scope for this exercise | Not run | No |
| TC-SEC-017 | Old session token rejected after login on another device | P1 | Device B logs in → replay a request with device A's token | Server rejects it (401), A must log in again | **Blocked** (no test account, needs 2 devices) | Blocked | No |

---

## Execution summary (Android)

| Feature | Cases | Pass | Fail | Blocked | Not run | Observation |
|---|---|---|---|---|---|---|
| Login | 23 | 12 | 3 | 7 | 1 | 0 |
| Forgot Password | 13 | 7 | 2 | 4 | 0 | 0 |
| Sign Up | 13 | 9 | 1 | 3 | 0 | 0 |
| Cross-cutting | 5 | 3 | 1 | 0 | 0 | 1 |
| Email variants | 8 | 5 | 1 | 2 | 0 | 0 |
| Security | 17 | 10 | 1 | 2 | 2 | 2 |
| **Total** | **79** | **46** | **9** | **18** | **3** | **3** |

Data-driven cases count once here. Expanded, they give 84 automated tests; the latest run covers the 57 P1 and P2 tests. Per-test results and evidence: [`test-report/android-test-report.md`](test-report/android-test-report.md).
iOS: not executed yet. See README → *iOS status*.
