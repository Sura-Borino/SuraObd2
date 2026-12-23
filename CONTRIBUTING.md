# Contributing to SuraObd2

Thanks for helping make SuraObd2 better. It's a free, ad-free OBD2 scanner, and
reports from real cars and real adapters are the most valuable thing you can
give it. You don't need to write code to contribute.

By taking part you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Report a bug.** Something wrong with a reading, a connection that fails, a
  screen that looks broken.
- **Report a car or adapter.** Tell us what worked and what didn't on your car
  and adapter, even if everything worked. This is how brand guides and
  vehicle coverage improve.
- **Suggest a feature** for diagnostics, live data, the HUD or anything else.
- **Fix something** with a pull request: code, fault-code text, brand guides,
  translations of wording, or the docs.

## Reporting a bug

The easiest way is the **Report a problem** button on the app's home screen
or in Settings. It fills in the app version, platform and any recent errors
for you (never your VIN), shows you the report, and opens a GitHub issue you
can edit before submitting. You can also open an issue with the **Bug
report** template. Please include:

- **Where you ran it**: the web app (which browser, e.g. Chrome on Android,
  Bluefy on iPhone), the desktop app (macOS, Windows or Linux), or the
  Android/iOS app, and the version.
- **Your car**: make, model, year, engine, and petrol or diesel. Don't post
  your full VIN; the first 11 characters are enough.
- **Your adapter**: brand or name as it shows in the Bluetooth list, and
  whether it's BLE, classic Bluetooth or USB. SuraObd2 supports BLE adapters;
  the USB/classic route in desktop Chrome or Edge is untested.
- **What happened and what you expected**, with steps to reproduce it.
- **Screenshots**, if they help. Check them for your VIN or number plate first.
- Whether it also happens in **Demo mode**. If it does, it's an app bug; if
  it doesn't, it's probably specific to your car or adapter.

## Reporting a security problem

Please **don't open a public issue** for a security problem. Use
[private vulnerability reporting](../../security/advisories/new) on this
repository instead. See [SECURITY.md](SECURITY.md) for what the app does to
stay safe.

## Suggesting a feature

Open an issue with the **Feature request** template. Say what problem it
solves for you and, if it's car-specific, which cars it applies to. Some
things can't be added; see "Out of scope" below.

## How the project is laid out

| Path | What it is |
|---|---|
| `index.html` | The whole web app: HTML, CSS and JavaScript in one file, with no build step |
| `sw.js` | Service worker: keeps a copy of the app so it opens without internet |
| `tests/` | Replays real drive logs through the app and checks what it detects |
| `fonts/`, `*.png`, `manifest.webmanifest` | Fonts, icons and the PWA manifest served with the app |
| `get/` | The download page published to GitHub Pages |
| `screens/` | Screenshots used in the README and download page |
| `desktop/` | Electron wrapper for macOS, Windows and Linux ([BUILD-DMG.md](desktop/BUILD-DMG.md), [BUILD-WINDOWS.md](desktop/BUILD-WINDOWS.md)) |
| `native/` | Capacitor wrapper for Android and iOS, with the native BLE bridge in `src/ble-bridge.js` ([BUILD-NATIVE.md](native/BUILD-NATIVE.md)) |
| `.github/workflows/` | `pages.yml` publishes the site; `tests.yml` runs `tests/`; `release.yml` builds and releases installers when a `v*` tag is pushed |

Almost every change to the app itself is a change to `index.html`. The
desktop and native apps copy that file in at build time, so they pick up
your change automatically.

## Running it locally

The web app needs no install and no build:

```bash
git clone https://github.com/Sura-Borino/SuraObd2.git
cd suraobd2
python3 -m http.server 8000      # or any static file server
```

Open <http://localhost:8000> in **Chrome or Edge**. Web Bluetooth only works
over HTTPS or on `localhost`, so opening the file directly with `file://`
won't connect to an adapter.

No car or adapter to hand? Choose a **Demo** car from the connection menu.
Demo mode exercises every screen and works in any browser, Safari included.

To replay the real drive logs through the app's detectors (limp-home, key-off,
gaps and so on) after a change:

