// flower-bouquet-mic (v4.0): ceramic memorial vase with roses + hidden black spy microphone with blinking red LED & sound rings.
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const pedestalMat = new T.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.45 })
    const vaseMat = new T.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25, metalness: 0.08 })
    const stemMat = new T.MeshStandardMaterial({ color: '#15803d', roughness: 0.6 })
    const micMat = new T.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35, metalness: 0.7 })

    // Marble pedestal stand + ceramic vase
    const ped = new T.Mesh(new T.CylinderGeometry(0.46, 0.54, 1.3, 18), pedestalMat)
    ped.position.set(0, 0.65, 0)
    const vasePts = [
      new T.Vector2(0.01, 0),
      new T.Vector2(0.32, 0.04),
      new T.Vector2(0.42, 0.36),
      new T.Vector2(0.24, 0.72),
      new T.Vector2(0.35, 0.96),
    ]
    const vase = new T.Mesh(new T.LatheGeometry(vasePts, 20), vaseMat)
    vase.position.set(0, 1.3, 0)

    // Foliage & roses
    const roseColors = ['#e11d48', '#f43f5e', '#fb7185', '#ffffff', '#e11d48', '#fda4af']
    const offsets = [
      [0, 2.58, 0],
      [-0.24, 2.48, 0.16],
      [0.24, 2.5, 0.14],
      [-0.18, 2.44, -0.2],
      [0.2, 2.45, -0.18],
      [0, 2.38, 0.26],
    ]
    offsets.forEach(([rx, ry, rz], i) => {
      const stem = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.6, 8), stemMat)
      stem.position.set(rx * 0.5, ry - 0.3, rz * 0.5)
      stem.rotation.z = -rx * 0.6
      stem.rotation.x = rz * 0.6
      const bloom = new T.Mesh(new T.DodecahedronGeometry(0.17, 1), new T.MeshStandardMaterial({ color: roseColors[i % roseColors.length], roughness: 0.45 }))
      bloom.position.set(rx, ry, rz)
      g.add(stem, bloom)
    })

    // Hidden spy microphone clipped front-center inside petals
    const micBody = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, 0.26, 12), micMat)
    micBody.position.set(0, 2.42, 0.34)
    micBody.rotation.x = Math.PI * 0.32
    const micHead = new T.Mesh(new T.SphereGeometry(0.085, 12, 10), new T.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.25 }))
    micHead.position.set(0, 2.48, 0.43)
    const ledMat = new T.MeshBasicMaterial({ color: '#ff1e42' })
    const led = new T.Mesh(new T.SphereGeometry(0.055, 10, 10), ledMat)
    led.position.set(0, 2.4, 0.44)

    // Subtle pulsing signal ring around the hidden mic
    const ringMat = new T.MeshBasicMaterial({ color: '#ff2e4c', transparent: true, opacity: 0.75, side: T.DoubleSide })
    const ring = new T.Mesh(new T.RingGeometry(0.14, 0.18, 24), ringMat)
    ring.position.set(0, 2.45, 0.48)

    g.add(ped, vase, micBody, micHead, led, ring)
    g.traverse((o) => {
      if (o.isMesh) {
        o.userData.tex = 'none'
        o.castShadow = true
      }
    })
    g.userData.parts = { led, ledMat, ring, ringMat }
    return g
  },
  update(root, { t }) {
    const g = root.userData.g ?? root
    const p = g.userData.parts ?? root.userData.parts
    if (!p) return
    const pulse = (Math.sin(t * 9) + 1) * 0.5
    p.led.scale.setScalar(0.85 + pulse * 0.55)
    p.ledMat.color.setHex(pulse > 0.35 ? 0xff1e42 : 0x550814)
    const wave = (t * 1.6) % 1
    p.ring.scale.setScalar(0.8 + wave * 1.9)
    p.ringMat.opacity = (1 - wave) * 0.8
  },
}
