/**
 * Test data. Each table row becomes one test; its title is `${id} ${title}`.
 * Add or change a case by editing a row here.
 *
 * Safety rules from the brief:
 *  - Only example.com emails (reserved, never delivered) are submitted to the server.
 *  - gmail / disposable-inbox addresses are typed for format checks only, never submitted.
 *  - Valid-format PH mobile numbers are never submitted (they may belong to a real person).
 */
const fakeAccount = {
  email: 'billease.qa.candidate@example.com',
  password: 'NotARealPass#2026',
};

// Shared by Login (TC-LOGIN-004) and Forgot Password (TC-FP-004).
const invalidIdentifiers = [
  { value: 'abc', why: 'plain text' },
  { value: 'a@b', why: 'email without TLD' },
  { value: 'a@b.c', why: 'single-char TLD' },
  { value: '0912345678', why: '09 prefix, 10 digits (too short)' },
  { value: '091234567890', why: '09 prefix, 12 digits (too long)' },
  { value: '9123456789', why: 'missing leading 0' },
  { value: '08123456789', why: 'not a 09 mobile prefix' },
];

// Valid formats: typed only, never submitted.
const validIdentifiers = [
  { value: '09123456789', why: 'local 09XXXXXXXXX' },
  { value: '+639123456789', why: 'E.164 +63' },
  { value: '639123456789', why: '63 without plus' },
  { value: 'qa.candidate@example.com', why: 'email' },
];

