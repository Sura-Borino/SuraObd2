# What's new in SuraObd2

The release workflow copies the section for each version tag into that release's notes on GitHub.
The same list is shown in the app once after updating (`WHATS_NEW` in `index.html`), so keep the two in step.

## Unreleased

- **Car specs from the VIN.** The scan page shows the car's model, year, engine, fuel, body and factory by itself, as far as the
  VIN gives them, and marks where each one comes from. Press "Find the full specs" once and the app also looks up power, drive
  and gearbox online for every car you connect, and keeps the answer for use without internet. The online database gets the VIN
  without the car's serial number. It mainly covers cars sold in the USA. In all 12 languages.
- **Check a VIN** on the Car info page: type any VIN, no adapter needed. A car that does not report its VIN can have it typed in.
- **More cars recognised**: Volkswagen, Audi, Skoda and Seat models, the Peugeot 206 and its common petrol engines, and
  Japanese and Korean makes. No model year is shown for makers that do not put it in the VIN, where a wrong one was shown before.
- **Fuel type per car.** Fuel figures use the fuel type of the connected car when it is known, not only the choice in Settings.
- **Scan my car.** One big button on the home screen connects, reads the fault codes, checks the running engine for a few
  seconds and gives one verdict: what is wrong, whether you can drive, what to do and roughly what it costs. It knows
  three patterns: codes from unrelated parts that point to one fuse, relay or earth; a misfire or coil fault; and an air
  leak. When the car does not answer the request for codes, the app says so instead of showing "no codes". In all 12
  languages.
- **No false all-clear.** Without fault codes, Scan my car now also reports a charging voltage above 15 V, a mixture that is
  too lean or too rich, and an unsteady idle. A clean result reads "No engine faults found", and every result lists what
  was checked and what was not, such as ABS and airbags or a reading the car did not give.
- **No answer is not "no codes" anywhere.** When the car does not answer the request for fault codes, or refuses it, the home
  screen, Fault codes page, reports, won't-start and relearn checks and inspection card now say so. The before-and-after
  repair report no longer counts such codes as fixed, and the scan history does not save them as gone.
- **Interrupted scans.** Pressing Disconnect during a scan stops it cleanly. If the adapter link drops, nothing half-read is
  shown or saved, and the scan starts over when the link is back.
- **Stray zero bytes from an adapter** are ignored; one in the wrong place could lose a reading, the VIN or the codes.
- **Clearer urgency.** New level "Fix now" for faults where driving on can cause expensive damage: misfires, ignition
  coils and engine timing. Gearbox, charging and ABS or airbag codes are now "Fix soon".
- **One card per code.** A code that is confirmed, pending and permanent, or reported by two control units, is one card.
- **Engine size per car.** The engine size and the saved baselines belong to one car, so a Volvo's 1.8 litres no longer
  end up in another car's fuel and air flow numbers.
- **Cold and warm idle only with your foot off the pedal.** Revving a parked car no longer counts as idling.
- **Switching off is not a stall.** When the engine stops while parked and the ignition stays on, the app asks whether
  you switched it off. Before, it logged a possible stall.
- **Expert write mode is locked.** Type UNLOCK to open it; it locks again when the app closes. ABS, brake, steering and
  unidentified modules are now never written to, like the airbag module.
- **Drive reports show the usual value** next to each warm idle number.
- **Tested before every release.** The release now runs all tests first, with a new real log: a 2006 Peugeot 206 whose
  P0351 was a cracked coil pack.

## v1.8.0

- **Version on the home screen.** The home screen shows which version you have. The web app also shows when it was last
  updated, so you can tell whether a reload got you the newest one. Tap it to see what's new.
- **Car won't start.** A new guide under Health tests: pick what happens when you turn the key and get the checks in order.
  It opens without an adapter. When connected it reads the battery voltage and points out the codes that can stop an
  engine from starting. For a car that cranks but does not start it can watch engine speed while cranking, after a
  warning about the timing belt. In all 12 languages.
- **Stall recorder.** When the engine dies by itself during live data, the last minute is saved with speed, coolant and
  the likely cause: engine speed gone at once, lean mixture, voltage drop or a gradual fall. The page under Health tests
  shows whether the stalls share a pattern, and the app offers the start check straight away.
- **A sudden stall is no longer called limp-home.** With a steady foot, the fall to 0 rpm could start a limp-home warning.
- **Older K-line cars.** Engine speed and road speed are read every round and the other readings take turns, so a stall is
  caught sooner on cars that answer one reading at a time.
- **Peugeot 206 (2006).** The Peugeot brand guide has a section for this car: which protocol each engine uses, where the
  socket is and what owners report when it won't start. Not yet tested on a real 206. A new demo car shows a 206 with a
  weak battery.
- **Peugeot and Citroën model year.** The app no longer guesses the year from the VIN of European Peugeots and Citroëns,
  where that character is not a dependable year.
- **One line that says what is wrong.** Every drive report, scan report and saved log starts with a plain verdict, for
  example "Idle 1,690 rpm with the timing pinned at −10°: consistent with an air leak. See Idle health check."
- **Trends across drives.** Warm idle, manifold pressure, timing swings and long fuel trim, one point per drive, with
  your repairs marked and the numbers before and after. The numbers stay when the log is deleted.
- **Find the cause with live data.** For throttle, idle and lean codes such as P2110, the app takes you through a short
  check on the parked car and ends in a verdict, such as "Likely air leak" or "Likely throttle body".
- **Fuel use calibrated at the pump.** Type in each full tank under Trip & 0–100, and the fuel and air estimates are
  corrected for your car.
