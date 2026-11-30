const ForgotPasswordPage = require('../../src/pages/ForgotPasswordPage');
const AccountRecoveryPage = require('../../src/pages/AccountRecoveryPage');
const LoginPage = require('../../src/pages/LoginPage');
const LandingPage = require('../../src/pages/LandingPage');
const { fakeAccount, forgotPasswordFormat } = require('../../src/data/testData');
const { setAirplaneMode } = require('../../src/helpers/device');
const { stepEvidence } = require('../../src/helpers/evidence');

describe('Forgot Password', () => {
  beforeEach(async () => {
    await ForgotPasswordPage.open();
  });

  it('TC-FP-001 shows Forgot password screen with input and Reset button @smoke', async () => {
    await expect($(ForgotPasswordPage.identifierInput)).toBeDisplayed();
    await expect($(ForgotPasswordPage.resetButton)).toBeDisplayed();
    await expect($(ForgotPasswordPage.backButton)).toBeDisplayed();
  });

  it('TC-FP-002 shows a validation error when the field is cleared', async () => {
    await ForgotPasswordPage.enterIdentifier(fakeAccount.email);
    expect(await ForgotPasswordPage.invalidErrorShown(1000)).toBe(false);
    await ForgotPasswordPage.enterIdentifier('');
    expect(await ForgotPasswordPage.invalidErrorShown()).toBe(true);
  });

  it('TC-FP-003 does not leave the screen when Reset is tapped with an empty field', async () => {
    await ForgotPasswordPage.enterIdentifier('');
    await ForgotPasswordPage.submit();
    expect(await ForgotPasswordPage.invalidErrorShown()).toBe(true);
    await ForgotPasswordPage.waitForScreen(3000);
  });

  // Typed only, never submitted.
  for (const row of forgotPasswordFormat) {
    it(`${row.id} ${row.title}`, async () => {
      await ForgotPasswordPage.enterIdentifier(row.value);
      // A short wait is enough to confirm an error does NOT appear.
      expect(await ForgotPasswordPage.invalidErrorShown(row.valid ? 1500 : 5000)).toBe(!row.valid);
    });
  }

  it('TC-FP-006 unregistered email leads to Account recovery, Cancel returns to landing @smoke @backend', async () => {
    await ForgotPasswordPage.enterIdentifier(fakeAccount.email);
    await ForgotPasswordPage.submit();
    await AccountRecoveryPage.waitForScreen(20000);
    await AccountRecoveryPage.continue(); // view the form only, never submit
    await expect($(AccountRecoveryPage.accountInfoContinue)).toBeDisplayed();
    await AccountRecoveryPage.tap(AccountRecoveryPage.accountInfoCancel);
    await LandingPage.waitForScreen();
  });

  it('TC-FP-007 Back returns to Login', async () => {
    await ForgotPasswordPage.tap(ForgotPasswordPage.backButton);
    await LoginPage.waitForScreen();
  });

  it('TC-FP-008 tells the user when there is no internet connection [BUG-003]', async () => {
    try {
      await setAirplaneMode(true);
      await ForgotPasswordPage.enterIdentifier(fakeAccount.email);
      await ForgotPasswordPage.submit();
      const shown = await ForgotPasswordPage.networkErrorShown();
      await stepEvidence('offline-after-tapping-reset');
      expect(shown).toBe(true);
    } finally {
      await setAirplaneMode(false);
    }
  });

  it('TC-FP-013 prefills the recovery form with the email already entered [BUG-005] @backend', async () => {
    await ForgotPasswordPage.enterIdentifier(fakeAccount.email);
    await ForgotPasswordPage.submit();
    await AccountRecoveryPage.waitForScreen(20000);
    await AccountRecoveryPage.continue(); // view the form only, never submit
    expect(await AccountRecoveryPage.isTextShown(fakeAccount.email, 3000)).toBe(true);
  });
});
