// Pixel coordinates throughout. One layout per drawn frame, never carry positions across cuts or seeks.
const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
const rect = (x, y, w, h) => ({ x, y, w, h })
const overlap = (a, b, gap) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w + gap) - Math.max(a.x, b.x - gap)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h + gap) - Math.max(a.y, b.y - gap))

export function newLayout(W, H) {
  return { W, H, s: Math.min(W, H) / 1080, faces: [], cards: [] }
}

export function headPoint(person, camera, W, H) {
  if (!camera || !person?.root?.visible || !person.parts?.head) return null
  const p = person.parts.head.getWorldPosition(camera.position.clone())
  const top = p.clone()
  top.y += 0.94 * Math.abs(person.root.scale.x)
  p.project(camera)
  top.project(camera)
  if (![p.x, p.y, p.z, top.y].every(Number.isFinite) || Math.abs(p.z) > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1) return null
  const at = [(p.x + 1) * W / 2, (1 - p.y) * H / 2]
  const r = clamp(Math.abs((top.y - p.y) * H / 2), Math.min(W,H) * 0.018, Math.max(W,H))
  return { at, r }
}

export function layoutFor(env) {
  if (env.labelLayout) return env.labelLayout
  const { W, H, state, camera } = env
  const layout = newLayout(W, H)
  const cast = new Set([...Object.values(state?.people ?? {}), ...(state?.cards ?? []).map(c => c.c),
    ...(state?.screens ?? []).map(q => q.owner)])
  for (const c of cast) {
    const p = headPoint(c, camera, W, H)
    if (p) layout.faces.push(faceRect(p.at, p.r))
  }
  if (state?.cards?.some(c => c.k === 'title')) layout.cards.push(rect(0, 0, W, H*0.07 + Math.min(W,H)*0.19))
  if (state?.big) layout.cards.push(rect(W*0.06,H*0.22-Math.min(W,H)*0.11,W*0.88,Math.min(W,H)*0.22))
  env.labelLayout = layout
  return layout
}
function faceRect([x,y], r) { return rect(x - 1.14*r, y - 1.27*r, 2.28*r, 2.38*r) }

export function placeLabel(layout, at, r, w, h, offset) {
  const { W, H, s, faces, cards } = layout
  const [x,y] = at, gap = 24*s, m = 34*s, side = x < W/2 ? 1 : -1
  const above = y - 1.32*r - gap - h/2
  const options = [
    [x, above], [x, above - h - gap],
    ...[side,-side].map(d => [x + d*(1.22*r + w/2 + gap), y - r*0.55]),
    [x, y + 1.15*r + gap + h/2], [x, H*0.06 + h/2],
    [m + w/2, H*0.06+h/2], [W-m-w/2, H*0.06+h/2],
  ]
  if (offset) options.unshift([x+offset[0], y+offset[1]])
  const protectedFaces = r ? [...faces,faceRect(at,r)] : faces
  let best, cost = Infinity
  for (const [i,[cx,cy]] of options.entries()) {
    const b = rect(clamp(cx-w/2,m,W-m-w),clamp(cy-h/2,Math.max(m,H*0.045),H*0.88-h),w,h)
    const covered = protectedFaces.reduce((a,f) => a+overlap(b,f,8*s),0)
    const stacked = cards.reduce((a,f) => a+overlap(b,f,14*s),0)
    const score = i + 10000*(covered*3+stacked)/(w*h)
    if (score < cost) { best = b; cost = score }
    if (!covered && !stacked) break
  }
  cards.push(best)
  return best
}

function fit(ctx, text, max) {
  const chars = Array.from(String(text ?? '').trim())
  if (ctx.measureText(chars.join('')).width <= max) return chars.join('')
  let lo = 0, hi = chars.length
  while (lo < hi) {
    const mid = Math.ceil((lo+hi)/2)
    if (ctx.measureText(chars.slice(0,mid).join('')+'…').width <= max) lo = mid
    else hi = mid-1
  }
  return chars.slice(0,lo).join('').trimEnd()+'…'
}
const font = (size, weight = 700) => weight+' '+size+'px Montserrat, Arial, sans-serif'
function box(ctx, x,y,w,h,r,fill) {
  ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fillStyle = fill; ctx.fill()
}

