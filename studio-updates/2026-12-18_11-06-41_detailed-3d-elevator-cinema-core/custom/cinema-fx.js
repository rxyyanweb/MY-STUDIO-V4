// Volumetric Sun Shafts, Atmospheric Dust Motes & Cinema Environment FX Module
// Re-exports core lighting/water/shadow helpers from ../lib/blocky/atmosphere.js
// and registers default custom prop FX ('cinema-fx') for scene use.
export {
  COLOR_PROFILES,
  resolveSceneAtmosphere,
  syncTightShadowRig,
  createWaterSurface,
  createGlossyFloorReflector,
  suppressWaterLightGlare,
  updateAtmosphereFrame,
} from '../lib/blocky/atmosphere.js'

export const meta = {
  kind: 'world',
  desc: 'Subtle volumetric light shafts and floating ambient motes matching scene mood',
}

export default function buildCinemaFx({ T, color = '#fff2d0', opacity = 0.08, shafts = 3, motes = 44 } = {}) {
  const g = new T.Group()
  g.userData.fx = true
  g.userData.carried = true
  g.userData.tex = 'none'
  g.userData.noBatch = true

  const rays = []
  const rayMat = new T.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    fog: false,
  })
  for (let i = 0; i < shafts; i++) {
    const m = new T.Mesh(new T.ConeGeometry(4.5 + i * 1.4, 28, 16, 1, true), rayMat.clone())
    m.position.set(-10 + i * 10, 14, -8 - i * 4)
    m.rotation.z = -0.35
    m.rotation.x = 0.16
    m.userData.fx = true
    m.userData.tex = 'none'
    m.userData.af = true
    g.add(m)
    rays.push(m)
  }

  const ptsPos = new Float32Array(motes * 3)
  const seeds = []
  for (let i = 0; i < motes; i++) {
    const x = ((i * 73) % 40) - 20
    const y = 1 + ((i * 37) % 10)
    const z = ((i * 53) % 36) - 18
    ptsPos[i * 3] = x
    ptsPos[i * 3 + 1] = y
    ptsPos[i * 3 + 2] = z
    seeds.push([x, y, z, 0.35 + (i % 5) * 0.12, i * 0.7])
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(ptsPos, 3))
  const pts = new T.Points(
    geo,
    new T.PointsMaterial({
      color,
      size: 0.16,
      transparent: true,
      opacity: Math.min(0.45, opacity * 3.2),
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: false,
    }),
  )
  pts.frustumCulled = false
  pts.userData.fx = true
  pts.userData.tex = 'none'
  g.add(pts)

  g.userData.updateCinemaFx = (t = 0) => {
    for (let i = 0; i < rays.length; i++) {
      rays[i].material.opacity = opacity * (0.85 + 0.15 * Math.sin(t * 0.9 + i * 1.4))
    }
    for (let i = 0; i < seeds.length; i++) {
      const [bx, by, bz, sp, ph] = seeds[i]
      ptsPos[i * 3] = bx + Math.sin(t * sp + ph) * 0.6
      ptsPos[i * 3 + 1] = by + Math.cos(t * sp * 0.8 + ph) * 0.45
      ptsPos[i * 3 + 2] = bz + Math.sin(t * sp * 0.6 + ph) * 0.5
    }
    geo.attributes.position.needsUpdate = true
  }

  return g
}