module.exports = {
  fakeAccount,

  // login.spec.js: type both fields, tap Log in.
  // `error` must show; `absentError` (optional) must not. Values are LoginPage.MESSAGES keys.
  loginValidation: [
    {
      id: 'TC-LOGIN-002',
      title: 'requires mobile/email when both fields are empty',
      identifier: '',
      password: '',
      error: 'required',
    },
    {
      id: 'TC-LOGIN-003',
      title: 'requires password when only identifier is filled',
      identifier: fakeAccount.email,
      password: '',
      error: 'required',
      absentError: 'invalidIdentifier',
    },
    ...invalidIdentifiers.map(({ value, why }) => ({
      id: 'TC-LOGIN-004',
      title: `rejects invalid identifier "${value}" (${why})`,
      identifier: value,
      password: fakeAccount.password,
      error: 'invalidIdentifier',
    })),
  ],

  // forgotPassword.spec.js: type `value`; the format error must show unless `valid`.
  forgotPasswordFormat: [
    ...invalidIdentifiers.map(({ value, why }) => ({
      id: 'TC-FP-004',
      title: `rejects invalid identifier "${value}" (${why})`,
      value,
      valid: false,
    })),
    ...validIdentifiers.map(({ value, why }) => ({
      id: 'TC-FP-005',
      title: `accepts valid format "${value}" (${why}) without error`,
      value,
      valid: true,
    })),
  ],

  // signUp.spec.js: type both fields, tick consent if `consent`, tap Sign up.
  // Every `errors` entry must show; `absentError` must not. Values are SignUpPage.MESSAGES keys.
  // Never combine consent: true with a valid-format mobile (SignUpPage.submit() refuses it).
  signUpValidation: [
    {
      id: 'TC-SU-002',
      title: 'shows all required-field errors when submitted empty @smoke',
      mobile: '',
      email: '',
      consent: false,
      errors: ['mobileRequired', 'emailRequired', 'consentRequired'],
    },
    {
      id: 'TC-SU-003',
      title: 'rejects invalid mobile and email formats',
      mobile: 'abc',
      email: 'abc',
      consent: true,
      errors: ['invalidMobile', 'invalidEmail'],
      absentError: 'consentRequired',
    },
    ...['0912345678', '091234567890', '08123456789'].map((mobile) => ({
      id: 'TC-SU-004',
      title: `rejects invalid mobile "${mobile}"`,
      mobile,
      email: 'qa.candidate@example.com',
      consent: false,
      errors: ['invalidMobile'],
    })),
    ...['a@b', 'qa@', '@example.com', 'qa example@example.com'].map((email) => ({
      id: 'TC-SU-005',
      title: `rejects invalid email "${email}"`,
      mobile: 'abc',
      email,
      consent: false,
      errors: ['invalidEmail'],
    })),
    {
      id: 'TC-SU-006',
      title: 'requires consent even when the other fields are filled',
      mobile: '0912345678', // invalid on purpose: keeps the test safe
      email: 'qa.candidate@example.com',
      consent: false,
      errors: ['consentRequired'],
    },
  ],

  // emailVariants.spec.js: typed on Forgot password, never submitted.
  // The format error must show unless `valid`.
  emailFormat: [
    { id: 'TC-EM-001', title: 'accepts plus-alias "bq7x3k+1@gmail.com"', value: 'bq7x3k+1@gmail.com', valid: true },
    { id: 'TC-EM-001', title: 'accepts plus-alias with dot "bq7x3k+tag.2@gmail.com"', value: 'bq7x3k+tag.2@gmail.com', valid: true },
    { id: 'TC-EM-001', title: 'accepts dotted Gmail alias "b.q.7.x.3.k@gmail.com"', value: 'b.q.7.x.3.k@gmail.com', valid: true },
    { id: 'TC-EM-001', title: 'accepts upper case "BQ7X3K@GMAIL.COM"', value: 'BQ7X3K@GMAIL.COM', valid: true },
    { id: 'TC-EM-002', title: 'accepts yopmail "bq7x3k@yopmail.com"', value: 'bq7x3k@yopmail.com', valid: true },
    { id: 'TC-EM-002', title: 'accepts mailinator "bq7x3k@mailinator.com"', value: 'bq7x3k@mailinator.com', valid: true },
    { id: 'TC-EM-002', title: 'accepts 10minutemail "bq7x3k@10minutemail.com"', value: 'bq7x3k@10minutemail.com', valid: true },
    { id: 'TC-EM-003', title: 'accepts subdomain + ccTLD "bq7x3k@sub.example.co.ph"', value: 'bq7x3k@sub.example.co.ph', valid: true },
    { id: 'TC-EM-003', title: 'accepts long TLD "bq7x3k@example.museum"', value: 'bq7x3k@example.museum', valid: true },
    { id: 'TC-EM-003', title: 'accepts underscore and hyphen "first_last-1@example.com"', value: 'first_last-1@example.com', valid: true },
    { id: 'TC-EM-004', title: 'rejects no TLD "bq7x3k@example"', value: 'bq7x3k@example', valid: false },
    { id: 'TC-EM-004', title: 'rejects double @ "bq7x3k@@example.com"', value: 'bq7x3k@@example.com', valid: false },
    { id: 'TC-EM-004', title: 'rejects consecutive dots in domain "bq7x3k@example..com"', value: 'bq7x3k@example..com', valid: false },
    { id: 'TC-EM-004', title: 'rejects trailing dot in local part "bq7x3k.@example.com"', value: 'bq7x3k.@example.com', valid: false },
    { id: 'TC-EM-004', title: 'rejects bracketed IP literal "bq7x3k@[127.0.0.1]"', value: 'bq7x3k@[127.0.0.1]', valid: false },
    // Invalid per RFC 5321/5322 but accepted by the app (BUG-007).
    { id: 'TC-EM-005', title: 'rejects leading dot in local part ".bq7x3k@example.com" [BUG-007]', value: '.bq7x3k@example.com', valid: false },
    { id: 'TC-EM-005', title: 'rejects consecutive dots "bq..7x3k@example.com" [BUG-007]', value: 'bq..7x3k@example.com', valid: false },
    { id: 'TC-EM-005', title: 'rejects domain label starts with hyphen "bq7x3k@-example.com" [BUG-007]', value: 'bq7x3k@-example.com', valid: false },
    { id: 'TC-EM-005', title: 'rejects IP address without brackets "bq7x3k@127.0.0.1" [BUG-007]', value: 'bq7x3k@127.0.0.1', valid: false },
  ],

  // emailVariants.spec.js: submitted to Login with the fake password. example.com only.
  emailLoginVariants: [
    { id: 'TC-EM-007', title: 'gives the generic error for plus-alias "billease.qa.candidate+1@example.com" @backend', value: 'billease.qa.candidate+1@example.com' },
    { id: 'TC-EM-007', title: 'gives the generic error for second plus-alias "billease.qa.candidate+2@example.com" @backend', value: 'billease.qa.candidate+2@example.com' },
    { id: 'TC-EM-007', title: 'gives the generic error for upper case "BILLEASE.QA.CANDIDATE@EXAMPLE.COM" @backend', value: 'BILLEASE.QA.CANDIDATE@EXAMPLE.COM' },
  ],

  // security.spec.js: typed into both Login fields. On-device validation rejects them,
  // so they never reach the server.
  securityInputs: [
    { id: 'TC-SEC-002', title: `rejects SQL injection string "' OR '1'='1" on the device and stays stable`, value: "' OR '1'='1" },
    { id: 'TC-SEC-002', title: `rejects SQL comment string "admin'--" on the device and stays stable`, value: "admin'--" },
    { id: 'TC-SEC-002', title: 'rejects XSS string "<script>alert(1)</script>" on the device and stays stable', value: '<script>alert(1)</script>' },
    { id: 'TC-SEC-002', title: 'rejects template injection string "${7*7}" on the device and stays stable', value: '${7*7}' },
    { id: 'TC-SEC-002', title: 'rejects path traversal string "../../etc/passwd" on the device and stays stable', value: '../../etc/passwd' },
    { id: 'TC-SEC-003', title: 'handles a 1,000-character input without crashing', value: 'a'.repeat(1000) },
  ],
};
