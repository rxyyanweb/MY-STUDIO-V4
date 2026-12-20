// house-keys (v4.0): shiny chrome keyring with red leather fob and two brass house keys that jingle smoothly.
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const chromeMat = new T.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.18, metalness: 0.92 })
    const brassMat = new T.MeshStandardMaterial({ color: '#eab308', roughness: 0.25, metalness: 0.85 })
    const fobMat = new T.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45 })

    const ring = new T.Mesh(new T.TorusGeometry(0.18, 0.032, 10, 24), chromeMat)
    ring.position.set(0, 0.56, 0)

    const dangler = new T.Group()
    dangler.position.set(0, 0.42, 0)

    const fob = new T.Mesh(new T.BoxGeometry(0.24, 0.36, 0.07), fobMat)
    fob.position.set(-0.14, -0.22, 0.03)
    fob.rotation.z = -0.18

    const makeKey = (x, rotZ) => {
      const kg = new T.Group()
      kg.position.set(x, -0.05, 0)
      kg.rotation.z = rotZ
      const bow = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.04, 14), brassMat)
      bow.rotation.x = Math.PI / 2
      const blade = new T.Mesh(new T.BoxGeometry(0.075, 0.42, 0.035), brassMat)
      blade.position.set(0, -0.24, 0)
      const teeth = new T.Mesh(new T.BoxGeometry(0.06, 0.18, 0.035), brassMat)
      teeth.position.set(0.05, -0.34, 0)
      kg.add(bow, blade, teeth)
      return kg
    }

    const k1 = makeKey(0.06, 0.12)
    const k2 = makeKey(0.16, 0.34)
    dangler.add(fob, k1, k2)
    g.add(ring, dangler)

    g.traverse((o) => {
      if (o.isMesh) {
        o.userData.tex = 'none'
        o.castShadow = true
      }
    })
    g.userData.parts = { dangler, k1, k2 }
    return g
  },
  update(root, { t }) {
    const g = root.userData.g ?? root
    const p = g.userData.parts ?? root.userData.parts
    if (!p) return
    p.dangler.rotation.z = Math.sin(t * 6.2) * 0.12
    p.k1.rotation.x = Math.sin(t * 7.5) * 0.15
    p.k2.rotation.x = Math.cos(t * 8.1) * 0.18
  },
}
