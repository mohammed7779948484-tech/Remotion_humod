#!/usr/bin/env bash
# Installs the temporary TTS tools into .venv-voice and downloads the offline Piper Arabic voice.
# Safe to re-run. Needs python3 (3.9+), pip, and internet for the first run.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -m venv .venv-voice
.venv-voice/bin/pip install -q --upgrade pip
.venv-voice/bin/pip install -q "piper-tts>=1.3" "edge-tts>=7"
mkdir -p .cache/voices
BASE=https://huggingface.co/rhasspy/piper-voices/resolve/main/ar/ar_JO/kareem/medium
for f in ar_JO-kareem-medium.onnx ar_JO-kareem-medium.onnx.json; do
  [ -s ".cache/voices/$f" ] || curl -sSL -o ".cache/voices/$f" "$BASE/$f"
done
echo "voice tools ready: .venv-voice (piper, edge-tts), .cache/voices (ar_JO-kareem-medium)"
