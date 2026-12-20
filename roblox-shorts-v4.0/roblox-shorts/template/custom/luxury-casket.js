// luxury-casket (v4.0): ornate closed-casket memorial centerpiece on draped velvet bier with brass handles, cross & flickering altar candles.
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const velvetMat = new T.MeshStandardMaterial({ color: '#1b1d26', roughness: 0.85, metalness: 0.05 })
    const woodMat = new T.MeshStandardMaterial({ color: '#4a1c14', roughness: 0.28, metalness: 0.15 })
    const trimMat = new T.MeshStandardMaterial({ color: '#e5b84b', roughness: 0.22, metalness: 0.88 })
    const waxMat = new T.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.55 })

    // Draped pedestal stand
    const stand = new T.Mesh(new T.BoxGeometry(4.4, 1.35, 2.15), velvetMat)
    stand.position.set(0, 0.675, 0)
    const skirtTrim = new T.Mesh(new T.BoxGeometry(4.46, 0.09, 2.2), trimMat)
    skirtTrim.position.set(0, 1.31, 0)

    // Stepped mahogany lower & upper closed casket shell
    const lower = new T.Mesh(new T.BoxGeometry(4.1, 0.92, 1.78), woodMat)
    lower.position.set(0, 1.82, 0)
    const lid = new T.Mesh(new T.BoxGeometry(3.88, 0.38, 1.56), woodMat)
    lid.position.set(0, 2.46, 0)
    const crest = new T.Mesh(new T.BoxGeometry(3.55, 0.16, 1.24), woodMat)
    crest.position.set(0, 2.71, 0)

    // Brass handles along front & back
    for (const sx of [-1.25, 0, 1.25]) {
      for (const sz of [0.93, -0.93]) {
        const bar = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.72, 12), trimMat)
        bar.rotation.z = Math.PI / 2
        bar.position.set(sx, 1.82, sz)
        g.add(bar)
      }
    }

    // Gold cross on top lid
    const crossLong = new T.Mesh(new T.BoxGeometry(1.15, 0.08, 0.14), trimMat)
    crossLong.position.set(-0.3, 2.81, 0)
    const crossShort = new T.Mesh(new T.BoxGeometry(0.14, 0.08, 0.62), trimMat)
    crossShort.position.set(-0.6, 2.81, 0)

    // Twin memorial pillar candles at the corners
    const flames = []
    for (const [cx, cz] of [[-2.45, 0.85], [2.45, 0.85]]) {
      const holder = new T.Mesh(new T.CylinderGeometry(0.18, 0.24, 1.45, 16), trimMat)
      holder.position.set(cx, 0.725, cz)
      const candle = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.55, 14), waxMat)
      candle.position.set(cx, 1.72, cz)
      const flameMat = new T.MeshBasicMaterial({ color: '#ffb703' })
      const flame = new T.Mesh(new T.ConeGeometry(0.075, 0.22, 10), flameMat)
      flame.position.set(cx, 2.1, cz)
      g.add(holder, candle, flame)
      flames.push(flame)
    }

    g.add(stand, skirtTrim, lower, lid, crest, crossLong, crossShort)
    g.traverse((o) => {
      if (o.isMesh) {
        o.userData.tex = 'none'
        o.castShadow = true
        o.receiveShadow = true
      }
    })
    g.userData.parts = { flames }
    return g
  },
  update(root, { t }) {
    const g = root.userData.g ?? root
    const flames = g.userData.parts?.flames ?? root.userData.parts?.flames
    if (!flames) return
    flames.forEach((f, i) => {
      const flick = 0.88 + 0.22 * Math.sin(t * 14 + i * 2.1) + 0.1 * Math.cos(t * 23 + i)
      f.scale.set(1, flick, 1)
    })
  },
}
