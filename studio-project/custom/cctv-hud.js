// cctv-hud (v4.0): security camera HUD with blinking REC dot, timestamp, CAM label, corner brackets & scanlines.
// story.json: "has": [{ "custom": "cctv-hud", "cam": "CAM 03 - LOBBY", "time": "03:14:07" }]
export default {
  kind: 'screen',
  draw(ctx, { W, H, t, te = 0, cam = 'CAM 01', time = '02:47:19', date = 'MALL SECURITY' }) {
    const sc = W / 1080
    ctx.save()

    // Subtle cool monochrome tint + scanlines
    ctx.fillStyle = 'rgba(12, 24, 30, 0.14)'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)'
    for (let y = 0; y < H; y += Math.round(10 * sc)) {
      ctx.fillRect(0, y, W, Math.max(1, Math.round(2 * sc)))
    }

    // Viewfinder L-corners
    const pad = 42 * sc, arm = 64 * sc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'
    ctx.lineWidth = 5 * sc
    ctx.beginPath()
    // top-left
    ctx.moveTo(pad, pad + arm); ctx.lineTo(pad, pad); ctx.lineTo(pad + arm, pad)
    // top-right
    ctx.moveTo(W - pad - arm, pad); ctx.lineTo(W - pad, pad); ctx.lineTo(W - pad, pad + arm)
    // bottom-left
    ctx.moveTo(pad, H - pad - arm); ctx.lineTo(pad, H - pad); ctx.lineTo(pad + arm, H - pad)
    // bottom-right
    ctx.moveTo(W - pad - arm, H - pad); ctx.lineTo(W - pad, H - pad); ctx.lineTo(W - pad, H - pad - arm)
    ctx.stroke()

    // Center crosshairs (light)
    const cx = W / 2, cy = H * 0.48
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'
    ctx.lineWidth = 2 * sc
    ctx.beginPath()
    ctx.moveTo(cx - 22 * sc, cy); ctx.lineTo(cx - 7 * sc, cy)
    ctx.moveTo(cx + 7 * sc, cy); ctx.lineTo(cx + 22 * sc, cy)
    ctx.moveTo(cx, cy - 22 * sc); ctx.lineTo(cx, cy - 7 * sc)
    ctx.moveTo(cx, cy + 7 * sc); ctx.lineTo(cx, cy + 22 * sc)
    ctx.stroke()

    // REC dot & label (visible at te=0, blinks cleanly on 0.5s cycle)
    const recOn = Math.floor(t * 2) % 2 === 0
    ctx.fillStyle = 'rgba(10, 14, 18, 0.6)'
    ctx.beginPath(); ctx.roundRect(pad + 18 * sc, pad + 18 * sc, 142 * sc, 48 * sc, 10 * sc); ctx.fill()
    if (recOn || te === 0) {
      ctx.fillStyle = '#ff2e3b'
      ctx.beginPath(); ctx.arc(pad + 44 * sc, pad + 42 * sc, 11 * sc, 0, Math.PI * 2); ctx.fill()
    }
    ctx.fillStyle = '#ffffff'
    ctx.font = `800 ${26 * sc}px "Courier New", monospace`
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
    ctx.fillText('REC', pad + 66 * sc, pad + 43 * sc)

    // Top-right CAM label
    ctx.font = `700 ${26 * sc}px "Courier New", monospace`
    const camTxt = String(cam).toUpperCase()
    const cw = ctx.measureText(camTxt).width + 32 * sc
    ctx.fillStyle = 'rgba(10, 14, 18, 0.6)'
    ctx.beginPath(); ctx.roundRect(W - pad - cw - 16 * sc, pad + 18 * sc, cw, 48 * sc, 10 * sc); ctx.fill()
    ctx.fillStyle = '#7ff7b8'
    ctx.textAlign = 'right'
    ctx.fillText(camTxt, W - pad - 32 * sc, pad + 43 * sc)

    // Bottom timestamp (keeps above bottom safe edge & captions)
    const m = /^(\d{2}):(\d{2}):(\d{2})$/.exec(String(time))
    let clockTxt = String(time)
    if (m) {
      const baseSec = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Math.floor(te)
      const hh = String(Math.floor(baseSec / 3600) % 24).padStart(2, '0')
      const mm = String(Math.floor((baseSec % 3600) / 60)).padStart(2, '0')
      const ss = String(baseSec % 60).padStart(2, '0')
      clockTxt = `${hh}:${mm}:${ss}`
    }
    ctx.textAlign = 'left'
    ctx.fillStyle = 'rgba(10, 14, 18, 0.58)'
    ctx.beginPath(); ctx.roundRect(pad + 18 * sc, H - pad - 68 * sc, 410 * sc, 46 * sc, 8 * sc); ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = `700 ${23 * sc}px "Courier New", monospace`
    ctx.fillText(`${String(date).toUpperCase()}  ${clockTxt}`, pad + 32 * sc, H - pad - 44 * sc)

    ctx.restore()
  },
}
