// The engine: reads story.json (+ voice/timing.json), loads one style + one scene per beat,
// and draws any moment `t` on demand. render.mjs calls window.frame(t) for every frame.
//
// Open http://localhost:PORT/?play (node render.mjs preview) to watch it live with sound.

import { draftWords } from './lib/blocky/shorts.js'
import { overlayCamera } from './lib/blocky/labels.js'
import * as util from './lib/util.js'
import { shapes, drawCharacter, basicPainter } from './lib/kit2d.js'
import { makeCharacter } from './lib/kit3d.js'
import { renderCaptions } from './lib/blocky/captions.js'

const SIZES = { vertical: [1080, 1920], wide: [1920, 1080], square: [1080, 1080] }

async function json(url) {
  const r = await fetch(url, { cache: 'no-store' })
  return r.ok ? r.json() : null
}

function chunkWords(words, max = 3) {
  const out = []
  let cur = []
  for (const w of words) {
    cur.push(w)
    if (cur.length >= max || /[.,!?;:]$/.test(w.word)) { out.push(cur); cur = [] }
  }
  if (cur.length) out.push(cur)
  return out
}

function drawCaptions(ctx, b, raw, W, H, story) {
  renderCaptions({ ctx, W, H, raw, words: b.captionWords ?? b.words ?? [], story, beat: b, index: b.index, state: b.three?.state ?? {}, camera: overlayCamera(b.three?.camera), scene: b.three?.scene })
}

