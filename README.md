# PlotPop Frenzy V4

The browser studio and the reusable project template share the V4 camera, label and collision modules. This version uses the existing Three.js runtime and bundled fonts.

## Shorts and Classic

**Shorts** is the default. Switch to **Classic** in the Video style row to restore the earlier V4 camera and grading. Set `"visualPreset": "shorts"` or `"visualPreset": "classic"` in a story to choose the starting style. Explicit caption choices are preserved. For a single centered word at a time, set `"caption": "shorts"`. Set `"captions": false` to suppress dialogue text. The built-in example uses estimated word timing in Shorts mode when no voice track is available. Actual word alignment takes precedence. Estimated timings are for the caption display only.

Shorts uses crisp focus, restrained camera movement and hard cuts by default. Use `"transition": "glide"` or `"transition": "whip"` on individual shots when the path and framing allow a move. A hard cut takes priority. Plan edits on meaningful words and alternate close reactions with wider geography. Camera settings do not create additional shots or change the script.

**Open 3D sample** opens the interactive Platform Seven demo, an original four-shot scene with the same avatar, hair, caption, camera travel and grading modules. Its station and blocking are specific to the demo. The preview is silent and supports frame scrubbing. The accompanying [MP4](Platform-Seven-1080p60.mp4) includes original sound effects. The demo does not change the active project.

## Checking a video

After loading a scene, choose **Check Video Quality**. Select a report entry to seek to its first affected frame. Frame numbers in the panel start at 1. The time uses the selected frame rate. A check uses scene geometry and animation data, so it does not need an encoder or a save location.

Export repeats the check before opening the output file and also checks issues on the rendered frames. Fix blocking errors in the shot or scene before exporting. Possible hand and head contact and abrupt changes during rendering are warnings. Frames without a 3D checker are counted separately. Scenes can still require visual review, particularly for transparent objects, instanced geometry, text, expressions and timing. High and Ultra request more video bitrate and fall back to the standard target when necessary. Higher bitrates can increase MP4 size.

## Labels

![Standalone label layout example with illustrated subjects](label-preview.png)

The image above is a layout sample. Cast entries accept `"tag": "Rayyan | Team captain"`. Animated names, dialogue bubbles, stat badges and object callouts share space with captions. Short names and one-line subtitles work best. Overlong labels use an ellipsis. A callout can follow a visible speaker or point at normalized screen coordinates.

```json
{
  "has": [
    {
      "thing": "callout-label",
      "label": "Lost phone",
      "badge": "CLUE",
      "tone": "gold",
      "targetX": 0.47,
      "targetY": 0.83,
      "side": "right"
    }
  ]
}
```

The existing `title`, `subtitle`, `accent`, `x`, `y`, `dx` and `dy` fields still work. The label colors can use `tech`, `gold`, `alert` or `success`. Explicit coordinates override face tracking. Setting `"captions": false` hides narration captions while retaining authored labels.

For isolated tests with a recent Node.js version supporting `module.registerHooks`, use `node --test studio-project/tests/v4-quality.test.mjs` from the project root. The tests use bundled Three.js files and mock export controls. They do not start a server.

## Studio overview

A complete, reusable AI-driven video production engine combining **3D Blocky Animated Shorts (`roblox-shorts-v4.0`)**, **7-Style Motion Graphics & In-Video Labeling (`skills/ai-video-editor`)**, **4K Soft Shadows, GPU Depth of Field, Depth-Aware Motion Blur & Area-Aware Camera Transitions**, **Multi-Pass Collision Solver**, **ElevenLabs / Fish Audio Voice & Forced Alignment**, and a **PlotPop-Branded Client-Side WebGL2 + WebCodecs GPU MP4 Render Studio**.

Zero server CPU rendering. Zero ZIP downloads. Watch live in your browser, choose your save location, and render hardware-accelerated `1080×1920` MP4s straight on your PC Chrome/Edge GPU.

---

## Key Capabilities

- **PlotPop Browser GPU/CPU Render Studio (`/studio.html` + `/engine-runner.html`)**
  - **Responsive workspace.** Play and scrub the four-shot Platform Seven MP4 immediately. Open **Load 3D demo** to load the active project in WebGL2. Changing ratio, resolution, frame rate, style, quality or processor reloads the scene in place. The preview and shot list stack above the settings on smaller screens.
  - **Branding.** Set `STUDIO_BRAND_PASSCODE` in the local root `.env` and restart the server to enable logo and banner updates. The Studio header stays fixed when the in-video art changes.
  - **Modular `/studio-updates/` Asset Manager & Safe Cache Clean:** Captures timestamped custom asset packs (`date`, `time`, `size`) so detailed maps/props never need to be rebuilt from scratch, plus a one-click **Clean Cache** button for temp TTS/build files
  - **Compute Mode & GPU Detection (`Auto GPU` / `Low Power / iGPU` / `CPU Mode`):** Auto-detects Dedicated GPU, Integrated GPU, or Software rasterizers with fallback notifications
  - **Audio Tracks Studio & Automatic Resampling:** Audition **Final Mastered Audio** (`out/final.mp3`), **Combined AI Voiceover** (`voice/voice.mp3`), or **Background Music**, plus automatic `OfflineAudioContext` stereo resampling so high-sample-rate Windows DAC/Bluetooth devices (`96kHz`/`16kHz`) never fail WebCodecs `AudioEncoder`
