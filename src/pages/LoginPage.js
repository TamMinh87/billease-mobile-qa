const BasePage = require('./BasePage');
const LandingPage = require('./LandingPage');
const { byId, byDesc, byText } = require('../helpers/selectors');

class LoginPage extends BasePage {
  get screenMarker() {
    return byId('ComposeHost_LogInScreen_title');
  }

  get identifierInput() {
    return byId('login_input_email_or_phone');
  }
  get passwordInput() {
    return byId('login_input_password');
  }
  get showPasswordToggle() {
    return byDesc('Show password');
  }
  get hidePasswordToggle() {
    return byDesc('Hide password');
  }
  get loginButton() {
    return byId('btn_log_in');
  }
  get forgotPasswordLink() {
    return byId('login_link_forgot_password');
  }
  get signUpLink() {
    return byId('login_link_sign_up');
  }
  get helpLink() {
    return byId('login_link_help');
  }
  get oneTimeCodeLink() {
    return byId('login_link_one_time_code');
  }
  get backButton() {
    return byId('back_btn');
  }

  static MESSAGES = Object.freeze({
    required: 'This field is required',
    invalidIdentifier: 'Invalid email or mobile',
    badCredentials: 'Unable to sign in. Please check your credentials and try again.',
  });

  async open() {
    await LandingPage.open();
    await LandingPage.goToLogin();
    return this.waitForScreen();
  }

  async login(identifier, password) {
    await this.type(this.identifierInput, identifier);
    await this.type(this.passwordInput, password);
    await this.tap(this.loginButton);
  }

  async enterIdentifier(value) {
    await this.type(this.identifierInput, value);
  }

  async enterPassword(value) {
    await this.type(this.passwordInput, value);
  }

  async submit() {
    await this.hideKeyboard();
    await this.tap(this.loginButton);
  }

  async identifierValue() {
    return this.valueOf(this.identifierInput);
  }

  async passwordFieldText() {
    return this.valueOf(this.passwordInput);
  }

  async togglePasswordVisibility() {
    const show = await $(this.showPasswordToggle);
    await ((await show.isExisting()) ? show : $(this.hidePasswordToggle)).click();
  }

  async countOfMessage(message) {
    return (await $$(byText(message))).length;
  }
}

module.exports = new LoginPage();
module.exports.MESSAGES = LoginPage.MESSAGES;
