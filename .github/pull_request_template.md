<!--
Thanks for contributing to SuraObd2! Please fill in the sections below.
See CONTRIBUTING.md for the full guide. You can delete these comments.
-->

## What does this change?

<!-- A short description of what this pull request does. -->

## Why?

<!-- The problem it solves. Link the issue it fixes, e.g. "Fixes #12". -->

Fixes #

## How did you test it?

<!-- Tick what you did and fill in the details. -->

- [ ] The app loads with no errors in the browser console
- [ ] Tested in **Demo mode** on the screens I changed (which demo car: )
- [ ] Looks right on a **phone-sized** screen and on a **desktop** screen
- [ ] Looks right on a dark background and on the **Light** background
- [ ] Tested on a **real car and adapter** (needed for connection or protocol changes)
- [ ] If I changed `desktop/` or `native/`: it still builds using the steps in its BUILD file

**Browser / app used:** <!-- e.g. Chrome 131 on Android, Bluefy on iPhone, desktop app on Windows -->

**Car (if tested on one):** <!-- make, model, year, engine, petrol/diesel. Don't post your full VIN. -->

**Adapter (if tested on one):** <!-- name as shown in the Bluetooth list, and BLE / classic / USB -->

## Screenshots

<!-- For visual changes, add before and after screenshots. Check them for your VIN or number plate first. -->

## Checklist

- [ ] This pull request does one fix or feature
- [ ] The web app is still a single `index.html`, with no framework, bundler or build step
- [ ] No new network requests, CDNs, third-party scripts, tracking, cookies or ads
- [ ] Data from the adapter, a VIN decode or an online lookup goes through `esc()` before it reaches the page
- [ ] Values the car doesn't report show **N/A**, and anything estimated is labelled as an estimate
- [ ] On-screen text is plain English for drivers, with metric units first
- [ ] Security settings in `desktop/main.js` and `native/capacitor.config.json` are unchanged, or the reason is explained here and `SECURITY.md` is updated
- [ ] Nothing out of scope: no dealer-software code or data, no coding, flashing or immobiliser work, no bypassing security gateways or emissions controls
- [ ] No secrets committed (keys, keystores, certificates, passwords, `.env` files)
- [ ] I agree that my contribution is licensed under the project's [PolyForm Noncommercial License 1.0.0](../blob/main/LICENSE)
