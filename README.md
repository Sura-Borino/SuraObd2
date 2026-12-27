# SuraObd2

**Free OBD2 diagnostic software for any car.** Plug in a Bluetooth adapter, read and clear check-engine codes, watch live gauges, and drive with a HUD. No ads, no tracking, 12 languages.

SuraObd2 runs in your browser, or as an app on Android, Windows, macOS and Linux. There is no account and nothing to sign up for.

**Current version: 1.8.0** · [What's new](CHANGELOG.md) · [Installers](https://github.com/Sura-Borino/SuraObd2/releases) · **[Download page](https://sura-borino.github.io/SuraObd2/)** · [Open the web app](https://sura-borino.github.io/SuraObd2/app/)

> **Tested on a real car.** SuraObd2 has been tested on a 2006 Volvo S40 1.8 (CAN, 29-bit) with a Sparco SPT503 Bluetooth LE adapter, on an iPhone in Bluefy. Other cars and adapters can still show rough edges, so try it on a parked car first, and please use **Report a problem** in the app if anything looks wrong. Reports from more cars and adapters help the most.

SuraObd2 is free for everyone. If it saves you a trip to the garage, you can support it here: **https://paypal.me/Suraobd2**

---

## Download

Everything is on the **[download page](https://sura-borino.github.io/SuraObd2/)**, which picks the right option for your device. Screenshots are further down that page.

| Platform | How to get it |
|---|---|
| **Any browser** | Open the [web app](https://sura-borino.github.io/SuraObd2/app/) and choose **Install** or **Add to Home Screen**. |
| **Android** | Install from Chrome, or download the signed `.apk` from the [releases page](https://github.com/Sura-Borino/SuraObd2/releases). New versions install over the old one. |
| **iPhone / iPad** | Open the web app in the free **[Bluefy](https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055)** browser. Apple doesn't allow Bluetooth in Safari or a direct app download. |
| **macOS** | `.dmg` for Apple Silicon or Intel from the [releases page](https://github.com/Sura-Borino/SuraObd2/releases), or install from Chrome or Edge. |
| **Windows** | `.exe` installer from the [releases page](https://github.com/Sura-Borino/SuraObd2/releases), or install from Chrome or Edge. |
| **Linux** | `.AppImage` from the [releases page](https://github.com/Sura-Borino/SuraObd2/releases), or install from Chrome or Edge. |

Each release has a `SHA256SUMS.txt` so you can check your download. The Android `.apk` is signed. The macOS and Windows installers are not signed with a paid certificate, so the first launch shows a warning once (**Open Anyway** on a Mac, **More info → Run anyway** on Windows); the download page explains how. From version 1.4.5 the Mac app is signed ad-hoc, so macOS no longer reports it as damaged. The installed apps update themselves with one button from then on.

---

## Screenshots

| Home screen | Scan my car |
|---|---|
| ![Home screen](screens/home.png) | ![Scan my car, with the verdict on top](screens/autoscan.png) |

| Fault codes in plain English | Live gauges |
|---|---|
| ![Fault codes explained](screens/codes.png) | ![Live data gauges](screens/live.png) |

| Health tests: one button per test | Live maps (engine speed × load) |
|---|---|
| ![Health tests menu with one button per test](screens/tests.png) | ![Live maps table of ignition timing by engine speed and load](screens/live-maps.png) |

| Dealer tool | Report a problem |
|---|---|
| ![Dealer tool](screens/dealer-tool.png) | ![Report a problem](screens/report.png) |

| Repair report (before and after) | Misfire counter per cylinder |
|---|---|
| ![Repair report](screens/repair-report.png) | ![Misfire counter per cylinder](screens/misfire.png) |

| Car info: calibration IDs and CVN | Inspection readiness and next date |
|---|---|
| ![Car info with split Volvo calibration IDs and Copy buttons](screens/car-info.png) | ![Inspection readiness with the next inspection date](screens/inspection.png) |

| Saved logs, baseline and maintenance log | Tools & settings |
|---|---|
| ![Saved logs with report, baseline, zip download and the maintenance log](screens/saved-logs.png) | ![Tools and settings menu](screens/tools.png) |

**GhostGlass HUD — landscape**

![GhostGlass HUD in landscape](screens/hud-landscape.png)

**GhostGlass HUD — portrait**

![GhostGlass HUD](screens/ghostglass.png)

---

## What you need

| | |
|---|---|
| **Adapter** | An ELM327 adapter with **Bluetooth Low Energy (BLE)**, also sold as **Bluetooth 4.x / 5.x**, such as Vgate, Veepeak, Sparco and the generic ELM327 clones. **BLE is what's supported**: it's the only kind that works in the Android, Windows, macOS and Linux apps and on iPhone. Classic (non-BLE) Bluetooth and Wi-Fi adapters won't show up. *(Advanced: the web app in desktop Chrome or Edge can also open a USB cable or a paired classic Bluetooth adapter as a serial port, but that route is untested.)* |
| **Browser or app** | The SuraObd2 app for Android, Windows, macOS or Linux, or **Chrome** or **Edge** on Android, Windows, macOS, Linux or ChromeOS. On **iPhone/iPad** use the free **[Bluefy](https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055)** browser (Safari and Chrome on iOS can't use Bluetooth). On a **Mac**, Safari can't use Bluetooth either. **Demo mode works in any browser, Safari included.** |
| **Car** | Petrol cars from **2001** and diesel cars from **2004** in the EU (EOBD), or any car from **1996** in the US (OBD2) |

## Quick start

1. Plug the adapter into the OBD socket, which is usually under the dashboard by the driver's knees.
2. Turn the ignition **on**. The engine can be running or off.
3. Open SuraObd2, choose **Bluetooth LE adapter** and press **Connect**. While it connects, the button reads **Cancel**.
4. Pick your adapter from the list. The Windows, Mac and Linux apps pick an adapter whose name looks like an OBD adapter by themselves, and say "no adapter found" after 30 s. SuraObd2 detects the protocol by itself and runs a full scan.

No car nearby? Choose a **Demo** car from the same menu to try every feature.

## Features

### Diagnostics
- **Scan my car**: one button that connects, reads the fault codes, checks the running engine for a few seconds and gives one verdict: what is wrong, whether you can drive, what to do and roughly what it costs. It recognises patterns such as a shared power feed (fuse, relay, earth), a misfire or an air leak. VIN, readiness monitors and all codes are below it
- **Fault codes**: stored, pending and permanent codes with plain-language meaning, severity, and likely causes for your brand
- **Clear codes** and turn off the engine warning light, with a check that it worked
- **Freeze frame**: what the engine was doing when the fault happened
- **Health tests**: Mode 06 test results, a live **misfire counter per cylinder**, battery and charging test, an **oxygen sensor test** (front sensor switching and rear sensor steadiness at 2,500 rpm, with pass or fail and the likely cause), an **inspection readiness** check that lists each check on its own line (warning light, stored codes, pending codes, monitors) with warm-ups and distance since the codes were cleared and the days left to your **next inspection date**, and an **idle relearn guide** with its own steps for the 2004–2012 Volvo S40 that checks each step as you go (battery, throttle codes, idle speed, timing and coolant) without writing to the engine computer
- **Car specs from the VIN**: model, year, engine, fuel, body and factory on the scan page by itself when the VIN gives them, each marked with where it comes from. With the online lookup on, power, drive and gearbox are added when the US database has them, and kept for use without internet. **Check a VIN** on the Car info page works without an adapter
- **Car info**: VIN, calibration IDs (CALID), CVN, ECU names, and the minimum **Euro emission class**. It reads itself when you open it while connected, shows a 16-digit Volvo calibration ID as its two software part numbers, has a **Copy** button for each value, asks again when the engine computer needs time for the CVN, and keeps a **calibration ID history** so a software update at a workshop shows up
- **Scan history**: every scan of your car is saved with the odometer (read from the car, or **typed in** on older cars that don't report it), the distance since codes were cleared (PID 0131), the warning light, codes and calibration ID. Codes that disappear and code clears are marked, and the whole history downloads as CSV. **Demo scans are kept in their own list** and file, so they never mix with your car's history
- **Dealer tool**: a module scanner that reads and clears fault codes in every computer the adapter can reach (ABS, airbags, gearbox, body, climate, cluster and more) over UDS (ISO 14229) and KWP2000, reads each module's part, software and hardware numbers, and includes an expert UDS console. Reading is always allowed. **Expert write mode** is locked until you type UNLOCK, and locks again when the app closes; with it open, DIY users can send their own write, actuator test, routine and reset requests, each confirmed twice. Safety checks: a request that changes a module is only sent when the battery reads at least 12.5 V right before sending, airbag (SRS), ABS, brake, steering and unidentified modules are never sent one, and every request and adapter answer is kept in an **expert log** you can save. Flashing stays blocked. Works on 11-bit and 29-bit CAN cars. See [Which modules a standard adapter reaches](#which-modules-a-standard-adapter-reaches).
- **Fault details** for every module code: all 8 status flags, the snapshot from when the fault was set and the occurrence counter, decoded where the layout is known and shown raw where it isn't
- **Repair report**: save a scan before a repair, scan again afterwards, and print or save a report of fixed, remaining and new codes across all modules
- **Module scan** to find which computers in the car answer
- **Volvo ABS codes**: Volvo's own protocol on 29-bit CAN for 2004–2014 cars, with Volvo's code names; UDS on 2007+ cars. On 1996–2004 K-line cars (850, S70, V70, C70, first S40/V40, and 2000–2004 P2 cars) it is **experimental and not yet tested on a real car**, and many cheap Bluetooth adapters handle the K-line badly. The method is picked from the VIN and how the car answers, and the generation can be picked by hand. Clearing asks first.
- **Volvo module scan** for 2004–2014 Volvos on CAN: fault codes and part numbers from the Volvo modules a standard adapter reaches (engine, gearbox, ABS, CEM, steering angle and others on the fast network), clear one module or all, and save a text report. Body and comfort modules on the slower MS-CAN network are listed as not reachable with this adapter. If a cheap adapter refuses the commands that filter Volvo's answers, the scan carries on without them and asks the main modules again, and says which adapter commands were refused when nothing answers. On the 2004–2012 S40 with the Ford Duratec engine, the dealer tool reads the engine the way a generic scan tool does.
- **Throttle and pedal check** for limp-home mode: with the ignition on and the engine off, press the pedal slowly and the app shows which of the two pedal sensors, the throttle or what the engine computer commands does not follow, plus battery voltage and stored throttle or pedal codes
- **Brand guides** for VW Group, BMW/Mini, Mercedes, Ford, GM, Stellantis, Renault, Fiat/Alfa, Jaguar Land Rover, Porsche, electric cars, exotics and every Volvo, with known weak spots, fix tips and module names
- **Vehicle coverage**: over 50 European and American brands decoded from the VIN, and the large Japanese and Korean makes recognised

### Live data
- Gauges, a live sensor grid and graphs for any supported sensor, including **oil temperature**, boost, fuel flow and economy
- **Drive logging and CSV export**, reading only the sensors your car supports, up to 6 per request on CAN. When Bluetooth drops, the app keeps trying for 3 minutes and then pauses the log; pressing Connect within 15 minutes continues the same log. Rows are only written when a reading changes, and demo logs are marked "demo"
- **Events in the log**: limp-home start and end with duration, timing swings (the engine computer pulling spark), engine started, stopped and off, possible stalls, gaps with no data, why logging stopped, new fault codes the moment they appear (stored and pending codes are read every 30 s), and your own marks with a note
- **Replay**: every saved log can be played back in the simulator as if it were the car, so live data, graphs and every check run on it again
- **Before and after**: tick two saved logs and compare warm idle, manifold pressure, timing, air flow, fuel trims and throttle side by side, with the change in units and in %
- **Baseline**: save a log as the baseline (for example before a repair) and compare every later drive with it
- **Drive report**: a one-page report per saved log (summary, codes, warm idle, events and a graph) to share with a mechanic or print as PDF
- **Maintenance log**: note oil changes and parts fitted with date, odometer and part number; they show among the saved logs by date and save as CSV
- **Download all logs as one zip**: every drive log, limp-home recording, scan history and the maintenance log in one file
- **Built-in drive warnings** with sound and vibration for limp-home, not charging (under 13.2 V for 10 s with the engine running) and coolant over 105 °C. They can be switched off in Settings, and so can the vibration
- **Summary line** at the top of every export: length, top rpm and speed, limp-home episodes, timing swings, engine stops and codes seen
- **Idle health check** and **vacuum leak spray test**, and an automatic MAP sensor check when the engine is switched off
- **Live maps**: engine speed × load tables made from your own readings, like the map view of a tuning tool (ignition timing, fuel trims, air flow, manifold pressure, load, throttle or coolant per cell, as the average, lowest, highest or number of readings), as a coloured table or a 3D surface you can turn, from the running session or any saved log, and saved as CSV. Read-only: it never reads or changes the engine computer's own maps
- **Trip computer** and **0–100 km/h** timing
- **Alerts** that beep when a value crosses your limit
- **Custom PIDs** for advanced users

### Everyday use
- **Easy to find your way**: the home screen groups the tools under Diagnose, Drive & record, Checks and More tools. Pages with several tools (Health tests, Trip & 0–100, Graphs & logging, Tools & settings) open as a menu with one button per tool. The phone's back button or gesture steps back one screen (tool, menu, home) instead of leaving the app, and closes the HUD
- **12 languages**: English, Danish, German, Spanish, French, Portuguese, Russian, Arabic (right to left), Hindi, Thai, Chinese and Japanese, in English by default; pick another with the globe button in the top bar. Menus, buttons, settings and fault-code descriptions are translated; brand guides and some help texts are in English.
- **Saved files**: one page with every drive log, recording, scan, report and log the app keeps on the device, each with a Download button, plus one zip with all of them
- **Report a problem**: a button in Tools & settings builds a report with the app version, platform and recent errors, shows it to you in full, and lets you send it as a GitHub issue or copy it. If something goes wrong, the app notices and offers to report it. Nothing is sent automatically and the VIN is never included.
- **What's new**: after an update, the home screen lists what changed in every version you skipped. You can open it again from Settings.
- **One-tap updates** in the Android, Windows, macOS and Linux apps: about once a day the app asks GitHub for the latest version number and shows a card when a newer one is out. It sends nothing about you or your car, and you can turn it off in Settings, or press **Check for updates now**.
  - **Windows, macOS, Linux (AppImage):** **Download and install** downloads the installer for your computer with a progress bar, checks it against the release's `SHA256SUMS.txt`, and **Restart to update** installs it and opens the new version. Settings, logs and scans are kept. On a Mac where the app can't replace itself (not in Applications, or no write access), it opens the downloaded `.dmg` instead.
  - **Android:** **Download update** downloads the new `.apk` straight from the release. Tap the finished download to install it over the old one.
  - The web app always loads the newest version, so it doesn't need this.

### GhostGlass HUD
A full-screen head-up display. Put your phone on the dashboard and use **mirror mode** to read it as a reflection in the windscreen.
- **Normal layouts**: number and bar, big number or minimal. You pick the big reading and up to 3 small ones.
- **Race dash**: 16 LED shift lights, an rpm bar, a big estimated gear number, lap timer (last, best and live **delta**), 6 warning panels, throttle and load bars, and peak values
- **Full settings page**: colours, brightness, night dimming, text size, keep screen on, shift point, redline, light colours, beep, number of gears with a **Learn** button per gear, your own warning limits, and export/import of your settings

### Appearance
- 9 accent colours plus a **custom colour picker**
- 7 backgrounds: Graphite, Black (OLED), Carbon, Midnight blue, Olive, Night red and Light
- Works on **phones, tablets and computers**

## Compared with professional scan tools

How SuraObd2 with a generic ELM327 adapter compares with workshop tools such as Snap-on, Autel MaxiSys, Launch X-431 and VCDS.

| Feature | Pro scan tools | SuraObd2 |
|---|---|---|
| Engine codes, freeze frame, readiness, Mode 06, VIN/CALID/CVN | Yes | Yes |
| All-module scan and clear (ABS, airbag, body, gearbox and more) | Yes | Yes, on 11-bit and 29-bit CAN cars (UDS and KWP2000), for the modules on the main CAN network (OBD pins 6 and 14). Not modules on MS-CAN (pins 3 and 11) |
| Module part, software and hardware numbers | Yes | Yes |
| Fault status flags, snapshot and occurrence counter per module code | Yes, fully decoded | Yes; maker-specific values shown raw where the layout is unknown |
| Pre-repair and post-repair scan report | Yes | Yes, print, PDF or file |
| Live misfire counts per cylinder | Yes | Yes, from Mode 06 on CAN cars |
| Live data graphs, logging and CSV export | Yes | Yes |
| Maker-specific live data from other modules | Yes | No: needs the maker's data definitions (the expert console can read raw values) |
| Actuator tests, coding, adaptations | Yes, built in | Partly: send your own requests in Expert write mode (locked by default, each confirmed twice). No built-in maker routines, and security access needs the maker's key algorithm |
| Service resets (oil, EPB, steering angle, battery registration, DPF regeneration) | Yes, built in | Only if you know your car's request and send it in Expert write mode; no built-in routines |
| Key programming, immobiliser, module programming | Yes, with licensed access | No |
| Security gateway cars, CAN FD, DoIP | Yes, with licences and special hardware | No: an ELM327 can't reach them |
| Oscilloscope, compression and electrical measurements | Some tools, with extra hardware | No |
| Repair data, wiring diagrams, service bulletins | Yes, by subscription | No |

## EU standard

SuraObd2 follows EU conventions by default.
- **Metric units** (km/h, °C, L/100 km). You can switch to imperial in Settings.
- **EOBD** dates and wording, and a readiness check for the EU roadworthiness test (Directive 2014/45/EU)
- An **EU rules and your rights** section in Settings & tools, checked in December 2026. It covers:
  - EOBD (Directive 98/69/EC)
  - Euro 7: new car types from 29 November 2026, Regulation (EU) 2024/1257
  - On-board fuel consumption monitoring (OBFCM), Regulation (EU) 2021/392
  - The EU Data Act, applying since 12 September 2025

### Privacy (GDPR)
- No account, no cookies, no ads and no tracking.
- Scan history, settings and your own photos are stored **only in your browser**. **Settings & tools → Privacy → Delete all my data** removes them.
- The **online model and photo lookup is off by default**. If you switch it on, the VIN is sent without the car's serial number and check digit to the US NHTSA vPIC database and Wikimedia Commons is searched for a photo.
- The installed apps check GitHub for a newer version about once a day. Only the version number is fetched; nothing about you or your car is sent. If the download site doesn't answer, the desktop apps ask GitHub's public release list instead. You can switch it off in Settings.
- Drive reports, CSV files and the zip of all logs are made on your device and only go where you save or share them.
- **Report a problem** only opens GitHub when you press **Send on GitHub**, and you see the whole report first.
- The fonts are served with the app, so it makes no requests to Google.

## Limits

- The built-in **dealer tool** reads and clears faults in other modules (ABS, airbags, body and so on) on CAN cars, but **coding, adaptations, key/immobiliser programming and software flashing** still need the maker's own locked software (VIDA, ODIS, XENTRY, Techstream and the like). That software is copyrighted and licence-locked, so it cannot be built into this app. The brand guide names the right tool for each brand.
- The **29-bit module scan**, **fault details** and **repair report** (from v1.4.0) are so far tested in demo mode only. Which modules answer on 29-bit addresses depends on the make; some cars only answer for the engine there.
- **Volvo ABS and module codes** on 2004–2014 CAN cars are shown with Volvo's own code names. Volvo has not published what they mean, so the app does not guess. On most 2000–2004 S60, V70, XC70, S80 and XC90 the ABS sits behind the central electronic module and needs VIDA; the app tries the K-line and marks it experimental.
- **Manufacturer-specific codes** (P1xxx and similar) get a general description, because their exact meaning differs by brand.
- Many cars don't report every sensor. For example, **oil temperature** is missing on most Volvos from 2000 to 2010, and the app shows **N/A** instead of guessing.
- **Gear** in the race dash is estimated from speed and rpm. Use **Learn** for each gear to make it accurate for your car.
- **Lap timing** uses the LAP button or the space bar, or the phone's GPS crossing a start line you set. GPS lap timing depends on the phone's GPS accuracy.
- On many Fiat, Chrysler, Jeep and Dodge cars from 2018 onwards, a **security gateway** blocks clearing codes. Reading codes still works.
- Only read live data or use the HUD while driving if it is safe and legal where you are. Keep your eyes on the road.

### Which modules a standard adapter reaches

A standard ELM327 adapter connects to the main CAN network on OBD pins 6 and 14 (HS-CAN), where the engine, gearbox and ABS sit. Many **Ford, Mazda and 2004–2016 Volvo** cars put body and comfort modules on a second, slower network, **MS-CAN, on pins 3 and 11**. A standard adapter isn't wired to those pins, so those modules can't be reached, and this app doesn't switch networks yet.

On 2004–2014 Volvos (S40, V50, C30, C70, and 2005+ S60, V70, XC70, S80, XC90), these modules usually sit on MS-CAN and need a different adapter (one wired to pins 3 and 11, such as an HS/MS-CAN switched adapter) and software that supports it: instrument cluster (DIM), climate (CCM), driver and passenger doors (DDM, PDM), power seat (PSM), accessory module (AEM), rear and upper electronic modules (REM, UEM), audio and infotainment (AUM, ICM), phone (PHM, BPM) and traffic information (RTI). Not every car has all of them. The Volvo module scan lists the ones that didn't answer as **not reachable with this adapter**, not as fault-free.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app (HTML, CSS and JavaScript in one file) |
| `fonts/` | Oswald and Barlow web fonts (SIL Open Font License 1.1), served with the app |
| `manifest.webmanifest`, `*.png` | The install manifest and icons |
| `get/` | The [download page](https://sura-borino.github.io/SuraObd2/) |
| `screens/` | Screenshots used here and on the download page |
| `desktop/` | Electron app for macOS, Windows and Linux ([BUILD-DMG.md](desktop/BUILD-DMG.md), [BUILD-WINDOWS.md](desktop/BUILD-WINDOWS.md)) |
| `native/` | Capacitor app for Android and iOS with a native BLE bridge ([BUILD-NATIVE.md](native/BUILD-NATIVE.md)) |
| `.github/workflows/` | `pages.yml` publishes the download page and web app; `release.yml` builds and publishes the installers when a `v*` tag is pushed |
| `CHANGELOG.md` | What's new in each version (also shown in the app and in the release notes) |
| `CONTRIBUTING.md`, `SECURITY.md`, `ACCESSIBILITY.md`, `LICENSE` | How to help, how the app stays safe, what works for accessibility, and the licence |

To host it yourself, put `index.html`, the `fonts/` folder and the icon PNGs on any HTTPS web server. Web Bluetooth only works over HTTPS or on `localhost`.

## Apple devices

SuraObd2 runs on iPhone, iPad and Mac, and is built for them: it uses `dvh` units and safe-area insets so it fits around the notch and the dynamic address bar, has an Apple touch icon for "Add to Home Screen", and keeps a solid dark theme even on older Safari. The one thing Apple blocks is **Web Bluetooth**, which Safari does not implement on any device.

- **iPhone / iPad**: install the free **Bluefy** browser and open this page in it to connect an adapter.
- **Mac**: use Chrome or Edge to connect an adapter (Safari can't).
- **Any Apple browser**: Demo mode and all the screens work. The app detects an Apple device and shows this guidance on the home screen.

## How it works (technical)

- **Connection**: Web Bluetooth finds the adapter's notify and write characteristics by itself. In the Android and iOS apps a native BLE plugin does the same job, and in the web app on desktop Chrome or Edge, Web Serial can be used for USB and classic Bluetooth adapters.
- **Adapter setup**: `ATZ ATE0 ATL0 ATS1 ATH1 ATAT1 ATST64`, then automatic protocol search (`ATSP0`), then `0100` and `ATDPN`.
- **Protocols**: CAN 11-bit and 29-bit with ISO-TP multi-frame reassembly, ISO 9141-2, KWP2000 and J1850.
- **Services**: Mode 01 live data (up to 6 PIDs per request on CAN), 02 freeze frame, 03/07/0A fault codes, 04 clear, 06 test results and 09 vehicle information.
- **Storage**: everything is saved in `localStorage` with keys starting `obd.`.
- **Distance and odometer**: PID 0131 (distance since codes cleared) is asked for even when the car's supported-PID list leaves it out; PID 0130 gives the warm-ups. The odometer comes from the car where it reports one, otherwise from what you type in.

## Contributing

Bug reports, reports from your car and adapter (even if everything worked), fixes and ideas are all welcome. Use **Report a problem** in the app or open an [issue](https://github.com/Sura-Borino/SuraObd2/issues), and see [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Security problems go through [private vulnerability reporting](https://github.com/Sura-Borino/SuraObd2/security/advisories/new); see [SECURITY.md](SECURITY.md).

## Support

SuraObd2 is free and has no ads. Donations keep it growing: **https://paypal.me/Suraobd2**

## License

SuraObd2 is source-available under the [PolyForm Noncommercial License 1.0.0](LICENSE). You can use, copy, change and share it for any noncommercial purpose (personal use, hobby projects, study, research, charities, schools and the like), as long as the licence and the `Required Notice` line stay with it. **Selling it, or using it for commercial purposes, is not allowed** without separate permission from the developer. The web fonts in `fonts/` keep their own licence (SIL Open Font License 1.1).

## Disclaimer

Use at your own risk. SuraObd2 is a free diagnostic aid, not a substitute for a qualified mechanic, and its readings and estimates (power/torque, Euro class, fuel use, cost) are for guidance only and may be wrong, especially with low-cost adapters. The developer accepts no liability for any damage to your vehicle, adapter or device, or for any loss, cost or injury arising from use.

- **Do not use while driving.** Do not operate the app or read the HUD while driving; have a passenger do it, or use the car parked.
- **Performance tools (0–100, quarter-mile, braking, dyno, g-meter) are for a track or private land only.** Obey speed limits and local law on public roads.
- **Clearing codes is not a repair.** It resets readiness monitors and can remove information a mechanic or an emissions test needs. Diagnose first.
- **Adapter care.** Use a good-quality ELM327 adapter and unplug it when finished; some cheap adapters can drain the battery if left plugged in.
- **Not affiliated** with any vehicle manufacturer. Brand and model names are used only to identify vehicles.

The full disclaimer is shown in the app under **Settings & tools → Disclaimer**.