- **More from the VIN, offline.** Engine, body and factory for Volvo, and the factory for Volkswagen and Audi.
- **Reminders on the home screen.** Oil change by distance or date from the maintenance log, and the inspection date.
- **Backup and restore.** One file with logs, scans, maintenance, photos and settings, under Saved files.
- **Night red.** A dark red look, by choice or by itself between 20:00 and 06:00.
- **Graphs without relying on colour.** Each line has its own dash pattern and timing swings are triangles.
- **Voice alarms** use a voice in the app's language and no longer repeat themselves within 5 seconds.
- **Report a problem** names the last adapter and its firmware when connecting fails.
- **Translations.** The new texts are in all 12 languages, and several Danish texts are corrected.
- **Faster live data.** The six fastest-changing readings are asked in one request every round and the slower ones take
  turns, so rows come more often on cars that allow combined requests.
- **Limp-home from the pedal.** On cars that report the accelerator pedal, limp-home means the pedal moves and the throttle
  does not. The log says whether the car reports its pedal. Cars that don't are still judged from engine speed and load.
- **Vacuum from the real air pressure.** Vacuum uses the car's own barometric reading, or the manifold sensor with the
  engine off, instead of a fixed value. The log says which one was used.
- **Inspection check: how often each monitor has run.** Reads the engine computer's own counters (Mode 09).
- **Thermostat and battery checks in the drive report.** How long the engine took to warm up, whether it cooled down on
  the motorway, and how low the battery went while starting.
- **Logs survive the app closing.** If the app closes during a drive, logging carries on in the same log when the same car
  connects again within 15 minutes. Very long drives continue in a new log instead of dropping the start.
- **Works without internet.** The web app keeps a copy of itself, in browsers that allow it. Settings says whether it did.
- **VIN hidden when sharing.** The last 6 characters are hidden in everything you save, copy or share. Settings can turn
  that off.
- **Adapter check.** On the first connection the app tests which commands the adapter really handles and warns if it
  behaves like a poor copy.
- **Drive report in the app.** It opens on screen with Share, Copy log and Save report.
- **"Delete all my data" also deletes saved drive logs.** Before, they stayed on the device.
- **Top bar.** A long warning no longer runs over the connection menu on a computer.
- **Idle baseline from warm readings only.** The summary line of the drive report and the CSV used every idle reading, so
  warm-up shifted it. It now uses the same readings and averages as the warm idle table (coolant 75 °C or more), so
  drives compare fairly.
- **Why a gap happened.** "No data for 14 s" now says the cause: adapter not answering, Bluetooth link dropped and
  reconnected, no readings from the car, or the app paused (for example Bluefy in the background).
- **Cold start.** When the coolant starts under 50 °C, the drive report opens with the cold idle, for example "Cold
  start: idle 1,684 rpm at 33 °C", and how long the coolant took to reach 75 °C. The CSV has the same line.
- **Drive report: the warning light's real status.** Logging now reads the warning light itself (PID 0101) every 30 s and
  right after a new code, and logs when it comes on or goes off. The report says "Warning light off now; it was on for
  5 km since codes were last cleared" instead of "on" whenever the distance counter was above 0. Reports from older logs
  say "on" only if that distance went up during the drive.
- **Switch-off time.** "Engine switched off" is logged at the engine computer's last answer, and its seconds are counted
  to that same moment, not to the end of the wait that confirmed it. Reports and CSV files from older logs are corrected
  too.
- **No data.** The time after the engine was switched off no longer counts as "no data" or as driving time.
- **Timing swings per minute.** The report says that its rate is for the whole drive and that the leak score counts
  cruising only.

## v1.7.0

- **The back button works like in an app.** The phone's back button or back gesture (and the Android app's) now steps
  back one screen: from a tool to its menu, from a page to the home screen. Before, it left the app from any page.
  Going back also closes the GhostGlass HUD, and on a computer Esc closes it. The address shows the page and tool
  (for example `#tests/7`), so a link or a reload opens that tool.
- **Translated tool names and home footer.** Roadworthiness test readiness, Oxygen sensor test, Fuel & cost log,
  Dyno, Diesel particulate filter, the 3D map's label and the two lines at the bottom of the home screen were in
  English in every language. They are now translated into all 11 other languages, and so is the load axis on the 3D
  map.
- **Live maps: the From list no longer jumps.** The list of saved logs is refreshed when the page opens, not while
  you are choosing from it, which could close the list on phones.
- **A more polished layout.** Every home and tool menu uses one even three-column grid with cards of the same height.
  Each tool in the Health tests, Trip & 0–100, Graphs & logging and Tools & settings menus has its own icon and a short
  description. The home footer is centred. Scan history is back on the home screen as its own button.
- **Service functions removed.** The page only pointed to other tools, so it is gone.
- **English by default.** The app starts in English; choose another language with the globe button in the top bar.
- **Every tool has its own button.** Health tests, Trip & 0–100, Graphs & logging and Tools & settings open as a menu
  with one button per tool (for example Battery and charging), and a button shows that tool alone. The back arrow
  returns to the menu. Live maps and Fault code lookup also have their own buttons on the home screen.
- **Language button in the top bar.** A globe button with the current language opens the language list from any page.
- **3D map: the up value.** The 3D view of Live maps has a height scale in the map's own units and a colour key.
- **Live maps.** Graphs & logging has engine speed × load tables made from your own readings, like the map view of a
  tuning tool: ignition timing, fuel trims, air flow, manifold pressure, load, throttle or coolant per cell, as the
  average, lowest, highest or number of readings. Shown as a coloured table or a 3D surface you can turn, from the
  running session or any saved log, and saved as CSV. Read-only: it never reads or changes the engine computer's maps.
