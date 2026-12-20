// blast-fx (v4.0): 3D explosion fireball core, shockwave ring & flying block debris shards.
// story.json: "has": [{ "custom": "blast-fx", "at": "front", "color": "#ff6a1f" }]
export default {
  kind: 'thing',
  build({ T, color = '#ff6a1f', coreColor = '#fff3b8', size = 1 }) {
    const g = new T.Group()
    const coreMat = new T.MeshBasicMaterial({ color: coreColor, transparent: true, opacity: 0.92, depthWrite: false, blending: T.AdditiveBlending })
    const shellMat = new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.58, depthWrite: false, blending: T.AdditiveBlending })
    const ringMat = new T.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })
    const debMat = new T.MeshStandardMaterial({ color: '#3b3d46', roughness: 0.78 })

    // Core + outer fireball (positioned above y=0 so base bounding box sits cleanly on ground)
    const core = new T.Mesh(new T.SphereGeometry(0.95 * size, 18, 14), coreMat)
    core.position.y = 1.6 * size
    const shell = new T.Mesh(new T.IcosahedronGeometry(1.55 * size, 1), shellMat)
    shell.position.y = 1.6 * size
    g.add(core, shell)

    // Tilted shockwave rings
    const ring1 = new T.Mesh(new T.TorusGeometry(2.0 * size, 0.14 * size, 8, 28), ringMat)
    ring1.rotation.x = Math.PI / 2 - 0.15
    ring1.position.y = 1.3 * size
    const ring2 = new T.Mesh(new T.TorusGeometry(1.7 * size, 0.1 * size, 8, 24), ringMat.clone())
    ring2.rotation.set(Math.PI / 3, 0.4, 0.3)
    ring2.position.y = 1.7 * size
    g.add(ring1, ring2)

    // Flying block debris chunks
    const shards = []
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      const el = 0.25 + (i % 3) * 0.25
      const sz = (0.28 + (i % 4) * 0.1) * size
      const m = new T.Mesh(new T.BoxGeometry(sz, sz * 0.85, sz), debMat)
      m.castShadow = true
      const dir = [Math.cos(a) * Math.cos(el), Math.sin(el) + 0.35, Math.sin(a) * Math.cos(el)]
      m.position.set(dir[0] * 1.4 * size, Math.max(0.25, 1.4 * size + dir[1] * 0.9 * size), dir[2] * 1.4 * size)
      g.add(m)
      shards.push({ m, dir, base: m.position.clone() })
    }

    const glow = new T.PointLight(color, 26, 22, 1.5)
    glow.position.y = 2.0 * size
    g.add(glow)

    g.userData.v4 = { core, shell, ring1, ring2, shards, glow, size }
    g.traverse((o) => { if (o.isMesh && !shards.some((s) => s.m === o)) { o.castShadow = false; o.userData.tex = 'none' } })
    return g
  },
  update(root, { t = 0, te = 0 }) {
    const v = root?.userData?.v4
    if (!v) return
    const k = Math.min(1.6, te)
    const boom = 1 + k * 0.85
    v.core.scale.setScalar(Math.max(0.45, 1 + 0.25 * Math.sin(t * 22) - k * 0.2))
    v.shell.scale.setScalar(boom)
    v.shell.rotation.set(t * 1.8, t * 2.4, 0)
    v.ring1.scale.setScalar(0.9 + k * 1.6)
    v.ring2.scale.setScalar(0.85 + k * 1.25)
    v.ring1.material.opacity = Math.max(0.2, 0.88 - k * 0.45)
    v.ring2.material.opacity = Math.max(0.18, 0.8 - k * 0.42)
    v.shards.forEach((s, i) => {
      const dist = 0.8 + k * 3.4
      s.m.position.set(
        s.dir[0] * dist * v.size,
        Math.max(0.2, 1.3 * v.size + s.dir[1] * dist * v.size - 1.6 * k * k * v.size),
        s.dir[2] * dist * v.size
      )
      s.m.rotation.set(t * (3 + i * 0.4), t * (2.5 - i * 0.3), t * 2)
    })
    v.glow.intensity = Math.max(8, 28 - k * 12)
  },
}
