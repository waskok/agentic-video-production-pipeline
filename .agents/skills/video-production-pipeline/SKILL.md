---
name: video-production-pipeline
description: End-to-end agentic video production workflow — primary-source research, retention-engineered explainer scripts, ElevenLabs TTS with word-level timestamps, deterministic flat-vector React/SVG animations in Remotion (16:9 + native 9:16 Shorts), automated visual QA gates, inline-timed WebVTT captions, and DaVinci Resolve OpenTimelineIO (.otio) export.
---

# Agentic Video Production Pipeline — Skill Specification

Use this skill when planning, scripting, animating, QA-verifying, and assembling programmatic explainer videos and standalone vertical Shorts inside the **Agentic Video Production Pipeline**.

## 1. Production Philosophy
- **Format:** Long-form animated explainers (8–15+ min, `1920×1080` @ 30 fps) paired with at least 3 native standalone vertical Shorts (`1080×1920` @ 30 fps — never lazy center-crops of 16:9).
- **Topic-Driven Tone & Palette:** Every episode receives its own cohesive 5–7 color palette and narrative tone (serious, investigative, reflective, or light) tailored to the subject matter.
- **Agent-Human Division of Labor:** Coordinated AI agents produce 80–90% of the pipeline (research brief, script, audio + word alignments, deterministic vector scenes, visual QA, WebVTT captions, and `.otio` NLE skeleton), leaving final creative polish to the human director.

## 2. Visual & Motion Engineering Rules
1. **Kurzgesagt-Grade Flat Vector Craft:** Broad rounded Bézier curves, layered color blocks, radial light sources, soft contact shadows, and subtle rim lighting — **zero thick comic black outlines**, **zero whiteboard hands/pencils**, and **zero cloning of third-party mascots**.
2. **Three Motion Layers (`motion-design` skill):** Every scene must combine **Primary** narrative action + **Secondary** follow-through/reactions + **Ambient** background life (bokeh, drifting particles, network pulses, traffic) with `+15–20` frames of living motion tail after narration ends.
3. **Deterministic Rendering:** Every animation value derives strictly from `frame` and a seeded PRNG (`seeded(seed)`) — **zero `Math.random()`**.
4. **Vector-Only Typography & Caption Safe Zones:** Render all labels and formulas as crisp vector text outside camera transforms (`latin-ext` + `greek` font subsets). Keep `y >= 940` clear in `16:9` and `y = 1480–1660` clear in `9:16` exclusively for captions.
5. **Primary-Source Rigor:** Every statistic, date, and study must be verified against primary publications (never fabricated).

## 3. Pipeline Stages (`episodes/epXX_<slug>/`)

### Stage A: Research & Packaging (`01_research_and_packaging.md`)
- Audit previous episode retention telemetry (`yt-retention` skill) and benchmark 3–5 top-performing videos on the topic.
- Design title + thumbnail pairs as a single A/B-testable unit (`yt-package` skill) before writing the script.

### Stage B: Beat-Annotated Script (`02_script.md`)
- Open directly on the core question/promise in `0:00–0:15` (zero cold-open channel logo stings; visual hook readable on muted autoplay).
- Annotate `[CHAPTER]`, `[SHORT HOOK]`, `[VISUAL / DIAGRAM]`, and `[SFX]` beats throughout the script.

### Stage C: Audio-First Narration + Word Timestamps (`audio/`)
- Generate narration via `python tools/elevenlabs_tts.py --text-file <script> --out-dir <audio_dir> --voice-id <VOICE_ID> --model eleven_v4 --language <iso>`.
- ElevenLabs v4/v3 returns MP3 audio together with exact word-level timestamps (`*_timestamps.json`) in one request — eliminating paid post-hoc transcription passes.

### Stage D: Tiered Multi-Agent Animation (`studio/` + `explainer-video/`)
- **Gold-Standard Pass (Frontier Model):** Author the shared episode design system (`studio/src/episodes/epXX/epXXTheme.tsx`) and `Block01`.
- **Parallel Subagent Fan-Out:** Delegate remaining acts (`Block02`..`BlockN`) and native `9:16` Shorts to isolated subagents receiving **only 4 scoped files**: `epXXTheme.tsx`, `Block01`, the single-block script slice, and the single-block `*_timestamps.json`.
- **Mandatory Visual QA Gate (Pre-Render):** Run `npm run typecheck` (`tsc --noEmit`) + render 4–6 dense `remotion still` checkpoints and visually inspect every still for text collisions, safe-zone violations, and diacritics before any full MP4 render.

### Stage E: Captions & NLE Assembly (`tools/` + DaVinci Resolve / ChatCut MCP)
- Compile strictly monotonic inline-timed WebVTT (`<HH:MM:SS.mmm>word`) for per-word highlighted captions.
- Export multi-track timelines (`V1`, `V2`, `A1_Voice`, `A2_SFX`, `A3_Music` + colored markers) via `python tools/export_otio.py --manifest episodes/epXX/timeline.json --out episodes/epXX/resolve_export/epXX.otio` for direct import into DaVinci Resolve Free/Studio, or assemble live via MCP.
