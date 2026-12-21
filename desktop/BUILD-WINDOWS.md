# Build the SuraObd2 desktop app (.exe for Windows)

Same Electron project as the macOS `.dmg` — it produces a Windows **installer
`.exe`** (NSIS). Electron's engine supports Web Bluetooth, so your ELM327 adapter
connects in the app, no browser needed.

## 0. What you need

- A **Windows PC** with **Node.js 22+** (building on Windows is the reliable path;
  cross-building from Mac/Linux is possible but fiddly).
- That's all for a personal/unsigned build. To remove the SmartScreen warning for
  other people you need a **code-signing certificate** (see below).

## 1. Build it

```powershell
cd desktop
npm install
npm run dist:win
```

The installer appears in **`desktop\dist\`** as `SuraObd2 Setup 1.7.0.exe`.
Run it to install; launch SuraObd2 from the Start menu.

To try it without packaging: `npm start`.

## 2. First launch (unsigned build)

Windows SmartScreen flags apps from an unknown publisher. The user clicks
**More info → Run anyway** once. Windows will also ask to allow Bluetooth the
first time an adapter connects — allow it.

## 3. Connecting an adapter

Open SuraObd2 → **Bluetooth LE adapter**. It picks an adapter whose name looks like an OBD
adapter (*OBD, ELM, Vgate, Veepeak, V-Link, Konnwei, iCar, Carista, LELink,
Viecar, Kiwi* or *Scan*) as soon as it sees one. If none shows up within 8 s it
takes the first BLE device found (some adapters have odd names), and after 30 s
with nothing found it stops and the app says no adapter was found. If you have
several BLE devices nearby, keep only the adapter powered on while connecting.
While connecting, the **Connect** button reads **Cancel** and stops the attempt.
(Chooser logic is in `main.js` → `select-bluetooth-device`.)

> Windows needs a **Bluetooth LE** adapter here (Web Bluetooth is BLE-only).
> A classic (non-BLE) adapter won't appear.

## 4. Remove the SmartScreen warning (optional)

Buy a **code-signing certificate** (an OV cert is ~$100–200/yr; an EV cert clears
SmartScreen immediately). Then point electron-builder at it:

```powershell
$env:CSC_LINK="C:\path\to\cert.pfx"
$env:CSC_KEY_PASSWORD="your-password"
npm run dist:win
```

electron-builder signs the installer automatically when these are set.

## 5. Hosting the download

Releases are built automatically: pushing a `v*` tag runs
`.github/workflows/release.yml`, which publishes the `.exe` (as
`SuraObd2.Setup.<version>.exe`) on GitHub Releases, and the
[download page](https://sura-borino.github.io/SuraObd2/) links to it.
A hand-built `.exe` can be shared from anywhere; there's no store or review
for a direct download.

## Notes

- Update SuraObd2 → just re-run `npm run dist:win` (it recopies the latest web
  files first).
- Icon comes from `build/icon.png`; electron-builder generates the Windows `.ico`.
- You can also build a Linux AppImage with `npm run dist:linux`.
