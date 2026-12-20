// aura-burst (v4.0): 3D glowing energy aura pillar, rising rotating rings & shockwave burst.
// story.json: "has": [{ "custom": "aura-burst", "color": "#38e8ff", "blast": true }]
export default {
  kind: 'thing',
  build({ T, color = '#38e8ff', coreColor = '#ffffff', blast = false }) {
    const g = new T.Group()
    const col = new T.Color(color)
    const pillarMat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })
    const coreMat = new T.MeshBasicMaterial({ color: coreColor, transparent: true, opacity: 0.65, depthWrite: false, blending: T.AdditiveBlending })
    const ringMat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })

    // Ground glow disc (clearly visible at te = 0)
    const disc = new T.Mesh(new T.RingGeometry(0.6, 2.4, 32), ringMat.clone())
    disc.rotation.x = -Math.PI / 2
    disc.position.y = 0.08
    g.add(disc)

    // Energy pillar
    const pillar = new T.Mesh(new T.CylinderGeometry(1.1, 1.6, 5.2, 20, 1, true), pillarMat)
    pillar.position.y = 2.6
    const inner = new T.Mesh(new T.CylinderGeometry(0.45, 0.75, 4.8, 16, 1, true), coreMat)
    inner.position.y = 2.4
    g.add(pillar, inner)

    // 3 Rising energy rings
    const rings = []
    for (let i = 0; i < 3; i++) {
      const r = new T.Mesh(new T.TorusGeometry(1.5 + i * 0.45, 0.1, 8, 28), ringMat.clone())
      r.rotation.x = Math.PI / 2 + (i - 1) * 0.22
      r.position.y = 0.5 + i * 1.4
      g.add(r); rings.push(r)
    }

    // Shockwave outer ring when blast is active (starts visibly wide at te=0, expands further over time)
    const shock = new T.Mesh(new T.TorusGeometry(2.3, 0.14, 10, 36), coreMat.clone())
    shock.rotation.x = Math.PI / 2
    shock.position.y = 0.4
    shock.visible = !!blast
    g.add(shock)

    // Point light for dramatic rim glow on nearby characters
    const glow = new T.PointLight(color, blast ? 24 : 12, 18, 1.5)
    glow.position.y = 2.4
    g.add(glow)

    g.userData.v4 = { disc, pillar, inner, rings, shock, glow, blast: !!blast }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.userData.tex = 'none' } })
    return g
  },
  update(root, { t = 0, te = 0, blast = false }) {
    const v = root?.userData?.v4
    if (!v) return
    const pulse = 1 + 0.12 * Math.sin(t * 14)
    v.pillar.scale.set(pulse, 1, pulse)
    v.inner.scale.set(0.9 + 0.15 * Math.cos(t * 18), 1, 0.9 + 0.15 * Math.cos(t * 18))
    v.pillar.rotation.y = t * 2.5
    v.rings.forEach((r, i) => {
      const cyc = (te * 1.4 + i / 3) % 1
      r.position.y = 0.35 + cyc * 4.2
      const s = 0.85 + 0.5 * Math.sin(cyc * Math.PI)
      r.scale.set(s, s, s)
      r.rotation.z = t * (i % 2 ? 3 : -3)
    })
    if (v.blast || blast) {
      v.shock.visible = true
      const ex = 0.75 + Math.min(2.2, te * 2.6)
      v.shock.scale.set(ex, ex, 1)
      v.shock.material.opacity = Math.max(0.18, 0.85 - Math.min(0.65, te * 0.4))
    }
  },
}
