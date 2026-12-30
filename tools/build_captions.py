"""
Agentic Video Production Pipeline — Strictly Monotonic SRT & Inline-Timed WebVTT Compiler.

Converts ElevenLabs word-level timestamp JSON files into:
  - Standard `.srt` captions
  - Inline word-timed `.vtt` (`<HH:MM:SS.mmm>word`) for per-word karaoke highlighting

Supports both 16:9 landscape presets (7 words / 42 chars) and 9:16 vertical Shorts presets
(4 words / 24 chars), as well as multi-block timeline manifests with exact frame offsets.

Usage:
  # Single timestamps JSON file:
  python tools/build_captions.py \
      --input episodes/ep01/audio/01_intro_timestamps.json \
      --out-prefix episodes/ep01/captions/01_intro \
      --preset landscape

  # Vertical Short preset:
  python tools/build_captions.py \
      --input episodes/ep01/audio/short01_timestamps.json \
      --out-prefix episodes/ep01/captions/short01 \
      --preset vertical
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

TAG_RE = re.compile(r"^\[[^\]]+\]$")

PRESETS = {
    "landscape": {"max_words": 7, "max_chars": 42, "pause_split": 0.35},
    "vertical": {"max_words": 4, "max_chars": 24, "pause_split": 0.30},
}


def fmt_ts(sec: float, sep: str = ".") -> str:
    ms_total = max(0, int(round(sec * 1000)))
    h, rem = divmod(ms_total, 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d}{sep}{ms:03d}"


def load_words(path: Path, offset: float = 0.0) -> list[dict[str, Any]]:
    raw = json.loads(path.read_text(encoding="utf-8"))
    entries = raw["words"] if isinstance(raw, dict) and "words" in raw else raw
    words: list[dict[str, Any]] = []
    for entry in entries:
        w = str(entry.get("word") or entry.get("text") or "").strip()
        if not w or TAG_RE.match(w):
            continue
        words.append(
            {
                "word": w,
                "start": float(entry["start"]) + offset,
                "end": float(entry["end"]) + offset,
            }
        )
    return words


def join_words(words_slice: list[dict[str, Any]]) -> str:
    out = ""
    for item in words_slice:
        w = item["word"]
        if not out:
            out = w
        elif w in (",", ".", "!", "?", ";", ":", "…", "—", "–"):
            out += f" {w}" if w in ("—", "–") else w
        else:
            out += f" {w}"
    return out


def chunk_words(
    words: list[dict[str, Any]],
    max_words: int = 7,
    max_chars: int = 42,
    pause_split: float = 0.35,
) -> list[list[Any]]:
    cues: list[list[dict[str, Any]]] = []
    cur: list[dict[str, Any]] = []

    for i, w in enumerate(words):
        if w["word"] in ("—", "–"):
            if cur:
                cues.append(cur)
                cur = []
            continue

        cur.append(w)
        text_len = len(join_words(cur))
        nxt = words[i + 1] if i + 1 < len(words) else None
        gap = (nxt["start"] - w["end"]) if nxt else 999.0
        ends_sent = w["word"][-1] in ".!?…"
        ends_clause = w["word"][-1] in ",;:"

        should_split = (
            nxt is None
            or ends_sent
            or gap > pause_split
            or len(cur) >= max_words
            or text_len >= max_chars
            or (ends_clause and (len(cur) >= max(2, max_words - 3) or text_len >= max_chars * 0.65))
        )
        if should_split:
            cues.append(cur)
            cur = []

    if cur:
        cues.append(cur)

    # Guarantee strictly monotonic, non-overlapping cue ranges
    result: list[list[Any]] = []
    for ch in cues:
        start = ch[0]["start"]
        end = max(ch[-1]["end"], start + 0.32)
        if result and start < result[-1][1] + 0.01:
            start = result[-1][1] + 0.01
            end = max(end, start + 0.20)
        result.append([start, end, ch])

    for i in range(len(result) - 1):
        nxt_start = result[i + 1][0]
        if result[i][1] > nxt_start - 0.01:
            result[i][1] = max(result[i][0] + 0.14, nxt_start - 0.01)

    return result


def build_vtt_line(cue_start: float, cue_end: float, ch: list[dict[str, Any]]) -> str:
    """Format a WebVTT cue line with strictly monotonic inline <HH:MM:SS.mmm> word timestamps."""
    parts: list[str] = []
    prev_ms = int(round(cue_start * 1000))
    end_ms = int(round(cue_end * 1000))

    for i, item in enumerate(ch):
        w = item["word"]
        ws_ms = int(round(item["start"] * 1000))
        if i == 0:
            parts.append(f"<{fmt_ts(prev_ms / 1000.0, '.')}>{w}")
        else:
            if w in (",", ".", "!", "?", ";", ":", "…"):
                parts[-1] = parts[-1] + w
                continue
            t_ms = max(prev_ms + 10, ws_ms)
            if t_ms > end_ms - 10:
                t_ms = max(prev_ms + 1, end_ms - 10)
            prev_ms = t_ms
            parts.append(f"<{fmt_ts(t_ms / 1000.0, '.')}>{w}")
    return " ".join(parts)


def write_srt(path: Path, cues: list[list[Any]]) -> None:
    lines: list[str] = []
    for i, (s, e, ch) in enumerate(cues, 1):
        lines.append(str(i))
        lines.append(f"{fmt_ts(s, ',')} --> {fmt_ts(e, ',')}")
        lines.append(join_words(ch))
        lines.append("")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines), encoding="utf-8")


def write_vtt(path: Path, cues: list[list[Any]]) -> None:
    lines = ["WEBVTT", ""]
    for i, (s, e, ch) in enumerate(cues, 1):
        lines.append(str(i))
        lines.append(f"{fmt_ts(s, '.')} --> {fmt_ts(e, '.')}")
        lines.append(build_vtt_line(s, e, ch))
        lines.append("")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Compile word timestamps JSON into SRT and inline-timed WebVTT")
    parser.add_argument("--input", type=Path, required=True, help="Input timestamps JSON file")
    parser.add_argument("--out-prefix", type=Path, required=True, help="Output path prefix (writes .srt and .vtt)")
    parser.add_argument("--preset", choices=list(PRESETS.keys()), default="landscape", help="Caption wrapping preset")
    parser.add_argument("--offset", type=float, default=0.0, help="Global timestamp offset in seconds")
    parser.add_argument("--max-end", type=float, default=None, help="Optional timeline end clamp in seconds")
    args = parser.parse_args()

    cfg = PRESETS[args.preset]
    words = load_words(args.input, offset=args.offset)
    if not words:
        raise SystemExit(f"No valid words found in {args.input}")

    cues = chunk_words(words, **cfg)
    if args.max_end is not None and cues:
        cues[-1][1] = min(cues[-1][1], args.max_end)

    srt_path = Path(f"{args.out_prefix}.srt")
    vtt_path = Path(f"{args.out_prefix}.vtt")
    write_srt(srt_path, cues)
    write_vtt(vtt_path, cues)
    print(f"OK! Wrote {len(cues)} cues -> {srt_path.name}, {vtt_path.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
