const BasePage = require('./BasePage');
const LandingPage = require('./LandingPage');
const { byId, byTextContains } = require('../helpers/selectors');

/**
 * "Let's get started": mobile + email + consent checkbox.
 * A valid mobile + consent would send an OTP and start a real sign-up (forbidden),
 * so submit() refuses it.
 */
class SignUpPage extends BasePage {
  get screenMarker() {
    return byId('sign_up_mobile_text');
  }

  get mobileInput() {
    return byId('sign_up_mobile_text');
  }
  get emailInput() {
    return byId('signup_email_text');
  }
  get consentCheckbox() {
    return byId('checkBox');
  }
  get consentText() {
    return byTextContains('I have read and consented');
  }
  get signUpButton() {
    return byId('sign_up');
  }
  get backButton() {
    return byId('back_btn');
  }

  static MESSAGES = Object.freeze({
    mobileRequired: 'Please enter mobile number',
    emailRequired: 'Please enter email',
    consentRequired: 'Please tick checkbox to indicate that you understand',
    invalidMobile: 'Invalid number',
    invalidEmail: 'Invalid email address',
  });

  async open() {
    this.consentTicked = false;
    await LandingPage.open();
    await LandingPage.goToSignUp();
    return this.waitForScreen();
  }

  async enterMobile(value) {
    await this.type(this.mobileInput, value);
  }

  async enterEmail(value) {
    await this.type(this.emailInput, value);
  }

  async tickConsent() {
    await this.tap(this.consentCheckbox);
    // The checkbox does not expose its checked state to accessibility (BUG-004),
    // so the page tracks it itself.
    this.consentTicked = !this.consentTicked;
  }

  /** Submit, refusing any combination that could start a real sign-up. */
  async submit() {
    const mobile = (await this.valueOf(this.mobileInput)).replace(/\s/g, '');
    if (this.consentTicked && /^(\+?63|0)9\d{9}$/.test(mobile)) {
      throw new Error('Safety guard: refusing to submit Sign Up with a valid-format mobile and consent ticked');
    }
    await this.hideKeyboard();
    await this.tap(this.signUpButton);
  }
}

module.exports = new SignUpPage();
module.exports.MESSAGES = SignUpPage.MESSAGES;