- **Tidier inside pages.** Long pages (Health tests, Trip & 0–100, Tools & settings) start with a row of buttons that
  jump to each part, and parts are divided by a line. Tools & settings starts with the adapter, settings and
  appearance; the disclaimer and legal notes moved to the end. Buttons that only opened another page are gone (Live
  gauges and Health tests on Auto scan, GhostGlass HUD on Gauges, the Open buttons on Service functions, which now name
  the page instead), as is the Support the project section (Donate is in the top bar). On a computer the top bar is one
  row, so Disconnect no longer drops to a second line.
- **A clearer home screen.** The tiles are grouped under Diagnose, Drive & record, Check & service and More tools,
  and each one says in a line what it does. Auto scan, Fault codes and Live data come first and are larger. Shortcuts
  that only led somewhere else are gone: the Open auto scan button (the Auto scan tile does the same), the Scan history
  tile (it is in Settings & tools), and the donation card, language picker and Report a problem button (Donate stays
  in the top bar, now also on phones as a heart, and the other two are in Settings & tools).
- **The drive log CSV matches the drive report.** A saved log's CSV and report are now made from the log as it is at
  the moment you tap Download, not from the copy the list read when it was drawn. That copy could be up to 10 s old,
  so the CSV missed the last seconds and the "Logging stopped" line and its summary differed from the report's. A log
  that is still recording is taken from memory up to that moment and ends with "Logging still running when this file
  was saved", and the lists refresh by themselves when a log ends.
- **A normal key-off is no longer called a possible stall.** When the engine stops, the log now only notes the facts
  ("Engine stopped", with the speed, throttle and manifold pressure) and waits for what the engine computer does next.
  If it goes quiet within 10 s, the ignition was switched off and the log says "Engine switched off". It is a possible
  stall only if the engine computer still answers 10 s after the stop (ignition still on), if the engine is restarted
  within 30 s, or if the car was still moving at 5 km/h or more. With the ignition left on, the log now ends after 30 s
  at 0 rpm instead of 5 s, so a restart after a stall is still caught.
- **Drive report: timing swings in one line.** On a car with a leak most events were timing swings. They are now one
  line ("63 timing swings, 4.4 per minute") and red ticks on the timing graph, and the events list keeps the rest.
- **Drive report: timing and manifold pressure on the graph.** The graph is now one strip per reading on a shared time
  axis (engine speed, speed, ignition timing, manifold pressure, coolant), each with its lowest and highest value, and a
  gap in the readings breaks the line instead of drawing across it.
- **Drive report: code status and the warning light.** Each fault code shows whether it was stored, pending or
  permanent, and the report gives the distance driven with the warning light on (and the engine run time with it on,
  when the car reports it).
- **Drive report: compared with your baseline.** With a baseline saved under Saved logs, the report shows each idle and
  leak number as baseline → this drive, with the change (for example idle speed 1,759 → 850 rpm after a repair).
- **Drive logs and the connection log have different file names.** Both were saved as `suraobd2-…`, so in Files the
  two looked alike. A drive log is now `suraobd2-drive-log-1.7.0-20261220-2135.csv` and the connection log is
  `suraobd2-connection-log-1.7.0-20261220-2135.txt` (demo logs keep `demo-` in front). The connection log's time is
  now the phone's local time, like every other file, instead of UTC.

## v1.6.0

### Connection and the desktop apps

- **Pressing Connect twice no longer starts two connections.** While the app connects, the button reads Cancel and
  stops that attempt; before, a second press set up a second connection on top of the first and mixed their replies.
- **Desktop app: the right Bluetooth adapter.** The Windows, Mac and Linux apps pick an adapter whose name looks like an
  OBD adapter (now also Carista, LELink, Viecar, Kiwi and V-Link), wait up to 8 s for one before taking another
  device, and stop after 30 s with "no adapter found" instead of waiting for ever.
- **Check for updates works when the website can't be reached.** On a Mac the check could end with "No answer. Check
  the internet connection." even though the internet worked, when the download site did not answer in time (for
  example behind a VPN or a DNS filter). The desktop apps now ask GitHub's release list directly when the site doesn't
  answer, and wait 15 s instead of 8 s.

### Car info

- **Car info reads itself.** Opening the Car info page while connected reads the VIN, calibration IDs and CVN at once,
  instead of showing an empty page with one button. Connecting to another car clears the old values.
- **Car info: calibration IDs that are easier to use.** A 16-digit Volvo calibration ID is two 8-digit software part
  numbers in one field, so it is now shown split (for example `31211172 / 30684973`), with the raw value underneath.
  The VIN, each calibration ID and the CVN have a Copy button (the raw value is copied).
- **The CVN shows up on more cars.** Engine computers that need time to work out the checksum first answer "response
  pending"; the app now asks again instead of giving up. When a car really doesn't report a CVN, the page says so.
- **The calibration ID is saved with every scan.** The scan history shows it, marks a scan where it changed, and the
  Car info page lists each calibration ID with when it was first and last seen, so a software update at a workshop
  visit is visible.
- The Car info page is now translated into all the app's languages.

### Scans and scan history

- **Demo scans no longer mix with your car's scan history.** Scans from a demo car are kept in their own list,
  shown under "Demo scans" with a Demo tag, and saved as a separate file (`suraobd2-demo-scan-history.csv`) on the
  Saved files page. Demo scans already in the history are moved there automatically, by their demo VIN.
- **Distance since codes were cleared is filled in more often.** The scan asks the car for it (PID 0131) even when the
  car's list of supported data leaves it out, reads each distance separately so one that times out doesn't lose the
  others, and a quick repeat scan keeps the distance from the scan it replaces.
