const { byText, byTextMatches } = require('../helpers/selectors');

const APP_ID = () =>
  driver.isAndroid
    ? process.env.ANDROID_APP_PACKAGE || 'ph.billeasev2.mobile'
    : process.env.IOS_BUNDLE_ID;

class BasePage {
  /** Selector that proves this screen is shown. Subclasses override. */
  get screenMarker() {
    throw new Error(`${this.constructor.name} must define screenMarker`);
  }

  async waitForScreen(timeout = 20000) {
    await $(this.screenMarker).waitForDisplayed({
      timeout,
      timeoutMsg: `${this.constructor.name} was not shown within ${timeout}ms`,
    });
    return this;
  }

  async tap(selector) {
    const el = await $(selector);
    await el.waitForDisplayed();
    await el.click();
  }

  /** Replace a field's content, then hide the keyboard so it cannot cover buttons. */
  async type(selector, value) {
    const el = await $(selector);
    await el.waitForDisplayed();
    await el.click();
    await el.clearValue();
    if (value !== '') await el.setValue(value);
    await this.hideKeyboard();
  }

  async valueOf(selector) {
    return (await $(selector)).getText();
  }

  async hideKeyboard() {
    if (await driver.isKeyboardShown()) await driver.hideKeyboard();
  }

  /** true if the element appears within `timeout` ms, false otherwise (never throws). */
  async isDisplayed(selector, timeout = 5000) {
    try {
      await $(selector).waitForDisplayed({ timeout });
      return true;
    } catch {
      return false;
    }
  }

  async isTextShown(text, timeout = 5000) {
    return this.isDisplayed(byText(text), timeout);
  }

  /** Any connectivity message (exact wording unknown, so match keywords). */
  async networkErrorShown(timeout = 10000) {
    return this.isDisplayed(byTextMatches('(?i).*(internet|connection|network|offline|connect).*'), timeout);
  }

  /**
   * Cold start with cleared app data, so every test starts at onboarding.
   * Notifications are pre-granted so the OS prompt cannot appear mid-test;
   * TC-X-001 passes grantNotifications: false to test the prompt itself.
   */
  static async freshStart({ grantNotifications = true } = {}) {
    const appId = APP_ID();
    await driver.terminateApp(appId);
    if (driver.isAndroid) {
      await driver.execute('mobile: clearApp', { appId }); // also revokes runtime permissions
      if (grantNotifications) {
        await driver.execute('mobile: changePermissions', {
          appPackage: appId,
          permissions: ['android.permission.POST_NOTIFICATIONS'],
          action: 'grant',
        });
      }
    }
    await driver.activateApp(appId);
    if (grantNotifications) {
      // Rarely the OS still shows the prompt; dismiss it if it appears.
      try {
        const deny = await $(BasePage.permissionDenyButton);
        await deny.waitForDisplayed({ timeout: 1500 });
        await deny.click();
      } catch {
        /* prompt not shown */
      }
    }
  }

  static get permissionDenyButton() {
    return driver.isAndroid
      ? 'android=new UiSelector().resourceId("com.android.permissioncontroller:id/permission_deny_button")'
      : '-ios predicate string:label == "Don’t Allow" OR label == "Don\'t Allow"';
  }
}

module.exports = BasePage;
