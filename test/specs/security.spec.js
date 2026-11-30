const LoginPage = require('../../src/pages/LoginPage');
const { fakeAccount, securityInputs } = require('../../src/data/testData');

const { MESSAGES } = LoginPage;

// Basic, non-intrusive checks on the production app.
describe('Security (basic)', () => {
  beforeEach(async () => {
    await LoginPage.open();
  });

  it('TC-SEC-001 password field is a secure text input @smoke', async () => {
    await expect($(LoginPage.passwordInput)).toHaveAttribute('password', 'true');
  });

  for (const row of securityInputs) {
    it(`${row.id} ${row.title}`, async () => {
      await LoginPage.enterIdentifier(row.value);
      await LoginPage.enterPassword(row.value);
      await LoginPage.submit();
      expect(await LoginPage.isTextShown(MESSAGES.invalidIdentifier)).toBe(true);
      await LoginPage.waitForScreen(3000); // no crash, no navigation
    });
  }

  it('TC-SEC-004 does not write the email or password to logcat @backend', async () => {
    await driver.getLogs('logcat'); // drain earlier entries
    const { email, password } = fakeAccount;
    await LoginPage.login(email, password);
    expect(await LoginPage.isTextShown(MESSAGES.badCredentials, 20000)).toBe(true);
    const logs = (await driver.getLogs('logcat')).map((l) => l.message);
    expect(logs.length).toBeGreaterThan(0); // an empty log would make the check meaningless
    const joined = logs.join('\n');
    expect(joined.includes(password)).toBe(false);
    expect(joined.includes(email)).toBe(false);
  });
});
