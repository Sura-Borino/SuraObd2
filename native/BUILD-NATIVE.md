# Ship SuraObd2 as a native iOS & Android app (Capacitor)

This turns the SuraObd2 web app into a real App Store / Google Play app. The
Bluetooth layer is handled natively by **@capacitor-community/bluetooth-le**
(CoreBluetooth on iOS, the Android BLE stack on Android), so the ELM327 adapter
works on **iPhone too** — which plain Web Bluetooth never allows.

The SuraObd2 web app already detects the native bridge: if `window.SuraNativeBLE`
exists it uses it automatically, otherwise it falls back to browser Web Bluetooth.
You don't need to change the app's code.

---

## 0. What you need

| For | You need | Cost |
|-----|----------|------|
| Both | Node.js 22+ | free |
| Android | Android Studio | free |
| Android | Google Play Developer account | **$25 once** |
| iOS | A Mac + Xcode | free (needs a Mac) |
| iOS | Apple Developer Program | **$99 / year** |

## 1. Set up the project

```bash
cd native
npm install
npx cap init SuraObd2 app.suraobd2   # already configured in capacitor.config.json; skip if it complains
```

## 2. Build the web bundle (web app + BLE bridge)

```bash
npm run build:www
```

This copies `index.html`, the icons, fonts and manifest from the parent folder
into `www/`, writes `www/build-info.js` with the app version (from
`APP_VERSION`, or `desktop/package.json`), bundles the BLE bridge to
`www/ble-bridge.js` with Vite, and injects the `<script>` tags. The version
file is what makes the app show its version and the update notice.

> **macOS note:** `scripts/build-www.sh` uses GNU `sed`. On macOS either run it
> with `gsed` (`brew install gnu-sed`), or just add this line yourself right
> before `</body>` in `www/index.html`:
> `<script type="module" src="ble-bridge.js"></script>`

## 3. Add the platforms

```bash
npm run add:android      # creates android/
npm run add:ios          # creates ios/   (Mac only)
npx cap sync
```

## 4. Permissions (do this once)

**iOS** — in `ios/App/App/Info.plist` add:

```xml
<key>NSBluetoothAlwaysUsageDescription</key>
<string>SuraObd2 connects to your OBD2 Bluetooth adapter to read the car.</string>
```

**Android** — `npx cap sync` adds the BLE permissions, but confirm
`android/app/src/main/AndroidManifest.xml` contains:

```xml
<uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
```

## 5. Run on a device

```bash
npm run open:android     # opens Android Studio → press Run
npm run open:ios         # opens Xcode → select your device → Run
```

Test: open the app → **Bluetooth LE adapter** → the OS Bluetooth picker appears →
choose your ELM327 → it connects and scans. (Use a real device, not a simulator —
simulators have no Bluetooth.)

## 6. Publish

- **Android:** in Android Studio, *Build → Generate Signed Bundle/APK → Android App
  Bundle (.aab)*, then upload it in the Google Play Console.
- **iOS:** in Xcode, *Product → Archive → Distribute App → App Store Connect*,
  then submit for review in App Store Connect.

## Updating the app later

When you change the SuraObd2 web app, just re-run:

```bash
npm run build:www && npx cap sync
```

then rebuild in Android Studio / Xcode.

## Notes & gotchas

- **Icons / splash:** replace the generated icons with `icon-512.png` (there's a
  helper: `npx @capacitor/assets generate` reads an `assets/` folder).
- **App Store review:** Apple can reject apps that are *only* a web view. SuraObd2
  has native Bluetooth and real on-device function, which helps, but present it as
  a diagnostic tool, not "a website in a box".
- **The BLE bridge** (`src/ble-bridge.js`) is written to the plugin's documented
  API. Test it on a real adapter first; if a particular adapter uses an unusual
  characteristic layout, that file is the one place to adjust.
- **Serial (USB/classic Bluetooth)** connection is desktop-browser only and is
  not part of the native app; the native app uses BLE.

## Signing the Android .apk in GitHub Actions

You don't have to build the Android app by hand. Pushing a `v*` tag runs
`.github/workflows/release.yml`, which builds a signed
`SuraObd2-<version>.apk` and attaches it to the GitHub Release, and the
[download page](https://theherlevgamer3-afk.github.io/suraobd2/) links to it.
The app checks about once a day for a newer version and shows a download
link when one is out (this can be turned off in Settings).

The release workflow signs the .apk with a fixed key, so each new version installs
over the old one. It reads two repository secrets (Settings → Secrets and variables → Actions):

| Secret | Value |
|--------|-------|
| `ANDROID_KEYSTORE` | the keystore file, base64-encoded (`base64 -w0 suraobd2.jks`) |
| `ANDROID_KEYSTORE_PASSWORD` | the keystore and key password (key alias `suraobd2`) |

Keep a private backup of the keystore. If it is lost, the next .apk can't be installed
over the old one, and everyone has to uninstall first. Without the secrets the workflow
still builds, but with a throwaway debug key.
