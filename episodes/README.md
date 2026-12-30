# Episodes Workspace (`episodes/`)

Each video production lives in its own subfolder here (heavy audio/video renders are gitignored automatically via `.gitignore`):

```text
episodes/
└── ep01_your_topic/
    ├── 01_research_and_packaging.md   # Primary-source facts + A/B title/thumbnail pairs
    ├── 02_script.md                   # Beat-annotated script ([CHAPTER], [VISUAL], [SHORT HOOK])
    ├── 02_narration_clean.txt         # Clean voiceover text sent to ElevenLabs TTS
    ├── audio/                         # *.mp3 + *_timestamps.json (from tools/elevenlabs_tts.py)
    ├── captions/                      # *.srt + inline-timed *.vtt (from tools/build_captions.py)
    ├── renders/                       # Rendered Remotion MP4 acts & 9:16 Shorts
    └── resolve_export/                # Multi-track .otio timelines (from tools/export_otio.py)
```

See [`../AGENT_RULES.example.md`](../AGENT_RULES.example.md) and [`../README.md`](../README.md) for the full production workflow.
