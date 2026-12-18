// SuraObd2 desktop updater (main process).
//
// The page asks for an update through the small API in preload.js. This file:
//   1. asks GitHub for the newest release (pre-releases included, drafts never),
//   2. picks the installer for this computer (Windows .exe, Mac .dmg for this chip, Linux .AppImage),
//   3. downloads it with progress and checks its SHA-256 against the release's SHA256SUMS.txt,
//   4. installs it and restarts the app.
//
// Only files from this project's own GitHub releases are ever downloaded, and a file whose
// checksum is missing or wrong is deleted and never run. Requests use their own session, so the
// page's network lock-down in main.js stays as strict as before.

const { app, ipcMain, net, session, shell } = require('electron');
const { execFile, spawn } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const REPO = 'Sura-Borino/SuraObd2';
const RELEASES_API = `https://api.github.com/repos/${REPO}/releases?per_page=10`;
// Every file we download must come from this prefix (GitHub then redirects to its file host).
const DOWNLOAD_PREFIX = `https://github.com/${REPO}/releases/download/`;
const MAX_BYTES = 600 * 1024 * 1024; // refuse anything absurdly large
const SEMVER = /^v?(\d+\.\d+\.\d+)$/;

let ses = null;
const http = () => ses || (ses = session.fromPartition('suraobd2-updater', { cache: false }));

// Newer than? Compares x.y.z numerically.
function verCmp(a, b) {
  const x = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const y = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0) ? 1 : -1;
  return 0;
}

// GitHub turns spaces in uploaded file names into dots ("SuraObd2 Setup 1.4.2.exe" is served
// as "SuraObd2.Setup.1.4.2.exe"), while SHA256SUMS.txt keeps the original name.
const normName = (n) => String(n).trim().replace(/ /g, '.');

function macBundlePath() {
  // .../SuraObd2.app/Contents/MacOS/SuraObd2 -> .../SuraObd2.app
  const p = path.resolve(app.getPath('exe'), '..', '..', '..');
  return p.endsWith('.app') ? p : null;
}

function isWritable(p) {
  try { fs.accessSync(p, fs.constants.W_OK); return true; } catch (e) { return false; }
}

// How this copy of the app can be updated:
//   'install' - download, then replace the app and restart it
//   'open'    - download, then open the installer for the user (Mac app in a read-only place)
//   'page'    - can't download here (running from source, or an unsupported setup): open the release page
function installMode() {
  if (!app.isPackaged) return 'page';
  if (process.platform === 'win32') return 'install';
  if (process.platform === 'darwin') {
    const b = macBundlePath();
    if (!b) return 'open';
    // Run from the disk image, or moved into a random read-only folder by macOS (App Translocation):
    // the update can't replace it, so open the new .dmg instead.
    if (b.startsWith('/Volumes/') || b.includes('/AppTranslocation/')) return 'open';
    return isWritable(path.dirname(b)) && isWritable(b) ? 'install' : 'open';
  }
  if (process.platform === 'linux') {
    const img = process.env.APPIMAGE;
    if (img && process.arch === 'x64' && isWritable(path.dirname(img))) return 'install';
    return 'page';
  }
  return 'page';
}

function pickAsset(assets) {
  const list = (assets || []).filter((a) => a && a.state !== 'deleted' && a.browser_download_url);
  if (process.platform === 'win32') {
    return list.find((a) => /setup.*\.exe$/i.test(a.name)) || list.find((a) => /\.exe$/i.test(a.name));
  }
  if (process.platform === 'darwin') {
    // An Intel build running through Rosetta on Apple Silicon should move to the native build.
    const arm = process.arch === 'arm64' || app.runningUnderARM64Translation;
    const arch = arm ? 'arm64' : 'x64';
    return list.find((a) => a.name.toLowerCase().endsWith(`-${arch}.dmg`));
  }
  if (process.platform === 'linux' && process.arch === 'x64') {
    return list.find((a) => /\.appimage$/i.test(a.name));
  }
  return null;
}

async function getJson(url, signal) {
  const res = await http().fetch(url, {
    signal,
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
  });
  if (res.status === 403 || res.status === 429) throw new Error('GitHub is busy. Try again in an hour.');
  if (!res.ok) throw new Error(`GitHub answered ${res.status}.`);
  return res.json();
}

