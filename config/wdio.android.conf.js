const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { config: shared } = require('./wdio.shared.conf');

const APP_PACKAGE = process.env.ANDROID_APP_PACKAGE || 'ph.billeasev2.mobile';
const UDID = process.env.ANDROID_UDID || 'emulator-5554';

/**
 * The app switches its launcher activity-alias at runtime (seen: DefaultAppAlias →
 * CloneAppAlias), so a hard-coded activity breaks. Ask the device which one is live.
 */
function resolveLauncherActivity() {
  if (process.env.ANDROID_APP_ACTIVITY) return process.env.ANDROID_APP_ACTIVITY;
  const adb = path.join(process.env.ANDROID_HOME || `${process.env.HOME}/Library/Android/sdk`, 'platform-tools/adb');
  const out = execFileSync(adb, ['-s', UDID, 'shell', 'cmd', 'package', 'resolve-activity', '--brief', APP_PACKAGE], {
    encoding: 'utf8',
  });
  const component = out.trim().split('\n').pop(); // e.g. ph.billeasev2.mobile/.CloneAppAlias
  const activity = component.split('/')[1];
  if (!activity) throw new Error(`Cannot resolve launcher activity for ${APP_PACKAGE}: ${out}`);
  return activity.startsWith('.') ? APP_PACKAGE + activity : activity;
}

exports.config = {
  ...shared,
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:udid': UDID,
      'appium:platformVersion': process.env.ANDROID_PLATFORM_VERSION || undefined,
      // The app is installed beforehand (npm run app:install:android) because the
      // Play build ships as split APKs (.apks). Appium only launches it.
      'appium:appPackage': APP_PACKAGE,
      'appium:appActivity': resolveLauncherActivity(),
      'appium:appWaitActivity': '*',
      'appium:noReset': true, // tests reset state themselves via BasePage.freshStart()
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 240,
      'appium:uiautomator2ServerLaunchTimeout': 90000,
      'appium:uiautomator2ServerInstallTimeout': 90000,
      'appium:disableWindowAnimation': true,
    },
  ],
};
