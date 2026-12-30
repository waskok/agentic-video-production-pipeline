<div align="center">

# Agentic Video Production Pipeline

**A universal, AI-orchestrated video-as-code framework that turns research briefs into deterministic flat-vector explainers (16:9), native vertical Shorts (9:16), inline word-highlighted WebVTT captions, and multi-track timelines ready for any video editor (MCP NLE & OpenTimelineIO).**

[![Watch Showreel](https://img.shields.io/badge/%E2%96%B6%20Watch%20Showreel-1080p%20%C2%B7%201%3A08%20Audio-22D3EE?style=for-the-badge&labelColor=0D1530)](https://cdn.jsdelivr.net/gh/waskok/agentic-video-production-pipeline@main/docs/media/showreel_1080p.mp4)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](studio/tsconfig.json)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](studio/package.json)
[![Remotion](https://img.shields.io/badge/Remotion-4.0-0B84F3?style=for-the-badge)](studio/src/Root.tsx)
[![OpenTimelineIO](https://img.shields.io/badge/NLE-MCP%20%26%20OTIO-FB4B6F?style=for-the-badge)](tools/export_otio.py)
[![License: MIT](https://img.shields.io/badge/License-MIT-34D399?style=for-the-badge)](LICENSE)

<br />

<a href="https://cdn.jsdelivr.net/gh/waskok/agentic-video-production-pipeline@main/docs/media/showreel_1080p.mp4" title="Watch full 1080p showreel with ElevenLabs narration & SFX">
  <img src="docs/media/hero_motion.gif" alt="Hero preview: X-Ray Code Blueprint Scanner, 5-Pod Multi-Agent Fan-Out, and Dual-Aspect 16:9 + Native 9:16 Delivery" width="880" />
</a>

*100% deterministic React & SVG rendered at 30 fps via Remotion — zero manual keyframing, zero `Math.random()`, orchestrated end-to-end by AI agents.*

</div>

---

## Watch the Full 68s Showreel (1080p · ElevenLabs Narration & SFX)

Every frame of this self-demonstrating meta-explainer — every shadow, light beam, isometric scene, and camera move — was compiled from code by AI agents using this pipeline, mastered to `-14 LUFS` with ElevenLabs v4 narration, subtle ambient score, 22 micro-SFX cues, and inline word-highlighted karaoke captions:

<div align="center">

<!-- Optional: to embed GitHub's inline native player directly on this page, open README.md in the GitHub web editor and drag-and-drop docs/media/showreel_1080p.mp4 (8.6 MB) here -->

<a href="https://cdn.jsdelivr.net/gh/waskok/agentic-video-production-pipeline@main/docs/media/showreel_1080p.mp4">
  <img src="docs/media/showreel_poster.png" alt="Watch the full 1080p Agentic Video Production Pipeline showreel with voiceover and SFX" width="860" />
</a>

**[▶ Play Full 1080p Showreel in Browser (Audio + SFX · 1:08)](https://cdn.jsdelivr.net/gh/waskok/agentic-video-production-pipeline@main/docs/media/showreel_1080p.mp4)** &nbsp;·&nbsp; **[View MP4 in Repo (`docs/media/showreel_1080p.mp4` · 8.6 MB)](docs/media/showreel_1080p.mp4)**

</div>

---

## Why This Pipeline Exists

Traditional 2D animated explainers require weeks of manual After Effects keyframing, audio alignment, subtitle timing, and vertical re-editing. **Agentic Video Production Pipeline** treats end-to-end video production as a deterministic software engineering system:

- **Audio-first timing:** ElevenLabs v4 synthesizes narration together with exact word-level timestamps (`*_timestamps.json`) in a single pass, eliminating manual syncing and paid post-hoc transcription passes.
- **Tiered multi-agent orchestration:** A frontier model architects a shared vector design system and gold-standard opening act; parallel worker subagents compile every remaining act under strict **4-file context budgets** (`O(1)` flat token cost).
- **Hard automated QA gates:** Every scene must pass strict `tsc --noEmit` and multi-frame `remotion still` visual inspection (layout collisions, caption safe zones, typography) before triggering full MP4 renders.
- **Native multi-format delivery:** Outputs 16:9 1080p landscape explainers, **native 9:16 vertical Shorts** (dedicated vertical rigs — never lazy center-crops), strictly monotonic inline word-highlighted WebVTT captions, and multi-track timelines ready for any video editor via **MCP NLE** or **OpenTimelineIO (`.otio`)**.

---

## Production Output Showcase

All four frames below are direct, unretouched 1080p PNG stills rendered from pure TypeScript/React/SVG — zero raster AI image generators for scene art or typography:

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/media/showcase_01_xray_scanner.png" alt="Act 1: Night Metropolis & Cyan X-Ray Code Blueprint Scanner" />
      <br /><sub><b>Act 1 · Video-as-Code Hook</b> · 4-layer parallax skyline, X-Ray CAD wireframe, Bézier handles &amp; live TSX compiler</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/media/showcase_02_multi_agent_fanout.png" alt="Act 3: Tiered Multi-Agent Fan-Out with 4-File Context Budget" />
      <br /><sub><b>Act 3 · Multi-Agent Fan-Out</b> · Frontier Architect Core + 5 parallel pods locked to <code>O(1)</code> 4-file budgets</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/media/showcase_03_qa_collision_patch.png" alt="Act 4: Automated Visual QA Gates Catching Caption Safe-Zone Collision" />
      <br /><sub><b>Act 4 · Automated Visual QA</b> · Strict <code>tsc</code> + multi-frame <code>remotion still</code> collision detection &amp; auto-patch</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/media/showcase_04_dual_aspect_nle.png" alt="Act 5: Dual-Aspect 16:9 Isometric Campus, Native 9:16 Vertical Short, and 6-Track NLE Timeline" />
      <br /><sub><b>Act 5 · Dual-Aspect &amp; Multi-Track NLE</b> · 16:9 diorama, native 9:16 Short (<code>y=1480–1660</code>), WebVTT &amp; <code>.otio</code> timeline</sub>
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
    D --> E["5. Automated QA Gate<br/>tsc --noEmit +<br/>multi-frame remotion still"]
    E -->|Auto-patch collisions| D
    E -->|QA Passed| F["6. Render & NLE Export<br/>1080p MP4 · inline WebVTT<br/>MCP NLE / OpenTimelineIO"]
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
| **NLE Timeline Interoperability** | Multi-track timeline export (`V1`, `V2`, `WebVTT`, `A1_Voice`, `A2_SFX`, `A3_Music` + chapter markers) via **MCP NLE** or **OpenTimelineIO (`.otio`)** for any video editor (ChatCut, DaVinci Resolve, Premiere Pro) | [`tools/export_otio.py`](tools/export_otio.py), [`examples/timeline.example.json`](examples/timeline.example.json) |
| **Orchestration Rules Template** | Channel-agnostic blueprint for tiered model routing, 4-file subagent context budgets, mandatory visual QA gates & analytics feedback loops | [`AGENT_RULES.example.md`](AGENT_RULES.example.md) |

---

## Repository Structure

```text
agentic-video-production-pipeline/
├── AGENT_RULES.example.md        # Template workspace rules (copy -> GEMINI.md / CLAUDE.md)
├── .agents/skills/               # 11 modular AI agent skills (pipeline, motion, Remotion, YT)
├── docs/
│   ├── index.html                # Interactive 1080p HTML5 showreel player (GitHub Pages)
│   ├── ARCHITECTURE.md           # Full multi-agent orchestration & rendering architecture
│   └── media/                    # Hero loop GIF, 1080p showreel MP4, poster & 4 showcase PNGs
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
│   ├── export_otio.py            # Multi-track OpenTimelineIO (.otio) NLE exporter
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
3. **Run the pipeline on your script:** Drop your script in `episodes/<your_episode>/` (see [`episodes/README.md`](episodes/README.md)), generate audio + word timestamps in **any language** via [`tools/elevenlabs_tts.py`](tools/elevenlabs_tts.py), compile captions via [`tools/build_captions.py`](tools/build_captions.py), pass visual QA stills, and export to MP4, MCP NLE, or OpenTimelineIO (`.otio`).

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

# 3. Export a multi-track OpenTimelineIO timeline (.otio) for any NLE
python tools/export_otio.py \
  --manifest examples/timeline.example.json \
  --out episodes/ep01/nle_export/ep01.otio
```

---

## Acknowledgments & License

- Architected and built by **[`@waskok`](https://github.com/waskok)**.
- Flat-vector style reference in [`styles/kurzgesagt-cosmos/`](styles/kurzgesagt-cosmos/) adapted from [`doorlessai/explainer-video`](https://github.com/doorlessai/explainer-video) (MIT License).
- Licensed under the **[MIT License](LICENSE)**.