- **Type in the odometer.** Older cars don't report the odometer over OBD2, so each scan of your car has an Add
  odometer button. A typed-in value is marked "typed in" in the history.
- **Scan history:** clearing codes is saved as a "Codes cleared" entry; codes that disappear between two scans are
  listed as gone; a quick repeat scan replaces the one before it only when the results are identical (repeats already
  saved under 30 s apart are merged once). The CSV says "not supported" when the car doesn't
  answer the distance since codes were cleared, instead of leaving it empty.
- **Scan history CSV:** four new columns at the end: `odometer_source` (`car` or `manual`), `source` (`car` or
  `demo`), `event` (for example "Codes cleared") and `calibration_id`. Spreadsheets that read the old columns by
  position keep working.

### New tools

- **Oxygen sensor test** (Health tests): hold 2,500 rpm with a warm engine for 10 s. It counts how often the front
  sensor (PID 0114) switches between lean and rich and checks that the rear sensor (PID 0115) stays steady around
  0.5–0.7 V, then gives pass or fail with the likely cause. Cars with a wideband front sensor are told the test doesn't apply.
- **Baseline with % change** (Saved logs): tick a log and save it as the baseline, for example before a repair. Later
  drives are compared with it on idle speed, manifold pressure, timing, air flow, swings per minute and time at the
  timing floor, with the change in % beside the change in units. The two-log compare got the % column too.
- **Drive report:** a Report button on each saved log gives a one-page HTML report (summary, codes, warm idle, events
  and a graph) to share with a mechanic or print as PDF. The report is on the Saved files page as well.
- **Maintenance log** (Saved logs): note oil changes and parts fitted with date, odometer and part number. Entries show
  among the saved logs by date and can be saved as CSV.
- **Download all logs as one zip** (Saved logs and Saved files): every drive log, limp-home recording, scan history and
  the maintenance log in one file.
- **Inspection readiness** lists each check on its own line (warning light, stored codes, pending codes, monitors) and
  shows warm-ups (PID 0130) and distance since the codes were cleared. You can set the next inspection date and see the
  days left. The readiness list on the overview shows the warm-ups and distance too.
- **Built-in drive warnings** with sound and vibration: limp-home, not charging (under 13.2 V for 10 s with the engine
  running) and coolant over 105 °C. They can be switched off in Settings, and so can the vibration.

### Drive logging

- **Stalls are counted even when the engine speed doesn't reach 0.** Engine speed under 500 rpm with the manifold
  pressure near the outside air pressure (no vacuum) now counts as the engine stopping, with a "possible stall" event.
- **Gaps in a log are shown.** When more than 5 s pass without a reading, the log gets a "No data for … s" event where
  the readings come back, and the summary line gives the time logged and the time with no data separately.
- **Every log ends with "Logging stopped" and the reason:** stopped by user, engine off, ignition off, disconnected by
  user, adapter link lost or app closed. A log cut off when the app was closed gets the event the next time the app opens.
- **A dropped adapter no longer ends the log.** While logging, the app keeps trying to reconnect for 3 minutes instead
  of 1. If that fails the log is paused, and pressing Connect within 15 minutes (same car) continues the same log and
  restarts live data.
- **Fewer false limp-home warnings.** The throttle must now stay within 0.3 % (for example 17.3–17.6 %) for at least 2 s
  while the engine speed or manifold pressure changes; a throttle that follows the pedal no longer counts. A new code
  that makes the engine computer limit power (P2110 and the like) starts a limp-home episode by itself.
- **Demo logs are marked:** the file name has "demo" in it and the first line says "Source: demo". Logs from your car
  say "Source: car".
- **Smaller logs.** A row is written only when a reading changed (at least one row a second is kept).
- **Fast sampling comes back right after the engine restarts,** instead of staying at one row every 1–2 s for half a
  minute.
- **Instant economy shows litres per hour below 15 km/h,** where litres per 100 km shoots up and means little.

### Volvo

- **Volvo module scan tries harder on cheap adapters.** If the adapter refuses the commands that pick out Volvo's
  answers, the scan carries on without them and asks the main modules (ABS, central electronics, airbag, steering
  angle, engine, gearbox) again with the filter off. When nothing answers, it says which adapter commands were refused.
- **Dealer tool reads the engine on the 2004–2012 Volvo S40 with the Ford Duratec engine.** That engine refuses
  Volvo's newer protocol; the standard OBD fallback now also asks the way a generic scan tool does (functional
  addressing), so its codes come through.

### Smaller fixes

- Wording: "1 stored fault code" and "3 stored fault codes" instead of "fault code(s)", also in the log summaries.
- The maintenance log form has its labels above the fields, so it lines up on a phone.
- Event labels on the graph get a dark outline, so they stay readable on top of the lines.
- The S40 replay demo keeps the battery at 14.2–14.4 V while the engine runs, instead of dropping to 12.5 V.
- The S40 demo car now behaves like the real one: only the engine answers in the dealer tool.

## v1.5.2

- **Idle relearn for the 2004–2012 Volvo S40.** The idle relearn guide on the Health tests tab picks S40-specific steps
  when the car is an S40 (P1), or when you pick it: check the connector and battery, clear the throttle codes, 30
  seconds with the ignition on so the throttle learns its stops, idle hands-off until warm, teach it the A/C and fan
  loads, then drive and check. When connected, the app checks each step itself: battery voltage, whether a throttle
  code comes back with the ignition on, idle speed, timing, throttle and coolant until the idle has settled, and the
  codes after the drive. It never writes to the engine computer; the only change it offers is the standard code clear,
  behind the same question as on the Fault codes tab. Volvo's own adaptation reset is a VIDA routine Volvo has not
  published, so the app does not send it.
