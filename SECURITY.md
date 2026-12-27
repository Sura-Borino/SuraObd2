# SuraObd2 — Security & Privacy

Last reviewed: 2026-12-21 (v1.7.0)

## Reporting a vulnerability

Please **don't open a public issue** for a security problem. Use
[private vulnerability reporting](https://github.com/Sura-Borino/SuraObd2/security/advisories/new)
on this repository instead. Fixes go into the newest release, so please
check that the problem is still there in the latest version first.

| Version | Supported |
|---|---|
| 1.6.x (latest) | Yes |
| Older | No, please update |

## The honest headline

No software can promise "no virus or malware can ever get in" — anyone who
promises that is selling something. What a well-built app *can* do is make the
attack surface as small as possible and give users a way to verify that what
they downloaded is exactly what we published. SuraObd2 is built that way, and
this document lists exactly what is done and what you still need to do.

## Why this app is low-risk by design

- **No backend, no account, no database.** The app is a single static HTML
  file plus fonts and icons. There is no server to breach and no stored
  user data to steal.
- **No tracking.** No analytics, no cookies, no ads, no third-party scripts.
  Nothing is loaded from a CDN — all JavaScript is inline and all fonts are
  shipped with the app, so there is not even a request to Google Fonts.
- **Everything stays on the device.** Scan history, settings and your own car
  photos live only in the browser's local storage on your device.
- **The VIN/model + photo lookup is off by default.** It can be switched on in
  Settings or with the "Find the full specs" button; only then does the app
  contact the US NHTSA VIN database and Wikimedia Commons. The database gets the
  VIN without the serial number and the check digit, and its answer is kept on
  the device. This is disclosed in the app's Privacy section and the
  toggle itself.
- **The update check only fetches a version number.** The installed apps
  (desktop and Android) fetch `version.json` from the project's GitHub Pages
  site about once a day to see if a newer release is out. If that site doesn't
  answer, the desktop app asks GitHub's public release list
  (`api.github.com`) instead, from its separate updater session. Neither
  request carries anything about the user or the car, and the check can be
  turned off in Settings. The web app doesn't check, because it always loads
  the newest version.
- **Updates install only when the user presses the button, and only after a
  checksum match.** In the desktop app, **Download and install** asks the GitHub
  API for the newest release, downloads the installer for that computer from
  this project's own releases (any other URL is refused), and checks its
  SHA-256 against the release's `SHA256SUMS.txt`. A file with a missing or
  wrong checksum is deleted and never run. On Android the button opens the
  `.apk` link from the release, and Android's installer asks before installing.
- **Reports and exports are made on the device.** The drive report, every CSV
  file and the "all logs as one zip" download are built in the app itself, with
  no third-party library and no upload; they only go where the user saves or
  shares them. Demo scans are kept in their own list and file, so demo data
  never mixes with the user's real scan history.
- **Report a problem never sends anything by itself.** It shows the user the
  whole report (app version, platform, recent errors, never the VIN) and only
  opens GitHub in the user's own browser when they press **Send on GitHub**.

## Hardening applied to the web app

- **Strict Content-Security-Policy** (meta tag): `default-src 'self'`. Scripts
  and styles are same-origin only (plus the app's own inline code). The only
  permitted outbound connections are the opt-in lookup hosts
  (`vpic.nhtsa.dot.gov`, `*.wikimedia.org`) and the update check
  (`sura-borino.github.io`). `object-src 'none'`,
  `base-uri 'self'`, `form-action 'none'`, `frame-src 'none'`. This blocks
  injected scripts, data exfiltration to unknown hosts, and clickjacking via
  embedded frames.
- **`X-Content-Type-Options: nosniff`** and **`referrer: no-referrer`** — the
  browser won't second-guess content types, and outbound links (e.g. the
  donate link) leak no referrer URL.
- **Output encoding.** All external/decoded data (VIN decode results, model
  names) is HTML-escaped via `esc()` before it touches the DOM — no XSS path
  from the lookup APIs.

## Hardening applied to the desktop app (Electron)

- **Bluetooth adapter picker.** When the page asks for a Bluetooth device, the
  main process picks an adapter whose name looks like an OBD adapter, takes the
  first device found only after 8 s with none, and gives up after 30 s. The
  page gets only the chosen device, never a list of the other Bluetooth
  devices nearby.
- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`,
  `webviewTag: false`, `webSecurity: true` — the page cannot reach Node.js,
  the filesystem, or `child_process`.
- **Permissions are allow-listed** to Bluetooth and geolocation only; camera,
  microphone, USB, HID, MIDI and notifications are denied.
- **Network allow-list.** A `webRequest` filter cancels every request that is
  not the local app file, one of the opt-in lookup hosts, or the project's
  GitHub Pages site (for the update check).
- **Current Electron.** The desktop app is built on Electron 45, so it gets
  Chromium's latest security fixes.
- **No remote navigation.** `will-navigate` and `setWindowOpenHandler` keep the
  window pinned to the local app; external links open in the user's real
  browser instead of inside the app.
- **Single-instance lock** so a second launch can't inject switches.
- **One small preload API.** `preload.js` exposes only `window.SuraDesktop.update`
  (check, download, install, cancel, open the release page) through
  `contextBridge`. The main process answers it only for the local app page.
  Updater requests run in their own session, outside the page's network
  allow-list, so the page itself still cannot reach GitHub's API or file hosts.

## Hardening applied to the mobile app (Capacitor)

- `cleartext: false` (HTTPS only), `allowMixedContent: false`.
- `allowNavigation` limited to the three lookup hosts.
- iOS `limitsNavigationsToAppBoundDomains: true`.
- Android remote web-contents debugging disabled in release builds.
- The update check's `fetch` is limited by the same Content-Security-Policy as
  the web app.

## Verifying your download

- Every release on GitHub is built by GitHub Actions from the public source,
  and ships a `SHA256SUMS.txt`. Compare it with `shasum -a 256 <file>` (macOS,
  Linux) or `Get-FileHash <file>` (Windows).
- The **Android `.apk` is signed** with the project's own release key, so each
  new version installs over the old one. If Android ever says the signature
  doesn't match, don't install it.
- The **macOS and Windows installers are not code-signed yet**, so the first
  launch shows a Gatekeeper or SmartScreen warning. The download page explains
  how to open them. Signing turns on automatically once certificates are added
  (see `desktop/BUILD-DMG.md`).
- Signing keys live only in GitHub Actions repository secrets and are never
  committed.

## Dependencies

The web app has **no third-party code at all**. The wrappers use a small set
of build tools (Electron 45 and electron-builder for desktop; Capacitor 6, the
community BLE plugin and Vite 8 for Android/iOS), kept up to date when
security fixes come out.

## What this app will never do

It never reads files outside its own folder, never runs commands on your
machine, never sends anything about you or your car anywhere unless you ask
it to, and never collects personal data. If a future
build needs any of that, it belongs in this document first.
