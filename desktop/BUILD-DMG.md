# Build the SuraObd2 desktop app (.dmg for macOS)

This produces a **double-click .dmg installer** for macOS (and can also build a
Windows .exe and a Linux AppImage). It wraps the SuraObd2 web app in Electron,
whose Chromium engine supports **Web Bluetooth**, so your ELM327 adapter connects
— no browser needed.

## 0. What you need

- A **Mac** (to build a macOS .dmg) with **Node.js 22+** installed.
- That's all for a personal/unsigned build. For a .dmg other people can open
  without macOS warnings you also need an **Apple Developer account ($99/yr)** —
  see "Signing & notarizing" below.

## 1. Build it

```bash
cd desktop
npm install
npm run dist:mac
```

The installers appear in **`desktop/dist/`** as `SuraObd2-1.6.0-arm64.dmg` (Apple
Silicon) and `SuraObd2-1.6.0-x64.dmg` (Intel).
Double-click it, drag SuraObd2 to Applications, done.

To try it without packaging first: `npm start`.

Windows / Linux (run on that OS): `npm run dist:win` / `npm run dist:linux`.

## 2. First launch on macOS (unsigned build)

Without a Developer ID certificate the release workflow signs the app ad-hoc
(`build.mac.identity = "-"`) and checks the signature with `codesign --verify`.
(A build that isn't signed at all keeps Electron's original signature, which no
longer matches the packaged app, so macOS calls it "damaged" and won't open it.)
An ad-hoc signed app is still blocked by Gatekeeper the first time. Either:

- **Right-click** the app in Applications → **Open** → **Open** in the dialog, or
- **System Settings → Privacy & Security** → scroll to the blocked-app notice →
  **Open Anyway**.

macOS will then ask for **Bluetooth permission** the first time you connect an
adapter — allow it.

## 3. Connecting an adapter

Open SuraObd2 → **Bluetooth LE adapter**. The desktop app picks an adapter whose name looks like an OBD
adapter (*OBD, ELM, Vgate, Veepeak, V-Link, Konnwei, iCar, Carista, LELink,
Viecar, Kiwi* or *Scan*) as soon as it sees one. If none shows up within 8 s it
takes the first BLE device found (some adapters have odd names), and after 30 s
with nothing found it stops and the app says no adapter was found. If you have
several BLE devices nearby, keep only the adapter powered on while connecting.
While connecting, the **Connect** button reads **Cancel** and stops the attempt.
(The chooser logic is in `main.js` → `select-bluetooth-device` if you
want to change it.)

## 4. Signing & notarizing (so others can open it cleanly) — optional

Without this, anyone you send the .dmg to must do the right-click→Open step above.
To remove that:

1. Join the **Apple Developer Program** ($99/yr) and create a *Developer ID
   Application* certificate in your Mac's Keychain.
2. Add notarization credentials and let electron-builder sign + notarize:

   ```bash
   export APPLE_ID="you@example.com"
   export APPLE_APP_SPECIFIC_PASSWORD="xxxx-xxxx-xxxx-xxxx"
   export APPLE_TEAM_ID="YOURTEAMID"
   npm run dist:mac
   ```

   electron-builder signs and notarizes automatically when these are set and a
   Developer ID certificate is in the Keychain. (For Bluetooth, hardened runtime
   is on by default; the Info.plist Bluetooth string is already included.)

## 4b. Signing & notarizing in GitHub Actions (automatic releases)

The release workflow (`.github/workflows/release.yml`) already reads signing
credentials from GitHub **repository secrets** and passes them to
electron-builder + the `build/notarize.js` hook. **With no secrets set, builds
stay unsigned and still work** — add the secrets and the next release is signed
and notarized automatically, no code changes needed.

Add these under **repo → Settings → Secrets and variables → Actions → New
repository secret**:

| Secret | What it is |
| --- | --- |
| `APPLE_ID` | your Apple account email |
| `APPLE_APP_SPECIFIC_PASSWORD` | an app-specific password from appleid.apple.com → Sign-In and Security |
| `APPLE_TEAM_ID` | your 10-character Developer Team ID (membership page) |
| `MAC_CSC_LINK` | your *Developer ID Application* certificate exported as a `.p12`, then base64-encoded (`base64 -i cert.p12 \| pbcopy`) |
| `MAC_CSC_KEY_PASSWORD` | the password you set when exporting that `.p12` |

For a signed **Windows** `.exe`, add `WIN_CSC_LINK` (your code-signing
certificate as base64 `.p12`) and `WIN_CSC_KEY_PASSWORD`. Linux AppImages are
not signed this way and need nothing.

After adding the secrets, cut a new release (e.g. tag `v1.6.1`) and the
installers come out signed — no Gatekeeper or SmartScreen warnings.

## 5. Hosting the download

You normally don't build by hand: pushing a `v*` tag runs
`.github/workflows/release.yml`, which builds the .dmg, .exe, .AppImage and
.apk, publishes them on GitHub Releases with a `SHA256SUMS.txt`, and the
[download page](https://sura-borino.github.io/SuraObd2/) links to the
newest files. A hand-built .dmg can be shared from anywhere; there's no store
or review for a direct download.

## Notes

- The app loads the web UI from `app/`. When you update SuraObd2, re-run
  `npm run dist:mac` (it recopies the latest web files first).
- `copy:app` also writes `app/build-info.js` with the version from
  `package.json` (the release workflow sets it from the tag). That is how the
  app shows its version and knows when to show the update notice, which
  checks the GitHub Pages site about once a day and can be turned off in
  Settings.
- **Self-update** lives in `updater.js` (main process) and `preload.js`. It
  reads the newest release from the GitHub API (or, when the API doesn't
  answer, from the release's `SHA256SUMS.txt`), downloads the `.dmg` for this
  Mac's chip (or the Windows `.exe`, or the Linux `.AppImage`), verifies it
  against `SHA256SUMS.txt`, and installs it. So keep the release asset names
  (`SuraObd2-<ver>-arm64.dmg`, `-x64.dmg`, `SuraObd2 Setup <ver>.exe`,
  `SuraObd2-<ver>.AppImage`) and the checksum file as they are. On macOS the
  app mounts the `.dmg`, copies the new `SuraObd2.app` next to the old one with
  `ditto`, swaps the two and restarts (no shell script is involved). Without write
  access to the app's folder it opens the `.dmg` instead.
- The icon comes from `build/icon.png` (the 512px gauge icon). For a crisper
  result you can replace it with a 1024×1024 PNG.
- Serial (USB/classic Bluetooth) is browser-only and not part of this desktop
  build; the desktop app uses BLE, same as the phone apps.
