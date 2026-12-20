# PlotPop Studio Engine — AI Assistant Instructions (`CLAUDE.md`)

This project is **PlotPop Studio Engine** — a 3D Roblox-style animated shorts + AI Motion Graphics studio with a browser-side **WebGL2 + WebCodecs MP4 Render Studio** (`/studio.html`).

Read **`/AGENTS.md`**, **`/roblox-shorts-v4.0/roblox-shorts/SKILL.md`**, and **`/skills/ai-video-editor/SKILL.md`** before modifying any scene or generating a video.

## How To Boot The Engine Automatically
- **Inside cloud AI workspaces (e.g. Google AI Studio):** Port `3000` is already managed by the platform. Do NOT start `npm run dev` via shell; point the user to the preview / `/studio.html`.
- **On local desktop / CLI tools (Claude Code, Antigravity, OpenCode, Codex, Cursor):**
  - Install dependencies once if `node_modules/` is missing: `npm install && cd studio-project && npm install && cd ..`
  - Run `npm run dev` to start Express + Vite on `http://localhost:3000` and open `http://localhost:3000/studio.html`.

## Mandatory Interactive Gate Workflow
Never skip straight to coding a story without asking:
1. **Gate 1 — Target Duration** (`15s`, `30s`, `45s`, `60s`, `80–90s`, or custom).
2. **Gate 2 — Viral Niches + AI Deep Research Option** (all 10 categories or fresh researched viral pitches).
3. **Gate 3 — Script + Optional 6–7s Comment Hook** approval.
4. **Gate 4 — ElevenLabs `.env` check (`node voice.mjs check`) + Pre-Voice Character & `[emotion]` Tag Script Approval** before `node voice.mjs make --pause 0.08`.
5. **Gate 5 — Script-Literal Scene Build & `/studio-updates/` Rules:**
   - Default to **`9:16` vertical Shorts** (`"format": "vertical"`) unless `16:9` or `1:1` is explicitly asked.
   - Read every line literally so the video makes sense **even with the sound muted** (exact matching venues/sets; use `custom/elevator.js` for elevator scenes with real back-wall mirror reflections, floor changes, and zero duplicate copies).
   - Check `/studio-updates/manifest.json` FIRST before building custom assets/maps, **ask the user for permission before reusing or modifying any saved update pack** (citing date & size), and capture verified new custom assets via `POST /api/updates/capture`.
   - Pass `node plan-scene.mjs story --force --strict` (exit `0`) + Audio Master (`out/final.mp3`). Keep character backs clean (logo appears ONLY on one single prop per video + safe wall banners).
6. **Gate 6 — Sync `/public/` cleanly & Render in `/studio.html`** (lazy **Load 3D demo**, zero-refresh ratio/quality hot-swap, never CPU-render MP4 on server or deliver ZIPs).