const withTimeout = (ms) => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  return { signal: c.signal, done: () => clearTimeout(t) };
};

// ---- state ----
let latest = null;      // { version, tag, pageUrl, asset, sums }
let job = null;         // the running download: { promise, abort }
let ready = null;       // { version, file } once a verified installer is on disk
let lastHint = '';      // newest tag the page read from version.json

// The newest release from the GitHub API.
async function latestFromApi(signal) {
  const rels = await getJson(RELEASES_API, signal);
  const rel = (Array.isArray(rels) ? rels : []).find((r) => r && !r.draft && SEMVER.test(r.tag_name || ''));
  if (!rel) throw new Error('No release found.');
  return {
    version: SEMVER.exec(rel.tag_name)[1],
    tag: rel.tag_name,
    pageUrl: rel.html_url,
    asset: pickAsset(rel.assets),
    sums: (rel.assets || []).find((a) => a.name === 'SHA256SUMS.txt'),
  };
}

// Fallback when the API is unavailable (it allows 60 requests an hour per address): the page already
// knows the newest tag from version.json, and that release's SHA256SUMS.txt lists every file in it.
async function latestFromSums(tag, signal) {
  if (!/^v\d+\.\d+\.\d+$/.test(tag || '')) throw new Error('No release found.');
  const base = DOWNLOAD_PREFIX + tag + '/';
  const res = await http().fetch(base + 'SHA256SUMS.txt', { signal });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}.`);
  const assets = [];
  for (const line of (await res.text()).split(/\r?\n/)) {
    const m = /^[0-9a-f]{64}\s+\*?(.+)$/i.exec(line.trim());
    if (m) { const name = normName(m[1]); assets.push({ name, size: 0, browser_download_url: base + encodeURIComponent(name) }); }
  }
  return {
    version: SEMVER.exec(tag)[1],
    tag,
    pageUrl: `https://github.com/${REPO}/releases/tag/${tag}`,
    asset: pickAsset(assets),
    sums: { name: 'SHA256SUMS.txt', browser_download_url: base + 'SHA256SUMS.txt' },
  };
}

async function check(hintTag) {
  if (hintTag) lastHint = hintTag;
  const current = app.getVersion();
  const mode = installMode();
  const to = withTimeout(15000);
  try {
    try {
      latest = await latestFromApi(to.signal);
    } catch (e) {
      if (e.name === 'AbortError' || !hintTag) throw e;
      latest = await latestFromSums(hintTag, to.signal);
    }
    const { version, asset, sums } = latest;
    const available = verCmp(version, current) > 0;
    return {
      ok: true,
      current,
      latest: version,
      available,
      // Can the button download this update by itself?
      mode: asset && sums ? mode : 'page',
      size: asset ? asset.size : 0,
      ready: !!(ready && ready.version === version),
    };
  } catch (e) {
    return { ok: false, current, mode, error: e.name === 'AbortError' ? 'No answer from GitHub. Check the internet connection.' : e.message };
  } finally {
    to.done();
  }
}

async function downloadFile(url, dest, expectedSize, onProgress, signal) {
  if (!url.startsWith(DOWNLOAD_PREFIX)) throw new Error('Refused a download from outside this project.');
  const res = await http().fetch(url, { signal });
  if (!res.ok || !res.body) throw new Error(`Download failed (${res.status}).`);
  const total = Number(res.headers.get('content-length')) || expectedSize || 0;
  if (total > MAX_BYTES) throw new Error('The update file is too large.');
  const hash = crypto.createHash('sha256');
  const out = fs.createWriteStream(dest);
  const outErr = new Promise((_, rej) => out.on('error', rej));
  let got = 0;
  let last = 0;
  try {
    const reader = res.body.getReader();
    for (;;) {
      const { done, value } = await Promise.race([reader.read(), outErr]);
      if (done) break;
      got += value.byteLength;
      if (got > MAX_BYTES) throw new Error('The update file is too large.');
      const buf = Buffer.from(value.buffer, value.byteOffset, value.byteLength);
      hash.update(buf);
      if (!out.write(buf)) await Promise.race([new Promise((r) => out.once('drain', r)), outErr]);
      const now = Date.now();
      if (now - last > 120) { last = now; onProgress(got, total); }
    }
    await Promise.race([new Promise((r) => out.end(r)), outErr]);
  } catch (e) {
    out.destroy();
    try { fs.rmSync(dest, { force: true }); } catch (err) {}
    throw e;
  }
  onProgress(got, total || got);
  if (expectedSize && got !== expectedSize) throw new Error('The download was cut short. Try again.');
  return hash.digest('hex');
}

