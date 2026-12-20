# Accessibility

SuraObd2 should be usable by everyone who works on their own car, including people who use a screen reader, a
keyboard, larger text or another language. This page says what works today, what is known to be missing, and how to
report a problem.

It describes the app as it is, not a formal conformance claim. It has not been audited against WCAG.

## What works today

- **Screen readers.** Buttons and form fields have text labels, and icon-only buttons have an `aria-label`. Status
  messages (connecting, reading, saving) are announced through `aria-live` regions, and error banners use
  `role="alert"`. Dialogs are real `<dialog>` elements, so focus moves into them and Escape closes them.
- **Keyboard.** Everything is made of standard buttons, links and form controls, so the whole app can be used with Tab,
  Shift+Tab, Enter and Space. Focused controls show a visible outline (`:focus-visible`).
- **Zoom and text size.** The page never blocks pinch-zoom or browser zoom, and the layout reflows on narrow screens.
  The big live readings scale with the screen. The head-up display (HUD) has its own text size setting.
- **Reduced motion.** Animations (the busy indicator and gauge needles) only run when the device does not ask for reduced
  motion.
- **Sound and speech.** Alerts can be spoken aloud (voice alerts in Settings & tools), and the spray test, idle relearn timer
  and limp-home warning also beep, so you do not have to watch the screen while working under the bonnet. The built-in
  drive warnings (limp-home, not charging, coolant too hot) beep and, on phones that support it, vibrate.
- **12 languages, including right-to-left.** The app follows the device language or the one you choose. Arabic switches
  the page to right-to-left, and the page language is set so screen readers use the right voice.
- **Data you can take elsewhere.** Every live session can be saved and downloaded as CSV (or all logs as one zip), each
  log has a one-page drive report that can be printed or saved as PDF, and problem reports can be saved as plain text,
  so readings can be opened in a spreadsheet, a screen reader or another tool. Car info values have Copy buttons.

## Known gaps

- **Charts and gauges are visual.** The live graph, the spray test graph and the dyno curve are drawn as images with no
  text version on screen. The numbers are available as text next to them and in the CSV export.
- **No high-contrast mode.** There is a Light background in Settings, but no high-contrast mode yet, and the app does
  not react to Windows high-contrast (forced colours).
- **No skip link.** Keyboard users have to tab past the navigation to reach the main content.
- **Long help texts are in English.** Buttons, labels and short messages are translated; some longer explanations are
  still English only.
- **Colour carries meaning in places.** Severity colours on fault codes and gauges come with text, but some chart lines
  are told apart by colour alone.

If any of these affect you, please say so in a report: it helps decide what to fix first.

## Reporting a problem

- In the app: **Settings & tools → Report a problem**. You see the whole report before anything is sent, and you can save it as a
  file instead of sending it.
- On GitHub: [open an issue](https://github.com/Sura-Borino/SuraObd2/issues/new) and mention "accessibility" in the
  title.

Please include your device, browser or app version, and any assistive technology you use (for example VoiceOver,
TalkBack, NVDA or browser zoom level).

## For contributors

- Use real `<button>`, `<a>`, `<label>` and `<dialog>` elements rather than clickable `<div>`s.
- Give every icon-only control an `aria-label`, and put status text in an `aria-live` region.
- Keep a visible focus outline and do not block zoom in the viewport meta tag.
- Wrap new animations in `@media (prefers-reduced-motion: no-preference)`.
- Never use colour as the only way to show something; add text or an icon.
- Add new short UI strings to the translation tables so they appear in all 12 languages.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to send a change.
