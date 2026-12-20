# Master Prompt — Paste This Into Any AI Assistant Using PlotPop Studio Engine

Copy and paste the prompt below whenever you open this repository with **ChatGPT / Codex, Antigravity, Claude Code, OpenCode, Cursor, Windsurf, or Gemini**:

---

```text
Read `/AGENTS.md`, `/roblox-shorts-v4.0/roblox-shorts/SKILL.md`, and `/skills/ai-video-editor/SKILL.md` first.

This repository is our **PlotPop Studio Engine** (3D Roblox-style Shorts + AI Motion Graphics + Browser GPU/CPU Render Studio).
- If you are running on a local machine (Antigravity, Claude Code, OpenCode, Codex, Cursor) and the server on port 3000 isn't up yet, boot it with `npm run dev` so I can open `http://localhost:3000/studio.html`. If you are inside a managed cloud workspace (like AI Studio), use the built-in preview directly.
- Do NOT render MP4 on server CPU (`render.mjs video`) and do NOT give me ZIP downloads — export ONLY via `/studio.html` (supports Auto GPU, Low Power / iGPU, and CPU Mode).

Let's create a brand-new viral video together. Follow this exact order and wait for my confirmation at each step:

1. **Ask Duration First:** Ask me what duration I want (e.g., 15s, 30s, 45s, 60s, or custom).
2. **Viral Niches, Categories & Deep Research:** Show me ALL viral niches & categories/genres (Family Dark Comedy, Town Rule, Horror/Scary, School Drama, Chant Trend, True Survival Twist, Myth/Urban Legend, Extreme $100k Challenge, Billionaire Flex vs. Hidden Rule, and Deep Explainer / Mobile Tech Breakdown using `skills/ai-video-editor` + `callout-label.js`), PLUS give me a **Deep AI Research option** where you research & pitch fresh trending viral concepts automatically (or take my own story).
3. **Full Script + Comment Hook:** Write a script paced strictly for my chosen duration, including an engaging 6–7s ending question/comment hook, and get my approval.
4. **ElevenLabs `.env` + Pre-Voice Emotion Script Review:** Check `studio-project/.env` (`node voice.mjs check`). If an ElevenLabs API key is needed, ask me to put it in `.env` (never ask me to paste keys in chat). BEFORE generating voiceover, show me the full formatted script separated by character voices with inline `[emotion]` tags so I can approve every line and emotion.
5. **Build Scene Zero-Mistakes (Script-Literal + Modular Asset Reuse):**
   - Default to **9:16 YouTube Shorts** (`"format": "vertical"` in `story.json`) unless I ask for `16:9` (`"wide"`) or `1:1`.
   - Read every spoken line literally so the story makes sense **even on mute**: pick exact matching venues/sets (e.g., use `custom/elevator.js` with `fromFloor`/`toFloor`, mirror reflections, and floor-theme arrival changes for elevator beats — never stage an elevator inside a living room or spawn duplicate copies).
   - Before inventing complex custom assets or maps (police station, hospital, elevator, custom props), inspect `/studio-updates/manifest.json` FIRST and **ask my permission before reusing or modifying any existing update pack** (tell me its date & size). Snapshot verified new custom assets into `/studio-updates/`.
   - Build `story.json` (no `"example": true`, set `"fps": 60`, add `"shortTitle"` with catchy emojis + `"hashtags"`). Keep character backs completely clean (in-video brand logo applies only to one single prop per video + safe background wall banners). Pass `node plan-scene.mjs story --force --strict` with zero errors, generate full soundtrack + SFX (`out/final.mp3`), and sync `out/final.mp3`, `voice/voice.mp3`, `voice/timing.json`, `voice/mouth.json`, `audio/`, and `story.json` cleanly to `/public/`.
6. **Ready for Render Studio:** Tell me when the Upload-Ready Short Title, all individual Audio Tracks (Final Mix + ElevenLabs Voiceover + Music), Lazy **Load 3D demo** button, Phone/iPad Aspect Ratio preview (`9:16` / `16:9` / `1:1`), and MP4 Export (Auto GPU / Low Power iGPU / CPU Mode) are ready in `/studio.html`.
```
