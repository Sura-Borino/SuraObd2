// electron-builder afterSign hook: notarize the macOS app with Apple.
//
// It runs automatically after signing, but ONLY does anything when the three
// Apple secrets are present in the environment. With no secrets (today's free
// build) it prints a line and exits cleanly, so the unsigned build still works.
//
// To enable notarization, add these GitHub Actions secrets (see BUILD-DMG.md):
//   APPLE_ID                      your Apple account email
//   APPLE_APP_SPECIFIC_PASSWORD   an app-specific password from appleid.apple.com
//   APPLE_TEAM_ID                 your 10-char Developer Team ID
// plus the signing certificate (MAC_CSC_LINK / MAC_CSC_KEY_PASSWORD).

const { notarize } = require('@electron/notarize');

exports.default = async function notarizing(context) {
  const { electronPlatformName, appOutDir } = context;
  if (electronPlatformName !== 'darwin') return;

  const { APPLE_ID, APPLE_APP_SPECIFIC_PASSWORD, APPLE_TEAM_ID } = process.env;
  if (!APPLE_ID || !APPLE_APP_SPECIFIC_PASSWORD || !APPLE_TEAM_ID) {
    console.log('[notarize] Apple credentials not set — skipping notarization (unsigned build).');
    return;
  }

  const appName = context.packager.appInfo.productFilename;
  console.log(`[notarize] Notarizing ${appName}.app with Apple…`);
  await notarize({
    tool: 'notarytool',
    appPath: `${appOutDir}/${appName}.app`,
    appleId: APPLE_ID,
    appleIdPassword: APPLE_APP_SPECIFIC_PASSWORD,
    teamId: APPLE_TEAM_ID,
  });
  console.log('[notarize] Done.');
};
