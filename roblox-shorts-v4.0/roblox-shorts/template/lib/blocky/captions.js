// Viral v4.0 Captions Engine:
// - Animated word pop-in / spring bounce (scale 1.28 -> 1.0 over ~90 ms)
// - Multi-color dynamic emphasis (yellow / cyan / green / red) + bold black stroke + crisp drop shadow
// - Impact typography (larger scale + subtle impact shake for BOOM!, WAIT!, WHAT?!, $100,000, ALL-CAPS)
// - Safe lower-third positioning (y ~0.64-0.72) with automatic face-box & sign-box avoidance
// - Styles via story.json "caption": "viral-pop" (default), "clean-natural", "impact-caps", "karaoke-pill"
//   (also backwards-compatible with legacy object config { style: 'game'|'low', words, keyColors, y, ... }).
import { wordAt } from './shorts.js'
import { T } from './core.js'

const IMPACT_WORDS = /^(boom|wait|what|stop|no+|run|crash|bang|smack|poof|huss|freeze|trap|help|scream|beware|never|dead|lost|locked|gone|win|won|million|billion|emergency|danger|impossible|exploded|vanished)[!?.,]*$/i
const MONEY_OR_NUM = /^(?:\$[\d,]+(?:\.\d+)?|\d+(?:[.,]\d+)?%?)$/
const DANGER_WORDS = /^(boom|wait|what|stop|no+|run|crash|bang|smack|trap|help|scream|danger|never|dead|lost|locked|gone|fire|alarm|curse|monster|ghost|beware|alert|emergency)[!?.,]*$/i
const KEY_PALETTE = ['#FFE600', '#00E5FF', '#39FF6B', '#FF3B4E']

