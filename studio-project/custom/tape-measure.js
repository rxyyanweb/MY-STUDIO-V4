// tape-measure (v4.0): detailed yellow contractor tape measure with rubber grip, lock switch, and animated extending ruler blade.
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const yellowMat = new T.MeshStandardMaterial({ color: '#f5b81d', roughness: 0.32, metalness: 0.12 })
    const gripMat = new T.MeshStandardMaterial({ color: '#1b1f26', roughness: 0.85, metalness: 0.05 })
    const metalMat = new T.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.25, metalness: 0.88 })

    // Main housing
    const body = new T.Mesh(new T.BoxGeometry(0.66, 0.62, 0.34), yellowMat)
    body.position.set(0, 0.34, 0)
    // Rubberized top/front bumper
    const gripTop = new T.Mesh(new T.BoxGeometry(0.7, 0.14, 0.36), gripMat)
    gripTop.position.set(0, 0.6, 0)
    const gripFront = new T.Mesh(new T.BoxGeometry(0.14, 0.56, 0.36), gripMat)
    gripFront.position.set(0.28, 0.34, 0)
    // Belt clip + thumb lock button
    const clip = new T.Mesh(new T.BoxGeometry(0.06, 0.42, 0.22), metalMat)
    clip.position.set(-0.36, 0.36, 0)
    const lock = new T.Mesh(new T.BoxGeometry(0.14, 0.1, 0.16), new T.MeshStandardMaterial({ color: '#e11d48', roughness: 0.35 }))
    lock.position.set(0.26, 0.66, 0)

    // Printed ruler CanvasTexture for extending blade
    const cv = document.createElement('canvas')
    cv.width = 512; cv.height = 128
    const c = cv.getContext('2d')
    c.fillStyle = '#fde047'
    c.fillRect(0, 0, 512, 128)
    c.fillStyle = '#111827'
    for (let i = 0; i < 64; i++) {
      const x = i * 8
      const h = i % 8 === 0 ? 54 : i % 4 === 0 ? 38 : 22
      c.fillRect(x, 0, 3, h)
      if (i % 8 === 0 && i > 0) {
        c.font = 'bold 34px Arial'
        c.fillText(String(i / 8), x - 6, 98)
      }
    }
    const tex = new T.CanvasTexture(cv)
    tex.colorSpace = T.SRGBColorSpace
    const bladeMat = new T.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: 0.35 })

    const bladePivot = new T.Group()
    bladePivot.position.set(0.32, 0.12, 0)
    const blade = new T.Mesh(new T.BoxGeometry(1.35, 0.03, 0.22), bladeMat)
    blade.position.set(0.68, 0, 0)
    const hook = new T.Mesh(new T.BoxGeometry(0.04, 0.14, 0.23), metalMat)
    hook.position.set(1.36, -0.05, 0)
    bladePivot.add(blade, hook)

    g.add(body, gripTop, gripFront, clip, lock, bladePivot)
    g.traverse((o) => {
      if (o.isMesh) {
        o.userData.tex = 'none'
        o.castShadow = true
      }
    })
    g.userData.parts = { bladePivot }
    return g
  },
  update(root, { t }) {
    const g = root.userData.g ?? root
    const p = g.userData.parts ?? root.userData.parts
    if (!p?.bladePivot) return
    p.bladePivot.rotation.z = Math.sin(t * 7) * 0.06
    p.bladePivot.rotation.y = Math.cos(t * 4.5) * 0.05
  },
}
