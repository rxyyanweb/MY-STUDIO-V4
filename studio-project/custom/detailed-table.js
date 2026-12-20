// detailed-table (v4.0): multi-part dining/executive table with chamfered top, wood trim, ferrules & tableware centerpiece.
// story.json: "has": [{ "custom": "detailed-table", "color": "#7b4f2c", "accent": "#f4efe6", "settings": 2 }]
export default {
  kind: 'thing',
  build({ T, color = '#7b4f2c', accent = '#f6f2ea', settings = 2 }) {
    const g = new T.Group()
    const woodM = new T.MeshStandardMaterial({ color, roughness: 0.56 })
    const darkWoodM = new T.MeshStandardMaterial({ color: '#4c2f18', roughness: 0.62 })
    const brassM = new T.MeshStandardMaterial({ color: '#d4af37', metalness: 0.85, roughness: 0.25 })
    const plateM = new T.MeshStandardMaterial({ color: accent, roughness: 0.22 })
    const glassM = new T.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.55, roughness: 0.08, metalness: 0.15 })

    // 4 Tapered legs with brass ferrules
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.14, 0.09, 2.25, 10), darkWoodM)
        leg.position.set(sx * 2.15, 1.125, sz * 1.15)
        const foot = new T.Mesh(new T.CylinderGeometry(0.1, 0.095, 0.24, 10), brassM)
        foot.position.set(sx * 2.15, 0.12, sz * 1.15)
        g.add(leg, foot)
      }
    }

    // Apron & thick tabletop with inlay trim
    const apron = new T.Mesh(new T.BoxGeometry(4.4, 0.34, 2.4), darkWoodM)
    apron.position.y = 2.08
    const top = new T.Mesh(new T.BoxGeometry(5.0, 0.22, 2.9), woodM)
    top.position.y = 2.34
    const runner = new T.Mesh(new T.BoxGeometry(4.6, 0.03, 0.72), new T.MeshStandardMaterial({ color: '#c84b31', roughness: 0.75 }))
    runner.position.y = 2.46
    g.add(apron, top, runner)

    // Centerpiece vase + candle
    const tray = new T.Mesh(new T.CylinderGeometry(0.5, 0.44, 0.08, 16), brassM)
    tray.position.y = 2.49
    const vase = new T.Mesh(new T.CylinderGeometry(0.16, 0.24, 0.52, 14), plateM)
    vase.position.y = 2.77
    const plant = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), new T.MeshStandardMaterial({ color: '#398b52', roughness: 0.7 }))
    plant.position.y = 3.12
    g.add(tray, vase, plant)

    // Place settings (plates + glasses)
    const count = Math.max(1, Math.min(4, Number(settings) || 2))
    for (let i = 0; i < count; i++) {
      const px = count === 1 ? 0 : (i % 2 === 0 ? -1.45 : 1.45)
      const pz = i < 2 ? 0.85 : -0.85
      const plate = new T.Mesh(new T.CylinderGeometry(0.42, 0.36, 0.06, 18), plateM)
      plate.position.set(px, 2.48, pz)
      const cup = new T.Mesh(new T.CylinderGeometry(0.12, 0.09, 0.32, 12), glassM)
      cup.position.set(px + 0.45, 2.61, pz - 0.18)
      g.add(plate, cup)
    }

    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.userData.tex = 'none' } })
    return g
  },
}
