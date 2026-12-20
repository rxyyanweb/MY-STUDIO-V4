# PlotPop Studio Engine — Master AI Workflow & Production Rules (`AGENTS.md`)

Welcome to **PlotPop Studio Engine**, a complete, reusable 3D Roblox-style animated shorts + AI Motion Graphics studio with a **Browser GPU/CPU Render Studio** (`/studio.html` powered by WebGL2 + WebCodecs hardware/software MP4 encoding).

Whenever a user hands you this repository to run the engine, make a new video, or edit an existing one, follow this exact boot behavior and interactive gate workflow **without skipping stops or breaking engine rules**.

---

## Automatic Runtime Boot (Every AI & Environment)

- **Cloud / In-Workspace AI Studio (Gemini Build):** The Express server on port `3000` is managed automatically by the workspace. Do **NOT** launch `npm run dev` or watch processes in shell commands; verify or preview directly on port `3000` (`/studio.html`).
- **Desktop / CLI AI Assistants (ChatGPT / Codex, Antigravity, Claude Code, OpenCode, Cursor, Windsurf):**
  1. If dependencies are missing, install them once:
     ```bash
     npm install && cd studio-project && npm install && cd ..
     ```
  2. When the user asks to start/run the engine, launch the server on `localhost:3000`:
     ```bash
     npm run dev
     ```
  3. Direct the user to `http://localhost:3000/studio.html` (or `http://localhost:3000/`).
- Then **ALWAYS** begin the interactive Gate 1–6 workflow below (Duration -> Viral Categories & AI Deep Research -> Script -> ElevenLabs `.env` + Pre-Voice Emotion Script Review -> Scene Build -> GPU Render Studio).

---

## Core Architecture & Visual FX Map

- **`studio-project/engine.js`** — WebGL2 runtime supporting:
  - `?quality=ultra|high|balanced` (default `ultra`: `1.25×` 3D supersampling, `4096×4096` `PCFSoftShadowMap` shadows, 16-sample GTAO ambient contact shadows, `16×` texture anisotropy)
  - `?compute=auto|low|cpu` (`Auto GPU`, `Low Power / iGPU`, `CPU Software Mode` with automatic `FK_WATER_REFLECT` / AA / shadow scaling)
  - `?dof=0|1` (GPU `BokehPass` Depth of Field) & `?motion=0|1` (depth-aware whip Motion Blur)
- **`studio-project/lib/blocky/atmosphere.js`** — "DLSS 5" visual polish module:
  - `syncTightShadowRig()` — texel-snapped directional shadow frustums anchored to active camera & cast (`4096×4096`)
  - `COLOR_PROFILES` & `resolveSceneAtmosphere()` — location-aware ACES Filmic exposure + vibrant color grading per environment (indoor home, classroom, office, neon city, sunset, snow, horror, rooftop, park, water/park/beach)
  - `createWaterSurface()` — real planar `Reflector` water mirror + animated normal ripples + zero point-light corner glare (`specular: 0`)
  - `createGlossyFloorReflector()` — subtle planar indoor tile/marble reflection sheen
