# System Architecture — Agentic Video Production Pipeline

This document details how **Agentic Video Production Pipeline** turns a verified research brief into deterministic 1080p animated explainers (`16:9`), standalone native vertical Shorts (`9:16`), inline-timed WebVTT captions, and multi-track DaVinci Resolve `.otio` timelines using coordinated AI agents and automated QA gates.

---

## 1. End-to-End Pipeline

```mermaid
flowchart LR
    A["1. Research & Packaging<br/>(yt-retention, yt-package,<br/>primary sources)"] --> B["2. Audio-First TTS<br/>(ElevenLabs v4 +<br/>word-level timestamps)"]
    B --> C["3. Frontier Template Pass<br/>(epXXTheme.tsx +<br/>Block 01 gold standard)"]
    C --> D["4. Parallel Subagent Fan-Out<br/>(Blocks 02–N + 9:16 Shorts<br/>with 4-file token budget)"]
    D --> E["5. Automated QA Gate<br/>(tsc --noEmit +<br/>4–6 remotion still audits)"]
    E -->|Issues found| D
    E -->|QA Clean| F["6. Render & NLE Export<br/>(1080p MP4 + inline WebVTT +<br/>OpenTimelineIO .otio)"]
```

---

## 2. Multi-Agent Orchestration & Cost Engineering

Naively prompting a single LLM to generate a 10-minute animated video breaks down in two ways: **visual style drift** across scenes and **quadratic context cost**. This framework solves both through codified workspace rules ([`AGENT_RULES.example.md`](../AGENT_RULES.example.md)) and 11 modular agent skills ([`.agents/skills/`](../.agents/skills/)):

| Stage | Agent Role / Tier | Scoped Context Injected | Output Artifact |
| :--- | :--- | :--- | :--- |
| **Pre-production** | Research & Packaging (`yt-retention`, `yt-package`, `yt-script`) | Audience telemetry + benchmark transcripts | Verified research brief, A/B packaging pairs, beat-annotated script |
| **Audio-first sync** | Narration CLI (`tools/elevenlabs_tts.py`) | Clean narration text + emotional cues | `*.mp3` + `*_timestamps.json` (exact per-word `start`/`end`) |
| **Gold-standard pass** | Frontier reasoning model | Design grammar + Block 01 script & word timestamps | Shared episode theme (`vectorTheme.tsx` pattern) + `Block01` |
| **Parallel fan-out** | Scoped worker subagents (1 block per agent) | **Only 4 inputs:** episode theme, `Block01` reference, single-block script slice, single-block `*_timestamps.json` | Deterministic Remotion scene (`Block02`..`BlockN`, `Short01`..`Short03`) |
| **Visual QA gate** | Verification pass | `tsc --noEmit` + 4–6 rendered `remotion still` PNGs | Pass/fail audit on overlap, caption safe zones, geometry, and typography |

### Core Orchestration Invariants
- **Context-budget isolation:** Worker subagents never read unrelated repository folders or raw research dumps — keeping per-scene token cost flat and eliminating hallucinated cross-scene references.
- **Audio-first frame determinism:** Scene beats lock to `floor(timestamp * 30)` against ElevenLabs word alignments (zero guessed speeds or `playbackRate` hacks), with `+15–20` frames of living ambient motion tail after narration ends.
- **Zero-credit waste policy:** ElevenLabs v4 returns word-level timestamps directly during synthesis, eliminating paid post-hoc transcription API calls.

---

## 3. Deterministic Video-as-Code Engine (`studio/`)

Every frame is a pure function `f(frame) -> React/SVG DOM` compiled via Remotion 4 at 30 fps:

- **Reusable Flat-Vector Design System ([`studio/src/themes/vectorTheme.tsx`](../studio/src/themes/vectorTheme.tsx), 2,069 LOC):**
  - Seeded deterministic PRNG (`seeded(seed)`) — **zero `Math.random()`**, ensuring byte-identical frames across parallel render workers.
  - Smooth organic curves via Catmull-Rom → cubic Bézier interpolation (`smoothClosedPath`) and procedural isometric projection primitives (`isoX`, `isoY`, `isoPoly`, `VectorIsoBox`, `VectorIsoGableRoof`).
  - Parametric character rig (`VectorCharacter`) with targetable limbs (`handL`, `handR`) and facial expression states.
  - Three-layer motion choreography (`motion-design` skill): **Primary** narrative action + **Secondary** follow-through + **Ambient** continuous life (bokeh, drifting glow particles, fiber-optic pulses, traffic).
- **Dual-Aspect Safe-Zone Architecture:**
  - Landscape `16:9` (`1920×1080`) reserves `y >= 940` exclusively for captions.
  - Portrait `9:16` (`1080×1920`) uses dedicated vertical compositions (never center-cropped 16:9) reserving `y = 1480–1660` above mobile Shorts UI controls.
- **Vector-Only Typography:** All headlines, badges, and equations render as crisp vector glyphs (`Plus Jakarta Sans`, `Space Grotesk`, `Inter` with `latin-ext` + `greek`) outside camera transforms.

---

## 4. Python Audio, Caption & NLE Tooling (`tools/`)

| Script | Responsibility |
| :--- | :--- |
| `tools/elevenlabs_tts.py` | Multilingual ElevenLabs TTS (`eleven_v4`, `eleven_v3`, `eleven_multilingual_v2`) with native `/with-timestamps` or Forced Alignment fallback → MP3 + word-level JSON |
| `tools/align_audio.py` | Extracts word-level timestamps from any local MP3/WAV via ElevenLabs Forced Alignment API |
| `tools/build_captions.py` | Compiles word timestamps into strictly monotonic, non-overlapping `.srt` and inline-timed `.vtt` (`<HH:MM:SS.mmm>word`) with `landscape` (16:9) and `vertical` (9:16) wrapping presets |
| `tools/export_otio.py` | Builds multi-track OpenTimelineIO (`.otio`) timelines (`V1`, `V2`, `A1_Voice`, `A2_SFX`, `A3_Music` + colored markers) for direct import into DaVinci Resolve Free/Studio |
| `tools/remove_white_bg.py` | Chroma-aware alpha matting with soft edge feathering for raster illustration overlays |
| `tools/clean_srt.py` | Deduplicates rolling auto-captions into clean plain-text research transcripts |
