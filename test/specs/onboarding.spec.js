const BasePage = require('../../src/pages/BasePage');
const OnboardingPage = require('../../src/pages/OnboardingPage');
const LandingPage = require('../../src/pages/LandingPage');

describe('Onboarding (entry to all three flows)', () => {
  it('TC-X-001 first launch asks for notifications and "Don\'t allow" lets the user continue', async () => {
    await BasePage.freshStart({ grantNotifications: false });
    const deny = await $(BasePage.permissionDenyButton);
    await deny.waitForDisplayed({ timeout: 20000 });
    await deny.click();
    await OnboardingPage.waitForScreen();
  });

  it('TC-X-002 "Get started" leads to the landing screen with Log in and Sign up @smoke', async () => {
    await LandingPage.open();
    await expect($(LandingPage.loginButton)).toBeDisplayed();
    await expect($(LandingPage.signUpButton)).toBeDisplayed();
  });
});
