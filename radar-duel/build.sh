#!/bin/sh
# One command: sh build.sh  (LIB = the Lemo-Opuscar library; needs ffmpeg 7+)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; export LIB
[ -x "$HERE/.venv/bin/ffmpeg" ] && PATH="$HERE/.venv/bin:$PATH"
[ "$(uname)" = Linux ] && export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
cd "$LIB"; PY="$LIB/.venv/bin/python"
[ -f "$HERE/vo/dur.json" ] || "$PY" core/tts/tts.py "$HERE/lines.json" "$HERE/vo"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4" & v=$!
"$PY" "$HERE/mix.py"; wait $v
"$PY" - "$HERE" <<'P'
import json,sys
h=sys.argv[1];L=json.load(open(h+'/lines.json'));D=json.load(open(h+'/vo/dur.json'))
e=[l['at']+max(1.8,D[l['id']]+.6) for l in L]
json.dump([dict(t0=l['at']-.12,t1=min(e[i],L[i+1]['at']-.15) if i+1<len(L) else e[i],text=l['who']+': '+l['text']) for i,l in enumerate(L)],open(h+'/out/cues.json','w'))
P
"$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_en.srt"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/radar-duel.mp4" 24 0
