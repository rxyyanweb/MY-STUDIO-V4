# Roblox Shorts Engine v4.1 — Repo Root Guide (`AGENTS.md`)

> **Important:** For the full end-to-end **Studio Engine** interactive workflow (Duration first -> Viral Niches + Deep Research -> Script + Comment Hook -> `.env` + Pre-Voice Emotion Script Check -> Strict Zero-Mistake Authoring -> `ai-video-editor` labeling -> Browser GPU Render Studio), always read **`/AGENTS.md`** at the repository root first!

This folder contains **Roblox Shorts Engine** (`roblox-shorts/`) synced with Studio Engine v4.1 upgrades:
- `roblox-shorts/AGENTS.md` (Quick-Start, exact `story.json` schema, valid cameras, animations, 49 faces, custom props)
- `roblox-shorts/SKILL.md` (Viral shapes A–K, voice flags, scene rules)
- `roblox-shorts/template/DIRECTING.md` (Shot & blocking directing rules)
- `/skills/ai-video-editor/SKILL.md` (7 motion graphics styles + callout/explainer craft, paired with `custom/callout-label.js` and `custom/detailed-phone.js`)

**Export Rule:** Never run server-side CPU video rendering (`node render.mjs video`) or generate `.zip` downloads when running inside Studio Engine—sync generated assets to `/public/` and render MP4 directly on the user's PC GPU via `/public/studio.html`.
