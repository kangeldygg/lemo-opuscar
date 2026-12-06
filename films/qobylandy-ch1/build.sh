#!/bin/sh
# Rebuild the film: pages → screentone, voice, timeline, picture (16:9 and 9:16), score + mix, mux.
# Needs: the user's pages folder as $PAGES (манга/глава_01), LIB = the lemo-opuscar folder, ffmpeg 7+ on PATH.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}; export LIB
PY="$LIB/.venv/bin/python"
[ -n "$PAGES" ] && PY="$PY" "$PY" "$HERE/tools/prep_pages.py" "$PAGES"
[ -d "$HERE/.venv-tts" ] || { python3 -m venv "$HERE/.venv-tts"; "$HERE/.venv-tts/bin/pip" install -q piper-tts; }
"$HERE/.venv-tts/bin/python" "$HERE/voice.py"
python3 "$HERE/timeline.py"
cd "$LIB"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --out "$HERE/out/video.mp4"
node core/render/video.mjs "$HERE" --fps 24 --size 1080x1920 --out "$HERE/out/video_v.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/qobylandy_ch1.mp4" 24 1
sh core/render/mux.sh "$HERE/out/video_v.mp4" "$HERE/out/mix.wav" "$HERE/qobylandy_ch1_vertical.mp4" 24 1
