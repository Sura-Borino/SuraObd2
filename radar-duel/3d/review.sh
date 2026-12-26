#!/bin/sh
# parallel stills -> contact sheet: review.sh name t t t ...
P=$(cd "$(dirname "$0")"&&pwd); LIB=${LIB:-$HOME/lemo-opuscar}; n=$1; shift; cd "$LIB"; export LEMO_ANGLE=swiftshader
rm -rf "$P/stills/$n"; i=0; a=;b=;c=
for t in "$@"; do case $((i%3)) in 0) a="$a $t";; 1) b="$b $t";; 2) c="$c $t";; esac; i=$((i+1)); done
for g in "$a" "$b" "$c"; do [ -n "$g" ] && node core/render/still.mjs "$P" $g --out "$P/stills/$n" 2>&1 | grep -v '^\[note' | tail -4 & done; wait
set --; for f in $(ls "$P/stills/$n"/*.jpg | sort -t_ -k2 -V); do set -- "$@" "$f"; done
.venv/bin/python core/render/sheet.py "$P/stills/$n.jpg" "$@" --cols 3 --w 640
