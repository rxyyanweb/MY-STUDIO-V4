// callout-label (v4.1): Crisp motion-graphics callout badge with animated elbow leader line & target ring.
// Ideal for in-video labeling, object callouts, clues, and explainer highlights (ai-video-editor style).
// story.json: "has": [{ "thing": "callout-label", "title": "HIDDEN MIC", "subtitle": "Live stream active", "accent": "#ff3b4e", "x": 0.56, "y": 0.42, "dx": -0.22, "dy": -0.14 }]
export default {
  kind: 'screen',
  draw(ctx, { W, H, t, te = 0, at, title = 'CLUE DETECTED', subtitle = '', badge = '', accent = '#f59e0b', x = 0.52, y = 0.44, dx = -0.2, dy = -0.13 }) {
    const sc = W / 1080
    // Target point: follow screen anchor `at` if available, else normalized (x, y)
    const tx = at ? at[0] : W * x
    const ty = at ? Math.max(H * 0.18, Math.min(H * 0.72, at[1])) : H * y

    const offX = dx * W
    const offY = dy * H
    const elbowX = tx + offX * 0.48
    const elbowY = ty + offY
    const endX = tx + offX
    const endY = elbowY

    // Spring pop-in (already 92%+ readable at te=0 for clean stills)
    const p = Math.min(1, 0.35 + te / 0.22)
    const ease = 1 - Math.pow(1 - p, 3)

    ctx.save()

    // Target beacon dot + pulse ring
    const pulse = 1 + 0.35 * Math.sin(t * 6)
    ctx.strokeStyle = accent
    ctx.lineWidth = 4 * sc
    ctx.globalAlpha = 0.55
    ctx.beginPath()
    ctx.arc(tx, ty, 18 * sc * pulse, 0, Math.PI * 2)
    ctx.stroke()

    ctx.globalAlpha = 1
    ctx.fillStyle = accent
    ctx.beginPath()
    ctx.arc(tx, ty, 9 * sc, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(tx, ty, 4 * sc, 0, Math.PI * 2)
    ctx.fill()

    // Elbow leader line
    ctx.strokeStyle = accent
    ctx.lineWidth = 5 * sc
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(tx, ty)
    const curElbowX = tx + (elbowX - tx) * ease
    const curElbowY = ty + (elbowY - ty) * ease
    const curEndX = tx + (endX - tx) * ease
    ctx.lineTo(curElbowX, curElbowY)
    ctx.lineTo(curEndX, curElbowY)
    ctx.stroke()

    // Measure card text
    const titleStr = String(title || '').toUpperCase()
    const subStr = String(subtitle || '')
    const badgeStr = String(badge || '').toUpperCase()

    ctx.font = `900 ${30 * sc}px "Lilita One", Montserrat, Arial, sans-serif`
    const titleW = ctx.measureText(titleStr).width
    ctx.font = `600 ${22 * sc}px Montserrat, Arial, sans-serif`
    const subW = subStr ? ctx.measureText(subStr).width : 0
    const badgeW = badgeStr ? ctx.measureText(badgeStr).width + 24 * sc : 0

    const padX = 24 * sc
    const padY = 16 * sc
    const cardW = Math.min(W * 0.62, Math.max(titleW + badgeW, subW) + padX * 2 + (badgeW ? 12 * sc : 0))
    const cardH = (subStr ? 84 : 56) * sc + padY * 0.4

    const alignLeft = offX >= 0
    let bx = alignLeft ? curEndX : curEndX - cardW
    bx = Math.max(24 * sc, Math.min(W - cardW - 24 * sc, bx))
    const by = Math.max(80 * sc, Math.min(H - cardH - 120 * sc, curElbowY - cardH / 2))

    // Card drop shadow & dark frosted surface
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)'
    ctx.shadowBlur = 24 * sc
    ctx.shadowOffsetY = 8 * sc
    ctx.fillStyle = 'rgba(13, 17, 26, 0.92)'
    ctx.beginPath()
    ctx.roundRect(bx, by, cardW, cardH, 16 * sc)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0

    ctx.strokeStyle = accent
    ctx.lineWidth = 3 * sc
    ctx.beginPath()
    ctx.roundRect(bx, by, cardW, cardH, 16 * sc)
    ctx.stroke()

    // Title
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    const textY = subStr ? by + cardH * 0.36 : by + cardH * 0.5
    ctx.fillStyle = '#ffffff'
    ctx.font = `900 ${30 * sc}px "Lilita One", Montserrat, Arial, sans-serif`
    ctx.fillText(titleStr, bx + padX, textY)

    // Optional compact badge
    if (badgeStr) {
      ctx.fillStyle = accent
      ctx.font = `800 ${19 * sc}px Montserrat, Arial, sans-serif`
      const bw = ctx.measureText(badgeStr).width + 18 * sc
      const bh = 28 * sc
      const rx = bx + cardW - padX - bw
      ctx.beginPath()
      ctx.roundRect(rx, textY - bh / 2, bw, bh, 8 * sc)
      ctx.fill()
      ctx.fillStyle = '#0b0d12'
      ctx.textAlign = 'center'
      ctx.fillText(badgeStr, rx + bw / 2, textY + 1 * sc)
    }

    // Optional subtitle
    if (subStr) {
      ctx.textAlign = 'left'
      ctx.fillStyle = '#cbd5e1'
      ctx.font = `600 ${21 * sc}px Montserrat, Arial, sans-serif`
      ctx.fillText(subStr, bx + padX, by + cardH * 0.72)
    }

    ctx.restore()
  },
}
