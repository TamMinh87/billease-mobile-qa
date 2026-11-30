const { config: shared } = require('./wdio.shared.conf');

// iOS status: NOT YET VERIFIED. App Store builds cannot run on the Simulator, so this
// targets a real iPhone with BillEase installed from the App Store. See README "iOS".
exports.config = {
  ...shared,
  capabilities: [
    {
      platformName: 'iOS',
      'appium:automationName': 'XCUITest',
      'appium:udid': process.env.IOS_UDID,
      'appium:platformVersion': process.env.IOS_PLATFORM_VERSION || undefined,
      'appium:bundleId': process.env.IOS_BUNDLE_ID,
      'appium:xcodeOrgId': process.env.IOS_XCODE_ORG_ID,
      'appium:xcodeSigningId': 'Apple Development',
      'appium:updatedWDABundleId': process.env.IOS_WDA_BUNDLE_ID,
      'appium:noReset': true,
      'appium:autoAcceptAlerts': false,
      'appium:newCommandTimeout': 240,
    },
  ],
};
