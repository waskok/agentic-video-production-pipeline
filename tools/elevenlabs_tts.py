"""
Agentic Video Production Pipeline — ElevenLabs Multilingual TTS + Word-Level Timestamps
Supports:
  - eleven_v4 / eleven_v3 (native /with-timestamps endpoint)
  - eleven_multilingual_v2 (generates audio + ElevenLabs Forced Alignment API)

Usage:
  python tools/elevenlabs_tts.py \
      --text-file episodes/ep01/narration.txt \
      --out-dir episodes/ep01/audio \
      --voice-id <VOICE_ID> \
      --model eleven_v4 \
      --language en
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import sys
from pathlib import Path
from typing import Any

import requests
from dotenv import load_dotenv

API_BASE = "https://api.elevenlabs.io/v1"


def chars_to_words(alignment: dict[str, Any]) -> list[dict[str, Any]]:
    """Convert character-level alignment arrays into word-level start/end timestamps (seconds)."""
    chars = alignment.get("characters", [])
    starts = alignment.get("character_start_times_seconds", [])
    ends = alignment.get("character_end_times_seconds", [])

    words: list[dict[str, Any]] = []
    buf: list[str] = []
    word_start: float | None = None
    word_end: float | None = None

    for ch, s, e in zip(chars, starts, ends):
        if ch.isspace():
            if buf and word_start is not None and word_end is not None:
                words.append({
                    "word": "".join(buf),
                    "start": round(float(word_start), 4),
                    "end": round(float(word_end), 4),
                })
                buf = []
                word_start = None
                word_end = None
        else:
            if word_start is None:
                word_start = s
            buf.append(ch)
            word_end = e

    if buf and word_start is not None and word_end is not None:
        words.append({
            "word": "".join(buf),
            "start": round(float(word_start), 4),
            "end": round(float(word_end), 4),
        })
    return words


def generate_with_timestamps_v3(
    api_key: str,
    voice_id: str,
    text: str,
    model_id: str,
    out_audio: Path,
    stability: float | None = None,
    similarity: float | None = None,
    speed: float | None = None,
    language_code: str | None = "pl",
) -> list[dict[str, Any]]:
    url = f"{API_BASE}/text-to-speech/{voice_id}/with-timestamps"
    headers = {"xi-api-key": api_key, "Content-Type": "application/json"}
    payload: dict[str, Any] = {
        "text": text,
        "model_id": model_id,
    }
    if language_code:
        payload["language_code"] = language_code
    voice_settings: dict[str, Any] = {}
    if stability is not None:
        voice_settings["stability"] = stability
    if similarity is not None:
        voice_settings["similarity_boost"] = similarity
    if speed is not None:
        voice_settings["speed"] = speed
    if voice_settings:
        payload["voice_settings"] = voice_settings
    resp = requests.post(url, headers=headers, json=payload, timeout=180)
    if not resp.ok:
        raise RuntimeError(f"ElevenLabs error {resp.status_code}: {resp.text}")

    data = resp.json()
    audio_bytes = base64.b64decode(data["audio_base64"])
    out_audio.write_bytes(audio_bytes)

    alignment = data.get("normalized_alignment") or data.get("alignment") or {}
    return chars_to_words(alignment)


def generate_v2_plus_forced_alignment(
    api_key: str,
    voice_id: str,
    text: str,
    model_id: str,
    out_audio: Path,
    stability: float,
    similarity: float,
) -> list[dict[str, Any]]:
    # 1. Generate audio
    url = f"{API_BASE}/text-to-speech/{voice_id}"
    headers = {
        "xi-api-key": api_key,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg",
    }
    payload = {
        "text": text,
        "model_id": model_id,
        "voice_settings": {
            "stability": stability,
            "similarity_boost": similarity,
        },
    }
    resp = requests.post(url, headers=headers, json=payload, timeout=180)
    if not resp.ok:
        raise RuntimeError(f"ElevenLabs TTS error {resp.status_code}: {resp.text}")
    out_audio.write_bytes(resp.content)

    # 2. Forced Alignment API
    align_url = f"{API_BASE}/forced-alignment"
    with out_audio.open("rb") as f:
        files = {"file": (out_audio.name, f, "audio/mpeg")}
        form = {"text": text}
        align_resp = requests.post(
            align_url,
            headers={"xi-api-key": api_key},
            files=files,
            data=form,
            timeout=180,
        )
    if not align_resp.ok:
        raise RuntimeError(
            f"Audio saved ({out_audio}), but Forced Alignment returned {align_resp.status_code}: {align_resp.text}"
        )

    align_data = align_resp.json()
    if "words" in align_data:
        return [
            {
                "word": w["text"],
                "start": round(float(w["start"]), 4),
                "end": round(float(w["end"]), 4),
            }
            for w in align_data["words"]
            if str(w.get("text", "")).strip()
        ]
    return chars_to_words(align_data)


def list_voices(api_key: str) -> None:
    resp = requests.get(f"{API_BASE}/voices", headers={"xi-api-key": api_key}, timeout=30)
    resp.raise_for_status()
    for v in resp.json().get("voices", []):
        print(f"{v['voice_id']}  |  {v['name']}  ({v.get('category', '')})")


def main() -> int:
    load_dotenv(Path(__file__).resolve().parent.parent / ".env")

    parser = argparse.ArgumentParser(description="ElevenLabs TTS + word-level timestamps")
    parser.add_argument("--list-voices", action="store_true", help="List available voices and voice_id values")
    parser.add_argument("--text", type=str, help="Narration text passed inline")
    parser.add_argument("--text-file", type=Path, help="Path to UTF-8 text file")
    parser.add_argument("--out-dir", type=Path, help="Output directory for narration.mp3 and timestamps.json")
    parser.add_argument("--name", type=str, default="narration", help="Base filename for outputs")
    parser.add_argument("--voice-id", type=str, default=os.getenv("ELEVENLABS_VOICE_ID", ""))
    parser.add_argument("--language", type=str, default=None, help="Optional ISO 639-1 language code (e.g. en, pl, de; omit for auto-detect)")
    parser.add_argument(
        "--model",
        type=str,
        default="eleven_v4",
        choices=["eleven_v4", "eleven_v3", "eleven_multilingual_v2"],
        help="ElevenLabs model ID (default: eleven_v4)",
    )
    parser.add_argument("--stability", type=float, default=None)
    parser.add_argument("--similarity", type=float, default=None)
    parser.add_argument("--speed", type=float, default=None)
    args = parser.parse_args()

    api_key = (os.getenv("ELEVENLABS_RAW_KEY") or os.getenv("ELEVENLABS_API_KEY") or "").strip()
    if not api_key:
        print("ERROR: Set ELEVENLABS_API_KEY in .env (see .env.example)", file=sys.stderr)
        return 1

    if args.list_voices:
        list_voices(api_key)
        return 0

    if not args.voice_id:
        print("ERROR: Pass --voice-id or set ELEVENLABS_VOICE_ID in .env (use --list-voices).", file=sys.stderr)
        return 1

    text = args.text
    if args.text_file:
        text = args.text_file.read_text(encoding="utf-8").strip()
    if not text:
        print("ERROR: Pass --text or --text-file.", file=sys.stderr)
        return 1

    out_dir = args.out_dir or Path(".")
    out_dir.mkdir(parents=True, exist_ok=True)
    out_audio = out_dir / f"{args.name}.mp3"
    out_json = out_dir / f"{args.name}_timestamps.json"

    if args.model == "eleven_multilingual_v2":
        words = generate_v2_plus_forced_alignment(
            api_key,
            args.voice_id,
            text,
            args.model,
            out_audio,
            args.stability if args.stability is not None else 0.5,
            args.similarity if args.similarity is not None else 0.75,
        )
    else:
        words = generate_with_timestamps_v3(
            api_key,
            args.voice_id,
            text,
            args.model,
            out_audio,
            args.stability,
            args.similarity,
            args.speed,
            args.language,
        )

    duration = words[-1]["end"] if words else 0.0
    out_json.write_text(
        json.dumps(
            {
                "model": args.model,
                "voice_id": args.voice_id,
                "audio_file": out_audio.name,
                "duration_seconds": duration,
                "words": words,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"OK! Audio: {out_audio} ({duration:.2f}s), Words: {len(words)} -> {out_json}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
