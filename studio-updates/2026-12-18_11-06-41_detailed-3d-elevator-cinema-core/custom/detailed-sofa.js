// detailed-sofa (v4.0): multi-part plush 3-seater sofa with wood base, seat/back cushions, armrests & throw pillows.
// story.json: "has": [{ "custom": "detailed-sofa", "color": "#3d5a80", "pillow": "#f2b233" }]
export default {
  kind: 'thing',
  build({ T, color = '#3d5a80', pillow = '#f2b233' }) {
    const g = new T.Group()
    const fabM = new T.MeshStandardMaterial({ color, roughness: 0.85 })
    const seamM = new T.MeshStandardMaterial({ color: '#2b3e58', roughness: 0.88 })
    const woodM = new T.MeshStandardMaterial({ color: '#6b4628', roughness: 0.6 })
    const pilM = new T.MeshStandardMaterial({ color: pillow, roughness: 0.8 })

    // 4 tapered wooden legs + lower plinth
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.13, 0.08, 0.46, 10), woodM)
        leg.position.set(sx * 2.95, 0.23, sz * 1.1)
        g.add(leg)
      }
    }
    const plinth = new T.Mesh(new T.BoxGeometry(6.4, 0.16, 2.65), woodM)
    plinth.position.y = 0.52
    const deck = new T.Mesh(new T.BoxGeometry(6.2, 0.52, 2.55), seamM)
    deck.position.y = 0.86
    g.add(plinth, deck)

    // 3 plush seat cushions + 3 sculpted back cushions
    for (let i = 0; i < 3; i++) {
      const cx = (i - 1) * 1.82
      const seat = new T.Mesh(new T.BoxGeometry(1.74, 0.42, 2.15), fabM)
      seat.position.set(cx, 1.32, 0.2)
      const back = new T.Mesh(new T.BoxGeometry(1.72, 1.35, 0.52), fabM)
      back.position.set(cx, 2.02, -0.82)
      back.rotation.x = -0.1
      g.add(seat, back)
    }

    // Back shell & wide padded armrests
    const rear = new T.Mesh(new T.BoxGeometry(6.4, 1.75, 0.34), seamM)
    rear.position.set(0, 1.82, -1.16)
    g.add(rear)
    for (const sx of [-1, 1]) {
      const arm = new T.Mesh(new T.BoxGeometry(0.56, 1.25, 2.65), fabM)
      arm.position.set(sx * 2.96, 1.54, 0.04)
      const armCap = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 2.65, 14), fabM)
      armCap.rotation.x = Math.PI / 2
      armCap.position.set(sx * 2.96, 2.16, 0.04)
      // Accent throw pillow
      const pil = new T.Mesh(new T.BoxGeometry(0.74, 0.74, 0.28), pilM)
      pil.position.set(sx * 2.32, 1.86, -0.25)
      pil.rotation.set(-0.22, -sx * 0.45, sx * 0.15)
      g.add(arm, armCap, pil)
    }

    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.userData.tex = 'none' } })
    return g
  },
}