```bash
cd tests && npm install && npx playwright install chromium && npm test
```

Before adding a log to `tests/logs/`, remove the VIN, the date and the time of day.

To work on the wrappers you need **Node.js 22 or newer** (the release
workflow uses 22):

- **Desktop:** `cd desktop && npm install && npm start`
- **Android / iOS:** `cd native && npm install && npm run build:www && npx cap sync`,
  then follow [native/BUILD-NATIVE.md](native/BUILD-NATIVE.md)

## Making a pull request

1. **Open an issue first** for anything bigger than a small fix, so we can
   agree on the approach before you spend time on it.
2. Fork the repo and create a branch from `main` with a short descriptive
   name, e.g. `fix-volvo-oil-temp`.
3. Make your change. Keep each pull request to one fix or feature.
4. **Test it** (see the checklist below).
5. Open the pull request against `main`. Say what it changes, why, and how
   you tested it, including the car and adapter if you tested on a real one.
   Link the issue it fixes, e.g. `Fixes #12`.

Pushing to `main` redeploys the website, so pull requests are reviewed before
they're merged. Please be patient; this is a small, free project.

### Testing checklist

- [ ] The app loads with no errors in the browser console.
- [ ] **Demo mode** works for the screens you touched.
- [ ] It looks right on a **phone-sized** screen and on a **desktop** screen,
      and in both a dark background and the **Light** background.
- [ ] If you changed connection or protocol code: tested on a **real adapter
      and car**, and you've said which ones in the pull request.
- [ ] If you changed `desktop/` or `native/`: the app still builds with the
      steps in its BUILD file.

## Code guidelines

SuraObd2 is deliberately small and self-contained. Please keep it that way.

- **Keep the web app in `index.html`.** No frameworks, no bundler and no build
  step for the web app.
- **No new network requests, CDNs or third-party scripts.** The app ships its
  own fonts and loads nothing from other servers. The strict
  Content-Security-Policy in `index.html` will block anything that isn't
  same-origin. The only exceptions are the opt-in VIN and photo lookup, which
  is off by default, and the installed apps' daily update check, which only
  fetches a version number from the project's GitHub Pages site (the desktop
  updater falls back to GitHub's public release list from its own session).
  Exports such as the drive report and the zip of all logs are built in the
  app, without a library.
- **No tracking, analytics, cookies, ads or accounts.** Data stays on the
  user's device in `localStorage`, under keys starting with `obd.`.
- **Escape outside data.** Anything from an adapter, a VIN decode or an online
  lookup must go through `esc()` before it is put into the page.
- **Don't guess.** If a car doesn't report a value, show **N/A** rather than an
  estimate dressed up as a reading. Clearly label anything that is estimated.
- **Write for drivers, not engineers.** Fault-code descriptions and on-screen
  text should be plain English that someone without a workshop can act on.
  Metric units come first; imperial is a setting.
- **Match the surrounding style** in the file you're editing: indentation,
  naming and how existing features are structured.
- **Don't weaken the hardening** in `desktop/main.js` or
  `native/capacitor.config.json` (sandboxing, permission and network
  allow-lists). If a change needs it, explain why in the pull request and
  update [SECURITY.md](SECURITY.md) in the same pull request.

## Out of scope

Some things can't be part of SuraObd2, so pull requests for them won't be
merged:

- Code, data or files taken from manufacturers' dealer software (VIDA, ODIS,
  XENTRY, Techstream and the like), or anything else you don't have the right
  to share.
- Coding, adaptations, key or immobiliser programming, or ECU flashing.
- Getting around security gateways, SERMI security access or emissions
  controls.
- Anything that sends user data off the device without the user switching it
  on.

## Never commit secrets

Don't commit signing keys, keystores, certificates, passwords or `.env`
files. `.gitignore` already blocks the common ones (`*.jks`, `*.p12`,
`*.keystore` and so on). Release signing is done in GitHub Actions with
repository secrets, so contributors never need them.

## License

By contributing, you agree that your contributions are licensed under the
project's [PolyForm Noncommercial License 1.0.0](LICENSE).

## Questions

Open an issue and ask. There are no silly questions, especially about cars.
