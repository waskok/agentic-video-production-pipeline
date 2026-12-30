"""
Agentic Video Production Pipeline — OpenTimelineIO (.otio) Timeline Generator for DaVinci Resolve Free & Studio.

Reads a JSON timeline manifest and builds a multi-track NLE timeline with:
  - Video tracks (V1_Scenes, V2_Overlays)
  - Audio tracks (A1_Voice, A2_SFX, A3_Music)
  - Color-coded DaVinci Resolve chapter and beat markers

In DaVinci Resolve: File -> Import -> Timeline... -> select the generated .otio file.

Usage:
  python tools/export_otio.py \
      --manifest examples/timeline.example.json \
      --out episodes/ep01_demo/resolve_export/ep01.otio
"""

from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path
from typing import Any

import opentimelineio as otio

COLOR_MAP = {
    "RED": otio.schema.MarkerColor.RED,
    "YELLOW": otio.schema.MarkerColor.YELLOW,
    "GREEN": otio.schema.MarkerColor.GREEN,
    "CYAN": otio.schema.MarkerColor.CYAN,
    "BLUE": otio.schema.MarkerColor.BLUE,
    "PURPLE": otio.schema.MarkerColor.PURPLE,
    "PINK": otio.schema.MarkerColor.PINK,
    "ORANGE": otio.schema.MarkerColor.ORANGE,
    "WHITE": otio.schema.MarkerColor.WHITE,
}


def probe_duration_seconds(file_path: Path) -> float:
    """Read exact audio/video clip duration via ffprobe."""
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(file_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return float(res.stdout.strip())


def seconds_to_rt(seconds: float, fps: float) -> otio.opentime.RationalTime:
    frames = round(seconds * fps)
    return otio.opentime.RationalTime(frames, fps)


def build_track(
    name: str,
    kind: str,
    items: list[dict[str, Any]],
    fps: float,
    base_dir: Path,
) -> otio.schema.Track:
    track_kind = otio.schema.TrackKind.Video if kind == "video" else otio.schema.TrackKind.Audio
    track = otio.schema.Track(name=name, kind=track_kind)

    sorted_items = sorted(items, key=lambda x: float(x.get("timeline_start", 0.0)))
    cursor_sec = 0.0

    for item in sorted_items:
        start_sec = float(item.get("timeline_start", cursor_sec))
        if start_sec > cursor_sec + (0.5 / fps):
            gap_dur = seconds_to_rt(start_sec - cursor_sec, fps)
            track.append(
                otio.schema.Gap(
                    source_range=otio.opentime.TimeRange(
                        start_time=otio.opentime.RationalTime(0, fps),
                        duration=gap_dur,
                    )
                )
            )
            cursor_sec = start_sec

        raw_path = Path(item["path"])
        media_path = raw_path if raw_path.is_absolute() else (base_dir / raw_path).resolve()
        if not media_path.exists():
            raise FileNotFoundError(f"Media file not found for timeline: {media_path}")

        media_duration = float(item.get("media_duration") or probe_duration_seconds(media_path))
        src_in = float(item.get("source_in", 0.0))
        clip_dur = float(item.get("duration", media_duration - src_in))

        available_range = otio.opentime.TimeRange(
            start_time=otio.opentime.RationalTime(0, fps),
            duration=seconds_to_rt(media_duration, fps),
        )
        source_range = otio.opentime.TimeRange(
            start_time=seconds_to_rt(src_in, fps),
            duration=seconds_to_rt(clip_dur, fps),
        )

        media_ref = otio.schema.ExternalReference(
            target_url=media_path.as_uri(),
            available_range=available_range,
        )
        clip = otio.schema.Clip(
            name=item.get("name", media_path.stem),
            media_reference=media_ref,
            source_range=source_range,
        )
        track.append(clip)
        cursor_sec = start_sec + clip_dur

    return track


def export_otio(manifest_path: Path, out_path: Path) -> None:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    fps = float(manifest.get("fps", 30))
    name = manifest.get("name", manifest_path.stem)
    base_dir = manifest_path.resolve().parent

    timeline = otio.schema.Timeline(
        name=name,
        global_start_time=otio.opentime.RationalTime(0, fps),
    )

    for vt in manifest.get("video_tracks", []):
        timeline.tracks.append(
            build_track(vt["name"], "video", vt.get("clips", []), fps, base_dir)
        )

    for at in manifest.get("audio_tracks", []):
        timeline.tracks.append(
            build_track(at["name"], "audio", at.get("clips", []), fps, base_dir)
        )

    for m in manifest.get("markers", []):
        color_key = str(m.get("color", "RED")).upper()
        marker = otio.schema.Marker(
            name=m.get("name", "Marker"),
            marked_range=otio.opentime.TimeRange(
                start_time=seconds_to_rt(float(m["time"]), fps),
                duration=seconds_to_rt(float(m.get("duration", 1.0 / fps)), fps),
            ),
            color=COLOR_MAP.get(color_key, otio.schema.MarkerColor.RED),
            comment=m.get("comment", ""),
        )
        timeline.tracks.markers.append(marker)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    otio.adapters.write_to_file(timeline, str(out_path))
    print(f"OK! Wygenerowano timeline DaVinci Resolve: {out_path}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Eksportuje timeline JSON do pliku .otio dla DaVinci Resolve")
    parser.add_argument("--manifest", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    export_otio(args.manifest, args.out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
