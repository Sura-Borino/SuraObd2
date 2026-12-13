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

// Service UUIDs commonly advertised by ELM327 BLE adapters (Vgate, Veepeak, OBDLink, clones).
// Keep in step with BLE_SERVICES in index.html.
const SERVICE_HINTS = [0xfff0, 0xffe0, 0x18f0, 0xffb0, 0xfe00, 0xff00, 0xffd0, 0xfd00]
  .map(numberToUUID)
  .concat([
    'e7810a71-73ae-499d-8c15-faa9aef0c3f2', // OBDLink / Vgate
    '6e400001-b5a3-f393-e0a9-e50e24dcca9e', // Nordic UART (many Bluetooth 5 clones)
  ]);

const te = new TextEncoder();

const bridge = {
  deviceId: null,
  service: null,
  writeChar: null,
  notifyChar: null,
  writeNoResp: false,
  onData: () => {},
  onClose: () => {},

  async open() {
    await BleClient.initialize({ androidNeverForLocation: true });
    // Forget the previous adapter, so a failed reconnect can't reuse stale IDs.
    this.service = this.notifyChar = this.writeChar = null;

    // Show the OS device picker. optionalServices lets us read the serial service after connecting.
    const device = await BleClient.requestDevice({ optionalServices: SERVICE_HINTS });
    this.deviceId = device.deviceId;

    await BleClient.connect(this.deviceId, () => {
      if (this.onClose) this.onClose();
    });

    // Find a characteristic we can subscribe to (notify) and one we can write to.
    // Prefer a service that has both; some adapters split them across two services.
    const services = await BleClient.getServices(this.deviceId);
    let rx = null, tx = null;
    for (const s of services) {
      let r = null, w = null;
      for (const c of s.characteristics) {
        const p = c.properties || {};
        if (!r && (p.notify || p.indicate)) r = c;
        if (!w && (p.write || p.writeWithoutResponse)) w = c;
      }
      if (r && w) { rx = { s, c: r }; tx = { s, c: w }; break; }
      if (!rx && r) rx = { s, c: r };
      if (!tx && w) tx = { s, c: w };
    }
    if (!rx || !tx) {
      await this.close();
      throw new Error('No serial service found on this BLE adapter.');
    }
    this.service = tx.s.uuid;
    this.writeChar = tx.c.uuid;
    this.writeNoResp = !!(tx.c.properties && tx.c.properties.writeWithoutResponse);
    this.notifyChar = rx.c.uuid;

    const dec = new TextDecoder();
    await BleClient.startNotifications(
      this.deviceId, rx.s.uuid, this.notifyChar,
      // value is a DataView that may be a window into a larger buffer.
      (value) => { this.onData(dec.decode(new Uint8Array(value.buffer, value.byteOffset, value.byteLength), { stream: true })); }
    );

    return device.name || 'BLE adapter';
  },

  async write(s) {
    const bytes = te.encode(s);
    for (let i = 0; i < bytes.length; i += 20) {
      const slice = bytes.slice(i, i + 20);
      const dv = new DataView(slice.buffer, slice.byteOffset, slice.byteLength);
      if (this.writeNoResp) {
        await BleClient.writeWithoutResponse(this.deviceId, this.service, this.writeChar, dv);
      } else {
        await BleClient.write(this.deviceId, this.service, this.writeChar, dv);
      }
    }
  },

  async close() {
    try { if (this.deviceId) await BleClient.disconnect(this.deviceId); } catch (e) {}
    this.deviceId = null;
  },
};

window.SuraNativeBLE = bridge;