- The idle relearn guide no longer risks starting live data twice when its timer is restarted during the idle step.
- **Safer Expert write mode** in the dealer tool's expert console:
  - A request that changes a module (write, actuator test, routine, reset and the rest) is only sent when the battery
    reads at least 12.5 V at the adapter. It is checked before you confirm and again right before sending, and the
    voltage after the request is shown too. If the adapter can't report the voltage, the request isn't sent.
  - The airbag (SRS) module is hard-blocked: no request that changes it is ever sent, whatever you confirm. Reading
    its codes and data still works.
  - A full **expert log** keeps every request the console sends or blocks, with the battery voltage and every line the
    adapter answered. Save it from the dealer tool or from Saved files.
  - The adapter console no longer sends requests that change a module, so those checks can't be skipped there.
- **Honest module coverage.** A standard ELM327 adapter only reaches the main CAN network (OBD pins 6 and 14). On many
  Ford and 2004–2016 Volvo cars the body and comfort modules sit on MS-CAN (pins 3 and 11), which it can't reach.
  The dealer tool now says so, and the Volvo module scan lists those modules as "not reachable with this adapter"
  instead of leaving them out.
- **Older Volvo ABS (1996–2004, K-line) is marked experimental.** It follows public community notes but hasn't been
  tested on a real car yet, and many cheap Bluetooth adapters handle the K-line badly. The app, README and download
  page now say so instead of promising ABS codes for every Volvo from 1996.

## v1.5.1

- **ABS fault codes for every Volvo from 1996.** A new section in the Volvo brand guide reads the ABS (brake) module.
  The app picks the method from the VIN and from how the car answers, and the generation can be picked by hand:
  - 1996–2000 850, S70, V70, C70 and 1996–2004 S40/V40: Volvo's K-line protocol (5-baud wake-up of module 01), with
    the Volvo blink code and its meaning (for example ABS-211, left front wheel sensor).
  - 2004–2014 S40, V50, C30, C70 and 2005+ S60, V70, XC70, S80, XC90: Volvo's own protocol on 29-bit CAN (module 01,
    service AE 1B). Codes are shown as Volvo shows them (BCM-xxxx on the P2 cars); Volvo has not published their
    meaning, so the app does not guess. Falls back to UDS when the module does not answer.
  - 2007 and newer: UDS at address 760, with status bits and fault types.
  - 2000–2004 S60/V70/XC70/S80/XC90: tried on the K-line but marked experimental. On most of these cars the ABS sits
    behind the central electronic module and needs VIDA; the app says so when it gets no answer.
  Reading changes nothing; clearing asks first. The car must stand still.
- **Volvo module scan** for 2004–2014 Volvos on CAN: asks every Volvo module for its fault codes and part number
  (engine, gearbox, ABS, CEM, airbag, steering angle, climate, instrument cluster and more), clears one module or all,
  and saves a text report. Replaces the old part-number-only D2 read. Module 28 is now named the steering angle sensor
  and module 01 the brakes (ABS/BCM), as captures from real cars show; the old list called module 28 the brakes.
- **Throttle and pedal check (limp-home mode).** With the engine off and the ignition on, press the pedal slowly a
  few times: the app records both pedal sensors, the throttle and what the engine computer commands, and says which
  one does not follow, plus battery voltage and any stored throttle or pedal codes.
- New demo car: 1998 Volvo V70 on the K-line, with two ABS faults. The XC90 and S40 demo cars answer the Volvo module
  scan; the S40 demo has a lagging throttle for the new check.

Sources for the Volvo protocol are public community work (jonesrh.info, freediag, hackingvolvo, MarvinParanoid's
VolvoDiagToolkit, waal70). No Volvo software or database content is included.

## v1.5.0

From an 18-point wish list after the S40 drives. Already in the app before this version: the sample rate fix after a
restart, one limp-home start and end with duration, the limp alarm after 2 s, Distance with MIL on, no instant economy
below 10 km/h, reading only the PIDs the car supports (0100/0120/0140...), up to 6 PIDs per request on CAN, module voltage
(0142), accelerator pedal D (0149), the idle health check, the vacuum leak spray test, the automatic MAP check at engine
off, Engine stopped events, mark labels with a note, keeping the screen awake and reconnecting when Bluetooth drops.

New:
- **Replay.** Every saved log has a Replay button: the simulator plays the drive back as if it were the car, so live data,
  the graph, limp-home detection and every event run on it again. A new demo car, "S40 real drive with limp-home",
  replays the 17 Dec 15:12 drive, starting 20 s before the limp-home episode.
- **Fault codes while logging.** Stored (03) and pending (07) codes are read every 30 s during normal live data. The codes
  at the start are an event, and a new code is an event the moment it appears, with a beep.
- **Timing swing events.** A jump of more than 25° in ignition timing between two readings with the throttle under 20 %
  is logged (at most every 5 s). This is the engine computer yanking spark, which is felt as a jerk.
- **Engine started** event when logging began with the engine off. Engine off now needs 5 s at 0 rpm (a stall and restart
  within 5 s no longer ends the log), and the MAP check is skipped while the pressure is still moving (cranking).
- **Manual marks** say "(manual)". The spray test has a field to name each mark (for example "oil cap off") and shows
  manifold pressure.
- **Summary line** at the top of every export: length, highest rpm and speed, limp-home episodes with durations, timing
  swings, engine stops and codes seen.
- **Before/after comparison.** Tick two saved logs and press Compare: warm idle speed, manifold pressure, timing, air
  flow, fuel trims and throttle side by side, plus log length, top rpm, limp-home episodes and timing swings.
- **Idle health check** flags a possible air leak when the throttle is closed and the timing is pulled back to 0° or less
  but the idle stays above 1,100 rpm.
