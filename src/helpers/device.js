// Android device helpers. `mobile: shell` needs Appium's relaxedSecurity (set in wdio.shared.conf.js).

async function shell(command, args = []) {
  return driver.execute('mobile: shell', { command, args });
}

async function setAirplaneMode(on) {
  if (!driver.isAndroid) throw new Error('setAirplaneMode: Android only');
  await shell('cmd', ['connectivity', 'airplane-mode', on ? 'enable' : 'disable']);
  await driver.pause(on ? 2000 : 4000); // let the network state settle
}

/** Rotate the device (0 = portrait, 1 = 90°, 2 = 180°, 3 = 270°) with auto-rotate off. */
async function setDeviceRotation(rotation) {
  if (!driver.isAndroid) throw new Error('setDeviceRotation: Android only');
  await shell('settings', ['put', 'system', 'accelerometer_rotation', '0']);
  await shell('settings', ['put', 'system', 'user_rotation', String(rotation)]);
}

async function backgroundApp(seconds) {
  await driver.execute('mobile: backgroundApp', { seconds });
}

/** Android inputType of the focused field (e.g. 0x2 number, 0x3 phone, 0x21 email), flags masked off. */
async function focusedInputType() {
  if (!driver.isAndroid) throw new Error('focusedInputType: Android only');
  const out = await shell('dumpsys', ['input_method']);
  const m = /inputType=0x([0-9a-f]+)/.exec(out);
  if (!m) throw new Error('No focused input found in dumpsys input_method');
  return parseInt(m[1], 16) & 0xfff; // class (0xf) + variation (0xff0)
}

const INPUT_TYPE = Object.freeze({ NUMBER: 0x2, PHONE: 0x3, EMAIL: 0x21 });

module.exports = { setAirplaneMode, setDeviceRotation, backgroundApp, focusedInputType, INPUT_TYPE };
