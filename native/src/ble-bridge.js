/*
 * SuraObd2 native BLE bridge.
 *
 * This file is bundled into www/ble-bridge.js and loaded only inside the
 * Capacitor native app (iOS / Android). It defines window.SuraNativeBLE, which
 * the SuraObd2 web UI detects and uses instead of browser Web Bluetooth, so the
 * ELM327 adapter works on iOS too (Apple does not allow Web Bluetooth in apps).
 *
 * Uses @capacitor-community/bluetooth-le, which talks to CoreBluetooth on iOS
 * and the Android BLE stack under one JS API.
 */
import { BleClient, numberToUUID } from '@capacitor-community/bluetooth-le';

// Service UUIDs commonly advertised by ELM327 BLE adapters (Vgate, Veepeak, OBDLink, clones), in order of
// preference. Keep in step with BLE_SERVICES in index.html.
const SERVICE_HINTS = [0xfff0, 0xffe0, 0x18f0]
  .map(numberToUUID)
  .concat([
    'e7810a71-73ae-499d-8c15-faa9aef0c3f2', // OBDLink / Vgate
    '6e400001-b5a3-f393-e0a9-e50e24dcca9e', // Nordic UART (many Bluetooth 5 clones)
    '49535343-fe7d-4ae5-8fa9-b3a2f9d1e2c3', // Microchip transparent UART
  ])
  .concat([0xffe5, 0xffb0, 0xfe00, 0xff00, 0xffd0, 0xfd00, 0xae30, 0xbeef].map(numberToUUID));

// Standard services that can notify or write but are never the adapter's serial channel
// (GAP, GATT service-changed, device info, battery, Nordic DFU).
const NOT_SERIAL = [0x1800, 0x1801, 0x180a, 0x180f, 0xfe59].map(numberToUUID);

const short = (u) => {
  u = String(u).toLowerCase();
  return /^0000[0-9a-f]{4}-0000-1000-8000-00805f9b34fb$/.test(u) ? u.slice(4, 8) : u;
};
const props = (p) => ['read', 'write', 'writeWithoutResponse', 'notify', 'indicate'].filter((k) => p && p[k]).join('+') || 'none';

// Pick the notify (rx) and write (tx) characteristics, the same way index.html does.
function pick(services) {
  let rx = null, tx = null;
  for (const s of services) {
    if (rx && tx) break;
    const n = s.characteristics.filter((c) => c.properties && (c.properties.notify || c.properties.indicate));
    const w = s.characteristics.filter((c) => c.properties && (c.properties.write || c.properties.writeWithoutResponse));
    if (n.length && w.length) {
      const both = n.find((c) => w.includes(c));
      return {
        rx: { s, c: n.find((c) => c.properties.notify) || n[0] },
        tx: { s, c: both && !w.some((c) => c !== both) ? both : (w.find((c) => c !== n[0]) || w[0]) },
      };
    }
    if (!rx && n.length) rx = { s, c: n[0] };
    if (!tx && w.length) tx = { s, c: w[0] };
  }
  return { rx, tx };
}

const te = new TextEncoder();

