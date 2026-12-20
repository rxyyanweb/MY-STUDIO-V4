// scratched-watch (v4.0): Dad's sentimental old leather-strap gold watch with a visible diagonal glass scratch & ticking second hand.
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group()
    const strapMat = new T.MeshStandardMaterial({ color: '#451a03', roughness: 0.75 })
    const goldMat = new T.MeshStandardMaterial({ color: '#d4af37', roughness: 0.24, metalness: 0.88 })

    // Leather bands top + bottom
    const strapTop = new T.Mesh(new T.BoxGeometry(0.32, 0.48, 0.09), strapMat)
    strapTop.position.set(0, 0.82, 0)
    const strapBot = new T.Mesh(new T.BoxGeometry(0.32, 0.48, 0.09), strapMat)
    strapBot.position.set(0, 0.14, 0)

    // Case & bezel
    const caseMesh = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.14, 24), goldMat)
    caseMesh.rotation.x = Math.PI / 2
    caseMesh.position.set(0, 0.48, 0)
    const bezel = new T.Mesh(new T.TorusGeometry(0.32, 0.045, 10, 28), goldMat)
    bezel.position.set(0, 0.48, 0.07)
    const crown = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.09, 10), goldMat)
    crown.rotation.z = Math.PI / 2
    crown.position.set(0.35, 0.48, 0)

    // Vintage cream dial + clear diagonal scratch across crystal
    const cv = document.createElement('canvas')
    cv.width = 256; cv.height = 256
    const c = cv.getContext('2d')
    c.fillStyle = '#fef6e4'
    c.beginPath(); c.arc(128, 128, 124, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#3f2e1d'; c.lineWidth = 6
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2
      c.beginPath()
      c.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92)
      c.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112)
      c.stroke()
    }
    // Diagonal sentimental scratch
    c.strokeStyle = '#9ca3af'; c.lineWidth = 5
    c.beginPath(); c.moveTo(58, 76); c.lineTo(194, 178); c.stroke()
    c.strokeStyle = '#ffffff'; c.lineWidth = 2
    c.beginPath(); c.moveTo(60, 79); c.lineTo(192, 180); c.stroke()

    const tex = new T.CanvasTexture(cv)
    tex.colorSpace = T.SRGBColorSpace
    const dial = new T.Mesh(new T.CircleGeometry(0.285, 24), new T.MeshStandardMaterial({ map: tex, roughness: 0.45 }))
    dial.position.set(0, 0.48, 0.075)

    // Ticking second hand pivot
    const secPivot = new T.Group()
    secPivot.position.set(0, 0.48, 0.088)
    const secHand = new T.Mesh(new T.BoxGeometry(0.025, 0.22, 0.02), new T.MeshBasicMaterial({ color: '#dc2626' }))
    secHand.position.set(0, 0.09, 0)
    secPivot.add(secHand)

    g.add(strapTop, strapBot, caseMesh, bezel, crown, dial, secPivot)
    g.traverse((o) => {
      if (o.isMesh) {
        o.userData.tex = 'none'
        o.castShadow = true
      }
    })
    g.userData.parts = { secPivot }
    return g
  },
  update(root, { t }) {
    const g = root.userData.g ?? root
    const sec = g.userData.parts?.secPivot ?? root.userData.parts?.secPivot
    if (sec) sec.rotation.z = -(Math.floor(t * 2) / 60) * Math.PI * 2
  },
}
