# Agent Orchestration Rules — Template (`AGENT_RULES.example.md`)

> **Setup:** Copy this file to `GEMINI.md` (or `CLAUDE.md` / `AGENTS.md`, depending on your AI coding harness) and fill in the bracketed sections for your specific channel, client, or product. Local rules files are gitignored by default so channel-specific telemetry and voice IDs stay private.

---

## 1. Project Identity & Target Audience
- **Channel / Brand:** `[Your Channel, SaaS Product, or Client Name]`
- **Format & Runtime:** `[e.g., 8–12 min 16:9 explainers + 3 native 9:16 Shorts per episode]`
- **Tone & Pacing:** `[Topic-driven: investigative, technical, documentary, or conversational; ~135–150 wpm baseline]`
- **Telemetry Baseline & Targets:**
  - `[Previous episode benchmarks: Browse CTR, Suggested CTR, 0:30 retention, AVD]`
  - `[Key audience constraints: e.g., % TV viewers, % muted autoplay / captions-on viewers]`

---

## 2. Pre-Production & Packaging Gate
1. **Primary-Source Verification:** Verify every statistic, date, and citation in primary sources — never fabricate numbers.
2. **Packaging Before Production:** Design title + thumbnail pairs as a single A/B-testable unit (`yt-package` skill) before writing the script. Avoid repeating identical words in both title and thumbnail.
3. **Cold Open Rule (`0:00–0:15`):** Start directly on the core question/promise with concrete visuals understandable on muted autoplay. Zero channel logo stings in the first 15 seconds.

---

## 3. Visual System & Motion Standards (`studio/`)
- **Design Grammar:** Flat-vector motion graphics (`styles/kurzgesagt-cosmos/` + `studio/src/themes/vectorTheme.tsx`) — broad rounded Bézier geometry, layered color blocks, radial light sources, soft contact shadows, zero thick black comic outlines, zero whiteboard hands/pencils.
- **Episode Palette:** Define a cohesive 5–7 color palette tailored to each topic's mood.
- **Three Motion Layers (`motion-design` skill):** Every scene combines **Primary** (narrative action) + **Secondary** (follow-through/reactions) + **Ambient** (continuous background life) with `+15–20` frames of living motion tail after narration ends.
- **Determinism:** Every frame must be a pure function `f(frame) -> SVG` using a seeded PRNG — **zero `Math.random()`**.
- **Reserved Caption Safe Zones:**
  - **16:9 (`1920×1080`):** Keep `y >= 940` free of labels, HUD elements, and badges.
  - **9:16 (`1080×1920`):** Author native vertical compositions (never center-crop 16:9) and keep `y = 1480–1660` completely clear above mobile player controls.

---

## 4. Narration, Timestamps & Captions (`tools/`)
- **Voice Configuration:** `[ElevenLabs Voice Name & voice_id]` on model `[eleven_v4 / eleven_v3]`, language `[en / pl / ...]`.
- **Audio-First Rule:** Always synthesize narration + word-level timestamps (`tools/elevenlabs_tts.py`) **before** authoring Remotion scene beat timings. Derive frame cues strictly via `floor(timestamp * 30)` (never `playbackRate` stretching).
- **Standalone Shorts Audio:** Write and synthesize self-contained hooks for 9:16 Shorts rather than cutting mid-sentence clips from long-form narration.
- **Caption Format:** Compile strictly monotonic inline-timed WebVTT (`<HH:MM:SS.mmm>word`) via `tools/build_captions.py` for per-word highlighted captions.

---

## 5. Multi-Agent Orchestration & Cost Control
- **Tiered Model Allocation:**
  - **Frontier reasoning model:** Authors the shared episode design system (`epXXTheme.tsx`) and gold-standard opening act (`Block01`).
  - **Parallel worker subagents:** Each worker authors **one** remaining act (`Block02`..`BlockN` or `Short01`..`Short03`).
- **Context-Budget Isolation:** Inject **only 4 files** into each worker subagent:
  1. The episode design system (`epXXTheme.tsx`)
  2. The gold-standard `Block01` reference component
  3. The single-block slice of the script
  4. The single-block `*_timestamps.json`
- **No Paid Transcription Passes:** Reuse word alignments returned directly by ElevenLabs synthesis (`skipTranscription: true` on NLE import).

---

## 6. Mandatory Pre-Render QA Gate
Never trigger a full MP4 render until every block passes:
1. `npm --prefix studio run typecheck` (`tsc --noEmit` — zero errors).
2. Render **4–6 dense checkpoint stills** via `npx remotion still <CompositionId> out/qa_<frame>.png --frame=<N>`.
3. Visually inspect every rendered PNG for: text/icon overlap, caption safe-zone clearance, character geometry, and special-character font rendering (`latin-ext` / `greek`).

---

## 7. NLE Assembly & Version Control
- **Timeline Export:** Export multi-track `.otio` timelines (`V1`, `V2`, `A1_Voice`, `A2_SFX`, `A3_Music` + color-coded markers) via `tools/export_otio.py` for DaVinci Resolve, or assemble via MCP.
- **Audio & Transition Defaults:** `[e.g., 10f fade-out / 6f fade-in between major acts, whoosh SFX at -6 dB, subtle UI pings at -16 dB, zero BGM unless requested]`.
- **Git Discipline:** Commit and push verified code, scripts, and orchestration updates immediately after passing QA gates.
