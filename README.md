<div align="center">

# Agentic Video Production Pipeline

**A universal, AI-orchestrated video-as-code framework that turns research briefs into deterministic flat-vector explainers (16:9), native vertical Shorts (9:16), inline word-highlighted WebVTT captions, and multi-track DaVinci Resolve timelines.**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](studio/tsconfig.json)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](studio/package.json)
[![Remotion](https://img.shields.io/badge/Remotion-4.0-0B84F3)](studio/src/Root.tsx)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](tools/)
[![OpenTimelineIO](https://img.shields.io/badge/Export-OpenTimelineIO-FF6B4A)](tools/export_otio.py)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E)](LICENSE)

<br />

<img src="docs/media/hero_motion.gif" alt="Live deterministic React/SVG vector animation rendered via Remotion" width="860" />

*100% deterministic React & SVG rendered at 30 fps via Remotion — zero manual keyframing, zero `Math.random()`, orchestrated by multi-agent workflows.*

</div>

---

## Why This Pipeline Exists

Traditional 2D animated explainers require weeks of manual After Effects keyframing, audio alignment, subtitle timing, and vertical re-editing. **Agentic Video Production Pipeline** treats end-to-end video production as a deterministic software engineering system:

- **Audio-first timing:** ElevenLabs v4 generates voiceovers together with exact word-level timestamps (`*_timestamps.json`) in a single call, eliminating manual syncing and paid post-hoc transcription passes.
- **Tiered multi-agent orchestration:** A frontier model builds a shared vector design system and gold-standard opening act; parallel worker subagents compile every remaining act under strict 4-file token budgets.
- **Hard automated QA gates:** Every scene must pass `tsc --noEmit` and multi-frame `remotion still` visual inspection (layout collisions, caption safe zones, diacritics) before triggering expensive full MP4 renders.
- **Native multi-format delivery:** Outputs 16:9 long-form explainers, **native 9:16 vertical Shorts** (never lazy center-crops), strictly monotonic inline-timed WebVTT captions, and multi-track `.otio` timelines for DaVinci Resolve.

---

## Production Output Showcase

The frames below were generated end-to-end by this pipeline during a full **10-minute, 18,304-frame** production run (10 landscape acts + 3 native vertical Shorts) using pure TypeScript/React/SVG — zero raster AI image generators for scene art or typography:

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/media/showcase_city_network.png" alt="16:9 City Skyline and Fiber-Optic Network" />
      <br /><sub><b>16:9 Landscape</b> · Multi-layer parallax skyline & animated fiber-optic arcs</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/media/showcase_isometric_campus.png" alt="16:9 Procedural Isometric Campus Diorama" />
      <br /><sub><b>16:9 Landscape</b> · Procedural isometric diorama & animated spread rings</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/media/showcase_formula_rig.png" alt="16:9 Parametric Character Rig and Scientific Formula Card" />
      <br /><sub><b>16:9 Landscape</b> · Parametric character rig + vector math typography (<code>μ + σ²/μ</code>)</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/media/showcase_vertical_9x16.png" alt="Native 9:16 Vertical Short Composition" width="235" />
      <br /><sub><b>Native 9:16 Short (1080×1920)</b> · Dedicated vertical framing & mobile HUD safe zone</sub>
    </td>
  </tr>
</table>

---

## System Architecture

```mermaid
flowchart LR
    A["1. Research & Packaging<br/>yt-retention · yt-package<br/>primary sources"] --> B["2. Audio-First TTS<br/>ElevenLabs v4 +<br/>word timestamps JSON"]
    B --> C["3. Frontier Template Pass<br/>vectorTheme.tsx +<br/>Block 01 gold standard"]
    C --> D["4. Parallel Subagent Fan-Out<br/>Blocks 02–N + 9:16 Shorts<br/>strict 4-file token budget"]
    D --> E["5. Automated QA Gate<br/>tsc --noEmit +<br/>4–6 remotion still audits"]
    E -->|Fix collisions| D
    E -->|Pass| F["6. Render & NLE Export<br/>1080p MP4 · inline WebVTT<br/>OpenTimelineIO (.otio)"]
```

> Deep-dive orchestration spec & safe-zone geometry: **[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)** · Workspace rules template: **[`AGENT_RULES.example.md`](AGENT_RULES.example.md)**

---

## Core Engineering Highlights

| Component | Engineering Details | Location |
| :--- | :--- | :--- |
| **Reusable Vector Design System** | **2,069 LOC** of deterministic React/SVG primitives: parametric character rigs, isometric projection math, Catmull-Rom → cubic Bézier paths, seeded PRNG, lighting shaders & dual-aspect safe zones | [`studio/src/themes/vectorTheme.tsx`](studio/src/themes/vectorTheme.tsx) |
| **Starter Dual-Aspect Compositions** | Runnable `1920×1080` (`PipelineDemo16x9`) and native `1080×1920` (`PipelineDemo9x16`) Remotion compositions ready out-of-the-box | [`studio/src/compositions/PipelineDemo.tsx`](studio/src/compositions/PipelineDemo.tsx) |
| **Modular AI Agent Skills** | **11 composable skills** covering end-to-end production, retention telemetry, title/thumbnail packaging, hook scoring, motion choreography & Remotion rendering | [`.agents/skills/`](.agents/skills/) |
| **Audio & Caption CLI Tooling** | Multilingual ElevenLabs v4/v3/v2 TTS with word alignment, Forced Alignment extractor, and strictly monotonic inline-timed WebVTT (`<HH:MM:SS.mmm>word`) compiler | [`tools/elevenlabs_tts.py`](tools/elevenlabs_tts.py), [`tools/build_captions.py`](tools/build_captions.py) |
| **NLE Timeline Interoperability** | Multi-track OpenTimelineIO (`.otio`) builder (`V1`, `V2`, `A1_Voice`, `A2_SFX`, `A3_Music` + colored markers) for direct DaVinci Resolve import | [`tools/export_otio.py`](tools/export_otio.py), [`examples/timeline.example.json`](examples/timeline.example.json) |
| **Orchestration Rules Template** | Channel-agnostic blueprint for tiered model routing, 4-file subagent context budgets, mandatory visual QA gates & analytics feedback loops | [`AGENT_RULES.example.md`](AGENT_RULES.example.md) |

---

## Repository Structure

```text
agentic-video-production-pipeline/
├── AGENT_RULES.example.md        # Template workspace rules (copy -> GEMINI.md / CLAUDE.md)
├── .agents/skills/               # 11 modular AI agent skills (pipeline, motion, Remotion, YT)
├── docs/
│   ├── ARCHITECTURE.md           # Full multi-agent orchestration & rendering architecture
│   └── media/                    # Live hero GIF & rendered 16:9 / 9:16 production stills
├── studio/                       # Remotion 4 + React 19 + TypeScript video-as-code studio
│   ├── src/Root.tsx              # Dual-aspect composition registry (16:9 & native 9:16)
│   ├── src/themes/
│   │   ├── vectorTheme.tsx       # 2,069 LOC reusable flat-vector design system & rigs
│   │   └── stageTheme.tsx        # 3-layer ambient motion stage canvas
│   ├── src/components/           # Procedural SVG path & Rough.js whiteboard primitives
│   └── src/compositions/
│       └── PipelineDemo.tsx      # Out-of-the-box 16:9 & native 9:16 starter scenes
├── tools/                        # Cross-platform Python CLI suite
│   ├── elevenlabs_tts.py         # Multilingual ElevenLabs v4/v3/v2 TTS + word timestamps
│   ├── align_audio.py            # Forced Alignment extractor for local MP3/WAV
│   ├── build_captions.py         # Strictly monotonic SRT + inline-timed WebVTT compiler
│   ├── export_otio.py            # Multi-track OpenTimelineIO (.otio) DaVinci Resolve exporter
│   ├── remove_white_bg.py        # Chroma-aware alpha matting with soft feathering
│   └── clean_srt.py              # Auto-caption deduplicator for research transcripts
├── examples/
│   └── timeline.example.json     # Sample multi-track OTIO timeline manifest
├── styles/
│   └── kurzgesagt-cosmos/        # Lightweight flat-vector visual grammar reference (MIT)
└── episodes/                     # Local workspace directory for your episodes (gitignored media)
```

---

## Adapting for Any Channel, Brand, or Language

This repository is intentionally **channel-agnostic** so any creator, studio, or engineering team can clone and customize it in minutes:

1. **Define your brand & rules:** Copy [`AGENT_RULES.example.md`](AGENT_RULES.example.md) to `GEMINI.md` (or `CLAUDE.md`) and plug in your niche, target runtime, voice ID, color palette, and retention targets.
2. **Customize the visual grammar:** Duplicate [`studio/src/themes/vectorTheme.tsx`](studio/src/themes/vectorTheme.tsx) (or swap the 5–7 hex tokens in `PALETTE`) and register your new episode compositions in [`studio/src/Root.tsx`](studio/src/Root.tsx).
3. **Run the pipeline on your script:** Drop your script in `episodes/<your_episode>/` (see [`episodes/README.md`](episodes/README.md)), generate audio + word timestamps in **any language** via [`tools/elevenlabs_tts.py`](tools/elevenlabs_tts.py), compile captions via [`tools/build_captions.py`](tools/build_captions.py), pass visual QA stills, and export to MP4 or DaVinci Resolve `.otio`.

---

## Quick Start

### 1. Configure Agent Rules & Environment

```bash
git clone https://github.com/waskok/agentic-video-production-pipeline.git
cd agentic-video-production-pipeline

# Copy workspace orchestration rules and environment template
cp AGENT_RULES.example.md GEMINI.md   # or CLAUDE.md
cp .env.example .env                  # add ELEVENLABS_API_KEY
```

### 2. Run & Render the Remotion Studio (`studio/`)

Requires **Node.js 20+**.

```bash
cd studio
npm install

# Type-check all themes and compositions
npm run typecheck

# Launch interactive Remotion Studio in your browser
npm run studio

# Render a QA checkpoint still (1920x1080)
npm run render:still

# Render starter 16:9 or native 9:16 MP4
npx remotion render PipelineDemo16x9 out/demo_16x9.mp4
npx remotion render PipelineDemo9x16 out/demo_9x16.mp4
```

### 3. Run Python Narration, Caption & NLE Tools (`tools/`)

Requires **Python 3.10+** and `ffprobe` on `PATH`.

```bash
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# 1. Synthesize voiceover + exact word-level timestamps JSON
python tools/elevenlabs_tts.py \
  --text-file episodes/ep01/narration.txt \
  --out-dir episodes/ep01/audio \
  --voice-id <VOICE_ID> \
  --model eleven_v4 \
  --language en

# 2. Compile strictly monotonic SRT + inline word-timed WebVTT captions
python tools/build_captions.py \
  --input episodes/ep01/audio/narration_timestamps.json \
  --out-prefix episodes/ep01/captions/narration \
  --preset landscape

# 3. Export a multi-track DaVinci Resolve timeline (.otio)
python tools/export_otio.py \
  --manifest examples/timeline.example.json \
  --out episodes/ep01/resolve_export/ep01.otio
```

---

## Acknowledgments & License

- Architected and built by **[`@waskok`](https://github.com/waskok)**.
- Flat-vector style reference in [`styles/kurzgesagt-cosmos/`](styles/kurzgesagt-cosmos/) adapted from [`doorlessai/explainer-video`](https://github.com/doorlessai/explainer-video) (MIT License).
- Licensed under the **[MIT License](LICENSE)**.