import { defineConfig } from 'vite';

// Bundles src/ble-bridge.js (and the BLE plugin JS it imports) into www/ble-bridge.js.
// emptyOutDir:false so it does not wipe the copied web assets in www/.
export default defineConfig({
  build: {
    outDir: 'www',
    emptyOutDir: false,
    lib: {
      entry: 'src/ble-bridge.js',
      formats: ['es'],
      fileName: () => 'ble-bridge.js',
    },
    // One file only: the native web views may not serve split .mjs chunks as JavaScript.
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
