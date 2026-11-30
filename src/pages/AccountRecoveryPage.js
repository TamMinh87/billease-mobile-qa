const BasePage = require('./BasePage');
const { byId, byText } = require('../helpers/selectors');

/**
 * Shown after Reset on Forgot password for an unknown identifier:
 * intro screen → "Your account information" form.
 * Tests never submit the form: that would start a real recovery request.
 */
class AccountRecoveryPage extends BasePage {
  get screenMarker() {
    return byText('Account recovery');
  }

  get accountInfoTitle() {
    return byText('Your account information');
  }
  get accountInfoContinue() {
    return byId('ComposeHost_AccountInfoScreen_btn_continue');
  }
  get accountInfoCancel() {
    return byId('ComposeHost_AccountInfoScreen_btn_cancel');
  }

  async continue() {
    await this.tap(byText('CONTINUE'));
    await $(this.accountInfoTitle).waitForDisplayed();
  }
}

module.exports = new AccountRecoveryPage();
