"""
Extract word-level timestamps (timestamps.json) from any local MP3/WAV file
using the ElevenLabs Forced Alignment API.

Usage:
  python tools/align_audio.py \
      --audio episodes/ep01_demo/audio/narration.mp3 \
      --text-file episodes/ep01_demo/narration.txt \
      --out episodes/ep01_demo/audio/narration_timestamps.json
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

import requests
from dotenv import load_dotenv


def strip_audio_tags(text: str) -> str:
    cleaned = re.sub(r"\[[^\]]+\]", "", text)
    return re.sub(r"\s+", " ", cleaned).strip()


def main() -> int:
    load_dotenv(Path(__file__).resolve().parent.parent / ".env")
    parser = argparse.ArgumentParser(description="Extract word-level timestamps from local audio via ElevenLabs Forced Alignment")
    parser.add_argument("--audio", type=Path, required=True)
    parser.add_argument("--text-file", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()

    api_key = os.getenv("ELEVENLABS_API_KEY", "").strip()
    if not api_key:
        print("ERROR: Missing ELEVENLABS_API_KEY in .env", file=sys.stderr)
        return 1

    clean_text = strip_audio_tags(args.text_file.read_text(encoding="utf-8"))
    with args.audio.open("rb") as f:
        resp = requests.post(
            "https://api.elevenlabs.io/v1/forced-alignment",
            headers={"xi-api-key": api_key},
            files={"file": (args.audio.name, f, "audio/mpeg")},
            data={"text": clean_text},
            timeout=180,
        )
    if not resp.ok:
        print(f"Forced Alignment API error {resp.status_code}: {resp.text}", file=sys.stderr)
        return 1

    data = resp.json()
    words = [
        {
            "word": w["text"],
            "start": round(float(w["start"]), 4),
            "end": round(float(w["end"]), 4),
        }
        for w in data.get("words", [])
        if str(w.get("text", "")).strip()
    ]
    duration = words[-1]["end"] if words else 0.0
    args.out.write_text(
        json.dumps(
            {
                "audio_file": args.audio.name,
                "duration_seconds": duration,
                "words": words,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"OK! Aligned {len(words)} words ({duration:.2f}s) -> {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