export function drawLabel(ctx, layout, { at, r = 0, title, sub, badge, accent = '#60f3cc', offset, age = 1, mode = 'tag' }) {
  const { W,H,s } = layout
  if (!at?.every(Number.isFinite) || at[0] < 0 || at[0] > W || at[1] < 0 || at[1] > H) return
  ctx.save()
  try {
    const max = Math.min(W*0.78, 790*s), pad = 25*s, line = 7*s
    const main = mode === 'value' ? 53 : 41
    const h = ((sub ? 117 : 79) + main-41)*s
    ctx.font = font(22*s)
    const pill = badge ? fit(ctx,badge,max*0.27) : ''
    const bw = pill ? ctx.measureText(pill).width + 28*s : 0
    const reserve = bw ? bw + 18*s : 0
    const space = max-2*pad-line
    ctx.font = font(main*s)
    const text = fit(ctx,title,space-reserve)
    const tw = ctx.measureText(text).width + reserve
    ctx.font = font(28*s,600)
    const detail = sub ? fit(ctx,sub,space) : ''
    const w = Math.min(max,Math.max(90*s,tw,ctx.measureText(detail).width)+2*pad+line)
    const b = placeLabel(layout,at,r,w,h,offset)
    const { x,y } = b
    const [ax,ay] = at
    const ex = clamp(ax,x,x+w), ey = clamp(ay,y,y+h)
    const len = Math.hypot(ax-ex,ay-ey)
    ctx.lineCap = 'round'
    if (mode !== 'value' && len > r*1.09 + 4*s) {
      const t = Math.max(0,1-r*1.09/len)
      const tx = ex+(ax-ex)*t, ty = ey+(ay-ey)*t
      ctx.beginPath(); ctx.moveTo(ex,ey); ctx.lineTo(tx,ty)
      ctx.strokeStyle = '#0a1025cc'; ctx.lineWidth = 8*s; ctx.stroke()
      ctx.strokeStyle = accent; ctx.lineWidth = 4*s; ctx.stroke()
      ctx.beginPath(); ctx.arc(tx,ty,(r ? 6 : 9)*s,0,Math.PI*2)
      ctx.fillStyle = accent; ctx.fill(); ctx.lineWidth = 2.5*s; ctx.strokeStyle = '#112037'; ctx.stroke()
    }
    // Quiet entrance. Keep the measured bounds fixed, including on the very first frame.
    const k = 1 - 0.045*Math.pow(1-clamp(age/0.16,0,1),3)
    ctx.translate(x+w/2,y+h/2); ctx.scale(k,k); ctx.translate(-w/2,-h/2)
    ctx.shadowColor = '#03091e80'; ctx.shadowBlur = 18*s; ctx.shadowOffsetY = 7*s
    const g = ctx.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'rgba(29,40,64,0.97)'); g.addColorStop(1,'rgba(10,17,34,0.97)')
    box(ctx,0,0,w,h,22*s,g)
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = ctx.shadowOffsetY = 0
    ctx.strokeStyle = '#ffffff54'; ctx.lineWidth = 2*s; ctx.stroke()
    box(ctx,14*s,18*s,line,h-36*s,line/2,accent)
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
    const baseline = (h-(detail ? 36*s : 0))/2
    ctx.font = font(main*s); ctx.fillStyle = '#ffffff'; ctx.fillText(text,pad+line,baseline)
    if (detail) {
      ctx.font = font(28*s,600); ctx.fillStyle = '#c5d5ed'; ctx.fillText(detail,pad+line,h-31*s)
    }
    if (pill) {
      box(ctx,w-pad-bw,baseline-18*s,bw,36*s,12*s,accent)
      ctx.font = font(22*s); ctx.textAlign = 'center'
      const rgb = /^#([a-f0-9]{6})$/i.exec(accent)?.[1]?.match(/../g)?.map(n => parseInt(n,16))
      ctx.fillStyle = rgb && rgb[0]*0.299+rgb[1]*0.587+rgb[2]*0.114 < 142 ? '#fff' : '#071224'
      ctx.fillText(pill,w-pad-bw/2,baseline)
    }
    return b
  } finally { ctx.restore() }
}

// renderShot restores the authoring lens before overlays run. Preserve the actual rendered lens.
const lenses = new WeakMap()
export function rememberLens(camera) {
  const view = lenses.get(camera) ?? new camera.constructor()
  view.position.copy(camera.position)
  view.quaternion.copy(camera.quaternion)
  view.scale.copy(camera.scale)
  view.fov = camera.fov
  view.aspect = camera.aspect
  view.near = camera.near
  view.far = camera.far
  view.projectionMatrix.copy(camera.projectionMatrix)
  view.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
  view.updateMatrixWorld(true)
  lenses.set(camera,view)
}
export function overlayCamera(camera) { return lenses.get(camera) ?? camera }
