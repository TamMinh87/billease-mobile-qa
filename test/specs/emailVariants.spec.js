const ForgotPasswordPage = require('../../src/pages/ForgotPasswordPage');
const LoginPage = require('../../src/pages/LoginPage');
const { fakeAccount, emailFormat, emailLoginVariants } = require('../../src/data/testData');

describe('Email variants', () => {
  // Real mailbox domains are only typed here, never submitted.
  describe('format validation (typed only, never submitted)', () => {
    before(async () => {
      await ForgotPasswordPage.open();
    });

    for (const row of emailFormat) {
      it(`${row.id} ${row.title}`, async () => {
        await ForgotPasswordPage.enterIdentifier(row.value);
        // A short wait is enough to confirm an error does NOT appear.
        expect(await ForgotPasswordPage.invalidErrorShown(row.valid ? 1500 : 5000)).toBe(!row.valid);
      });
    }
  });

  // example.com addresses only: no real mailbox or account is touched.
  describe('login with alias variants of an unregistered example.com address', () => {
    before(async () => {
      await LoginPage.open();
    });

    for (const row of emailLoginVariants) {
      it(`${row.id} ${row.title}`, async () => {
        await LoginPage.login(row.value, fakeAccount.password);
        expect(await LoginPage.isTextShown(LoginPage.MESSAGES.badCredentials, 20000)).toBe(true);
      });
    }
  });
});