- Live data also reads accelerator pedal E (014A), commanded throttle (014C) and absolute load (0143) when supported.
- Event labels on the graph no longer run into each other: three rows, the important events first, long ones shortened
  (full text on hover).

## v1.4.5

- **Mac: "SuraObd2 is damaged and can't be opened" is fixed.** Without a paid Apple certificate the Mac app was left
  with a broken signature, which macOS reports as damaged, with no way to open it. It is now signed ad-hoc, and the
  release build checks the signature. The first launch still needs **Open Anyway** in System Settings > Privacy &
  Security, once.
- The Mac installers (Apple Silicon and Intel) are built on GitHub's Apple Silicon Macs again.
- **Update with one button.** When a new version is out, the desktop apps (Windows, macOS, Linux AppImage) now
  download it by themselves with a progress bar, check it against the release's SHA-256 checksums, install it and
  restart. Settings, logs and scans are kept. On Android the button downloads the new `.apk` directly instead of
  opening the download page. Settings has a new **Check for updates now** button. Takes effect from the next
  version after this one, since the app you update from needs this code.
- **Logging stayed slow after a stall.** On the S40 the engine stalled during a limp-home episode and was restarted.
  While it cranked, the engine computer answered nothing, and the app took that as "this car can't answer combined
  requests" and switched to one reading per request for the rest of the drive: about 1.4 s between rows instead of
  0.3 s. Now the app only switches when the car answers a single reading but not the combined request, and even then
  combined requests are tried again after 30 s (then 1, 2, 4 ... up to 10 min). Readings that were moved to their own
  request get the same second chance.
- **One limp-home episode, one start and one end.** The 59 s episode was logged as four separate "Limp-home suspected"
  events. Now there is "Limp-home started (throttle locked at X %)" and "Limp-home ended after N s", which also ends when
  the engine stops. It is flagged after 2 s with the throttle reading unchanged (within 0.5 %) while the engine speed
  sags by 300 rpm or more, instead of after 4-6 s. A steady pedal while accelerating only raises the rpm, so it does not
  count; replaying the three S40 logs gives only the real episode.
- **Engine stopped / Engine restarted after N s** events mark stalls and key-offs. When the engine has stopped and the
  engine computer goes quiet (ignition off), logging ends with "Engine off" instead of writing empty rows until the
  adapter disconnects. Rounds with no answer from the car no longer make a row.
- **Distance with MIL on** is read in live data again, so the log shows whether the warning light came on.

## v1.4.4

