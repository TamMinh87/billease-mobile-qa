const LoginPage = require('../../src/pages/LoginPage');
const LandingPage = require('../../src/pages/LandingPage');
const ForgotPasswordPage = require('../../src/pages/ForgotPasswordPage');
const SignUpPage = require('../../src/pages/SignUpPage');
const { fakeAccount, loginValidation } = require('../../src/data/testData');
const { setAirplaneMode, backgroundApp, setDeviceRotation } = require('../../src/helpers/device');
const { stepEvidence } = require('../../src/helpers/evidence');

const { MESSAGES } = LoginPage;

describe('Login', () => {
  beforeEach(async () => {
    await LoginPage.open();
  });

  it('TC-LOGIN-001 shows Login screen with all elements @smoke', async () => {
    for (const sel of [
      LoginPage.identifierInput,
      LoginPage.passwordInput,
      LoginPage.showPasswordToggle,
      LoginPage.forgotPasswordLink,
      LoginPage.loginButton,
      LoginPage.signUpLink,
      LoginPage.helpLink,
      LoginPage.backButton,
    ]) {
      await expect($(sel)).toBeDisplayed();
    }
  });

  for (const row of loginValidation) {
    it(`${row.id} ${row.title}`, async () => {
      await LoginPage.enterIdentifier(row.identifier);
      await LoginPage.enterPassword(row.password);
      await LoginPage.submit();
      expect(await LoginPage.isTextShown(MESSAGES[row.error])).toBe(true);
      if (row.absentError) expect(await LoginPage.isTextShown(MESSAGES[row.absentError], 1000)).toBe(false);
    });
  }

  it('TC-LOGIN-005 masks the password by default and toggles visibility @smoke', async () => {
    const pw = fakeAccount.password;
    await LoginPage.enterPassword(pw);
    expect(await LoginPage.passwordFieldText()).not.toBe(pw);

    await LoginPage.togglePasswordVisibility();
    expect(await LoginPage.passwordFieldText()).toBe(pw);
    await expect($(LoginPage.hidePasswordToggle)).toBeDisplayed();

    await LoginPage.togglePasswordVisibility();
    expect(await LoginPage.passwordFieldText()).not.toBe(pw);
  });

  it('TC-LOGIN-006 shows a generic error for unregistered credentials @smoke @backend', async () => {
    await LoginPage.login(fakeAccount.email, fakeAccount.password);
    expect(await LoginPage.isTextShown(MESSAGES.badCredentials, 20000)).toBe(true);
    await expect($(LoginPage.oneTimeCodeLink)).toBeDisplayed();
  });

  it('TC-LOGIN-007 Forgot password link opens Forgot password with identifier carried over', async () => {
    await LoginPage.enterIdentifier(fakeAccount.email);
    await LoginPage.tap(LoginPage.forgotPasswordLink);
    await ForgotPasswordPage.waitForScreen();
    expect(await ForgotPasswordPage.identifierValue()).toBe(fakeAccount.email);
  });

  it('TC-LOGIN-008 Sign Up link opens Sign Up', async () => {
    await LoginPage.tap(LoginPage.signUpLink);
    await SignUpPage.waitForScreen();
  });

  it('TC-LOGIN-009 Back returns to the landing screen', async () => {
    await LoginPage.tap(LoginPage.backButton);
    await LandingPage.waitForScreen();
  });

  it('TC-LOGIN-010 clears the "required" error once the field is filled [BUG-001]', async () => {
    await LoginPage.enterIdentifier(fakeAccount.email);
    await LoginPage.submit();
    expect(await LoginPage.isTextShown(MESSAGES.required)).toBe(true);
    await LoginPage.enterPassword(fakeAccount.password);
    expect(await LoginPage.isTextShown(MESSAGES.required, 1500)).toBe(false);
  });

  it('TC-LOGIN-011 flags both empty fields on submit [BUG-002]', async () => {
    await LoginPage.submit();
    await LoginPage.isTextShown(MESSAGES.required); // wait for the errors to render
    expect(await LoginPage.countOfMessage(MESSAGES.required)).toBe(2);
  });

  it('TC-LOGIN-012 tells the user when there is no internet connection [BUG-003]', async () => {
    try {
      await setAirplaneMode(true);
      await LoginPage.login(fakeAccount.email, fakeAccount.password);
      const shown = await LoginPage.networkErrorShown();
      await stepEvidence('offline-after-tapping-log-in');
      expect(shown).toBe(true);
    } finally {
      await setAirplaneMode(false);
    }
  });

  it('TC-LOGIN-018 keeps the screen and input after backgrounding the app', async () => {
    await LoginPage.enterIdentifier(fakeAccount.email);
    await backgroundApp(3);
    await LoginPage.waitForScreen();
    expect(await LoginPage.identifierValue()).toBe(fakeAccount.email);
  });

  it('TC-LOGIN-019 stays usable in portrait when the device is rotated', async () => {
    // setOrientation refuses an orientation-locked app, so rotate the device itself.
    try {
      await setDeviceRotation(1); // landscape
      await driver.pause(2000);
      await LoginPage.waitForScreen();
      const { width, height } = await driver.getWindowSize();
      expect(height).toBeGreaterThan(width); // app is portrait-locked by design
      await expect($(LoginPage.loginButton)).toBeDisplayed();
    } finally {
      await setDeviceRotation(0);
    }
  });
});
