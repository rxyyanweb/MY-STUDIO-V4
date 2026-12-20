# Roblox Shorts Engine v4.0 — AI Quick-Start (`AGENTS.md`)

Universal guide for any AI assistant (**Claude, Codex/ChatGPT, Gemini, Cursor, Antigravity**). Never guess names, props, faces, or blocking marks—verify everything live with `node lists.mjs` and `node render.mjs world`.

> **Full Studio Engine Workflow:** Also read `/AGENTS.md` at repository root (Duration -> Viral Niches/Deep Research -> ElevenLabs `.env` + Emotion Script Check -> Strict Build -> Browser GPU Render Studio `/studio.html`, no server CPU MP4 render / no ZIP).

## 1. Quick-Start Workflow (Always Run In Order Inside `studio-project/` or `template/`)
1. `node lists.mjs` — prints exact live names (`genres`, `builds`, `rooms`, `faces`, `gestures`, `loops`, `sequences`, `custom`, `models`, `cameras`, `frames`, `captions`, `weather`, `lighting`, `outfits`).
2. Author `story.json` with `"directed": true` (explicit Beat 1 blocking, non-hyphenated single alphabetic `on` cue words, min shot gap >= 0.6s, no cut < 0.5s from beat end, varied face reactions <= 2.0s).
3. `node plan-scene.mjs story --force --strict` — compiles `scenes/story.js`, writes `ledger.txt` and `storyboard.txt`, and strictly fails on any missing/invalid/timing fields until exit 0.
4. `node render.mjs world` & `node render.mjs check` — validates world marks, pacing, framing, places, and collisions before rendering pixels.
5. `node soundtrack + planSfx + mixSfx` -> `out/final.mp3`, sync assets into `/public/`, and open **Browser GPU Render Studio (`/studio.html`)** for live preview + hardware GPU MP4 export.

---

## 2. Exact `story.json` Schema (`"directed": true`)

```json
{
  "title": "Locked With 1% Battery!",
  "directed": true,
  "genre": "thriller",
  "kind": "survival",
  "caption": "viral-pop",
  "weather": "snow",
  "lighting": "day",
  "fps": 30,
  "cast": [
    { "name": "leo", "preset": "kid", "personality": "brave", "why": "kid locked in mall with 1% battery" },
    { "name": "guard", "preset": "cop", "personality": "strict", "why": "night security guard patrolling" }
  ],
  "places": [
    { "name": "snow street", "build": "city:street", "weather": "snow" }
  ],
  "beats": [
    {
      "line": "In 2019, Leo got locked outside at midnight with 1% battery.",
      "place": "snow street",
      "how": ["establish", "action"],
      "see": "Leo holds his glowing phone in the snow looking panicked while the guard checks the street.",
      "blocking": {
        "leo": { "at": "center", "pose": "stand" },
        "guard": { "at": [4, -1], "pose": "stand", "facing": "leo" }
      },
      "shots": [
        {
          "on": 0,
          "who": ["leo", "guard"],
          "subject": "leo",
          "camera": "front",
          "frame": "wide",
          "face": { "leo": "shock", "guard": "determined" },
          "act": { "leo": [{ "on": 0, "pose": "hold_up", "face": "shock" }] },
          "has": [
            { "thing": "detailed-phone", "hold": "up" },
            { "thing": "cctv-hud", "cam": "CAM 02", "time": "02:14:00" }
          ]
        }
      ]
    }
  ]
}
```

---

## 3. Exact Valid Options Reference

### Genres & Story Shapes
- `comedy` (Shapes A–G), `horror`, `heartfelt`, `action`, `adventure`, `heist`
- `thriller` (`kind: "survival"` — Shape H: True Human Incident / Survival Twist)
- `mystery` (`kind: "myth"` — Shape I: Myth / Urban Legend Test)
- `challenge` (`kind: "challenge"` — Shape J: Extreme Challenge / Last to Leave)
- `luxury` (`kind: "luxury"` — Shape K: Fancy / Billionaire vs. Hidden Rule)

### Captions (`story.json "caption"`)
- `viral-pop` (default: word bounce `1.28 -> 1.0`, multi-color key highlights, impact typography, face-safe lower-third)
- `clean-natural` · `impact-caps` · `karaoke-pill` · `game` · `low`

### Weather & Lighting
- `weather`: `"snow"` | `"rain"` (top-level, per-place, or per-beat; active outdoors)
- `lighting`: `"day"` | `"bright"` | `"golden"` | `"evening"` | `"cinematic"` | `"moody"` | `"neon"` | `"winter"` | `"drama"` | `"drama-blue"` | `"drama-red"` | `"drama-gold"`

### Cameras & Frames
- `camera`: `front` | `left` | `right` | `profile-left` | `profile-right` | `low` | `top` | `wide` | `two` | `over` (`"over": "<name>"`) | `pov` (native eye-level first-person POV)
- `frame`: `medium` | `face` | `close` | `low` | `top` | `wide` | `establish` | `insert` | `ots` | `two` | `pov`

