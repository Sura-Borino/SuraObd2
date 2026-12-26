#!/bin/sh
# film.js is assembled from its parts
cd "$(dirname "$0")" && cat head.js mid.js cams.js tail.js > film.js
