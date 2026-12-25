#!/bin/bash
# DEPRECATED 25.12.2026 (owner rule: real animation, not a slideshow of still slides).
# Use social/scripts/reel_anim.py (engine) and a per-reel builder such as make_balance_reel.py.
echo "make-reel.sh is retired: use social/scripts/make_balance_reel.py (reel_anim.py)" >&2; exit 1
# Build a 1080x1920 reel (mp4, 3.5 s per slide) from social/out/<id>-en-NN-story.png.
# Usage: bash social/scripts/make-reel.sh balance-checker-reel   (run from project root)
set -e
ID="$1"; OUT=social/out
ls $OUT/$ID-en-*-story.png > /tmp/reel-$ID.txt
ffmpeg -y -loglevel error -framerate 1/3.5 -pattern_type glob -i "$OUT/$ID-en-*-story.png" \
  -vf "scale=1080:1920,format=yuv420p" -r 30 -c:v libx264 -pix_fmt yuv420p "$OUT/$ID.mp4"
echo "$OUT/$ID.mp4"
