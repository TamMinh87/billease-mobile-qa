const BasePage = require('./BasePage');
const LoginPage = require('./LoginPage');
const { byId } = require('../helpers/selectors');

class ForgotPasswordPage extends BasePage {
  get screenMarker() {
    return byId('ComposeHost_ResetPassword_title');
  }

  get identifierInput() {
    return byId('text_field_contact_to_reset');
  }
  get resetButton() {
    return byId('btn_reset');
  }
  get backButton() {
    return byId('back_btn');
  }

  static MESSAGES = Object.freeze({
    invalidIdentifier: 'Please enter a valid email or mobile number.',
  });

  async open() {
    await LoginPage.open();
    await LoginPage.tap(LoginPage.forgotPasswordLink);
    return this.waitForScreen();
  }

  async enterIdentifier(value) {
    await this.type(this.identifierInput, value);
  }

  async identifierValue() {
    return this.valueOf(this.identifierInput);
  }

  async submit() {
    await this.hideKeyboard();
    await this.tap(this.resetButton);
  }

  async invalidErrorShown(timeout) {
    return this.isTextShown(ForgotPasswordPage.MESSAGES.invalidIdentifier, timeout);
  }
}

module.exports = new ForgotPasswordPage();
module.exports.MESSAGES = ForgotPasswordPage.MESSAGES;
