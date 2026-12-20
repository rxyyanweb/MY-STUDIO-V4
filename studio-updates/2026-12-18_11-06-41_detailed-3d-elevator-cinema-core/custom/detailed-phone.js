// detailed-phone (v4.1): High-detail 3D smartphone with crisp OLED CanvasTexture display,
// Dynamic Island, live notification badges, brushed metallic frame & triple-lens camera module.
// story.json: "has": [{ "custom": "detailed-phone", "hold": "up", "color": "#181c26", "glow": "#2a8cff", "title": "Incoming Alert", "preview": "Check the hallway..." }]
export default {
  kind: 'thing',
  build({ T, color = '#181c26', glow = '#2b7fff', title = 'Messages', preview = '1 new message', time = '9:41', brandLogo = false }) {
    const g = new T.Group()
    const bodyMat = new T.MeshStandardMaterial({ color, metalness: 0.78, roughness: 0.24 })
    const rimMat = new T.MeshStandardMaterial({ color: '#b8c2d4', metalness: 0.9, roughness: 0.18 })
    const darkMat = new T.MeshStandardMaterial({ color: '#090b10', roughness: 0.2, metalness: 0.45 })
    const lensMat = new T.MeshPhysicalMaterial({
      color: '#162c49',
      emissive: '#0c1e36',
      emissiveIntensity: 0.45,
      metalness: 0.92,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    })

    // High-resolution procedural OLED CanvasTexture screen
    const cv = document.createElement('canvas')
    cv.width = 512
    cv.height = 1024
    const ctx = cv.getContext('2d')

    const grad = ctx.createLinearGradient(0, 0, 512, 1024)
    grad.addColorStop(0, '#0c1424')
    grad.addColorStop(0.55, '#13223b')
    grad.addColorStop(1, '#0a101c')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 512, 1024)

    // Subtle accent radial glow
    const rad = ctx.createRadialGradient(256, 360, 20, 256, 360, 320)
    rad.addColorStop(0, glow)
    rad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.globalAlpha = 0.28
    ctx.fillStyle = rad
    ctx.fillRect(0, 0, 512, 1024)
    ctx.globalAlpha = 1

    // Status bar & Dynamic Island
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 28px Arial, sans-serif'
    ctx.fillText(String(time), 42, 62)
    ctx.fillStyle = '#050608'
    ctx.beginPath()
    ctx.roundRect(172, 34, 168, 42, 21)
    ctx.fill()

    // Battery & signal bars
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(390 + i * 10, 56 - i * 4, 6, 10 + i * 4)
    }
    ctx.fillStyle = '#39d98a'
    ctx.fillRect(438, 42, 34, 20)

    // Header pill & alert card
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    ctx.beginPath()
    ctx.roundRect(36, 118, 440, 74, 20)
    ctx.fill()
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(82, 155, 22, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 28px Arial, sans-serif'
    ctx.fillText(String(title).slice(0, 18), 120, 164)

    // Crisp incoming bubble
    ctx.fillStyle = '#1f2d45'
    ctx.beginPath()
    ctx.roundRect(36, 232, 376, 128, 28)
    ctx.fill()
    ctx.fillStyle = '#f8fafc'
    ctx.font = '600 26px Arial, sans-serif'
    ctx.fillText(String(preview).slice(0, 24), 62, 288)
    ctx.fillStyle = '#94a3b8'
    ctx.font = '500 20px Arial, sans-serif'
    ctx.fillText('Just now', 62, 330)

    // Reply bubble
    ctx.fillStyle = '#1f8b4c'
    ctx.beginPath()
    ctx.roundRect(148, 396, 328, 98, 26)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 24px Arial, sans-serif'
    ctx.fillText('WAIT WHAT?!', 180, 454)

    // Bottom home indicator
    ctx.fillStyle = 'rgba(255,255,255,0.75)'
    ctx.beginPath()
    ctx.roundRect(176, 974, 160, 10, 5)
    ctx.fill()

    const screenTex = new T.CanvasTexture(cv)
    screenTex.colorSpace = T.SRGBColorSpace
    screenTex.anisotropy = 8

    const screenMat = new T.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.72,
      roughness: 0.14,
      metalness: 0.08,
    })

    // Chassis + outer titanium chamfer rim
    const chassis = new T.Mesh(new T.BoxGeometry(0.7, 1.38, 0.08), bodyMat)
    chassis.position.y = 0.69
    const rim = new T.Mesh(new T.BoxGeometry(0.73, 1.41, 0.052), rimMat)
    rim.position.y = 0.69

    // Side volume & power buttons
    for (const [bx, by, bh] of [[-0.365, 0.96, 0.14], [-0.365, 0.78, 0.14], [0.365, 0.88, 0.2]]) {
      const btn = new T.Mesh(new T.BoxGeometry(0.02, bh, 0.025), rimMat)
      btn.position.set(bx, by, 0)
      g.add(btn)
    }

    // Glowing OLED display (+z)
    const screen = new T.Mesh(new T.PlaneGeometry(0.62, 1.28), screenMat)
    screen.position.set(0, 0.69, 0.043)

    // Pulsing notification indicator dot
    const pulseDot = new T.Mesh(
      new T.CircleGeometry(0.026, 16),
      new T.MeshBasicMaterial({ color: '#39ff6b' })
    )
    pulseDot.position.set(0.22, 1.12, 0.046)

    // Back triple-lens camera island (-z)
    const camBump = new T.Mesh(new T.BoxGeometry(0.3, 0.32, 0.032), darkMat)
    camBump.position.set(-0.15, 1.14, -0.046)
    g.add(chassis, rim, screen, pulseDot, camBump)

    for (const [lx, ly] of [[-0.22, 1.21], [-0.22, 1.07], [-0.08, 1.14]]) {
      const ring = new T.Mesh(new T.CylinderGeometry(0.054, 0.054, 0.018, 16), rimMat)
      ring.rotation.x = Math.PI / 2
      ring.position.set(lx, ly, -0.058)
      const lens = new T.Mesh(new T.CylinderGeometry(0.044, 0.044, 0.024, 16), lensMat)
      lens.rotation.x = Math.PI / 2
      lens.position.set(lx, ly, -0.064)
      g.add(ring, lens)
    }

    const flash = new T.Mesh(
      new T.CylinderGeometry(0.026, 0.026, 0.02, 12),
      new T.MeshBasicMaterial({ color: '#fff3c4' })
    )
    flash.rotation.x = Math.PI / 2
    flash.position.set(-0.08, 1.23, -0.061)
    g.add(flash)

    if (brandLogo) {
      const emblemRing = new T.Mesh(
        new T.CylinderGeometry(0.145, 0.145, 0.008, 28),
        new T.MeshStandardMaterial({ color: '#111520', metalness: 0.72, roughness: 0.25 })
      )
      emblemRing.rotation.x = Math.PI / 2
      emblemRing.position.set(0, 0.58, -0.043)
      const emblemMat = new T.MeshStandardMaterial({
        color: '#ffffff',
        map: globalThis.FK_BRAND?.logo ?? null,
        emissive: '#3a0b12',
        emissiveMap: globalThis.FK_BRAND?.logo ?? null,
        emissiveIntensity: 0.18,
        transparent: true,
        alphaTest: 0.06,
        roughness: 0.3,
        metalness: 0.1,
      })
      if (!emblemMat.map && typeof window !== 'undefined') {
        const iv = setInterval(() => {
          if (globalThis.FK_BRAND?.logo) {
            emblemMat.map = globalThis.FK_BRAND.logo
            emblemMat.emissiveMap = globalThis.FK_BRAND.logo
            emblemMat.needsUpdate = true
            clearInterval(iv)
          }
        }, 200)
        setTimeout(() => clearInterval(iv), 8000)
      }
      const emblemDisc = new T.Mesh(new T.CircleGeometry(0.132, 28), emblemMat)
      emblemDisc.rotation.y = Math.PI
      emblemDisc.position.set(0, 0.58, -0.0485)
      emblemDisc.userData.brandLogoProp = true
      g.add(emblemRing, emblemDisc)
    }

    g.userData.screen = screen
    g.userData.pulseDot = pulseDot
    g.traverse((o) => { if (o.isMesh) { o.userData.tex = 'none'; o.castShadow = true; o.receiveShadow = true } })
    return g
  },
  update(root, { t }) {
    if (!root) return
    const scr = root.userData.screen
    if (scr?.material?.emissiveIntensity != null) {
      scr.material.emissiveIntensity = 0.68 + 0.14 * Math.sin(t * 4.2)
    }
    const dot = root.userData.pulseDot
    if (dot) {
      const s = 0.85 + 0.3 * Math.abs(Math.sin(t * 5.0))
      dot.scale.set(s, s, 1)
    }
  },
}