function updateDir() {
  const d = path.join(app.getPath('temp'), 'SuraObd2-update');
  fs.mkdirSync(d, { recursive: true });
  return d;
}

async function download(sender) {
  if (job) return job.promise;
  const send = (p) => { if (!sender.isDestroyed()) sender.send('upd:progress', p); };
  const c = new AbortController();
  const run = async () => {
    if (!latest || !latest.asset) {
      const r = await check(lastHint);
      if (!r.ok) throw new Error(r.error);
    }
    const { asset, sums, version } = latest;
    if (!asset || !sums) throw new Error('This release has no download for this computer.');
    if (ready && ready.version === version && fs.existsSync(ready.file)) return { ok: true, version, mode: installMode() };

    // 1. The checksum list (small).
    if (!sums.browser_download_url.startsWith(DOWNLOAD_PREFIX)) throw new Error('Refused a download from outside this project.');
    const s = await http().fetch(sums.browser_download_url, { signal: c.signal });
    if (!s.ok) throw new Error('Could not read the checksums for this release.');
    const want = normName(asset.name);
    let expected = null;
    for (const line of (await s.text()).split(/\r?\n/)) {
      const m = /^([0-9a-f]{64})\s+\*?(.+)$/i.exec(line.trim());
      if (m && normName(m[2]) === want) expected = m[1].toLowerCase();
    }
    if (!expected) throw new Error('This release has no checksum for the installer, so it was not downloaded.');

    // 2. The installer itself.
    const dir = updateDir();
    for (const f of fs.readdirSync(dir)) { try { fs.rmSync(path.join(dir, f), { force: true, recursive: true }); } catch (e) {} }
    const final = path.join(dir, asset.name.replace(/[^\w.\-]/g, '_'));
    const part = final + '.part';
    send({ state: 'downloading', got: 0, total: asset.size || 0, version });
    const got = await downloadFile(asset.browser_download_url, part, asset.size, (g, t) => send({ state: 'downloading', got: g, total: t, version }), c.signal);
    if (got !== expected) {
      fs.rmSync(part, { force: true });
      throw new Error('The downloaded file did not match its checksum and was deleted. Try again.');
    }
    fs.renameSync(part, final);
    if (process.platform !== 'win32') fs.chmodSync(final, 0o755);
    ready = { version, file: final };
    send({ state: 'ready', version });
    return { ok: true, version, mode: installMode() };
  };
  const promise = run()
    .catch((e) => (e.name === 'AbortError' ? { ok: false, cancelled: true } : { ok: false, error: e.message || String(e) }))
    .finally(() => { job = null; });
  job = { promise, abort: () => c.abort() };
  return promise;
}

const execFileP = (file, args) =>
  new Promise((resolve, reject) => execFile(file, args, { timeout: 180000 }, (err) => (err ? reject(err) : resolve())));

// Start an installer directly (no shell in between), and let it outlive this app.
function startDetached(file, args) {
  const p = spawn(file, args, { detached: true, stdio: 'ignore', windowsHide: false });
  p.on('error', () => {});
  p.unref();
}

// Quit, and start again from execPath once this copy has exited (Electron does the relaunch itself,
// so no shell script is involved). Releasing the single-instance lock lets the new copy open its window.
function restartInto(execPath) {
  app.releaseSingleInstanceLock();
  app.relaunch(execPath ? { execPath, args: [] } : undefined);
  setTimeout(() => app.quit(), 250);
}

const oldBundle = (b) => b.replace(/\.app$/, '.old.app');

