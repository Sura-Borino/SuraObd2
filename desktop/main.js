// SuraObd2 desktop (Electron) main process.
// Loads the SuraObd2 web app and enables Web Bluetooth so the ELM327 adapter
// connects, which plain desktop Electron does not do until you handle the
// device-chooser event below.

const { app, BrowserWindow, session, shell } = require('electron');
const path = require('path');
const { setupUpdater } = require('./updater');

// Hardening: the app is fully local and must never be steered to a remote
// origin. Lock the app to a single instance and refuse any attempt to launch
// a second process with injected switches.
const APP_DIR = path.join(__dirname, 'app');
// The only outbound hosts the page is ever allowed to reach (opt-in VIN/photo
// lookup, off by default in the app). Everything else is blocked.
const ALLOWED_HOSTS = new Set([
  'vpic.nhtsa.dot.gov',
  'commons.wikimedia.org',
  'upload.wikimedia.org',
  'sura-borino.github.io', // version.json for the update notice
]);
const isAllowedHost = (url) => {
  try {
    const u = new URL(url);
    return (
      u.protocol === 'https:' &&
      (ALLOWED_HOSTS.has(u.hostname) || u.hostname.endsWith('.wikimedia.org'))
    );
  } catch (e) {
    return false;
  }
};
const isLocalApp = (url) => {
  try {
    return new URL(url).protocol === 'file:';
  } catch (e) {
    return false;
  }
};

function createWindow() {
  const win = new BrowserWindow({
    width: 1120,
    height: 820,
    minWidth: 360,
    backgroundColor: '#101316',
    title: 'SuraObd2',
    webPreferences: {
      contextIsolation: true,   // isolate page JS from Electron internals
      sandbox: true,            // run the renderer in an OS sandbox
      nodeIntegration: false,   // no Node.js in the page — no fs/child_process
      webSecurity: true,        // keep same-origin policy on
      allowRunningInsecureContent: false,
      experimentalFeatures: false,
      spellcheck: false,
      webviewTag: false,        // no <webview> embedding
      // Exposes only the fixed update API (window.SuraDesktop.update); see preload.js.
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Electron has no built-in Bluetooth chooser. Pick an adapter whose name looks like an
  // OBD adapter as soon as one is seen. If none shows up within 8 s, take the first device
  // found (some adapters have odd names), and if nothing at all is found within 30 s,
  // cancel, so the app says no adapter was found instead of waiting forever.
  // The event fires again each time more devices are discovered; the latest callback is used.
  const looksLikeObd = (d) =>
    /obd|elm|vgate|veepeak|v-?link|konnwei|icar|carista|lelink|viecar|kiwi|scan/i.test(d.deviceName || '');
  let btReq = null;
  const btDone = (id) => {
    if (!btReq) return;
    const { cb, t1, t2 } = btReq;
    btReq = null;
    clearTimeout(t1);
    clearTimeout(t2);
    cb(id);
  };
  win.webContents.on('select-bluetooth-device', (event, devices, callback) => {
    event.preventDefault();
    if (!btReq) {
      btReq = { cb: callback, devices: [] };
      btReq.t1 = setTimeout(() => { if (btReq && btReq.devices[0]) btDone(btReq.devices[0].deviceId); }, 8000);
      btReq.t2 = setTimeout(() => btDone(''), 30000);
    }
    btReq.cb = callback;
    btReq.devices = devices;
    const pick = devices.find(looksLikeObd);
    if (pick) btDone(pick.deviceId);
  });
  win.on('closed', () => { if (btReq) { clearTimeout(btReq.t1); clearTimeout(btReq.t2); btReq = null; } });

  // Grant ONLY the permissions the app actually uses: Bluetooth (adapter) and
  // geolocation (optional GPS lap timing). Everything else — camera, mic,
  // notifications, USB, MIDI, etc. — is denied.
  const ALLOWED_PERMS = new Set(['bluetooth', 'geolocation']);
  session.defaultSession.setPermissionCheckHandler((wc, permission) =>
    ALLOWED_PERMS.has(permission)
  );
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) =>
    cb(ALLOWED_PERMS.has(permission))
  );
  // Block any device access other than Bluetooth (no USB/serial/HID grabs).
  session.defaultSession.setDevicePermissionHandler((d) => d.deviceType === 'bluetooth');
  // Just-works pairing (most ELM327 BLE adapters need no PIN).
  if (session.defaultSession.setBluetoothPairingHandler) {
    session.defaultSession.setBluetoothPairingHandler((details, cb) => cb({}));
  }

  // Only let the page talk to the app's own files and the few allowed hosts.
  session.defaultSession.webRequest.onBeforeRequest((details, cb) => {
    const u = details.url;
    const ok =
      isLocalApp(u) ||
      u.startsWith('devtools:') ||
      u.startsWith('blob:') ||
      u.startsWith('data:') ||
      isAllowedHost(u);
    cb({ cancel: !ok });
  });

  // Never navigate the window away from the local app. External links
  // (e.g. the donate link) open in the user's real browser, not in-app.
  win.webContents.on('will-navigate', (event, url) => {
    if (!isLocalApp(url)) {
      event.preventDefault();
      if (/^https:\/\//.test(url)) shell.openExternal(url);
    }
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  // Refuse any attempt to attach a new webview or preload script.
  win.webContents.on('will-attach-webview', (event) => event.preventDefault());

  win.loadFile(path.join(APP_DIR, 'index.html'));
}

// One running copy only; hand a second launch back to the first window.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const w = BrowserWindow.getAllWindows()[0];
    if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
  });
}

// Belt-and-braces: deny new windows and remote navigation for ANY web
// contents the app ever creates, not just the main window.
app.on('web-contents-created', (event, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  contents.on('will-navigate', (e, url) => {
    if (!isLocalApp(url)) e.preventDefault();
  });
});

app.whenReady().then(() => {
  setupUpdater();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
