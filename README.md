# SuraObd2

**A free EOBD / OBD2 car scanner that runs in your browser.** Plug a cheap ELM327 Bluetooth adapter into your car, open SuraObd2 and read fault codes, live data and much more. There is nothing to install and no account.

SuraObd2 is free for everyone. If it saves you a trip to the garage, you can support it here: **https://paypal.me/Suraobd2**

---

## Screenshots

| Home screen | Auto scan |
|---|---|
| ![Home screen](screens/home.png) | ![Auto scan report](screens/autoscan.png) |

| Fault codes in plain English | Live gauges |
|---|---|
| ![Fault codes explained](screens/codes.png) | ![Live data gauges](screens/live.png) |

| Health tests & country rules | Service functions |
|---|---|
| ![Health tests and inspection rules](screens/tests.png) | ![Service functions](screens/service.png) |

| Dealer tool | |
|---|---|
| ![Dealer tool](screens/dealer-tool.png) | |

**GhostGlass HUD — landscape**

![GhostGlass HUD in landscape](screens/hud-landscape.png)

**GhostGlass HUD — portrait**

![GhostGlass HUD](screens/ghostglass.png)

---

## What you need

| | |
|---|---|
| **Adapter** | Any ELM327 adapter with **Bluetooth Low Energy** (BLE) — including **Bluetooth 4.x / 5.x** dongles such as the Sparco, Vgate and generic blue ELM327 clones — or a USB / classic Bluetooth serial adapter |
| **Browser** | **Chrome** or **Edge** on Android, Windows, macOS, Linux or ChromeOS. On **iPhone/iPad** use the free **[Bluefy](https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055)** browser (Safari and Chrome on iOS can't use Bluetooth). On a **Mac**, Safari can't use Bluetooth either, so use Chrome or Edge. **Demo mode works in any browser, Safari included.** |
| **Car** | Petrol cars from **2001** and diesel cars from **2004** in the EU (EOBD), or any car from **1996** in the US (OBD2) |

## Quick start

1. Plug the adapter into the OBD socket, which is usually under the dashboard by the driver's knees.
2. Turn the ignition **on**. The engine can be running or off.
3. Open SuraObd2, choose **Bluetooth LE adapter** and press **Connect**.
4. Pick your adapter from the list. SuraObd2 detects the protocol by itself and runs a full scan.

No car nearby? Choose a **Demo** car from the same menu to try every feature.

## Features

### Diagnostics
- **Auto scan**: VIN, make, model year, health summary, readiness monitors and fault codes in one tap
- **Fault codes**: stored, pending and permanent codes with plain-language meaning, severity, and likely causes for your brand
- **Clear codes** and turn off the engine warning light, with a check that it worked
- **Freeze frame**: what the engine was doing when the fault happened
- **Health tests**: Mode 06 test results, battery and charging test, and an **EU roadworthiness test readiness** check
- **Car info**: VIN, calibration IDs (CALID), CVN, ECU names, and the minimum **Euro emission class**
- **Dealer tool**: an all-module scanner that reads and clears fault codes in *every* computer (ABS, airbags, gearbox, body, climate, cluster and more) over UDS (ISO 14229) and KWP2000, reads each module's part, software and hardware numbers, and includes a read-only expert UDS console. CAN cars only.
- **Module scan** to find which computers in the car answer, plus extra Volvo D2 scanning
- **Brand guides** for VW Group, BMW/Mini, Mercedes, Ford, GM, Stellantis, Renault, Fiat/Alfa, Jaguar Land Rover, Porsche, electric cars, exotics and every Volvo, with known weak spots, fix tips and module names
- **Vehicle coverage**: over 50 European and American brands decoded from the VIN

### Live data
- Gauges, a live sensor grid and graphs for any supported sensor, including **oil temperature**, boost, fuel flow and economy
- **Recording and CSV export**
- **Trip computer** and **0–100 km/h** timing
- **Alerts** that beep when a value crosses your limit
- **Custom PIDs** for advanced users
- **12 languages**: English, Danish, German, Spanish, French, Portuguese, Russian, Arabic (right to left), Hindi, Thai, Chinese and Japanese, picked from your device and changeable in Settings. Menus, buttons and settings are translated; fault-code descriptions and brand guides are in English.
- **Report a problem**: builds a report with the app version, platform and recent errors, shows it to you in full, and lets you send it as a GitHub issue or copy it. Nothing is sent automatically and the VIN is never included.

### GhostGlass HUD
A full-screen head-up display. Put your phone on the dashboard and use **mirror mode** to read it as a reflection in the windscreen.
- **Normal layouts**: number and bar, big number or minimal. You pick the big reading and up to 3 small ones.
- **Race dash**: 16 LED shift lights, an rpm bar, a big estimated gear number, lap timer (last, best and live **delta**), 6 warning panels, throttle and load bars, and peak values
- **Full settings page**: colours, brightness, night dimming, text size, keep screen on, shift point, redline, light colours, beep, number of gears with a **Learn** button per gear, your own warning limits, and export/import of your settings

### Appearance
- 9 accent colours plus a **custom colour picker**
- 6 backgrounds: Graphite, Black (OLED), Carbon, Midnight blue, Olive and Light
- Works on **phones, tablets and computers**

## EU standard

SuraObd2 follows EU conventions by default.
- **Metric units** (km/h, °C, L/100 km). You can switch to imperial in Settings.
- **EOBD** dates and wording, and a readiness check for the EU roadworthiness test (Directive 2014/45/EU)
- An **EU rules and your rights** section in Settings & tools, checked in December 2026. It covers:
  - EOBD (Directive 98/69/EC)
  - Euro 7: new car types from 29 November 2026, Regulation (EU) 2024/1257
  - On-board fuel consumption monitoring (OBFCM), Regulation (EU) 2021/392
  - SERMI security access, Delegated Regulation (EU) 2021/1244
  - The EU Data Act, applying since 12 September 2025

### Privacy (GDPR)
- No account, no cookies, no ads and no tracking.
- Scan history, settings and your own photos are stored **only in your browser**. **Settings & tools → Privacy → Delete all my data** removes them.
- The **online model and photo lookup is off by default**. If you switch it on, the VIN is sent to the US NHTSA vPIC database and Wikimedia Commons is searched for a photo.
- The fonts are served with the app, so it makes no requests to Google.

## Limits

- The built-in **dealer tool** reads and clears faults in other modules (ABS, airbags, body and so on) on CAN cars, but **coding, adaptations, key/immobiliser programming and software flashing** still need the maker's own locked software (VIDA, ODIS, XENTRY, Techstream and the like) and, in the EU, a SERMI-approved workshop for security work. That software is copyrighted and licence-locked, so it cannot be built into this app. The brand guide names the right tool for each brand.
- **Manufacturer-specific codes** (P1xxx and similar) get a general description, because their exact meaning differs by brand.
- Many cars don't report every sensor. For example, **oil temperature** is missing on most Volvos from 2000 to 2010, and the app shows **N/A** instead of guessing.
- **Gear** in the race dash is estimated from speed and rpm. Use **Learn** for each gear to make it accurate for your car.
- **Lap timing** is manual, with the LAP button or the space bar, because the app has no GPS lap trigger.
- On many Fiat, Chrysler, Jeep and Dodge cars from 2018 onwards, a **security gateway** blocks clearing codes. Reading codes still works.
- Only read live data or use the HUD while driving if it is safe and legal where you are. Keep your eyes on the road.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app (HTML, CSS and JavaScript in one file) |
| `fonts/` | Oswald and Barlow web fonts (SIL Open Font License 1.1), served with the app |
| `screens/` | Screenshots |
| `README.md` | This file |

To host it yourself, put `index.html`, the `fonts/` folder and the icon PNGs on any HTTPS web server. Web Bluetooth only works over HTTPS or on `localhost`.

## Apple devices

SuraObd2 runs on iPhone, iPad and Mac, and is built for them: it uses `dvh` units and safe-area insets so it fits around the notch and the dynamic address bar, has an Apple touch icon for "Add to Home Screen", and keeps a solid dark theme even on older Safari. The one thing Apple blocks is **Web Bluetooth**, which Safari does not implement on any device.

- **iPhone / iPad**: install the free **Bluefy** browser and open this page in it to connect an adapter.
- **Mac**: use Chrome or Edge to connect an adapter (Safari can't).
- **Any Apple browser**: Demo mode and all the screens work. The app detects an Apple device and shows this guidance on the home screen.

## How it works (technical)

- **Connection**: Web Bluetooth finds the adapter's notify and write characteristics by itself. Web Serial is used for USB and serial adapters.
- **Adapter setup**: `ATZ ATE0 ATL0 ATS1 ATH1 ATAT1 ATST64`, then automatic protocol search (`ATSP0`), then `0100` and `ATDPN`.
- **Protocols**: CAN 11-bit and 29-bit with ISO-TP multi-frame reassembly, ISO 9141-2, KWP2000 and J1850.
- **Services**: Mode 01 live data (up to 6 PIDs per request on CAN), 02 freeze frame, 03/07/0A fault codes, 04 clear, 06 test results and 09 vehicle information.
- **Storage**: everything is saved in `localStorage` with keys starting `obd.`.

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
