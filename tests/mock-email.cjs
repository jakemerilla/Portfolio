// Test-only provider stub. Never contacts the email service.
global.fetch = async (url, options) => {
  if (url !== 'https://api.resend.com/emails') throw new Error('Unexpected request');
  require('node:fs').appendFileSync(process.env.TEST_EMAIL_LOG, options.body + '\n');
  return {ok:true};
};
