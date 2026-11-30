const SignUpPage = require('../../src/pages/SignUpPage');
const LandingPage = require('../../src/pages/LandingPage');
const { signUpValidation } = require('../../src/data/testData');
const { focusedInputType, INPUT_TYPE } = require('../../src/helpers/device');

const { MESSAGES } = SignUpPage;

// No test completes a sign-up; SignUpPage.submit() refuses a valid mobile + consent.
describe('Sign Up', () => {
  beforeEach(async () => {
    await SignUpPage.open();
  });

  it('TC-SU-001 shows Sign Up screen with all elements @smoke', async () => {
    for (const sel of [
      SignUpPage.mobileInput,
      SignUpPage.emailInput,
      SignUpPage.consentCheckbox,
      SignUpPage.consentText,
      SignUpPage.signUpButton,
      SignUpPage.backButton,
    ]) {
      await expect($(sel)).toBeDisplayed();
    }
  });

  for (const row of signUpValidation) {
    it(`${row.id} ${row.title}`, async () => {
      await SignUpPage.enterMobile(row.mobile);
      await SignUpPage.enterEmail(row.email);
      if (row.consent) await SignUpPage.tickConsent();
      await SignUpPage.submit();
      for (const error of row.errors) {
        expect(await SignUpPage.isTextShown(MESSAGES[error])).toBe(true);
      }
      if (row.absentError) expect(await SignUpPage.isTextShown(MESSAGES[row.absentError], 1000)).toBe(false);
    });
  }

  it('TC-SU-007 consent checkbox exposes its checked state to accessibility [BUG-004]', async () => {
    await SignUpPage.tickConsent();
    expect(await $(SignUpPage.consentCheckbox).getAttribute('checked')).toBe('true');
  });

  it('TC-SU-008 Back returns to the landing screen', async () => {
    await SignUpPage.tap(SignUpPage.backButton);
    await LandingPage.waitForScreen();
  });

  it('TC-SU-010 opens a numeric keyboard for Mobile and an email keyboard for Email', async () => {
    await SignUpPage.tap(SignUpPage.mobileInput);
    expect([INPUT_TYPE.NUMBER, INPUT_TYPE.PHONE]).toContain((await focusedInputType()) & 0xf);
    await SignUpPage.tap(SignUpPage.emailInput);
    expect(await focusedInputType()).toBe(INPUT_TYPE.EMAIL);
    await SignUpPage.hideKeyboard();
  });
});
