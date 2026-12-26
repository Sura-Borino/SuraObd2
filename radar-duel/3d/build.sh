#!/bin/sh
# One command: sh build.sh  (LIB = the Lemo-Opuscar library; needs ffmpeg 7+)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; export LIB
[ -x "$HERE/../.venv/bin/ffmpeg" ] && PATH="$HERE/../.venv/bin:$PATH"
[ "$(uname)" = Linux ] && export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
sh "$HERE/join.sh"; mkdir -p "$HERE/out"
cd "$LIB"; node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4" & v=$!
"$LIB/.venv/bin/python" "$HERE/mix.py"; wait $v
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/blind-side-3d.mp4" 24 0
