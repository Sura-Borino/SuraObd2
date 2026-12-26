#!/bin/sh
# film.js is assembled from its parts
cd "$(dirname "$0")" && cat head.js mid.js world.js cockpit.js cams.js tail.js > film.js
