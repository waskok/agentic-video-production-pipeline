"""Convert .srt/.vtt subtitle files (including rolling auto-captions) into deduplicated plain text."""
from __future__ import annotations

import re
import sys
from pathlib import Path


def clean_srt_file(path: Path) -> Path:
    raw = path.read_text(encoding="utf-8", errors="ignore")
    lines: list[str] = []
    for line in raw.splitlines():
        line = re.sub(r"<[^>]+>", "", line).strip()
        if not line or line.isdigit() or "-->" in line:
            continue
        if not lines or lines[-1] != line:
            lines.append(line)

    dedup: list[str] = []
    for line in lines:
        if dedup and (line == dedup[-1] or line in dedup[-1]):
            continue
        if dedup and dedup[-1] in line:
            dedup[-1] = line
            continue
        dedup.append(line)

    out = path.with_suffix(".txt")
    text = " ".join(dedup)
    text = re.sub(r"\s+", " ", text).strip()
    out.write_text(text, encoding="utf-8")
    return out


def main() -> int:
    folder = Path(sys.argv[1])
    for p in sorted(folder.glob("*.srt")):
        out = clean_srt_file(p)
        wc = len(out.read_text(encoding="utf-8").split())
        print(f"{out.name}: {wc} words")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
