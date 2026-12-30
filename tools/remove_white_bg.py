"""
Agentic Video Production Pipeline — Smart White Background Removal for raster illustrations (PNG with alpha).

Preserves saturated strokes and dark linework while removing white/near-white backgrounds
with soft alpha edge feathering (no white halo).

Usage:
  python tools/remove_white_bg.py input.png output.png
"""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image


def remove_white_background(
    input_path: Path,
    output_path: Path,
    white_threshold: float = 242.0,
    feather: float = 18.0,
    trim: bool = True,
    pad: int = 8,
) -> None:
    img = Image.open(input_path).convert("RGBA")
    arr = np.array(img, dtype=np.float32)

    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    # Luminance & chroma — bright low-saturation pixels are treated as white paper background
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    chroma = max_c - min_c
    luma = 0.299 * r + 0.587 * g + 0.114 * b

    # Distance from pure white (0 = pure white, higher = saturated color or ink)
    whiteness = np.minimum(luma, 255.0 - chroma * 1.4)
    # Smooth alpha feathering across [white_threshold - feather, white_threshold]
    low = max(0.0, white_threshold - feather)
    alpha_mask = np.clip((white_threshold - whiteness) / max(1.0, (white_threshold - low)), 0.0, 1.0)

    new_a = (a / 255.0) * alpha_mask * 255.0
    out = np.dstack([r, g, b, new_a]).astype(np.uint8)
    result = Image.fromarray(out, mode="RGBA")

    if trim:
        bbox = result.getbbox()
        if bbox:
            x0 = max(0, bbox[0] - pad)
            y0 = max(0, bbox[1] - pad)
            x1 = min(result.width, bbox[2] + pad)
            y1 = min(result.height, bbox[3] + pad)
            result = result.crop((x0, y0, x1, y1))

    output_path.parent.mkdir(parents=True, exist_ok=True)
    result.save(output_path, "PNG")
    print(f"OK! Saved transparent asset: {output_path} ({result.width}x{result.height})")


def main() -> int:
    parser = argparse.ArgumentParser(description="Remove white background from raster illustrations with soft alpha feathering")
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--threshold", type=float, default=242.0)
    parser.add_argument("--feather", type=float, default=18.0)
    parser.add_argument("--no-trim", action="store_true")
    args = parser.parse_args()

    remove_white_background(
        args.input,
        args.output,
        white_threshold=args.threshold,
        feather=args.feather,
        trim=not args.no_trim,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
