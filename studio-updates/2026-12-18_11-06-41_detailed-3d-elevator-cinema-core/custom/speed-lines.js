// speed-lines (v4.0): anime-style radial speed lines + optional impact flash overlay.
// story.json: "has": [{ "custom": "speed-lines", "color": "#ffffff", "flash": true }]
export default {
  kind: 'screen',
  draw(ctx, { W, H, t, te = 0, color = '#ffffff', accent = '#62e8ff', flash = false, density = 42 }) {
    const sc = W / 1080
    const cx = W / 2, cy = H * 0.44
    const maxR = Math.hypot(W, H) * 0.72
    const innerBase = W * 0.28

    ctx.save()
    // Subtle dark edge vignette for contrast
    const vg = ctx.createRadialGradient(cx, cy, innerBase * 0.9, cx, cy, maxR)
    vg.addColorStop(0, 'rgba(0,0,0,0)')
    vg.addColorStop(1, 'rgba(0,0,0,0.28)')
    ctx.fillStyle = vg
    ctx.fillRect(0, 0, W, H)

    // Radial speed spikes around the perimeter (center stays 100% clear so faces shine)
    const count = Math.max(16, Math.min(72, Number(density) || 42))
    const spinStep = Math.floor(t * 18) * 0.27
    for (let i = 0; i < count; i++) {
      const seed = Math.sin(i * 127.1 + Math.floor(t * 20) * 31.7) * 43758.5453
      const frac = seed - Math.floor(seed)
      const ang = (i / count) * Math.PI * 2 + spinStep + (frac - 0.5) * 0.08
      const spread = (0.012 + frac * 0.022)
      const r0 = innerBase * (0.88 + frac * 0.42)
      const r1 = maxR

      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(ang - spread) * r1, cy + Math.sin(ang - spread) * r1)
      ctx.lineTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0)
      ctx.lineTo(cx + Math.cos(ang + spread) * r1, cy + Math.sin(ang + spread) * r1)
      ctx.closePath()
      ctx.globalAlpha = 0.35 + frac * 0.5
      ctx.fillStyle = i % 4 === 0 ? accent : color
      ctx.fill()
    }

    // Impact flash: bright pop right at start (0.25 at te=0, peaking cleanly without hiding frame)
    if (flash && te < 0.28) {
      const alpha = Math.max(0, 0.38 * (1 - te / 0.28))
      ctx.globalAlpha = alpha
      ctx.fillStyle = '#e8fbff'
      ctx.fillRect(0, 0, W, H)
    }
    ctx.restore()
  },
}