// macOS: copy the new SuraObd2.app out of the .dmg next to the old one, swap the two, and restart.
// Renaming a running app bundle is safe on macOS; the old copy is removed on the next start.
async function macSwap(dmg, bundle) {
  const mnt = fs.mkdtempSync(path.join(app.getPath('temp'), 'suraobd2-mnt-'));
  const fresh = bundle.replace(/\.app$/, '.updating.app');
  const old = oldBundle(bundle);
  await execFileP('/usr/bin/hdiutil', ['attach', '-nobrowse', '-noautoopen', '-readonly', '-mountpoint', mnt, dmg, '-quiet']);
  try {
    const src = fs.readdirSync(mnt).find((n) => n.endsWith('.app'));
    if (!src) throw new Error('No app in the disk image.');
    fs.rmSync(fresh, { recursive: true, force: true });
    fs.rmSync(old, { recursive: true, force: true });
    await execFileP('/usr/bin/ditto', [path.join(mnt, src), fresh]);
  } catch (e) {
    fs.rmSync(fresh, { recursive: true, force: true });
    throw e;
  } finally {
    await execFileP('/usr/bin/hdiutil', ['detach', mnt, '-force', '-quiet']).catch(() => {});
    try { fs.rmdirSync(mnt); } catch (e) {}
  }
  fs.renameSync(bundle, old);
  try {
    fs.renameSync(fresh, bundle);
  } catch (e) {
    fs.renameSync(old, bundle);
    fs.rmSync(fresh, { recursive: true, force: true });
    throw e;
  }
  await execFileP('/usr/bin/xattr', ['-dr', 'com.apple.quarantine', bundle]).catch(() => {});
}

// Leftovers from an update: the previous Mac app bundle and the downloaded installer.
function cleanUpAfterUpdate() {
  try {
    if (process.platform === 'darwin') {
      const b = macBundlePath();
      if (b) fs.rmSync(oldBundle(b), { recursive: true, force: true });
    }
  } catch (e) {}
}

async function install() {
  if (!ready || !fs.existsSync(ready.file)) return { ok: false, error: 'Download the update first.' };
  const file = ready.file;
  const mode = installMode();
  try {
    if (process.platform === 'win32' && mode === 'install') {
      // electron-builder's NSIS installer: /S = silent, --updated = keep settings, --force-run = start the app after.
      app.releaseSingleInstanceLock();
      startDetached(file, ['/S', '--updated', '--force-run']);
      setTimeout(() => app.quit(), 250);
      return { ok: true, restarting: true };
    }
    if (process.platform === 'darwin') {
      if (mode === 'install') {
        try {
          await macSwap(file, macBundlePath());
        } catch (e) {
          // Could not swap it in: leave the old app as it was and let the user drag the new one over.
          const err = await shell.openPath(file);
          if (err) throw new Error(err);
          return { ok: true, opened: true };
        }
        fs.rmSync(file, { force: true });
        restartInto();
        return { ok: true, restarting: true };
      }
      const err = await shell.openPath(file);
      if (err) throw new Error(err);
      return { ok: true, opened: true };
    }
    if (process.platform === 'linux' && mode === 'install') {
      const img = process.env.APPIMAGE;
      const tmp = img + '.new';
      fs.copyFileSync(file, tmp);
      fs.chmodSync(tmp, 0o755);
      fs.renameSync(tmp, img); // atomic on the same disk; the running copy keeps its old file open
      fs.rmSync(file, { force: true });
      restartInto(img);
      return { ok: true, restarting: true };
    }
    return { ok: false, error: 'This copy of the app cannot update itself.' };
  } catch (e) {
    return { ok: false, error: e.message || String(e) };
  }
}

function openReleasePage() {
  const url = (latest && latest.pageUrl) || `https://github.com/${REPO}/releases/latest`;
  if (/^https:\/\/github\.com\//.test(url)) shell.openExternal(url);
  return { ok: true };
}

// Only the app's own local page may drive the updater.
const fromApp = (e) => {
  try { return new URL(e.senderFrame.url).protocol === 'file:'; } catch (err) { return false; }
};

function setupUpdater() {
  cleanUpAfterUpdate();
  ipcMain.handle('upd:check', (e, tag) => (fromApp(e) ? check(typeof tag === 'string' ? tag : '') : null));
  ipcMain.handle('upd:download', (e) => (fromApp(e) ? download(e.sender) : null));
  ipcMain.handle('upd:install', (e) => (fromApp(e) ? install() : null));
  ipcMain.handle('upd:cancel', (e) => { if (fromApp(e) && job) job.abort(); return { ok: true }; });
  ipcMain.handle('upd:page', (e) => (fromApp(e) ? openReleasePage() : null));
}

module.exports = { setupUpdater, verCmp, normName, pickAsset, installMode };