const bridge = {
  deviceId: null,
  name: null,
  service: null,
  writeChar: null,
  notifyChar: null,
  writeNoResp: false,
  closing: false,
  onData: () => {},
  onClose: () => {},
  onLog: () => {},

  // Show the OS device picker and return the chosen adapter, without connecting (Settings > Choose adapter).
  async pick() {
    await BleClient.initialize({ androidNeverForLocation: true });
    const d = await BleClient.requestDevice({ optionalServices: SERVICE_HINTS });
    return { deviceId: d.deviceId, name: d.name || 'BLE adapter' };
  },

  async open(savedId, savedName) {
    await BleClient.initialize({ androidNeverForLocation: true });
    // Forget the previous adapter, so a failed reconnect can't reuse stale IDs.
    this.service = this.notifyChar = this.writeChar = null;

    // Go straight to the adapter chosen in Settings; fall back to the picker if it isn't reachable.
    if (savedId) {
      try {
        this.deviceId = savedId;
        this.name = savedName || 'BLE adapter';
        await this.link(true);
        return this.name;
      } catch (e) {
        this.onLog('Saved adapter did not connect (' + (e.message || e) + '), opening the device list');
        try { await BleClient.disconnect(savedId); } catch (_) {}
      }
    }

    // Show the OS device picker. optionalServices lets us read the serial service after connecting.
    const device = await BleClient.requestDevice({ optionalServices: SERVICE_HINTS });
    this.deviceId = device.deviceId;
    this.name = device.name || 'BLE adapter';
    await this.link(true);
    return this.name;
  },

  // Connect to the chosen device and subscribe to its serial channel. Also used to reconnect.
  async link(first) {
    this.closing = false;
    const t0 = Date.now();
    await BleClient.connect(this.deviceId, () => {
      if (!this.closing && this.onClose) this.onClose();
    });
    this.onLog('GATT connected in ' + (Date.now() - t0) + ' ms');

    const rank = (u) => { const i = SERVICE_HINTS.indexOf(String(u).toLowerCase()); return i < 0 ? 99 : i; };
    const services = (await BleClient.getServices(this.deviceId))
      .filter((s) => !NOT_SERIAL.includes(String(s.uuid).toLowerCase()))
      .sort((a, b) => rank(a.uuid) - rank(b.uuid));
    if (first) for (const s of services) {
      this.onLog('Service ' + short(s.uuid) + ': ' + s.characteristics.map((c) => short(c.uuid) + ' (' + props(c.properties) + ')').join(', '));
    }
    const { rx, tx } = pick(services);
    if (!rx || !tx) {
      await this.close();
      throw new Error('No serial service found on this BLE adapter. Classic (non-BLE) Bluetooth and Wi-Fi adapters are not supported in the app.');
    }
    this.service = tx.s.uuid;
    this.writeChar = tx.c.uuid;
    this.writeNoResp = !!(tx.c.properties && tx.c.properties.writeWithoutResponse);
    this.canWriteResp = !!(tx.c.properties && tx.c.properties.write);
    this.notifyChar = rx.c.uuid;
    this.onLog('Using notify ' + short(rx.c.uuid) + ' (service ' + short(rx.s.uuid) + '), write ' + short(tx.c.uuid) + (this.writeNoResp ? ' without response' : ' with response'));

    const dec = new TextDecoder();
    await BleClient.startNotifications(
      this.deviceId, rx.s.uuid, this.notifyChar,
      // value is a DataView that may be a window into a larger buffer.
      (value) => { this.onData(dec.decode(new Uint8Array(value.buffer, value.byteOffset, value.byteLength), { stream: true })); }
    );
  },

  // Re-open the same adapter after the link dropped, without the device picker.
  async reopen() {
    if (!this.deviceId) throw new Error('No adapter');
    this.closing = true;
    try { await BleClient.disconnect(this.deviceId); } catch (e) {}
    await this.link(false);
    return this.name;
  },

  async write(s) {
    const bytes = te.encode(s);
    for (let i = 0; i < bytes.length; i += 20) {
      const slice = bytes.slice(i, i + 20);
      const dv = new DataView(slice.buffer, slice.byteOffset, slice.byteLength);
      if (this.writeNoResp) {
        try {
          await BleClient.writeWithoutResponse(this.deviceId, this.service, this.writeChar, dv);
          continue;
        } catch (e) {
          if (!this.canWriteResp) throw e;
          this.onLog('Write without response failed (' + e.message + '), switching to write with response');
          this.writeNoResp = false;
        }
      }
      await BleClient.write(this.deviceId, this.service, this.writeChar, dv);
    }
  },

  async close() {
    this.closing = true;
    try { if (this.deviceId) await BleClient.disconnect(this.deviceId); } catch (e) {}
    this.deviceId = null;
  },
};

window.SuraNativeBLE = bridge;
