const BasePage = require('./BasePage');
const OnboardingPage = require('./OnboardingPage');
const { byId } = require('../helpers/selectors');

/** Installment calculator screen with "Log in" / "Sign up" entry points. */
class LandingPage extends BasePage {
  get screenMarker() {
    return byId('btn_log_in');
  }

  get loginButton() {
    return byId('btn_log_in');
  }

  get signUpButton() {
    return byId('sign_up');
  }

  /** Fresh app start → onboarding → landing. */
  async open(startOpts) {
    await BasePage.freshStart(startOpts);
    try {
      await OnboardingPage.waitForScreen(30000);
    } catch {
      // A slow device sometimes stalls or closes the app on start: try one more clean start.
      await BasePage.freshStart(startOpts);
    }
    await OnboardingPage.getStarted();
    return this.waitForScreen();
  }

  async goToLogin() {
    await this.tap(this.loginButton);
  }

  async goToSignUp() {
    await this.tap(this.signUpButton);
  }
}

module.exports = new LandingPage();