- **False limp-home alarms while coasting.** Two drives on the S40 logged "Limp-home suspected" six times, every one while
  coasting off the pedal (throttle closed at about 14 %, load about 10 %, fuel cut). A closed throttle with falling engine
  speed looked like a stuck throttle. Limp-home now needs the engine to be pulling (average load 20 % or more), or, on
  cars that report the accelerator pedal (0149), the pedal to move by more than 10 % while the throttle stays put. The
  pedal position is now logged when the car reports it.
  The throttle must also sit at 16-22 % (the S40's coasting position is about 14 %) with the car moving.
- **Engine off.** Once the engine has run, 3 seconds at 0 rpm adds an "Engine off" row and stops logging cleanly. With
  the key still on, the manifold pressure is compared with the outside air pressure (within 3 kPa, or 98-103 kPa when
  the car doesn't report it), a free MAP sensor check.
- **Marks no longer repeat a sample.** While live data runs, a mark goes on the next real reading instead of a new row
  that copied the previous one.
- The Mass air flow column only appears when the car has the sensor, and instant economy is shown from 10 km/h.

## v1.4.3

- **Idle health check said the car was driving while parked.** It treated any idle above 1,500 rpm as "not at idle",
  which is exactly the S40 high-idle fault it should find. It now uses vehicle speed to tell a moving car, only refuses
  above 2,500 rpm (a pressed pedal), and reports an idle above 1,100 rpm as a finding with its common causes.

## v1.4.2

Fixes from the first real-car test on a 2006 Volvo S40 1.8 (CAN 29-bit) with a Sparco SPT503:

- **Dealer tool found only the engine, with "Service not supported".** Engine and gearbox computers that refuse the UDS
  and KWP2000 fault code requests are now read with the standard OBD requests 03 and 07 sent to that computer, and
  cleared with 04. On 29-bit CAN cars the tool now also searches 11-bit addresses (7xx), where many other modules
  answer on cars of this age; the adapter switches protocol for those modules and back afterwards. On Volvos with few
  modules found, the tool points to the D2 identification in the Volvo brand guide.
- **Mode 06 showed limits like "500 to 0" and a Fail.** Some makes send 0 as the maximum when a test only has a
  minimum. A maximum below the minimum is now read as "no upper limit": the limits show as "at least 500" and the test
  passes when the value is at or above it.
- **Marks had no sensor data.** A mark now carries the readings at that moment, and Mark event and Start recording
  start live data if it is not running, so the log has readings around each mark.
- **Saved files page** (More, and a tile on the home screen): drive logs, the current recording, limp-home recordings,
  scan history, the pre-repair scan, the repair and dealer tool reports and the connection log, each with Download, and
  Delete where it applies.
- The demo Volvo S40 now behaves like the real car (engine on 29-bit, other modules on 11-bit).

From a review of the logs from that drive:

- **Mark labels.** Quick buttons Limp, Jerk, Spray hit and Other, plus an optional short note, written into the event
  column of the data log. If live data was off, the mark waits for the first reading, so the log starts with data and
  `time_s` counts from the start of the log, not from the first mark.
- **Clock column** is 24-hour with colons (15:18:48) in every language; `time_iso` stays in every CSV.
- **No repeated readings.** A log row holds only the readings the car answered in that round; a missed answer is an
  empty cell instead of the last value again (the screen still shows the last value for up to 3 seconds).
- **No turbo, no boost.** Engines that show no sign of a turbo (no boost PIDs, manifold pressure never above outside
  air pressure) show "Intake vacuum" and a throttle gauge instead of turbo boost. It switches back automatically if
  boost is seen.
- **Mode 06 counters.** Misfire counters and other results with both limits at 0 show "No limit (counter)" instead of
  Pass or Fail.
- **Downloads on iPhone and iPad.** iOS browsers such as Bluefy ignore download links, so nothing was saved. Downloads
  now open the share sheet (Save to Files) where the browser has one, or open the file in a new tab to share from;
  every item on the Saved files page also has a Copy button.
- **Scan history.** Scans of the same car less than 2 minutes apart are merged into one entry. Each scan saves
  the distance since codes were cleared (0131) and the odometer (01A6) where the car reports it, and the history and
  its CSV show them, with the distance driven since the previous scan.
- **P2100-P2199.** Descriptions for the rest of the generic range (73 more codes). They show in English until translated.
- **Blank screen fixed.** The app could stop during start-up when scan history was saved; if start-up ever fails, the
  error is now shown instead of a blank page.
- About 70 more buttons, labels and settings are translated into all 11 languages.
- **Readings dropping out.** On the real S40, engine load and speed stopped coming back in combined requests and stayed
  empty. A reading that keeps missing is now asked for on its own every 3 seconds, and if it answers alone it is read
  alone from then on, while the rest stay combined.
- **Same columns in every log**, in the same order, empty where the car gave nothing. `time_s` counts from the log's
  first row, so exporting the same log twice gives the same times. Logs get "Logging started" and "Logging stopped"
  rows, so gaps between logs show.
- Estimated air flow and fuel flow columns say how they are estimated (85 % volumetric efficiency; air/fuel 14.7 and
  745 g/L petrol).
- Checked and already correct: P2110 is "Throttle actuator control system: forced limited RPM" with "Fix soon" (not
  "safe to drive"), and PIDs 06/07 are short and long fuel trim bank 1.

## v1.4.1

- **Expert write mode** in the dealer tool's expert console, for DIY repairs. Turn it on to send your own requests that
  change a module: write data (2E), actuator tests (2F), routines such as relearns (31), module reset (11), security
  access (27), communication control (28) and fault code setting (85), optionally after starting an extended session.
  Every request has to be confirmed twice and is noted in the connection log. Flashing (34 to 37, 3D) and the
  programming session (10 02) stay blocked: an interrupted Bluetooth transfer can leave a module dead. The app has no
  maker key algorithms, so security access shows the seed only.
- **Misfire counter** shows one card per cylinder, so it no longer overlaps on phone screens.
- The SERMI notices are removed from the dealer tool, the README and the EU rules section.

## v1.4.0

- **All-module scan on 29-bit CAN cars.** The dealer tool now also searches 29-bit addresses (ISO 15765-4, 18DAxxF1),
  so cars like the 2006 Volvo S40 that speak CAN 29-bit get the same scan, fault codes, part numbers, clearing and expert
  console as 11-bit cars. Which modules answer depends on the car; some makes only answer for the engine here.
- **Fault details per module code.** Every UDS fault code has a Fault details button that reads the snapshot and
  extended data (UDS 19 04 and 19 06) and shows all 8 status flags in plain words. The odometer and time when the fault
  was set are decoded where the car uses the Ford/Volvo layout, the occurrence and aging counters where the car uses the
  common one-byte layout. Anything else is shown as raw bytes rather than guessed.
- **Repair report (pre-scan and post-scan).** Save a scan before a repair, scan again afterwards and build a report that
  lists fixed, remaining and new codes across the engine and every module, with VIN, distances since clearing and
  readiness. Print it, save it as PDF, or save it as an HTML file.
- **Live misfire counter per cylinder** (Health tests), from the engine computer's misfire monitor (Mode 06), refreshed
  every few seconds.
- The demo Volvo S40 now uses CAN 29-bit like the real car. New texts are translated into all 12 languages.

## v1.3.1

- **Problem reports with logs.** Report a problem can include the connection log (on by default), and a failed
  connection or a lost adapter link now offers a report right away. **Save report** keeps the whole report on the
  device as a text file, with the full connection log and, if you choose, your last drive log as CSV. Your VIN is left
  out unless you tick the box; VIN replies are also removed from the log. Nothing is sent until you choose to send it.

## v1.3.0

- **Vacuum leak spray test** (Health tests). Spray around the intake at idle; the app beeps and marks the log when the
  short fuel trim drops or the idle jumps, and shows live air flow next to a typical warm-idle value.
- **Idle health check.** 30 seconds of warm idle (speed, manifold pressure, air flow, fuel trims, timing, throttle)
  compared with a baseline you save when the car runs well, or with typical values. The verdict is guidance only.
- **MAP and intake temperature sensor check** with the engine off and ignition on.
- **Idle relearn guide** with timers. These are typical steps, not the official procedure for any make.
- **Saved logs.** Every live data session is saved on the device (newest 20) and can be downloaded as CSV later, even
  after closing the app. Nothing is uploaded.
- **Limp-home recorder.** When live data sees the throttle parked in its limp-home position, the app sounds an alarm and
  keeps the 20 seconds before and the 10 seconds after.
- **Logging.** Mark event button, markers when the adapter drops and reconnects, real date and time in the CSV, the
  screen stays on while logging, and readings outside the sensor's range are ignored. The adapter's protocol is
  remembered for a faster connection.
- **Cars without a MAF sensor** get an estimated air flow and fuel flow from manifold pressure (set the engine size in
  Settings), and the adapter voltage is shown when the car does not report module voltage.
- **More robust live data.** Readings the car stops sending are blanked after 3 seconds, and cars that drop readings
  from combined requests are switched to one reading at a time.
- New texts are translated into all 12 languages.

## v1.2.2

- **Exact fault-code descriptions.** 76 more common generic codes now have their own description instead of only the
  general group, for example P2110 "Throttle actuator control system: forced limited RPM" (throttle limp mode). Limp-mode
  throttle codes and low oil pressure (P0524) are now marked as urgent.
- **Health tests (Mode 06) name every monitor.** The full SAE J1979 monitor list is built in, so a monitor shows as
  "EGR monitor bank 2" rather than "Monitor 32". A test the car has not finished since the codes were cleared reports
  0 for its value and both limits; it now shows as **Not run yet** instead of a Pass with limits "0 to 0", and is left
  out of the outside-limits count.
- **Saved Bluetooth adapter connects more reliably.** In Bluefy the first connection to a saved adapter could fail at
  once ("Connection failed: number 2"). The app now tries twice more, then opens the device list, and if that is not
  possible it says what to do instead of showing a bare number.
- Readings the car says it does not support (such as module voltage and air pressure on older cars) are no longer
  asked for, and cars without permanent codes (Mode 0A) say so instead of showing 0 permanent codes.
- The new texts, the Mode 06 table and its results are translated into all 12 languages.

## v1.2.1

- **Bluetooth on iPhone fixed.** In Bluefy the app was refused before the device list even opened ("Connection failed:
  undefined"). The app now asks in the format Bluefy expects, retries with a simpler request if it is still refused,
  and the connection log shows the real error.
- **Choose your adapter once.** Settings → OBD adapter, or the new Bluetooth button next to Connect, saves your
  adapter. Connect then goes straight to it.
- **Adapter settings.** Connect on launch, a note on what works on your device, a connection guide, and advanced
  ELM327 options: adapter speed, adaptive timing, full or light reset, and extra setup commands.
- **Polish.** The new settings are translated into all 12 languages, and the top bar stays on two tidy lines in long
  languages such as Russian and German.

## v1.2.0

- **Ready for real cars.** Connecting to Bluetooth adapters is much more reliable, including cheap ELM327 clones:
  the app recognises more adapter types, retries the adapter reset, and if the automatic protocol search finds
  nothing it tries each protocol in turn (CAN first, then K-line and J1850). Late or interrupted adapter replies
  no longer get mixed into the next answer, and adapters that leave out spaces or put "SEARCHING..." on the same
  line as the data are understood.
- **Reconnects by itself.** If the Bluetooth link drops while you are connected, the app tries to reconnect three
  times without asking you to pick the adapter again.
- **Connection log.** The Console now shows every step of connecting with times, and lines marked # explain what
  the app tried. After a failed connection a Connection log link appears at the top. Save log writes it to a file
  you can attach to Report a problem. If the car does not answer and the battery reads low, the app tells you the
  ignition is probably off.
- **Fault codes in your language.** Fault-code descriptions and the explanations on the Fault codes screen are now
  translated into all 12 languages. Brand guides and some help texts are still in English.
- Two more fixed protocols to choose from: CAN 11-bit and 29-bit at 250k.

## v1.1.3

- **The update notice works again.** The project was renamed to SuraObd2, and web addresses on GitHub Pages
  are case-sensitive, so 1.1.2 looked for updates at an address that no longer exists. The download page is
  now at [sura-borino.github.io/SuraObd2](https://sura-borino.github.io/SuraObd2/). If you have 1.1.2 or
  older, download 1.1.3 from there once and the notice works from then on.

## v1.1.2

- **The update notice works again.** The project moved to a new GitHub address, so the download page is now at
  [sura-borino.github.io/SuraObd2](https://sura-borino.github.io/SuraObd2/). Versions 1.0.2 to 1.1.1 look for
  updates at the old address, which no longer exists, so they won't tell you about this or later versions.
  Download 1.1.2 from the new page once and the notice works from then on.
- Links to the source code, releases and Report a problem point at the new address.

## v1.1.1

- **Bug fixes.** The dealer tool no longer offers "Clear all" when there is nothing to clear (it used to stop
  with an error), and its per-module buttons ask you to connect first instead of failing. Buttons stay locked
  while a scan or live data is running. The status line keeps showing your car after a module scan, and says
  "Not connected" if the adapter dropped out during one. The Auto scan tile counts a code that is both stored
  and pending once, like the rest of the app.
- **Report a problem** no longer fails to open GitHub when the description or an error contains an emoji.
- **What's new** now lists every version you skipped, so updating straight from 1.0 still shows the 1.1.0 news.
- **Right-to-left layout.** Units inside the round gauges read the right way round in Arabic.

## v1.1.0

- **Choose your language.** The app now speaks 12 languages: English, Danish, German, Spanish, French,
  Portuguese, Russian, Arabic (right to left), Hindi, Thai, Chinese and Japanese. It picks your device's
  language automatically, and you can change it in Settings or at the bottom of the home screen. Menus,
  buttons and settings are translated; fault-code descriptions and brand guides are still in English.
- **Report a problem.** A new button on the home screen and in Settings builds a short report with the app
  version, platform and any recent errors. You see the whole report first and send it through GitHub
  yourself, or copy it. Nothing is sent automatically, and your VIN is never included.
- **Error catcher.** If something goes wrong, the app keeps a note of the error on your device and offers
  to report it.
- **What's new.** After an update, the home screen shows a short list of what changed.