- **Enhanced Graphics, Camera & Physics Engine (`studio-project/`)**
  - **Modular 3D Elevator (`custom/elevator.js`):** Brushed steel cabin, real planar `Reflector` back mirror reflecting actors inside, flush recessed `1..15` button panel, live floor indicator (`2 -> 15`), sliding doors, arrival floor theme transitions, and duplicate-spawn protection
  - Texel-snapped `4096×4096` `PCFSoftShadowMap` shadows, indoor/character rim readability, flicker-free reflective floors (`polygonOffset` + `renderOrder`), planar water `Reflector` (zero corner-light glare), and vibrant `COLOR_PROFILES` + `custom/cinema-fx.js`
  - **Shallow GPU Depth of Field (`BokehPass`)**, **Depth-Aware Whip Motion Blur** (`MotionBlurShader`), **Long-Walk Camera Tracking**, **Compact-Room Framing** (`noCut` + inner wall clearance), and **Consistent Hide/Peek Camera Framing** (`director.js`, `directing.js`, `direct.js`, `camera.js`)
  - **Safe Scene Wall Banners & Strict Single-Prop Brand Logo** (zero character back logos; logo placed on at most one claimed phone or primary table coaster)
  - 4-pass radial actor separation + ground prop collision push-out + floor grounding snap + automatic self arm-in-torso clearance (`lib/blocky/direct.js`)
- **Detailed Mobile Props & In-Video Labeling (`skills/ai-video-editor` + `custom/`)**
  - High-DPI `detailed-phone.js` (OLED CanvasTexture UI, Dynamic Island, clearcoat triple lenses)
  - `callout-label.js` (`kind: 'screen'` animated beacon ring + elbow leader line + floating callout card), `elevator.js` & `cinema-fx.js`
  - 30+ modular custom 3D props & HUD overlays + 55+ Polyfork/Shuriken kits + 49 pixel expressions + lip-sync engine
- **Universal AI Workflow (`AGENTS.md`, `CLAUDE.md`, `.cursorrules`, `MASTER_PROMPT.md`):**
  - Guides Gemini, ChatGPT/Codex, Antigravity, Claude Code, OpenCode, and Cursor to auto-boot on `localhost:3000`, enforce script-literal "show without sound" visuals, ask permission before reusing `/studio-updates/` packs, and follow Gates 1 -> 6 step by step.

---

## Quick Start

Use Node.js 24 and a desktop browser with WebGL2 and WebCodecs for MP4 export. From the repository root, run

```sh
npm ci
npm run dev
```

Open [the studio](http://127.0.0.1:3000/) in Chrome or Edge. The sample and settings work without an API key. Run `npm test` for the isolated tests and `npm run build` followed by `npm run preview` to serve the compiled server.

For branding, copy the root `.env.example` to `.env` and set a private passcode. For voice generation, run `npm install --prefix studio-project`, copy `studio-project/.env.example` to `studio-project/.env` and set the voice provider keys there. Keep both local files out of Git.

---

## Repository Layout

```text
├── AGENTS.md                     # Master AI production rules, FX file map & workflow gates
├── CLAUDE.md / .cursorrules      # Auto-discovery rules for Claude, OpenCode, Antigravity & Cursor
├── MASTER_PROMPT.md              # Copy-paste prompt for any AI assistant
├── .env.example                  # Root environment variable template
├── server.ts                     # Express server (/api/brand, /api/updates, /api/cache/clean)
├── public/
│   ├── studio.html               # Studio workspace and preview
│   ├── studio.css                # Responsive layout
│   ├── studio.js                 # Playback, settings, quality checks and export
│   ├── engine-runner.html        # Isolated hot-swappable WebGL2 canvas iframe host
│   └── vendor/                   # Local Three.js + mp4-muxer ESM bundles
├── studio-updates/               # Modular timestamped custom asset/map packs + manifest.json
├── studio-project/               # Clean starter workspace (ready for new videos)
│   ├── .env.example              # Voice API key template (ElevenLabs / Fish)
│   ├── engine.js                 # WebGL2 renderer, ratio/quality/compute modes
│   ├── custom/                   # 30+ custom 3D props & FX (elevator, detailed-phone, callout-label, cinema-fx)
│   ├── lib/blocky/               # Camera, atmosphere/shadows/reflections, collision solver, captions
│   ├── scenes/                   # Starter & reference example scenes
│   ├── plan-scene.mjs            # Strict beat/shot planner (--strict)
│   ├── voice.mjs                 # ElevenLabs / Fish / Free TTS + Forced Alignment
│   └── mouth.mjs                 # Lip-sync generator
├── roblox-shorts-v4.0/           # Core 3D shorts skill docs & synced template/
└── skills/ai-video-editor/       # 7-style motion graphics & explainer skill docs
```

---

## Requirements

- **Node.js** 18+
- **Desktop Google Chrome or Microsoft Edge** (recommended for hardware **WebCodecs H.264/AAC** MP4 encoding and **Choose Save Location** picker)
- **ElevenLabs API Key** (recommended for multi-character voices, `[emotion]` tags, and exact word-level Forced Alignment) or Fish Audio API Key
