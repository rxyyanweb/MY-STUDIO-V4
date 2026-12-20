import { newLayout, placeLabel } from '../lib/blocky/labels.js'

export default {
  kind: 'screen',
  draw(ctx, { W, H, te = 1, at, r = 60, text = '...', color = '#ffffff', ink = '#101a32', layout }) {
    if (!at) return
    const s = Math.min(W,H)/1080, k = 1 - 0.065*Math.pow(1-Math.min(1,Math.max(0,te)/0.16),3)
    const maxW = 665*s, words = String(text).trim().split(/\s+/)
    let lines, size = 48
    ctx.save()
    do {
      ctx.font = '700 '+(size*s)+'px Montserrat, Arial, sans-serif'
      lines = ['']
      for (const w of words) {
        const i = lines.length-1, next = lines[i] ? lines[i]+' '+w : w
        if (lines[i] && ctx.measureText(next).width > maxW) lines.push(w)
        else lines[i] = next
      }
      if (lines.length*size*1.25*s < H*0.36 || size <= 28) break
      size -= 4
    } while (true)
    const lh = Math.min(size*1.25*s, H*0.48/lines.length)
    if (lh < size*s) ctx.font = '700 '+(lh*0.8)+'px Montserrat, Arial, sans-serif'
    const bw = Math.min(maxW,Math.max(90*s,...lines.map(l => ctx.measureText(l).width)))+80*s, bh = lines.length*lh+56*s
    const b = placeLabel(layout ?? newLayout(W,H),at,r,bw,bh)
    const cx = b.x+bw/2, cy = b.y+bh/2
    ctx.translate(cx, cy); ctx.scale(k, k)
    const rad = 28 * s, x0 = -bw / 2, y0 = -bh / 2, dx = at[0] - cx, dy = at[1] - cy, dl = Math.hypot(dx, dy) || 1, tipK = Math.max(0, dl - r * 0.9) / dl
    ctx.beginPath(); ctx.roundRect(x0, y0, bw, bh, rad)
    const below = dy > bh / 2, above = dy < -bh / 2, bx0 = Math.max(x0 + rad, Math.min(-x0 - rad, dx * 0.4)), by0 = Math.max(y0 + rad, Math.min(-y0 - rad, dy * 0.4))
    if (below) { ctx.moveTo(bx0 - 30 * s, y0 + bh - 2); ctx.lineTo(dx * tipK, dy * tipK); ctx.lineTo(bx0 + 30 * s, y0 + bh - 2) }
    else if (above) { ctx.moveTo(bx0 - 30 * s, y0 + 2); ctx.lineTo(dx * tipK, dy * tipK); ctx.lineTo(bx0 + 30 * s, y0 + 2) }
    else { const ex = dx > 0 ? -x0 - 2 : x0 + 2; ctx.moveTo(ex, by0 - 26 * s); ctx.lineTo(dx * tipK, dy * tipK); ctx.lineTo(ex, by0 + 26 * s) }
    ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 6 * s; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fill()
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    lines.forEach((l, i) => ctx.fillText(l, 0, y0 + 28 * s + lh * (i + 0.5), maxW))
    ctx.restore()
  },
}
