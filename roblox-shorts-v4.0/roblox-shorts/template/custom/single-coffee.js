// single-coffee (v4.0): warm cafe cup with kraft sleeve, sip lid, and rising steam wisps for Grandma.
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const cupMat = new T.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 })
    const sleeveMat = new T.MeshStandardMaterial({ color: '#92400e', roughness: 0.75 })
    const lidMat = new T.MeshStandardMaterial({ color: '#18181b', roughness: 0.35 })

    const cup = new T.Mesh(new T.CylinderGeometry(0.24, 0.17, 0.74, 18), cupMat)
    cup.position.set(0, 0.37, 0)
    const sleeve = new T.Mesh(new T.CylinderGeometry(0.225, 0.2, 0.34, 18), sleeveMat)
    sleeve.position.set(0, 0.36, 0)
    const lid = new T.Mesh(new T.CylinderGeometry(0.255, 0.25, 0.1, 18), lidMat)
    lid.position.set(0, 0.78, 0)
    g.add(cup, sleeve, lid)

    const puffs = []
    for (let i = 0; i < 3; i++) {
      const mat = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 })
      const puff = new T.Mesh(new T.SphereGeometry(0.07, 8, 8), mat)
      puff.userData = { phase: i / 3 }
      g.add(puff)
      puffs.push(puff)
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
      p.position.set(Math.sin(t * 3 + idx) * 0.05, 0.9 + u * 0.55, Math.cos(t * 2.5 + idx) * 0.04)
      p.scale.setScalar(0.6 + u * 0.95)
      p.material.opacity = Math.sin(u * Math.PI) * 0.5
    })
  },
}
