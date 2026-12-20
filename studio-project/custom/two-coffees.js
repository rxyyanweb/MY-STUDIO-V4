// two-coffees (v4.0): twin cafe carrier tray with two detailed hot coffee cups, sleeves, sip lids & animated rising steam.
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const trayMat = new T.MeshStandardMaterial({ color: '#9c7b56', roughness: 0.82 })
    const cupMat = new T.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 })
    const sleeveMat = new T.MeshStandardMaterial({ color: '#78350f', roughness: 0.75 })
    const lidMat = new T.MeshStandardMaterial({ color: '#18181b', roughness: 0.35 })

    const tray = new T.Mesh(new T.BoxGeometry(1.12, 0.18, 0.62), trayMat)
    tray.position.set(0, 0.09, 0)
    g.add(tray)

    const puffs = []
    for (const cx of [-0.28, 0.28]) {
      const cup = new T.Mesh(new T.CylinderGeometry(0.22, 0.16, 0.68, 18), cupMat)
      cup.position.set(cx, 0.44, 0)
      const sleeve = new T.Mesh(new T.CylinderGeometry(0.205, 0.185, 0.3, 18), sleeveMat)
      sleeve.position.set(cx, 0.42, 0)
      const lid = new T.Mesh(new T.CylinderGeometry(0.235, 0.23, 0.09, 18), lidMat)
      lid.position.set(cx, 0.81, 0)
      const rim = new T.Mesh(new T.TorusGeometry(0.18, 0.025, 8, 18), lidMat)
      rim.rotation.x = Math.PI / 2
      rim.position.set(cx, 0.85, 0)
      g.add(cup, sleeve, lid, rim)

      for (let i = 0; i < 3; i++) {
        const mat = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 })
        const puff = new T.Mesh(new T.SphereGeometry(0.065, 8, 8), mat)
        puff.userData = { cx, phase: i / 3 + (cx > 0 ? 0.35 : 0) }
        g.add(puff)
        puffs.push(puff)
      }
    }

    g.traverse((o) => {
      if (o.isMesh && !o.material?.transparent) {
        o.userData.tex = 'none'
        o.castShadow = true
      }
    })
    g.userData.parts = { puffs }
    return g
  },
  update(root, { t }) {
    const g = root.userData.g ?? root
    const puffs = g.userData.parts?.puffs ?? root.userData.parts?.puffs
    if (!puffs) return
    puffs.forEach((p, idx) => {
      const u = (t * 0.75 + p.userData.phase) % 1
      p.position.set(
        p.userData.cx + Math.sin(t * 3 + idx) * 0.05,
        0.92 + u * 0.58,
        Math.cos(t * 2.4 + idx) * 0.04,
      )
      p.scale.setScalar(0.6 + u * 0.95)
      p.material.opacity = Math.sin(u * Math.PI) * 0.5
    })
  },
}