const bare = (w) => String(w ?? '').toLowerCase().replace(/[^a-z0-9'$%]/g, '')
const cleanDisplay = (w) => String(w ?? '').replace(/^["“”‘’]+|["“”‘’]+$/g, '')

function isImpactWord(rawWord) {
  const clean = cleanDisplay(rawWord)
  const stripped = clean.replace(/[.,;:'"“”‘’]+$/g, '')
  if (!stripped) return false
  if (/[!?]{2,}|!\?|BOOM|WAIT|WHAT|\$\d/i.test(clean) && (IMPACT_WORDS.test(stripped) || MONEY_OR_NUM.test(stripped) || /[!?]{2,}|!\?/.test(clean))) return true
  if (IMPACT_WORDS.test(stripped)) return true
  if (stripped.length >= 2 && !/^(I|A|OK)$/.test(stripped) && /^[A-Z0-9$%!?-]+$/.test(stripped) && /[A-Z]{2,}/.test(stripped)) return true
  return false
}

function pickWordColor(rawWord, bareWord, isKey, isActive, chunkIdx, wordIdx, styleName, customCols) {
  const stripped = cleanDisplay(rawWord).replace(/[.,;:'"“”‘’]+$/g, '')
  if (styleName === 'clean-natural') {
    if (isKey) return customCols?.[0] ?? '#FFD21F'
    if (isActive) return '#FFE600'
    return '#FFFFFF'
  }
  if (MONEY_OR_NUM.test(stripped)) return '#39FF6B'
  if (DANGER_WORDS.test(stripped) || /[!?]{2,}|!\?/.test(rawWord)) return '#FF3B4E'
  if (isKey) {
    if (customCols?.length) return customCols[(chunkIdx + wordIdx) % customCols.length]
    return KEY_PALETTE[(chunkIdx + wordIdx + 1) % 2 === 0 ? 1 : 0] // alternate cyan & yellow on keys
  }
  if (isActive) return '#FFE600'
  return '#FFFFFF'
}

/** Screen boxes [x0, y0, x1, y1] (0-1) of visible characters' heads so captions never cover a face. */
function faceBoxes(camera, scene) {
  const out = []
  if (!camera || !scene || !T) return out
  camera.updateMatrixWorld?.(true)
  const v = new T.Vector3()
  const box = new T.Box3()
  scene.traverse((o) => {
    if (!o.userData?.castRoot || !o.visible || o.userData.extra) return
    const head = o.children?.find((ch) => ch.position?.y > 1) ?? o
    let hMesh = null
    o.traverse((m) => { if (!hMesh && m.isMesh && m.geometry?.type === 'BufferGeometry' && m.position?.y > 0.3 && m.position?.y < 1.2) hMesh = m })
    const target = hMesh ?? head
    box.setFromObject(target)
    if (box.isEmpty()) return
    let x0 = 1, y0 = 1, x1 = 0, y1 = 0, front = false
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera)
      if (v.z < 1) front = true
      const sx = (v.x + 1) / 2, sy = (1 - v.y) / 2
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx)
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy)
    }
    if (front && x1 > 0 && x0 < 1 && y1 > 0 && y0 < 1) out.push([x0, y0, x1, y1])
  })
  return out
}

function signBoxes(camera, scene) {
  const out = []
  if (!camera || !scene || !T) return out
  const v = new T.Vector3(), fwd = camera.getWorldDirection(new T.Vector3())
  for (const m of globalThis.FK_SIGNS ?? []) {
    let o = m, shown = true, root = m
    while (o) { if (!o.visible) shown = false; root = o; o = o.parent }
    if (!shown || root !== scene) continue
    const g = m.geometry?.parameters ?? {}, hw = (g.width ?? 1) / 2, hh = (g.height ?? 1) / 2
    let x0 = 1, y0 = 1, x1 = 0, y1 = 0, front = 0
    for (const [a, b] of [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]]) {
      v.set(a, b, 0); m.localToWorld(v)
      if (v.clone().sub(camera.position).dot(fwd) <= 0.1) continue
      front++; v.project(camera)
      const x = (v.x + 1) / 2, y = (1 - v.y) / 2
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
    }
    if (front && x1 > 0 && x0 < 1 && y1 > 0 && y0 < 1) out.push([x0, y0, x1, y1])
  }
  return out
}

/** Choose a safe Y inside lower-third (0.64-0.72) that avoids signs and subject faces, checked against this frame. */
export function safeCaptionY(env, want, halfH, halfW) {
  const { camera, scene } = env
  if (!camera) return want
  const layout = env.labelLayout
  const boxes = [...(scene ? signBoxes(camera, scene) : [])]
  if (layout) {
    for (const b of [...layout.faces, ...layout.cards]) boxes.push([b.x/env.W,b.y/env.H,(b.x+b.w)/env.W,(b.y+b.h)/env.H])
  }
  if (!layout?.faces.length && scene) boxes.push(...faceBoxes(camera, scene))
  const score = y => boxes.reduce((sum,[l,t,r,b]) => sum +
    Math.max(0, Math.min(r,0.5+halfW)-Math.max(l,0.5-halfW)) *
    Math.max(0, Math.min(b,y+halfH)-Math.max(t,y-halfH)), 0)
  const candidates = [want,0.71,0.65,0.76,0.82,0.60,0.21,0.15]
  let best = want, min = Infinity
  for (const y of candidates) {
    const area = score(y)
    if (area < min) { best = y; min = area }
    if (!area) break
  }
  return best
}

/** Resolve story.caption config (supports v4.0 string presets and v3.8 object config). */
export function resolveCaptionStyle(story = {}) {
  const raw = story.caption ?? ((globalThis.FK_SHORTS ?? (story.visualPreset === 'shorts')) ? 'shorts' : globalThis.FK_CAPTION)
  if (typeof raw === 'string') {
    const map = {
      'shorts': { style: 'shorts', words: 1, y: 0.728, spring: false },
      'viral-pop': { style: 'viral-pop', words: 2, y: 0.68, spring: true },
      'clean-natural': { style: 'clean-natural', words: 2, y: 0.68, spring: true },
      'impact-caps': { style: 'impact-caps', words: 2, y: 0.66, spring: true, upper: true },
      'karaoke-pill': { style: 'karaoke-pill', words: 3, y: 0.68, spring: true },
      'game': { style: 'game', words: 1, y: 0.15, spring: false },
      'low': { style: 'low', words: 2, y: 0.68, spring: false },
    }
    return map[raw] ?? map['viral-pop']
  }
  if (raw && typeof raw === 'object') {
    const st = raw.style ?? (story.look === 'natural' ? 'clean-natural' : 'viral-pop')
    return { ...raw, style: st }
  }
  if (story.look === 'natural') return { style: 'clean-natural', words: 2, y: 0.68, spring: true }
  return { style: 'viral-pop', words: 2, y: 0.68, spring: true }
}

/** Group word timings into crisp 1-3 word chunks. */
export function buildCaptionChunks(words = [], per = 2) {
  const chunks = []
  let cur = []
  for (const w of words) {
    cur.push(w)
    if (cur.length >= per || /[.,!?;:"\u201d]$/.test(w.word)) { chunks.push(cur); cur = [] }
  }
  if (cur.length) chunks.push(cur)
  return chunks
}

/** Draw v4.0 captions on 2D canvas. Works from both direct.js captions(env) and engine.js drawCaptions(). */
export function renderCaptions(env) {
  const { ctx, W, H, raw, story = {}, state = {} } = env
  const words = env.beat?.captionWords ?? env.words ?? []
  if (!words.length) return
  const cs = resolveCaptionStyle(story)
  const st = cs.style
  if (st === 'shorts') {
    const text = wordAt(words, raw)
    if (!text) return
    const s = Math.min(W,H)/1080
    let size = 104*s*Math.min(1.25,Math.max(0.65,cs.size ?? 1))
    ctx.save()
    try {
      ctx.font = '700 '+size+'px Montserrat, Arial, sans-serif'
      size *= Math.min(1, W*0.84/Math.max(1,ctx.measureText(text).width))
      ctx.font = '700 '+size+'px Montserrat, Arial, sans-serif'
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'
      const y = safeCaptionY(env,cs.y ?? 0.728, 68*s/H, Math.min(0.46, (ctx.measureText(text).width/2+14*s)/W))
      const baseline = Math.round(y*H + size*0.32)
      ctx.lineWidth = size*0.157
      ctx.strokeStyle = '#08070c'
      ctx.shadowColor = '#000000b3'; ctx.shadowBlur = 5*s; ctx.shadowOffsetY = 5*s
      ctx.strokeText(text,W/2,baseline)
      ctx.shadowColor = 'transparent'; ctx.fillStyle = '#ffffff'
      ctx.fillText(text,W/2,baseline)
    } finally { ctx.restore() }
    return
  }
  const keys = new Set([...(story.keys ?? []), ...(story.captionKeys ?? []), ...(env.beat?.keys ?? [])].map(bare))

  // Legacy 'game' style preserved verbatim for explicit story.caption = { style: 'game' }
  if (st === 'game') {
    const titleUp = state?.cards?.some((c) => c.k === 'title')
    const per = cs.words ?? 1, cols = cs.keyColors ?? ['#ffffff'], cy = cs.y ?? (titleUp ? 0.2 : 0.15)
    const chunks = buildCaptionChunks(words, per)
    let c = chunks[0]; for (const ch of chunks) if (raw >= ch[0].start - 0.05) c = ch
    const parts = c.map((w) => ({ text: cleanDisplay(w.word).replace(/[.,!?"“”‘’]/g, '').toUpperCase(), key: keys.has(bare(w.word)) }))
    const size = Math.round(Math.min(W,H) * 0.085 * Math.min(1.4, Math.max(0.5, cs.size ?? 1))), text = parts.map((q) => q.text).join(' ')
    ctx.save()
    ctx.font = `${size}px "Lilita One", Montserrat, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
    const gy = safeCaptionY(env, cy, (size * 0.7) / H, Math.min(0.5, (ctx.measureText(text).width / 2 + size * 0.2) / W))
    ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#000'; ctx.strokeText(text, W / 2, H * gy, W * 0.88)
    ctx.fillStyle = parts.some((q) => q.key) ? cols[((env.index ?? 0) * 3 + chunks.indexOf(c)) % cols.length] : '#fff'
    ctx.fillText(text, W / 2, H * gy, W * 0.88)
    ctx.restore()
    return
  }

  const per = cs.words ?? (st === 'karaoke-pill' ? 3 : 2)
  const chunks = buildCaptionChunks(words, per)
  let cIdx = 0
  for (let i = 0; i < chunks.length; i++) if (raw >= chunks[i][0].start - 0.04) cIdx = i
  const chunk = chunks[cIdx]
  if (!chunk?.length) return

  const s = Math.min(W, H) / 1080
  const baseSize = Math.round((st === 'clean-natural' ? 74 : st === 'karaoke-pill' ? 68 : 88) * s * Math.min(1.35, Math.max(0.6, cs.size ?? 1)))
  const fontFamily = st === 'clean-natural' ? 'Montserrat, "Arial Black", sans-serif' : '"Lilita One", "Arial Black", Montserrat, sans-serif'
  const wantY = Math.min(0.84, Math.max(0.14, cs.y ?? 0.68))

  const items = chunk.map((w, k) => {
    const next = chunk[k + 1]
    const active = raw >= w.start - 0.03 && raw < (next ? next.start : w.end + 0.3)
    const spoken = raw >= w.start - 0.03
    const dt = Math.max(0, raw - w.start)
    const imp = st !== 'clean-natural' && isImpactWord(w.word)
    const isKey = keys.has(bare(w.word))
    let disp = cleanDisplay(w.word).replace(/[.,;:"“”‘’]+$/g, (m) => (/[!?]/.test(m) ? m : ''))
    if (st === 'impact-caps' || cs.upper || cs.keyCase === 'upper' && isKey) disp = disp.toUpperCase()
    else if (st === 'clean-natural') disp = isKey && cs.keyCase === 'upper' ? disp.toUpperCase() : disp.toLowerCase()
    else if (imp || isKey) disp = disp.toUpperCase()

    // Spring bounce: 1.28 -> 1.0 over ~90 ms as each word hits
    let pop = 1
    if (cs.spring !== false && active) {
      const dur = 0.09
      if (dt < dur) {
        const u = Math.max(0, dt) / dur
        const amp = st === 'clean-natural' ? 0.12 : 0.28
        pop = 1 + amp * Math.pow(1 - u, 1.5) * Math.cos(u * Math.PI * 0.5)
      }
    }
    const wordScale = (imp ? 1.22 : 1) * pop
    const fontSize = Math.round(baseSize * wordScale)
    const color = pickWordColor(w.word, bare(w.word), isKey, active, cIdx, k, st, cs.keyColors)
    return { w, disp, active, spoken, imp, isKey, fontSize, color, dt }
  })

  // Measure line width cleanly with each word's rendered size
  ctx.save()
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.lineJoin = 'round'
  const gap = Math.round(22 * s)
  const widths = items.map((it) => {
    ctx.font = `900 ${it.fontSize}px ${fontFamily}`
    return ctx.measureText(it.disp).width
  })
  const totalW = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, items.length - 1)
  // Auto-fit if a wide impact line exceeds 90% width
  const fit = totalW > W * 0.9 ? (W * 0.9) / totalW : 1
  const scaledWidths = widths.map((w) => w * fit)
  const finalW = totalW * fit
  const ly = safeCaptionY(env, wantY, (Math.max(...items.map(it => it.fontSize)) * fit * 0.8 + 8*s) / H, Math.min(0.48, (finalW / 2 + 24 * s) / W))
  const py = H * ly

  // Karaoke-pill backdrop bar
  if (st === 'karaoke-pill') {
    const padX = 34 * s, padY = 22 * s, bh = baseSize * 1.38 + padY
    const bx = W / 2 - finalW / 2 - padX, bw = finalW + padX * 2
    ctx.save()
    ctx.fillStyle = 'rgba(14, 16, 24, 0.84)'
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)'
    ctx.lineWidth = 4 * s
    ctx.beginPath()
    ctx.roundRect(bx, py - bh / 2, bw, bh, bh / 2)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  let cursorX = W / 2 - finalW / 2
  items.forEach((it, k) => {
    const w = scaledWidths[k]
    const cx = cursorX + w / 2
    const fsz = Math.round(it.fontSize * fit)
    ctx.save()
    ctx.translate(cx, py)
    if (it.imp && it.active) {
      const jx = Math.sin(raw * 62 + k) * 3.5 * s
      const jy = Math.cos(raw * 78 + k) * 2.5 * s
      ctx.translate(jx, jy)
      ctx.rotate(Math.sin(raw * 46 + k) * 0.03)
    }

    // Active word pill highlight in karaoke-pill style
    if (st === 'karaoke-pill' && it.active) {
      const pw = w + 26 * s, ph = fsz * 1.24
      ctx.fillStyle = it.color === '#FFFFFF' ? '#FFE600' : it.color
      ctx.beginPath()
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.35)
      ctx.fill()
    }

    ctx.font = `${st === 'clean-natural' ? 700 : 900} ${fsz}px ${fontFamily}`
    // Crisp drop shadow + bold black outline
    ctx.shadowColor = 'rgba(0,0,0,0.88)'
    ctx.shadowBlur = fsz * (st === 'clean-natural' ? 0.16 : 0.22)
    ctx.shadowOffsetY = fsz * 0.06
    ctx.strokeStyle = '#08080c'
    ctx.lineWidth = fsz * (st === 'clean-natural' ? 0.15 : 0.21)
    if (st !== 'karaoke-pill' || !it.active) ctx.strokeText(it.disp, 0, 0)
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
    ctx.fillStyle = st === 'karaoke-pill' && it.active ? '#101218' : it.color
    ctx.fillText(it.disp, 0, 0)
    ctx.restore()
    cursorX += w + gap * fit
  })
  ctx.restore()
}