async function main() {
  const emitProgress = (pct, stage) => {
    globalThis.FK_LOAD_STEP = { pct, stage }
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'fk-load', pct, stage }, location.origin)
      }
    } catch { /* ignore */ }
  }
  emitProgress(8, 'Loading story script...')
  const story = await json('story.json')
  globalThis.FK_STORY = story   // cast() reads the video's seed from it: every video its own people
  if (story.look === 'natural') Object.assign(globalThis, { FK_NATURAL: true, FK_TREE_STYLE: 'photo', FK_PHOTO_BACKGROUND: true, FK_MOUNTAINS: false })   // the In this town reference look
  if (!story) throw new Error('story.json not found')
  const timing = await json('voice/timing.json')
  if (timing && timing.lines.length !== story.beats.length) {
    throw new Error(`voice/timing.json has ${timing.lines.length} lines but story.json has ${story.beats.length} beats. Re-run the voice step.`)
  }
  const QS = new URLSearchParams(location.search)
  const visual = QS.get('visual') ?? story.visualPreset ?? 'shorts'
  globalThis.FK_SHORTS = visual === 'shorts'
  if (globalThis.FK_SHORTS) {
    globalThis.FK_DOF = false
    globalThis.FK_MOTION_BLUR = false
    if (story.example && !timing) story.captions = true
  }
  const FMT_PARAM = (QS.get('format') || '').toLowerCase()
  const activeFormat = SIZES[FMT_PARAM] ? FMT_PARAM : (SIZES[story.format ?? 'vertical'] ? (story.format ?? 'vertical') : 'vertical')
  globalThis.FK_FORMAT = activeFormat
  const RES = Number(QS.get('res')) || 0   // ?res=720: the whole video smaller (faster); 1080 is full
  const [W, H] = (SIZES[activeFormat] ?? SIZES.vertical).map((v) => (RES && RES < 1080 ? Math.round((v * RES) / 1080 / 2) * 2 : v))
  const fps = Number(QS.get('fps')) || (story.example && globalThis.FK_SHORTS ? 60 : story.fps ?? 60)   // ?fps=30: a quick draft of a 60 fps story
  window.FK_FPS = fps
  const out = document.getElementById('out')
  out.width = W; out.height = H
  const ctx = out.getContext('2d')

  let cursor = 0
  const beats = story.beats.map((b, i) => {
    const L = timing?.lines?.[i]
    let start, dur
    if (L) {
      start = L.start
      const next = timing.lines[i + 1]
      dur = (next ? next.start : timing.duration) - start
    } else {
      start = cursor
      dur = b.seconds ?? 2.5
    }
    cursor = start + dur
    const words = (L?.words ?? []).map((w) => ({ ...w, start: w.start - start, end: w.end - start }))
    const captionWords = !words.length && !timing && globalThis.FK_SHORTS ? draftWords(b.line,dur) : words
    return { ...b, index: i, start, dur, words, captionWords, chunks: chunkWords(words, story.captionWords ?? 3) }
  })
  const DUR = cursor

  emitProgress(22, 'Loading styles and scenes...')
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i]
    if (!b.style) throw new Error(`beat ${b.index + 1} has no "style"`)
    b.styleMod = (await import(`./styles/${b.style}.js`)).default
    b.sceneMod = (await import(`./scenes/${b.scene ?? 'beat' + (b.index + 1)}.js`)).default
    emitProgress(22 + Math.round(((i + 1) / Math.max(1, beats.length)) * 28), `Loaded scene ${i + 1}/${beats.length}`)
  }

  for (const [k, v] of QS) if (k.startsWith('fk_')) globalThis['FK_' + k.slice(3).toUpperCase()] = v === '0' ? false : v === '1' ? true : v   // look knobs from the command line: FK_Q='fk_ao=0&fk_bloom=0'
  const LITE = Math.min(1, Math.max(0.3, Number(QS.get('lite')) || 1)), SHADOW = QS.get('shadow')   // test knobs: ?shadow=off|512|1024
  const COMPUTE = (QS.get('compute') || 'auto').toLowerCase()
  globalThis.FK_COMPUTE_MODE = COMPUTE
  const QUALITY = COMPUTE === 'cpu' ? 'balanced' : (QS.get('quality') || (LITE < 1 ? 'balanced' : 'ultra'))
  const SS = COMPUTE === 'cpu' ? 0.7 : COMPUTE === 'low' ? (QUALITY === 'ultra' ? 1.0 : 0.85) : (QUALITY === 'ultra' ? 1.25 : QUALITY === 'high' ? 1.0 : 0.75)
  if (COMPUTE === 'cpu') {
    if (!QS.has('msaa') && globalThis.FK_MSAA == null) globalThis.FK_MSAA = 1
    if (globalThis.FK_SHADOW_RES == null) globalThis.FK_SHADOW_RES = 1024
    if (globalThis.FK_AO_SAMPLES == null) globalThis.FK_AO_SAMPLES = 4
    if (globalThis.FK_AO_RINGS == null) globalThis.FK_AO_RINGS = 1
    if (globalThis.FK_WATER_REFLECT == null) globalThis.FK_WATER_REFLECT = false
    if (globalThis.FK_FLOOR_REFLECT == null) globalThis.FK_FLOOR_REFLECT = false
    if (!QS.has('dof') && globalThis.FK_DOF == null) globalThis.FK_DOF = false
    if (!QS.has('motion') && globalThis.FK_MOTION_BLUR == null) globalThis.FK_MOTION_BLUR = false
  } else if (COMPUTE === 'low') {
    if (!QS.has('msaa') && globalThis.FK_MSAA == null) globalThis.FK_MSAA = 2
    if (globalThis.FK_SHADOW_RES == null) globalThis.FK_SHADOW_RES = 2048
    if (globalThis.FK_AO_SAMPLES == null) globalThis.FK_AO_SAMPLES = 8
    if (globalThis.FK_AO_RINGS == null) globalThis.FK_AO_RINGS = 2
    if (globalThis.FK_WATER_REFLECT == null) globalThis.FK_WATER_REFLECT = true
    if (globalThis.FK_FLOOR_REFLECT == null) globalThis.FK_FLOOR_REFLECT = false
  } else {
    if (!QS.has('msaa') && globalThis.FK_MSAA == null) globalThis.FK_MSAA = QUALITY === 'balanced' ? 2 : 4
    if (globalThis.FK_SHADOW_RES == null) globalThis.FK_SHADOW_RES = QUALITY === 'ultra' ? 4096 : QUALITY === 'high' ? 2048 : 1024
    if (globalThis.FK_AO_SAMPLES == null) globalThis.FK_AO_SAMPLES = QUALITY === 'ultra' ? 16 : QUALITY === 'high' ? 12 : 8
    if (globalThis.FK_AO_RINGS == null) globalThis.FK_AO_RINGS = QUALITY === 'ultra' ? 3 : 2
  }
  if (QS.has('msaa')) globalThis.FK_MSAA = Number(QS.get('msaa'))
  if (QS.has('bloom')) globalThis.FK_BLOOM = QS.get('bloom') !== '0'
  if (QS.has('ao')) globalThis.FK_AO = QS.get('ao') !== '0'
  if (QS.has('dof')) globalThis.FK_DOF = QS.get('dof') !== '0'
  if (QS.has('motion')) globalThis.FK_MOTION_BLUR = QS.get('motion') !== '0'
  let gl = null
  async function getGL() {
    if (!gl) {
      emitProgress(58, 'Initializing WebGL2 pipeline...')
      const THREE = await import('three')
      const canvas = document.createElement('canvas')
      // ?quality=ultra supersamples 3D geometry cleanly (1.25x) then downsamples to sharp W x H output; ?lite lowers 3D res for software GL
      const scale3d = LITE < 1 ? LITE : SS
      const w3 = Math.round(W * scale3d / 2) * 2, h3 = Math.round(H * scale3d / 2) * 2
      canvas.width = w3; canvas.height = h3
      const pref = COMPUTE === 'low' ? 'low-power' : COMPUTE === 'cpu' ? 'default' : 'high-performance'
      let renderer
      let fallbackUsed = false
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: COMPUTE !== 'cpu', preserveDrawingBuffer: true, powerPreference: pref })
      } catch {
        fallbackUsed = true
        renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'default' })
      }
      const glCtx = renderer.getContext()
      window.FK_GL = glCtx
      const supportedSamples = glCtx.getInternalformatParameter?.(glCtx.RENDERBUFFER,glCtx.RGBA16F,glCtx.SAMPLES)
      if (supportedSamples) {
        const requested = Number(globalThis.FK_MSAA ?? 4)
        globalThis.FK_MSAA = Math.max(0,...Array.from(supportedSamples).filter(n => n <= requested))
      }
      let gpuRendererName = ''
      try {
        const dbg = glCtx.getExtension('WEBGL_debug_renderer_info')
        gpuRendererName = dbg ? String(glCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : String(glCtx.getParameter(glCtx.RENDERER) || '')
      } catch { /* ignore */ }
      window.FK_GPU_INFO = {
        renderer: gpuRendererName,
        mode: COMPUTE,
        fallback: fallbackUsed,
        software: /swiftshader|llvmpipe|software|microsoft basic render/i.test(gpuRendererName),
      }
      window.FK_MAX_ANISO = Math.min(16, renderer.capabilities.getMaxAnisotropy?.() || 8)
      window.FK_MAX_TEX = renderer.capabilities.maxTextureSize || 4096
      renderer.setPixelRatio(1)
      renderer.setSize(w3, h3, false)
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.shadowMap.enabled = SHADOW !== 'off'
      renderer.shadowMap.autoUpdate = true
      renderer.shadowMap.type = (COMPUTE === 'cpu' || (QUALITY === 'balanced' && LITE < 1)) ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap
      gl = { THREE, renderer, canvas }
    }
    return gl
  }

  // Real models (downloaded with `node assets.mjs get <slug>` into assets/). Cached per slug, cloned per use.
  const models = new Map()
  async function loadModel(THREE, slug) {
    if (!models.has(slug)) {
      models.set(slug, (async () => {
        const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
        try { return await new GLTFLoader().loadAsync(`assets/${slug}.glb`) }
        catch { throw new Error(`Model "${slug}" isn't downloaded. Run: node assets.mjs get ${slug}`) }
      })())
    }
    const gltf = await models.get(slug)
    const { clone } = await import('three/addons/utils/SkeletonUtils.js')
    const obj = clone(gltf.scene)
    obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
    obj.userData.clips = gltf.animations
    return obj
  }
  /** Scale a model so it's `height` units tall and stands on y = 0. */
  function fit(THREE, obj, height) {
    const box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3())
    obj.scale.multiplyScalar(height / (size.y || 1))
    const b2 = new THREE.Box3().setFromObject(obj)
    obj.position.y -= b2.min.y
    return obj
  }
  /** Play a model's built-in animation. Call .at(t) in update(): frame-exact for any t. */
  function play(THREE, obj, name, { speed = 1 } = {}) {
    const clips = obj.userData.clips ?? []
    const clip = THREE.AnimationClip.findByName(clips, name) ?? clips[0]
    const mixer = new THREE.AnimationMixer(obj)
    if (clip) mixer.clipAction(clip).play()
    return { mixer, clip, at: (t) => mixer.setTime(t * speed) }
  }

  const beatAt = (t) => { for (let i = beats.length - 1; i >= 0; i--) if (t >= beats[i].start) return beats[i]; return beats[0] }

  async function draw(t) {
    globalThis.FK_SCENE_CAPTIONS = false
    window.FK_CHECKED = false
    window.FK_STABILITY = []
    window.FK_WARNINGS = []
    window.FK_ISSUES = [] // a scene that skips report() must not inherit the last frame's collisions
    t = util.clamp(t, 0, DUR - 1e-6)
    const b = beatAt(t)
    const st = b.styleMod
    const raw = t - b.start
    const lt = st.poseFps ? Math.floor(raw * st.poseFps) / st.poseFps : raw
    const env = {
      W, H, t: lt, raw, dur: b.dur, p: util.clamp(lt / b.dur), globalT: t,
      beat: b, index: b.index, line: b.line, words: b.words, story,
      util, ease: util.ease, shapes, drawCharacter, rand: util.rng(b.index * 7919 + 1),
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    ctx.filter = 'none'
    ctx.imageSmoothingEnabled = true
    ctx.clearRect(0, 0, W, H)

    if (st.kind === '3d') {
      const g = await getGL()
      // one built scene per scene file, shared by every line that uses it (the scenes build all their places once and switch
      // by line): building it again for every line cost seconds per line and piled a whole town per line into graphics
      // memory (a laptop's shared graphics memory slowed to seconds a frame). A scene with "perBeat: true" is built per line.
      if (!b.three && !b.sceneMod.perBeat && (window.__SHARED ??= new Map()).has(b.sceneMod)) b.three = window.__SHARED.get(b.sceneMod)
      if (!b.three) {
        const scene = new g.THREE.Scene(); window.FK_SCENE = scene; globalThis.FK_ACTIVE_SCENE = scene   // for render.mjs profile --who and live brand updates
        const camera = new g.THREE.PerspectiveCamera(40, W / H, 0.3, 600); window.FK_CAMERA = camera; window.FK_THREE = g.THREE   // for render.mjs profile --who
        camera.position.set(0, 2, 8)
        camera.lookAt(0, 1, 0)
        const kit = st.kit(g.THREE)
        st.setup?.({ THREE: g.THREE, scene, camera, renderer: g.renderer, kit, W, H, beat: b })
        const ctx3 = {
          ...env, THREE: g.THREE, scene, camera, kit, makeCharacter: (o) => makeCharacter(g.THREE, kit, o),
          load: (slug) => loadModel(g.THREE, slug), fit: (obj, h) => fit(g.THREE, obj, h), play: (obj, name, o) => play(g.THREE, obj, name, o),
          tint: (obj, color) => { const c = new g.THREE.Color(color); obj.traverse((o) => { if (o.isMesh) { if (!o.userData.ownMat) { o.material = o.material.clone(); o.userData.ownMat = true } o.material.color.copy(c) } }); return obj },
        }
        const state = (await b.sceneMod.create?.(ctx3)) ?? {}
        b.three = { scene, camera, kit, state }
        if (!b.sceneMod.perBeat) (window.__SHARED ??= new Map()).set(b.sceneMod, b.three)
        if (LITE < 1 || SHADOW) { const cap = SHADOW === 'off' ? 0 : Number(SHADOW) || 1024; scene.traverse((o) => { if (o.isLight && o.castShadow) { if (!cap) o.castShadow = false; else if (o.shadow.mapSize.x > cap) { o.shadow.mapSize.set(cap, cap); o.shadow.map?.dispose(); o.shadow.map = null } } }) }
        else if (globalThis.FK_SHADOW_RES) { const want = Math.min(Number(globalThis.FK_SHADOW_RES) || 4096, g.renderer.capabilities.maxTextureSize || 4096); scene.traverse((o) => { if (o.isLight && o.castShadow && o.shadow && o.shadow.mapSize.x !== want) { o.shadow.mapSize.set(want, want); o.shadow.map?.dispose(); o.shadow.map = null } }) }
      }
      const { scene, camera, kit, state } = b.three
      b.sceneMod.update?.({ ...env, THREE: g.THREE, scene, camera, kit, state })
      if (window.FK_CHECK_ONLY) return   // the fast check pass: the scene's update and its safety checks, nothing drawn
      if (b.sceneMod.render) b.sceneMod.render({ THREE: g.THREE, renderer: g.renderer, scene, camera, state, W, H }) // a scene may run its own passes (depth of field)
      else g.renderer.render(scene, camera)
      ctx.imageSmoothingQuality = 'high'; ctx.drawImage(g.canvas, 0, 0, W, H)
      st.post?.(ctx, env)
      // Optional 2D layer on top of a 3D beat: labels, numbers, arrows.
      if (b.sceneMod.overlay) b.sceneMod.overlay({ ...env, ctx, state, camera: overlayCamera(camera), scene, paint: basicPainter(ctx, st.palette ?? {}) })
    } else {
      st.render(ctx, env, (paint) => b.sceneMod.draw({ ...env, paint }))
    }

    if (story.captions !== false && b.sceneMod.captions !== false && !globalThis.FK_SCENE_CAPTIONS && b.captionWords.length) drawCaptions(ctx, b, raw, W, H, story)   // the scene drew its own captions: never a second set
  }

  window.SIZE = [W, H]
  window.DUR = DUR
  window.FPS = fps
  window.BEATS = beats.map((b) => ({ index: b.index, style: b.style, scene: b.scene ?? `beat${b.index + 1}`, start: b.start, dur: b.dur, line: b.line, words: (b.words ?? []).map((w) => ({ word: w.word, start: w.start })) }))   // v3.8: word times, for the director's one clock (a car's drive across shots)
  window.seek = draw
  // Preflight uses the same eased camera path as draw(). Do not write a new correction plan.
  window.inspectFrames = async (first,end) => {
    const rows = []
    const checking = window.FK_CHECK_ONLY, replan = window.FK_REPLAN
    window.FK_CHECK_ONLY = true
    window.FK_REPLAN = true
    try {
      for (let n = first; n < end; n++) {
        await draw(n / fps)
        rows.push({ shot: window.FK_SHOT ?? '', covered: window.FK_CHECKED,
          errors: [...window.FK_ISSUES], warnings: [...window.FK_WARNINGS] })
      }
    } finally {
      window.FK_CHECK_ONLY = checking
      window.FK_REPLAN = replan
    }
    return rows
  }
  window.frame = async (t) => { await draw(t); return out.toDataURL('image/jpeg', 0.92).split(',')[1] }
  // how bright the last drawn frame is, 0-255 (the darkness check in render.mjs)
  window.FK_LUMA = () => { const c = Object.assign(document.createElement('canvas'), { width: 36, height: 64 }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(out, 0, 0, 36, 64); const d = g.getImageData(0, 0, 36, 64).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return s / (d.length / 4) }
  /** The safety checks for a stretch of frames without drawing them: [[frame, issues], ...] for the frames with a problem. */
  // FK_SHOTS: the frames where a new shot starts (a new sub-shot, a camera jump, an insert card), for the pace check
  // the shots whose camera got a planned correction are checked again with it, so the check sees exactly what is drawn
  window.recheckFrames = async (list) => { const bad = []; window.FK_CHECK_ONLY = true; window.FK_REPLAN = true; try { for (const n of list) { await draw(n / fps); if (window.FK_ISSUES?.length) bad.push([n, window.FK_ISSUES.slice()]) } } finally { window.FK_CHECK_ONLY = false; window.FK_REPLAN = false } return bad }
  window.checkFrames = async (n0, n1) => { const bad = []; window.FK_CHECK_ONLY = true; if (n0 === 0) { window.FK_CAMCACHE = {}; window.FK_MIRROR = {}; window.FK_SHOTS = []; window.FK_SHOTAT = {}; window.FK_SHOTWHO = {}; window.FK_LASTSHOT = null } try { for (let n = n0; n < n1; n++) { window.FK_SHOT = undefined; window.FK_CUT = false; await draw(n / fps); if (window.FK_ISSUES?.length) bad.push([n, window.FK_ISSUES.slice()]); if (window.FK_SHOT !== undefined) { const k = `${window.FK_SHOT}`; if (k !== window.FK_LASTSHOT || window.FK_CUT) { window.FK_SHOTS.push(n); (window.FK_SHOTAT ??= {})[n] = window.FK_CAMAT } const s0 = window.FK_SHOTS[window.FK_SHOTS.length - 1], W = (window.FK_SHOTWHO ??= {}); W[s0] = [...new Set([...(W[s0] ?? []), ...(window.FK_INSHOT ?? [])])]; window.FK_LASTSHOT = k } } } finally { window.FK_CHECK_ONLY = false } return bad }
  await draw(0)
  window.READY = true

  if (new URLSearchParams(location.search).has('play')) {
    const audio = timing ? new Audio('voice/voice.mp3') : null
    let t0 = null
    document.body.addEventListener('click', () => { t0 = performance.now(); audio?.play() })
    console.log('Click the page to play.')
    const loop = async () => {
      if (t0 !== null) {
        const t = (performance.now() - t0) / 1000
        if (t >= DUR) { t0 = null; audio?.pause(); if (audio) audio.currentTime = 0 } else await draw(t)
      }
      requestAnimationFrame(loop)
    }
    loop()
  }
}

main().catch((e) => { window.FAILED = String(e?.stack ?? e); console.error(e) })