### v4.1 `custom/` Components (`"has": [{ "thing": "<name>", ... }]`)
**All components render cleanly at `te = 0` for single-frame stills:**
- **Screen Overlays (`screen`):** `callout-label` (`label`, `sub`, `badge`, `targetX`, `targetY`, `side`, `tone`), `phone-chat` (`contact`, `messages`, `theme`, `time`), `health-aura` (`hp`, `maxHp`, `power`, `aura`, `name`, `boost`), `speed-lines` (`color`, `accent`, `flash`), `cctv-hud` (`cam`, `time`, `date`), `speech-bubble`, `thought-bubble`, `stat-badge`, `letter-card`, `comment-counter`, `chant-bubbles`, `question-marks`
- **3D Objects (`thing`):** `detailed-phone` (`hold: "up"`), `aura-burst` (`color`, `blast: true`), `blast-fx` (`at: "front"`, `color`), `detailed-chair`, `detailed-table`, `detailed-sofa`, `luxury-casket`, `flower-bouquet-mic`, `house-keys`, `scratched-watch`, `single-coffee`, `two-coffees`, `tape-measure`, `clock`, `portal`, `raining-ducks`

### Expanded Built-In Animations (`act`)
- **Interactions:** `hug`, `kiss_cheek` (kid-safe), `push_shove`, `pull_yank`, `hand_over`, `high_five`
- **Movement & Action:** `run`, `fast_run` (anime sprint), `power_boost`, `super_leap`, `blast_recoil`, `impact_knock`, `sneak_tiptoe`, `dodge_lean`, `aura_charge`
- **Plus Classics & Sequences:** `bro_hook`, `tada`, `arms_up`, `shock`, `hands_on_head`, `head_grab_point`, `arms_crossed`, `point_accuse`, `rant_fist`, `hands_on_hips`, `stomp_arms`, `hands_behind_head`, `slump`, `shrug`, `facepalm`, `think`, `adore_chin`, `hug_self`, `cute_lean`, `selfie`, `wave`, `eat_at_face`, `hold_up`, `give`, `shove`, `kneel`, `type`, `clutch`, `peek`, `salute`, `jump`, `slap`, `knocked_back`, `turn_around`, `look_back`, `sneak`
- **Loops:** `shake`, `sway`, `scribble`, `reel`, `jitter`, `wave`, `nod`, `laugh`, `scoop`, `run_cycle`, `sprint`, `charge`, `tiptoe`

### All 49 Faces (`faces/pack.json`) + Pairs (`faces/catalog.json`)
`neutral`, `smile`, `smirk`, `frown`, `sad`, `angry`, `determined`, `oh`, `talk`, `scream`, `shout`, `scared`, `freezing`, `cry`, `glasses`, `happy`, `sleep`, `grin`, `cute`, `wink`, `love`, `cool`, `worried`, `teeth`, `dizzy`, `epic`, `laugh`, `squint`, `bored`, `cat`, `tongue`, `stare`, `star`, `spiral`, `fang`, `lash`, `buck`, `shy`, `sharp`, `fangs`, `xd`, `shock`, `sweat`, `tear`, `shine`, `mad`, `nervous`, `confused`, `blank`
*(Or custom catalog combo strings like `"Scared+Oooh+TearDrop"` verified against `faces/catalog.json`.)*

---

### Engine-Wide Storytelling & Rendering Options (`story.json`)
- **Single-Prop Brand Logo & Safe Wall Banners:** Character backs always stay clean (no back emblem). `director.js` automatically places the active channel logo (`textures/brand/`) on **at most ONE prop per video** (priority: one claimed owner phone, otherwise one primary tabletop coaster), while `"brandBanner": true` (default) places safe background wall banners in indoor rooms and buildings without obstructing action (`false` disables).
- **Camera, Shadows, Reflections & Color Grading:** Texel-snapped `4096×4096` soft shadows (`atmosphere.js`), planar water + glossy tile reflections with zero water corner glare, location-aware color grading (`COLOR_PROFILES`), shallow GPU Depth of Field (`?dof=0|1`), depth-aware GPU Motion Blur on whip transitions (`?motion=0|1`), and stabilized hide/peek camera anchoring (`"cut": "hard"` forces an instant cut).

---

## 4. Non-Negotiable Safety & Quality Rules
1. **No CLIP / READ / FRAME errors:** Keep actors >= 2.3 studs apart (unless hugging/interacting), avoid walking backwards, keep subjects facing toward camera (except `camera: "pov"`).
2. **Kid-Safe & Brand-Safe:** No real brands/platforms/celebrities, no blood/gore.
3. **Never disable frame checks** (`FK_READ=false`, etc.) — fix blocking, distance, or camera angle in `story.json`.
