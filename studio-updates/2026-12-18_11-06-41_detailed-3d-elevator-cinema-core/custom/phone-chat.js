// phone-chat (v4.0): high-detail smartphone chat screen overlay (brand-safe).
// story.json: "has": [{ "custom": "phone-chat", "contact": "Mom", "messages": [{"from": "them", "text": "Where are you?!"}, {"from": "me", "text": "5 mins!"}], "theme": "dark", "time": "9:41" }]
export default {
  kind: 'screen',
  draw(ctx, { W, H, t, te = 0, contact = 'Alex', status = 'online', messages = [], theme = 'dark', wallpaper, time = '9:41', typing = false }) {
    const sc = W / 1080
    const msgs = Array.isArray(messages) && messages.length ? messages : [
      { from: 'them', text: 'Did you hear that sound?!' },
      { from: 'me', text: 'Wait... check the door!' },
    ]
    const dark = theme !== 'light'
    const pw = Math.round(W * 0.62)
    const ph = Math.round(H * 0.56)
    const px = Math.round((W - pw) / 2)
    const py = Math.round(H * 0.14)
    const rad = 46 * sc

    ctx.save()
    // Subtle spring slide-up at start, already 96% in place at te=0 so stills capture it cleanly
    const pop = Math.min(1, te / 0.18)
    const slideY = (1 - pop) * 18 * sc
    ctx.translate(0, slideY)

    // Soft ambient backdrop & phone shadow
    ctx.shadowColor = 'rgba(0,0,0,0.65)'
    ctx.shadowBlur = 42 * sc
    ctx.shadowOffsetY = 18 * sc
    ctx.fillStyle = '#181a20'
    ctx.beginPath()
    ctx.roundRect(px - 10 * sc, py - 10 * sc, pw + 20 * sc, ph + 20 * sc, rad + 8 * sc)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0

    // Metallic outer frame rim
    ctx.lineWidth = 4 * sc
    ctx.strokeStyle = '#555c6e'
    ctx.beginPath()
    ctx.roundRect(px - 10 * sc, py - 10 * sc, pw + 20 * sc, ph + 20 * sc, rad + 8 * sc)
    ctx.stroke()

    // Clip to screen
    ctx.beginPath()
    ctx.roundRect(px, py, pw, ph, rad)
    ctx.clip()

    // Wallpaper background
    const bg = ctx.createLinearGradient(px, py, px + pw, py + ph)
    if (wallpaper === 'sunset') {
      bg.addColorStop(0, '#2a1838'); bg.addColorStop(1, '#582842')
    } else if (dark) {
      bg.addColorStop(0, '#0f1624'); bg.addColorStop(0.5, '#131f2e'); bg.addColorStop(1, '#0b111c')
    } else {
      bg.addColorStop(0, '#e8eef5'); bg.addColorStop(1, '#dce5ef')
    }
    ctx.fillStyle = bg
    ctx.fillRect(px, py, pw, ph)

    // Subtle geometric wallpaper dots
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.035)'
    for (let gx = px + 26 * sc; gx < px + pw; gx += 48 * sc) {
      for (let gy = py + 120 * sc; gy < py + ph - 60 * sc; gy += 48 * sc) {
        ctx.beginPath(); ctx.arc(gx, gy, 3 * sc, 0, Math.PI * 2); ctx.fill()
      }
    }

    // Status bar & Dynamic Island
    ctx.fillStyle = dark ? '#ffffff' : '#14171f'
    ctx.font = `700 ${21 * sc}px Montserrat, Arial, sans-serif`
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    ctx.fillText(String(time), px + 34 * sc, py + 34 * sc)

    const iw = 132 * sc, ih = 32 * sc
    ctx.fillStyle = '#07080a'
    ctx.beginPath(); ctx.roundRect(px + (pw - iw) / 2, py + 18 * sc, iw, ih, ih / 2); ctx.fill()
    ctx.fillStyle = '#1d273b'
    ctx.beginPath(); ctx.arc(px + pw / 2 + iw * 0.28, py + 34 * sc, 7 * sc, 0, Math.PI * 2); ctx.fill()

    // Signal bars & battery icon
    const bx = px + pw - 78 * sc, by = py + 24 * sc
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = dark ? '#ffffff' : '#14171f'
      ctx.fillRect(bx - 36 * sc + i * 7 * sc, by + (14 - i * 3.5) * sc, 4 * sc, (6 + i * 3.5) * sc)
    }
    ctx.strokeStyle = dark ? '#ffffff' : '#14171f'; ctx.lineWidth = 2.5 * sc
    ctx.strokeRect(bx, by + 2 * sc, 36 * sc, 18 * sc)
    ctx.fillStyle = '#38d86b'
    ctx.fillRect(bx + 3 * sc, by + 5 * sc, 24 * sc, 12 * sc)
    ctx.fillStyle = dark ? '#ffffff' : '#14171f'
    ctx.fillRect(bx + 37 * sc, by + 7 * sc, 4 * sc, 8 * sc)

    // Chat header bar
    const hh = 86 * sc, hy = py + 62 * sc
    ctx.fillStyle = dark ? 'rgba(22, 30, 44, 0.96)' : 'rgba(255, 255, 255, 0.94)'
    ctx.fillRect(px, hy, pw, hh)
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
    ctx.fillRect(px, hy + hh - 2 * sc, pw, 2 * sc)

    // Avatar circle with initial
    const avR = 26 * sc, avX = px + 54 * sc, avY = hy + hh / 2
    ctx.fillStyle = '#2d8cff'
    ctx.beginPath(); ctx.arc(avX, avY, avR, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = `800 ${26 * sc}px Montserrat, Arial, sans-serif`
    ctx.textAlign = 'center'
    ctx.fillText(String(contact).slice(0, 1).toUpperCase(), avX, avY + 1 * sc)
    ctx.fillStyle = '#38d86b'
    ctx.beginPath(); ctx.arc(avX + avR * 0.72, avY + avR * 0.72, 7 * sc, 0, Math.PI * 2); ctx.fill()

    // Contact name & status
    ctx.textAlign = 'left'
    ctx.fillStyle = dark ? '#ffffff' : '#12151c'
    ctx.font = `800 ${27 * sc}px Montserrat, Arial, sans-serif`
    ctx.fillText(String(contact), avX + avR + 18 * sc, avY - 12 * sc)
    ctx.fillStyle = '#5bd98e'
    ctx.font = `600 ${19 * sc}px Montserrat, Arial, sans-serif`
    ctx.fillText(String(status), avX + avR + 18 * sc, avY + 16 * sc)

    // Message bubbles (at least 1 or 2 visible right at te=0, more reveal quickly with te)
    const baseShown = Math.min(msgs.length, Math.max(Math.min(2, msgs.length), Math.floor(te / 0.55) + 2))
    let curY = hy + hh + 24 * sc
    const maxBubbleW = pw * 0.74
    const padX = 20 * sc, padY = 14 * sc
    ctx.font = `600 ${24 * sc}px Montserrat, Arial, sans-serif`

    const wrapLines = (txt) => {
      const words = String(txt ?? '').split(/\s+/), lines = []
      let line = ''
      for (const w of words) {
        const test = line ? `${line} ${w}` : w
        if (ctx.measureText(test).width > maxBubbleW - padX * 2 && line) { lines.push(line); line = w }
        else line = test
      }
      if (line) lines.push(line)
      return lines
    }

    for (let i = 0; i < baseShown; i++) {
      const m = msgs[i]
      const isMe = m.from === 'me' || m.from === 'self' || m.from === 'right'
      const lines = wrapLines(m.text ?? '')
      const textW = Math.max(...lines.map((l) => ctx.measureText(l).width), 40 * sc)
      const bw = Math.min(maxBubbleW, textW + padX * 2)
      const bh = lines.length * 30 * sc + padY * 2
      if (curY + bh > py + ph - 88 * sc) break
      const bx0 = isMe ? px + pw - 24 * sc - bw : px + 24 * sc

      const age = Math.max(0, te - Math.max(0, i - 1) * 0.55)
      const bScale = i < 2 ? 1 : Math.min(1, 0.85 + 0.15 * Math.min(1, age / 0.14))
      ctx.save()
      ctx.translate(bx0 + (isMe ? bw : 0), curY + bh / 2)
      ctx.scale(bScale, bScale)
      ctx.translate(-(bx0 + (isMe ? bw : 0)), -(curY + bh / 2))

      ctx.fillStyle = isMe ? '#1f8b4c' : (dark ? '#232c3d' : '#ffffff')
      ctx.beginPath(); ctx.roundRect(bx0, curY, bw, bh, 22 * sc); ctx.fill()
      ctx.fillStyle = isMe ? '#ffffff' : (dark ? '#f1f5f9' : '#161a24')
      ctx.textAlign = 'left'; ctx.textBaseline = 'top'
      lines.forEach((ln, li) => ctx.fillText(ln, bx0 + padX, curY + padY + li * 30 * sc))
      ctx.restore()

      curY += bh + 16 * sc
    }

    // Optional animated typing dots
    if (typing && curY + 52 * sc < py + ph - 86 * sc) {
      const bw = 96 * sc, bh = 46 * sc, bx0 = px + 24 * sc
      ctx.fillStyle = dark ? '#232c3d' : '#ffffff'
      ctx.beginPath(); ctx.roundRect(bx0, curY, bw, bh, 22 * sc); ctx.fill()
      for (let d = 0; d < 3; d++) {
        const dy = Math.sin(t * 7 + d * 1.1) * 4 * sc
        ctx.fillStyle = '#9aa8bd'
        ctx.beginPath(); ctx.arc(bx0 + 26 * sc + d * 22 * sc, curY + bh / 2 + dy, 6 * sc, 0, Math.PI * 2); ctx.fill()
      }
    }

    // Bottom typing bar
    const barH = 68 * sc, barY = py + ph - barH - 12 * sc
    ctx.fillStyle = dark ? 'rgba(20, 27, 40, 0.96)' : 'rgba(248, 250, 252, 0.96)'
    ctx.beginPath(); ctx.roundRect(px + 18 * sc, barY, pw - 96 * sc, barH - 12 * sc, 28 * sc); ctx.fill()
    ctx.fillStyle = dark ? '#6c7a91' : '#8c96a6'
    ctx.font = `500 ${21 * sc}px Montserrat, Arial, sans-serif`
    ctx.textBaseline = 'middle'
    ctx.fillText('Message...', px + 40 * sc, barY + (barH - 12 * sc) / 2)
    // Send button circle
    ctx.fillStyle = '#25a55f'
    ctx.beginPath(); ctx.arc(px + pw - 42 * sc, barY + (barH - 12 * sc) / 2, 24 * sc, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = `800 ${22 * sc}px Arial`
    ctx.fillText('▲', px + pw - 42 * sc, barY + (barH - 12 * sc) / 2)

    ctx.restore()
  },
}
