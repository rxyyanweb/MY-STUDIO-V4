// health-aura (v4.0): game-style Health Bar, Power Level badge, and animated Aura Meter overlay.
// story.json: "has": [{ "custom": "health-aura", "hp": 85, "maxHp": 100, "power": "9,500", "aura": 92, "name": "HERO" }]
export default {
  kind: 'screen',
  draw(ctx, { W, H, t, te = 0, hp = 85, maxHp = 100, power = '1,200', aura = 78, name = 'PLAYER', side = 'left', boost = false }) {
    const sc = W / 1080
    const ratio = Math.max(0, Math.min(1, Number(hp) / Math.max(1, Number(maxHp))))
    const auraRatio = Math.max(0, Math.min(1, Number(aura) / 100))
    const cardW = 430 * sc, cardH = 148 * sc
    const x = side === 'right' ? W - cardW - 44 * sc : 44 * sc
    const y = 78 * sc

    ctx.save()
    // Subtle pop at entry while always clearly visible at te=0
    const pulse = boost ? 1 + 0.03 * Math.sin(t * 14) : 1 + 0.01 * Math.sin(t * 4)
    ctx.translate(x + cardW / 2, y + cardH / 2)
    ctx.scale(pulse, pulse)
    ctx.translate(-(x + cardW / 2), -(y + cardH / 2))

    // HUD glass backing
    ctx.shadowColor = 'rgba(0,0,0,0.5)'
    ctx.shadowBlur = 18 * sc
    ctx.fillStyle = 'rgba(14, 18, 28, 0.84)'
    ctx.beginPath(); ctx.roundRect(x, y, cardW, cardH, 22 * sc); ctx.fill()
    ctx.shadowBlur = 0
    ctx.lineWidth = 3 * sc
    ctx.strokeStyle = boost ? '#3cf2ff' : 'rgba(255,255,255,0.22)'
    ctx.stroke()

    // Name + Power badge row
    ctx.fillStyle = '#ffffff'
    ctx.font = `900 ${24 * sc}px Montserrat, Arial, sans-serif`
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
    ctx.fillText(String(name).toUpperCase(), x + 20 * sc, y + 32 * sc)

    const pwrText = `⚡ PWR ${power}`
    ctx.font = `800 ${20 * sc}px Montserrat, Arial, sans-serif`
    const pwW = ctx.measureText(pwrText).width + 24 * sc
    ctx.fillStyle = '#ffd93d'
    ctx.beginPath(); ctx.roundRect(x + cardW - pwW - 18 * sc, y + 15 * sc, pwW, 34 * sc, 17 * sc); ctx.fill()
    ctx.fillStyle = '#14171f'; ctx.textAlign = 'center'
    ctx.fillText(pwrText, x + cardW - pwW / 2 - 18 * sc, y + 33 * sc)

    // HP Bar
    const barX = x + 20 * sc, barY = y + 60 * sc, barW = cardW - 40 * sc, barH = 30 * sc
    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, 12 * sc); ctx.fill()
    const hpGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY)
    if (ratio > 0.5) { hpGrad.addColorStop(0, '#22d86e'); hpGrad.addColorStop(1, '#7cf25c') }
    else if (ratio > 0.25) { hpGrad.addColorStop(0, '#f59e0b'); hpGrad.addColorStop(1, '#ffd93d') }
    else { hpGrad.addColorStop(0, '#dc2626'); hpGrad.addColorStop(1, '#ff5252') }
    if (ratio > 0) {
      ctx.fillStyle = hpGrad
      ctx.beginPath(); ctx.roundRect(barX + 2 * sc, barY + 2 * sc, Math.max(12 * sc, (barW - 4 * sc) * ratio), barH - 4 * sc, 10 * sc); ctx.fill()
    }
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.font = `800 ${17 * sc}px Montserrat, Arial, sans-serif`
    ctx.fillText(`HP ${hp}/${maxHp}`, barX + 12 * sc, barY + barH / 2 + 1 * sc)

    // Aura Meter Bar
    const ay = barY + 42 * sc, ah = 24 * sc
    ctx.fillStyle = 'rgba(60, 242, 255, 0.14)'
    ctx.beginPath(); ctx.roundRect(barX, ay, barW, ah, 10 * sc); ctx.fill()
    const auraGrad = ctx.createLinearGradient(barX, ay, barX + barW, ay)
    auraGrad.addColorStop(0, '#2b7fff'); auraGrad.addColorStop(1, '#3cf2ff')
    ctx.fillStyle = auraGrad
    const animAura = Math.max(0.08, Math.min(1, auraRatio + 0.04 * Math.sin(t * 8 + te * 3)))
    ctx.beginPath(); ctx.roundRect(barX + 2 * sc, ay + 2 * sc, (barW - 4 * sc) * animAura, ah - 4 * sc, 8 * sc); ctx.fill()
    ctx.fillStyle = '#e8fbff'; ctx.textAlign = 'left'; ctx.font = `800 ${15 * sc}px Montserrat, Arial, sans-serif`
    ctx.fillText(`⚡ AURA ${Math.round(aura)}%`, barX + 12 * sc, ay + ah / 2 + 1 * sc)

    ctx.restore()
  },
}