- **`studio-project/custom/cinema-fx.js`** — Volumetric `cinemaSunShafts`, floating `ambientLightMotes`, plus re-exports of `COLOR_PROFILES`, `createWaterSurface`, `createGlossyFloorReflector`, `resolveSceneAtmosphere`
- **`studio-project/lib/blocky/camera.js`** — `RenderPass`, `GTAOPass`, `UnrealBloomPass`, `BokehPass` (stronger shallow DoF), `MotionBlurShader` (activated on whip shifts, cleanly skipped on hard cuts), and `OutputPass`
- **`studio-project/lib/blocky/places.js`, `worlds2.js`, `world.js`, `building.js`** — Location lighting/fog/color profiles, water & glossy floor reflectors, and safe PlotPop wall banners on non-obstructing walls (`"brandBanner": false` opts out)
- **`studio-project/lib/blocky/classic.js`, `props.js`, `custom/detailed-phone.js`** —
  - Character backs remain completely clean (**NO logo behind the protagonist's back**).
  - Circular brand emblem renders ONLY on the single claimed prop (`brandLogo: true`) selected in `director.js` (if phones exist in the story, ONLY that one owner's phone; otherwise ONE tabletop coaster on the primary table only).
- **`studio-project/lib/blocky/director.js`, `directing.js`, `direct.js`** —
  - Fast quintic whip-glide transitions between nearby shots in the same area (`FK_IN_TRANSITION` -> directional blur) with `"cut": "hard"` override
  - Stabilized crouch/hide/peek camera anchoring (`steady(ch)`)
  - 4-pass radial + ground prop + floor snap + self-arm/torso collision solver
- **`studio-project/custom/`** — 30+ modular 3D props & HUD overlays (`elevator.js` brushed steel cabin with real planar back-wall mirror `Reflector`, flush recessed `1..15` floor button panel, animated LED floor indicator `2 -> 15`, sliding doors, and arrival floor theme transitions; plus `detailed-phone.js`, `callout-label.js`, `cinema-fx.js`, `phone-chat.js`, `comment-counter.js`, `chant-bubbles.js`, `speed-lines.js`, `cctv-hud.js`, `aura-burst.js`, `blast-fx.js`, etc.)
- **`server.ts`, `public/studio.html` & `public/engine-runner.html`** —
  - Express server (`port 3000`) + passcode-protected (`STUDIO_BRAND_PASSCODE`) `/api/brand` persistence (`studio-project/textures/brand/brand.json` & **Brand Upload History**, synced cleanly to `public/` and `roblox-shorts-v4.0/roblox-shorts/template/textures/brand/`), plus `/api/updates` (`/studio-updates/` timestamped asset packs) and `/api/cache/clean` (safe temp/TTS cache cleanup).
  - Lazy-boot PlotPop Render Studio (`/studio.html` -> isolated same-origin `/engine-runner.html` iframe): starts light with zero WebGL2 lag until clicking **Load 3D demo**, hot-swaps **Aspect Ratio** (`9:16` Shorts default / `16:9` Wide / `1:1` Square, auto-detected from `story.json` inside animated Phone/Tablet/Square device frames), Resolution, FPS, Quality, and Compute Mode without page refresh, keeps the Studio topbar logo permanent, provides live `%`/frame counters + top-right animated power-surge toasts, and handles stereo audio resampling via `OfflineAudioContext`.
- **`studio-updates/`** — Timestamped modular asset packs (`YYYY-MM-DD_HH-mm-ss_<slug>`) with `manifest.json` storing exact folder date, time, and recursive byte size so custom props/maps never have to be rebuilt from scratch and browser AIs can selectively omit large folders if needed.
- **`roblox-shorts-v4.0/roblox-shorts/`** & **`skills/ai-video-editor/`** — Script shapes, blocking/shot API, 7 motion-graphics styles, and template library.

---

## Mandatory Interactive AI Workflow (Follow in Exact Order)

If the user asks to create a new video (and hasn't already provided all answers), **ALWAYS proceed in these numbered gates**:

### Gate 1 — Ask Target Duration FIRST (STOP)
Before pitching stories or writing code, ask the user what **target duration** they want for the video:
- `15 seconds` (punchy micro-short / single twist)
- `30 seconds` (tight high-retention short)
- `45 seconds` (standard viral Sweet Spot — default)
- `60 seconds` (full story + escalating twists)
- `80–90 seconds` (deep mini-episode / detailed explainer)
- `Custom duration` (any exact length)

*(If the user already specified a duration in their prompt, acknowledge it and proceed directly to Gate 2.)*

---

### Gate 2 — Present Viral Niches, Categories & Deep AI Research Option (STOP)
Show the user **ALL available viral niches and categories**, PLUS an explicit **AI Deep Viral Research** option so they can pick a format OR let you research a breakout concept:

#### A. 3D Story & Viral Shorts Categories (`roblox-shorts-v4.0`)
1. **Family Dark Comedy** *(Shape F — top viral performer: absurd family superpower or twist, e.g. "My sister can UNDO anything")*
2. **Town Rule / Absurd World Law** *(Shape A — "In this town, every laugh blows a balloon...")*
3. **Horror / Scary / 3 AM Creepypasta** *(Shape D / E — tense flashlight/CCTV/midnight rule)*
4. **School Drama & Classroom Chaos** *(Shape F/B — detention twist, strict teacher, secret locker)*
5. **Chant Trend / Rhythm Hook** *(Shape G — addictive repeated chant & synced crowd action)*
6. **True Survival Incident / Overnight Twist** *(Shape H — "Locked inside a mega mall with 1% battery")*
7. **Myth / Urban Legend Test** *(Shape I — "Never press Floor 13 at 3 AM")*
8. **Extreme Challenge / Last To Leave ($100k Stakes)** *(Shape J — timer, prize stakes, elimination pressure)*
9. **Billionaire Flex vs. Hidden Rule Twist** *(Shape K — luxury mansion/supercar status meets ironic curse)*
10. **Deep Explainer / Mobile & Tech Motion Breakdown** *(Combines 3D actors + `detailed-phone` + `callout-label` + `skills/ai-video-editor` 7 motion styles: Clean Tech, Creator Motion Graphics, Software Walkthrough, Data Story, Warm Canvas, Chalk Talk, Pop Info)*

#### B. Special Creation Options
11. **AI Deep Research Mode (Trending Viral Hunter):** Offer: *"Want me to do deep research right now and bring back 5–10 fresh, high-retention viral story concepts/scripts engineered for your exact duration and audience?"*
12. **User's Own Idea / Custom Script:** Let the user paste their own script or premise word-for-word.

Wait for the user to pick a category/story (or ask for AI Deep Research picks) before drafting the script.

---

### Gate 3 — Script + Optional 6–7s Comment/Like Hook (STOP)
1. Write the full script matched strictly to the user's chosen **Duration**:
   - Shape F pace: `~4.5–5 words/sec`
   - Narration / Drama / Explainer pace: `~3.8–4.3 words/sec`
2. Include an optional **6–7 second interactive ending hook** (`comment-counter` / audience question / "Part 2?" vote) matched to the plot.
3. Show the plain script, beat count, estimated spoken duration, and visual prop/phone/callout highlights. Ask for edits or approval.

---

### Gate 4 — ElevenLabs `.env` Setup & Mandatory Pre-Voice Character Script Check (STOP)
Before running any voice generation (`voice.mjs make`):
1. Run `node voice.mjs check` inside `studio-project/`.
2. **Check `.env` API Key (NEVER ask the user to paste keys in chat):**
   - Keys live in `studio-project/.env` (see `studio-project/.env.example`):
     ```env
     ELEVENLABS_API_KEY=your_key_here
     ```
   - Tell the user to open/save `studio-project/.env` with their `ELEVENLABS_API_KEY` (or optional `FISH_AUDIO_API_KEY`) and reply `"done"`. Re-run `node voice.mjs check` to verify.
3. **MANDATORY Pre-Voice Script & Emotion Tag Review:**
   - Display the **complete dialogue script broken down per character with assigned voice style AND exact inline ElevenLabs emotion tags** (`[excited]`, `[whispering]`, `[shocked]`, `[panicked]`, `[sarcastic]`, `[sad]`, `[shouting]`, `[deadpan]`, `[dramatic pause]`) so the user can confirm every line before voice synthesis.
4. Once approved, run `node voice.mjs make --pause 0.08` and verify `voice/timing.json` + `voice/mouth.json`.

---

### Gate 5 — Zero-Mistake Scene, Script-Literal Visuals & `/studio-updates/` Rules (No Shortcuts!)
1. **Default Aspect Ratio (`9:16` Shorts):** Set `"format": "vertical"` (default `9:16` YouTube Shorts) in `story.json` unless the user explicitly requested `16:9` (`"format": "wide"`) or `1:1` (`"format": "square"`).
2. **Literal Script-to-Scene Understanding ("Show Without Sound"):**
   - Read every spoken line carefully BEFORE blocking or picking places so a viewer watching **with the sound muted** understands the exact plot.
   - Match the environment literally to every line (never put an elevator, hospital, mall, or school line inside a random living room).
   - For elevator beats, use `custom/elevator.js` (`"thing": "elevator"`) with `fromFloor`, `toFloor`, `door` (`"open"`/`"close"`), `fromTheme`, and `toTheme` so the back steel mirror (`Reflector`) shows real actor reflections, the floor indicator updates cleanly (`2 -> 15`), buttons stay flush inside the panel bezel, arrival doors open into the updated floor theme, and **only ONE elevator instance exists per place** (enforced via singleton guard).
   - For tight interiors/elevators, rely on `noCut` / `elevator` + compact-room camera clearance instead of dropping walls or cutting away floors.
3. **Modular `/studio-updates/` Asset Check & Permission Rule:**
   - Before building any new complex custom prop, detailed venue/map (e.g., police station, hospital, elevator, mansion), or custom shader/system, **read `studio-updates/manifest.json` FIRST**.
   - If a matching pack already exists, **ASK THE USER FOR PERMISSION FIRST** (showing the pack name, date/time, and exact folder size) before reusing or modifying it.
   - After verifying any newly created custom asset or environment fix, snapshot it cleanly into `studio-updates/` via `POST /api/updates/capture` so future projects can reuse it cleanly.
4. **Reset clean if starting a new story:** Remove leftover generated `scenes/story.js`, `voice/`, `out/` before mixing a new project (keep reusable `custom/` props/models/kits/brand textures and `studio-updates/`).
5. **Every Beat & Shot Rules:**
   - Never use **hyphenated words** or ambiguous numbers as `shot.on` cue words (`0` or exact single alphabetic lowercase word from `beat.line`).
   - Maintain **minimum cut gap `>= 0.6s`** between consecutive shots; **never cut `< 0.5s` before the end of a beat**.
   - **Explicit Beat 1 Blocking:** Clear non-overlapping positions (`at`, `face`, `does`, spacing `>= 3.0–4.4` studs).
   - **Camera, Blur & Reflections:** Mix `wide`, `medium`, `ots`, `two`, `face`, `low`, `top`, `pov`, `insert`. Nearby same-area shots glide smoothly with whip motion blur automatically; hide/peek angles stay level and consistent; floors stay flicker-free (`polygonOffset` + `renderOrder`).
   - **Branding Rules:** Keep wall banners on safe walls (`"brandBanner": true` default) and let `director.js` place the channel logo on **AT MOST ONE prop** (single owner phone or single tabletop coaster — NEVER on character backs).
   - **Expressive Face Reactions (`<= 2.0s`)** & **1 prop per hand max**.
   - **Strict Validation (`--strict` MUST exit 0):**
     - Remove `"example": true` from final `story.json`, set `"fps": 60`, include catchy `"shortTitle"` with contextual emojis and `"hashtags"`.
     - Run `node plan-scene.mjs story --force --strict` until exit `0`.
6. **Mandatory Soundtrack & SFX Master Mix:**
   - Run audio pipeline (`soundtrack` + `planSfx` + `mixSfx`) into `studio-project/out/final.mp3`, keeping `studio-project/voice/voice.mp3` intact.

---

### Gate 6 — Sync to `/public/` & Hand Over to Browser Render Studio
1. Sync `studio-project/` assets cleanly to `/public/` (`find public -xtype l` must return empty; never copy `.env` or `voice/cache/`).
2. **NEVER render MP4 on Server CPU (`node render.mjs video`) and NEVER give ZIP downloads!**
3. Hand over `/studio.html`: Upload-Ready Title + Individual Audio Tracks + Lazy **Load 3D demo** + Zero-Refresh Ratio (`9:16` / `16:9` / `1:1`) + Resolution/FPS/Quality/Compute Mode (`Auto GPU`, `Low Power / iGPU`, `CPU Mode`) + Save Location + WebCodecs MP4 export.
