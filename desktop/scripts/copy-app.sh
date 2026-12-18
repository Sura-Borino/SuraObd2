#!/usr/bin/env bash
# Copies the SuraObd2 web app into desktop/app/ (what Electron loads) and the
# icon into desktop/build/. Run from the desktop/ folder: npm run copy:app
set -e
cd "$(dirname "$0")/.."

SRC=".."   # the obd-scanner folder that holds index.html

mkdir -p app build
cp "$SRC/index.html" "$SRC/manifest.webmanifest" "$SRC/apple-touch-icon.png" \
   "$SRC/favicon-32.png" "$SRC/icon-192.png" "$SRC/icon-512.png" app/
cp -r "$SRC/fonts" app/


# Tell the app it is an installed build and which version it is, so it can offer updates.
VER="${APP_VERSION:-$(node -p "require('./package.json').version")}"
printf 'window.SURA_BUILD={version:%s,kind:%s};\n' "\"$VER\"" "\"desktop\"" > app/build-info.js
if ! grep -q 'build-info.js' app/index.html; then
  # Only the page's own <head> (the first one). index.html also has "<head>" inside JavaScript strings
  # (the printable report), and a tag injected there would end the app's main <script> early.
  node -e 'const f=process.argv[1],fs=require("fs"),s=fs.readFileSync(f,"utf8");fs.writeFileSync(f,s.replace("<head>","<head><script src=\"build-info.js\"></script>"))' app/index.html
fi

# App icon for electron-builder (512x512 PNG; builder generates .icns/.ico).
cp "$SRC/icon-512.png" build/icon.png

echo "app/ and build/icon.png ready. Next: npm run dist:mac"
