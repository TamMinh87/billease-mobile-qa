const BasePage = require('./BasePage');
const { byId } = require('../helpers/selectors');

/** First-launch carousel ("Build your Credit limit" ... "Get started"). */
class OnboardingPage extends BasePage {
  get screenMarker() {
    return byId('btn_continue');
  }

  async getStarted() {
    await this.waitForScreen();
    await this.tap(byId('btn_continue'));
  }
}

module.exports = new OnboardingPage();
