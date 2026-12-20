// detailed-chair (v4.0): multi-part detailed ergonomic swivel/gaming chair (5-star base, casters, bolsters, armrests, pillow).
// story.json: "has": [{ "custom": "detailed-chair", "color": "#d8322c", "trim": "#1d212b" }]
export default {
  kind: 'thing',
  build({ T, color = '#d8322c', trim = '#1b1f29' }) {
    const g = new T.Group()
    const mainM = new T.MeshStandardMaterial({ color, roughness: 0.52 })
    const trimM = new T.MeshStandardMaterial({ color: trim, roughness: 0.58 })
    const metalM = new T.MeshStandardMaterial({ color: '#b4bcc8', metalness: 0.82, roughness: 0.25 })
    const wheelM = new T.MeshStandardMaterial({ color: '#14161c', roughness: 0.6 })

    // 5-star caster base
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      const leg = new T.Mesh(new T.BoxGeometry(0.18, 0.14, 1.15), metalM)
      leg.position.set(Math.sin(a) * 0.52, 0.24, Math.cos(a) * 0.52)
      leg.rotation.y = a
      const wheel = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.12, 12), wheelM)
      wheel.rotation.z = Math.PI / 2
      wheel.position.set(Math.sin(a) * 0.96, 0.12, Math.cos(a) * 0.96)
      g.add(leg, wheel)
    }

    // Center lift piston
    const post = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, 0.95, 16), metalM)
    post.position.y = 0.72
    g.add(post)

    // Contoured seat + side bolsters
    const seatBase = new T.Mesh(new T.BoxGeometry(1.7, 0.24, 1.65), trimM)
    seatBase.position.set(0, 1.24, 0.05)
    const seatPad = new T.Mesh(new T.BoxGeometry(1.22, 0.18, 1.48), mainM)
    seatPad.position.set(0, 1.38, 0.08)
    g.add(seatBase, seatPad)
    for (const sx of [-1, 1]) {
      const bol = new T.Mesh(new T.BoxGeometry(0.28, 0.26, 1.46), mainM)
      bol.position.set(sx * 0.74, 1.4, 0.06)
      bol.rotation.z = -sx * 0.18
      // T-armrest
      const armPost = new T.Mesh(new T.BoxGeometry(0.12, 0.7, 0.18), metalM)
      armPost.position.set(sx * 0.94, 1.6, 0.02)
      const armPad = new T.Mesh(new T.BoxGeometry(0.24, 0.12, 1.05), trimM)
      armPad.position.set(sx * 0.94, 1.98, 0.12)
      g.add(bol, armPost, armPad)
    }

    // Racing high backrest + lumbar & head pillows
    const backFrame = new T.Mesh(new T.BoxGeometry(1.68, 2.35, 0.24), trimM)
    backFrame.position.set(0, 2.45, -0.72)
    backFrame.rotation.x = -0.08
    const backInlay = new T.Mesh(new T.BoxGeometry(1.1, 2.05, 0.14), mainM)
    backInlay.position.set(0, 2.48, -0.6)
    backInlay.rotation.x = -0.08
    const lumbar = new T.Mesh(new T.BoxGeometry(0.95, 0.42, 0.22), mainM)
    lumbar.position.set(0, 1.82, -0.45)
    const headrest = new T.Mesh(new T.BoxGeometry(0.84, 0.46, 0.24), trimM)
    headrest.position.set(0, 3.68, -0.78)
    headrest.rotation.x = -0.06
    g.add(backFrame, backInlay, lumbar, headrest)

    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.userData.tex = 'none' } })
    return g
  },
}
