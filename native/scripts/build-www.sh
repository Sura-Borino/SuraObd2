#!/usr/bin/env bash
# Assembles the www/ folder Capacitor ships: the SuraObd2 web app + the native BLE bridge.
# Run from the native/ directory:  npm run build:www
set -e
cd "$(dirname "$0")/.."

SRC=".."   # the obd-scanner folder that holds index.html

mkdir -p www
cp "$SRC/index.html" "$SRC/manifest.webmanifest" "$SRC/apple-touch-icon.png" \
   "$SRC/favicon-32.png" "$SRC/icon-192.png" "$SRC/icon-512.png" www/
cp -r "$SRC/fonts" www/

# Tell the app it is an installed build and which version it is, so it can offer updates.
VER="${APP_VERSION:-$(node -p "require('../desktop/package.json').version")}"
printf 'window.SURA_BUILD={version:%s,kind:%s};\n' "\"$VER\"" "\"android\"" > www/build-info.js
if ! grep -q 'build-info.js' www/index.html; then
  # Only the page's own <head> (the first one). index.html also has "<head>" inside JavaScript strings
  # (the printable report), and a tag injected there would end the app's main <script> early.
  node -e 'const f=process.argv[1],fs=require("fs"),s=fs.readFileSync(f,"utf8");fs.writeFileSync(f,s.replace("<head>","<head><script src=\"build-info.js\"></script>"))' www/index.html
fi

# Bundle the BLE bridge into www/ble-bridge.js
npm run build:bridge

# Inject the bridge <script> into www/index.html once (so it loads inside the app).
if ! grep -q 'ble-bridge.js' www/index.html; then
  # Only the page's real </body> (the last one): "</body>" also appears inside JavaScript strings.
  node -e 'const f=process.argv[1],fs=require("fs"),s=fs.readFileSync(f,"utf8"),i=s.lastIndexOf("</body>");fs.writeFileSync(f,s.slice(0,i)+"<script type=\"module\" src=\"ble-bridge.js\"></script>\n"+s.slice(i))' www/index.html
fi

echo "www/ is ready. Next: npx cap sync"
