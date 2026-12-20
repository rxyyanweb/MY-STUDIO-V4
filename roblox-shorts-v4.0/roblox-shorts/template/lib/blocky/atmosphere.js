// Cinematic Atmosphere, Shadows, Planar Water/Floor Reflections & Vibrant Color Profiles
// Used by camera.js, places.js, worlds2.js, world.js, building.js, and custom/cinema-fx.js.
import { Reflector } from 'three/addons/objects/Reflector.js'

export const COLOR_PROFILES = {
  sunny: { sat: 1.15, contrast: 1.10, lift: 0.96, wb: [1.02, 1.01, 0.98], exposure: 1.02, rim: ['#e8f6ff', 0.42] },
  suburb: { sat: 1.14, contrast: 1.10, lift: 0.96, wb: [1.02, 1.01, 0.98], exposure: 1.02, rim: ['#eef8ff', 0.42] },
  meadow: { sat: 1.16, contrast: 1.10, lift: 0.96, wb: [1.02, 1.02, 0.97], exposure: 1.02, rim: ['#f0ffe8', 0.42] },
  park: { sat: 1.15, contrast: 1.10, lift: 0.96, wb: [1.01, 1.02, 0.98], exposure: 1.01, rim: ['#ebffe8', 0.40] },
  plaza: { sat: 1.13, contrast: 1.11, lift: 0.96, wb: [1.01, 1.00, 0.99], exposure: 1.01, rim: ['#ffffff', 0.40] },
  campus: { sat: 1.14, contrast: 1.10, lift: 0.96, wb: [1.02, 1.01, 0.98], exposure: 1.01, rim: ['#fff5e6', 0.40] },
  sports: { sat: 1.17, contrast: 1.11, lift: 0.96, wb: [1.02, 1.01, 0.98], exposure: 1.02, rim: ['#ffffff', 0.44] },
  beach: { sat: 1.18, contrast: 1.10, lift: 0.95, wb: [1.03, 1.01, 0.97], exposure: 1.03, rim: ['#dff8ff', 0.46] },
  forest: { sat: 1.13, contrast: 1.12, lift: 0.95, wb: [0.98, 1.03, 0.98], exposure: 0.99, rim: ['#d4f5dc', 0.44] },
  hills: { sat: 1.15, contrast: 1.11, lift: 0.96, wb: [1.01, 1.02, 0.98], exposure: 1.01, rim: ['#e8f7ff', 0.42] },
  city: { sat: 1.10, contrast: 1.13, lift: 0.95, wb: [1.00, 1.00, 1.01], exposure: 1.00, rim: ['#e0f0ff', 0.42] },
  downtown: { sat: 1.09, contrast: 1.14, lift: 0.95, wb: [0.99, 1.00, 1.02], exposure: 1.00, rim: ['#d6ebff', 0.44] },
  oldtown: { sat: 1.13, contrast: 1.12, lift: 0.96, wb: [1.05, 1.01, 0.94], exposure: 1.00, rim: ['#ffe6c7', 0.44] },
  market: { sat: 1.15, contrast: 1.11, lift: 0.96, wb: [1.04, 1.01, 0.95], exposure: 1.01, rim: ['#ffeedb', 0.42] },
  golden: { sat: 1.16, contrast: 1.12, lift: 0.96, wb: [1.07, 1.01, 0.90], exposure: 1.00, rim: ['#ffd294', 0.50] },
  evening: { sat: 1.15, contrast: 1.12, lift: 0.96, wb: [1.06, 1.00, 0.92], exposure: 0.99, rim: ['#ffc888', 0.48] },
  snow: { sat: 1.05, contrast: 1.10, lift: 0.98, wb: [0.96, 1.00, 1.06], exposure: 0.96, rim: ['#d8eeff', 0.44] },
  night: { sat: 1.06, contrast: 1.16, lift: 0.94, wb: [0.94, 0.98, 1.08], exposure: 0.94, rim: ['#a2c2ff', 0.40] },
  horror: { sat: 0.96, contrast: 1.18, lift: 0.93, wb: [0.92, 0.98, 1.08], exposure: 0.92, rim: ['#8ab0ff', 0.36] },
  space: { sat: 1.08, contrast: 1.16, lift: 0.95, wb: [0.97, 1.00, 1.04], exposure: 0.98, rim: ['#c2dcff', 0.46] },
  indoor: { sat: 1.08, contrast: 1.09, lift: 0.97, wb: [1.01, 1.00, 0.99], exposure: 1.00, rim: ['#f2f6ff', 0.38] },
}

export function resolveSceneAtmosphere(placeKey = 'sunny', lighting = '', tod = 'day') {
  const lp = String(lighting || '').toLowerCase()
  const td = String(tod || 'day').toLowerCase()
  const pk = String(placeKey || '').toLowerCase()
  let key = 'sunny'
  if (td === 'night' || lp.includes('night') || lp.includes('drama') || /club|cinema|cell|horror/.test(pk)) key = 'night'
  else if (td === 'evening' || td === 'dusk' || lp.includes('golden') || lp.includes('evening') || lp.includes('sunset')) key = 'golden'
  else if (lp.includes('winter') || lp.includes('snow') || pk.includes('snow')) key = 'snow'
  else if (COLOR_PROFILES[pk]) key = pk
  else if (/living|kitchen|bedroom|classroom|office|hospital|ward|clinic|surgery|reception|diner|library|hall|lobby|store|shop|gym|museum|gallery|bathroom/.test(pk)) key = 'indoor'

  const profile = COLOR_PROFILES[key] ?? COLOR_PROFILES.sunny
  globalThis.FK_ATMOS_PROFILE = { key, ...profile }
  return globalThis.FK_ATMOS_PROFILE
}

let sharedRippleTex = null
function getRippleTexture(T) {
  if (sharedRippleTex) return sharedRippleTex
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.clearRect(0, 0, 256, 256)
  for (let i = 0; i < 42; i++) {
    const x = (i * 59) % 256
    const y = (i * 37) % 256
    const w = 24 + (i % 5) * 14
    const gr = g.createLinearGradient(x - w, y, x + w, y)
    gr.addColorStop(0, 'rgba(255,255,255,0)')
    gr.addColorStop(0.5, 'rgba(224,246,255,0.42)')
    gr.addColorStop(1, 'rgba(255,255,255,0)')
    g.strokeStyle = gr
    g.lineWidth = 1.6 + (i % 2)
    g.beginPath()
    g.moveTo(x - w, y)
    g.quadraticCurveTo(x, y + (i % 2 ? 4 : -4), x + w, y)
    g.stroke()
  }
  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.repeat.set(3, 3)
  sharedRippleTex = t
  return t
}

const WaterReflectorShader = {
  name: 'PlotPopWaterReflectorShader',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uTime: { value: 0 },
    uRipple: { value: 0.0065 },
    uOpacity: { value: 0.64 },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorldPos;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
      #include <logdepthbuf_vertex>
    }
  `,
  fragmentShader: /* glsl */`
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uRipple;
    uniform float uOpacity;
    varying vec4 vUv;
    varying vec3 vWorldPos;
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      vec4 projUv = vUv;
      float waveX = sin(vWorldPos.x * 1.45 + uTime * 2.1) * cos(vWorldPos.z * 1.25 - uTime * 1.6);
      float waveZ = cos(vWorldPos.z * 1.65 + uTime * 1.85) * sin(vWorldPos.x * 1.05 + uTime * 1.3);
      projUv.x += waveX * uRipple * max(0.25, projUv.w);
      projUv.y += waveZ * uRipple * 0.7 * max(0.25, projUv.w);
      vec4 refl = texture2DProj(tDiffuse, projUv);
      vec3 tinted = mix(color, refl.rgb * mix(vec3(1.0), color * 1.28, 0.32), 0.78);
      gl_FragColor = vec4(tinted, uOpacity);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
}

const FloorReflectorShader = {
  name: 'PlotPopFloorReflectorShader',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uOpacity: { value: 0.16 },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      #include <logdepthbuf_vertex>
    }
  `,
  fragmentShader: /* glsl */`
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float uOpacity;
    varying vec4 vUv;
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      vec4 refl = texture2DProj(tDiffuse, vUv);
      gl_FragColor = vec4(mix(color, refl.rgb, 0.85), uOpacity);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
}

function makePlanarGeo(T, { shape = 'circle', radius = 8, w = 10, d = 10, segments = 40 } = {}) {
  if (shape === 'rect') return new T.PlaneGeometry(w, d)
  return new T.CircleGeometry(radius, segments)
}

function installReflectorGuards(mirror, onSkipCheck) {
  const origBefore = mirror.onBeforeRender.bind(mirror)
  mirror.onBeforeRender = function (renderer, scene, camera, geometry, material, group) {
    if (scene?.overrideMaterial) return
    if (globalThis._FK_IN_REFLECTOR) return
    if (onSkipCheck && onSkipCheck()) return
    globalThis._FK_IN_REFLECTOR = true
    try {
      origBefore(renderer, scene, camera, geometry, material, group)
    } finally {
      globalThis._FK_IN_REFLECTOR = false
    }
  }
}

export function createWaterSurface(T, opts = {}) {
  const {
    shape = 'circle',
    radius = 8,
    w = 10,
    d = 10,
    color = '#389ee0',
    depthColor = '#1f6b9e',
    opacity = 0.64,
    ripple = 0.0065,
    res = 512,
  } = opts

  const g = new T.Group()
  g.userData.waterSurface = true
  g.userData.fx = true
  g.userData.noBatch = true
  g.userData.carried = true
  g.userData.tex = 'none'

  const baseGeo = makePlanarGeo(T, { shape, radius, w, d, segments: 44 })
  baseGeo.rotateX(-Math.PI / 2)

  // Matte bed receives real crisp sun shadows from nearby walls, trees & characters WITHOUT corner light glare
  const bed = new T.Mesh(
    baseGeo,
    new T.MeshLambertMaterial({ color: depthColor }),
  )
  bed.position.y = -0.014
  bed.receiveShadow = true
  bed.castShadow = false
  bed.userData.tex = 'none'
  bed.userData.af = true
  bed.userData.carried = true
  g.add(bed)

  const compute = String(globalThis.FK_COMPUTE_MODE || 'auto')
  const texRes = compute === 'low' ? Math.min(320, res) : res
  const mirrorGeo = makePlanarGeo(T, { shape, radius, w, d, segments: 44 })
  const mirror = new Reflector(mirrorGeo, {
    color: new T.Color(color),
    textureWidth: texRes,
    textureHeight: texRes,
    clipBias: 0.003,
    multisample: compute === 'low' ? 0 : 2,
    shader: WaterReflectorShader,
  })
  mirror.rotation.x = -Math.PI / 2
  mirror.position.y = 0.0
  mirror.material.transparent = true
  mirror.material.depthWrite = false
  mirror.material.uniforms.uOpacity.value = opacity
  mirror.material.uniforms.uRipple.value = ripple
  mirror.userData.waterReflector = true
  mirror.userData.fx = true
  mirror.userData.noBatch = true
  mirror.userData.carried = true
  mirror.userData.af = true
  mirror.userData.tex = 'none'

  // Fallback surface when planar reflection is off (CPU mode or FK_WATER_REFLECT === false)
  const fallback = new T.Mesh(
    baseGeo.clone(),
    new T.MeshLambertMaterial({ color, transparent: true, opacity: 0.72 }),
  )
  fallback.position.y = 0.004
  fallback.receiveShadow = true
  fallback.castShadow = false
  fallback.visible = compute === 'cpu' || globalThis.FK_WATER_REFLECT === false
  fallback.userData.tex = 'none'
  fallback.userData.af = true
  fallback.userData.carried = true

  installReflectorGuards(mirror, () => {
    const off = globalThis.FK_COMPUTE_MODE === 'cpu' || globalThis.FK_WATER_REFLECT === false
    mirror.visible = !off
    fallback.visible = off
    return off
  })

  // Gentle ripple highlight sheen (MeshBasicMaterial = zero point-light corner glare spots)
  const rippleTex = getRippleTexture(T)
  const sheen = new T.Mesh(
    baseGeo.clone(),
    new T.MeshBasicMaterial({
      color: '#d9f4ff',
      map: rippleTex,
      transparent: true,
      opacity: rippleTex ? 0.22 : 0.06,
      depthWrite: false,
    }),
  )
  sheen.position.y = 0.015
  sheen.castShadow = false
  sheen.receiveShadow = false
  sheen.userData.tex = 'none'
  sheen.userData.af = true
  sheen.userData.fx = true
  sheen.userData.carried = true

  g.add(mirror, fallback, sheen)

  g.userData.updateWater = (t) => {
    const off = globalThis.FK_COMPUTE_MODE === 'cpu' || globalThis.FK_WATER_REFLECT === false
    mirror.visible = !off
    fallback.visible = off
    if (mirror.material?.uniforms?.uTime) mirror.material.uniforms.uTime.value = t
    if (rippleTex) {
      rippleTex.offset.x = (t * 0.025) % 1
      rippleTex.offset.y = (t * 0.018) % 1
    }
  }
  return g
}

export function createGlossyFloorReflector(T, opts = {}) {
  const { w = 24, d = 24, color = '#dce6f2', opacity = 0.17, res = 384 } = opts
  const compute = String(globalThis.FK_COMPUTE_MODE || 'auto')
  const mirror = new Reflector(new T.PlaneGeometry(w, d), {
    color: new T.Color(color),
    textureWidth: compute === 'low' ? 256 : res,
    textureHeight: compute === 'low' ? 256 : res,
    clipBias: 0.004,
    multisample: 0,
    shader: FloorReflectorShader,
  })
  mirror.rotation.x = -Math.PI / 2
  mirror.position.y = opts.y ?? 0.024
  mirror.renderOrder = 1
  mirror.material.transparent = true
  mirror.material.depthWrite = false
  mirror.material.polygonOffset = true
  mirror.material.polygonOffsetFactor = -1
  mirror.material.polygonOffsetUnits = -3
  mirror.material.uniforms.uOpacity.value = opacity
  mirror.userData.floorReflector = true
  mirror.userData.fx = true
  mirror.userData.noBatch = true
  mirror.userData.carried = true
  mirror.userData.af = true
  mirror.userData.tex = 'none'

  installReflectorGuards(mirror, () => {
    const off = globalThis.FK_COMPUTE_MODE === 'cpu' || globalThis.FK_FLOOR_REFLECT === false
    mirror.visible = !off
    return off
  })
  mirror.userData.updateFloorReflect = () => {
    mirror.visible = !(globalThis.FK_COMPUTE_MODE === 'cpu' || globalThis.FK_FLOOR_REFLECT === false)
  }
  return mirror
}

export function suppressWaterLightGlare(scene) {
  if (!scene) return
  scene.traverse((o) => {
    if (!o.isMesh || !o.userData?.water) return
    const m = o.material
    if (m && m.isMeshStandardMaterial) {
      m.roughness = 0.92
      m.metalness = 0.0
      m.envMapIntensity = 0.25
      m.needsUpdate = true
    }
  })
}

const _tmpCenter = { x: 0, y: 0, z: 0 }

export function syncTightShadowRig(T, scene, camera, targetPos) {
  if (!scene) return
  const wantRes = Math.max(1024, Math.min(4096, Number(globalThis.FK_SHADOW_RES) || 4096))
  let activeSun = null
  scene.traverse((o) => {
    if (o.isDirectionalLight && o.castShadow && !o.userData?.rimLight && o.visible) {
      activeSun = o
    }
  })
  if (!activeSun || !activeSun.shadow) return

  // Compute tight focus around visible actors + look target
  let cx = 0, cz = 0, count = 0
  let maxDist = 14
  const castPositions = []
  const wp = new T.Vector3()
  scene.traverse((o) => {
    if (!o.userData?.castRoot || !o.visible || o.userData?.bgPerson) return
    o.getWorldPosition(wp)
    castPositions.push([wp.x, wp.y, wp.z])
    cx += wp.x; cz += wp.z; count++
  })

  if (Array.isArray(targetPos) && targetPos.length >= 3) {
    _tmpCenter.x = count ? (targetPos[0] * 0.55 + (cx / count) * 0.45) : targetPos[0]
    _tmpCenter.y = targetPos[1]
    _tmpCenter.z = count ? (targetPos[2] * 0.55 + (cz / count) * 0.45) : targetPos[2]
  } else if (count) {
    _tmpCenter.x = cx / count
    _tmpCenter.y = 0
    _tmpCenter.z = cz / count
  } else if (camera) {
    _tmpCenter.x = camera.position.x
    _tmpCenter.y = 0
    _tmpCenter.z = camera.position.z - 8
  }

  for (const [px, , pz] of castPositions) {
    maxDist = Math.max(maxDist, Math.hypot(px - _tmpCenter.x, pz - _tmpCenter.z) + 12)
  }
  const span = Math.max(20, Math.min(36, maxDist))

  const sh = activeSun.shadow
  if (sh.mapSize.x !== wantRes || sh.mapSize.y !== wantRes) {
    sh.mapSize.set(wantRes, wantRes)
    sh.map?.dispose?.()
    sh.map = null
  }
  sh.radius = globalThis.FK_COMPUTE_MODE === 'cpu' ? 1.5 : 2.1
  sh.blurSamples = globalThis.FK_COMPUTE_MODE === 'low' ? 6 : 12
  sh.bias = -0.00028
  sh.normalBias = 0.022

  const sc = sh.camera
  if (Math.abs(sc.right - span) > 0.5) {
    sc.left = -span
    sc.right = span
    sc.top = span
    sc.bottom = -span
    sc.near = 1
    sc.far = 160
    sc.updateProjectionMatrix()
  }

  // Texel-snap light target so shadow edges stay rock-steady during camera glides
  const offset = activeSun.position.clone().sub(activeSun.target.position)
  if (offset.lengthSq() < 1) offset.set(-28, 30, 22)
  const texel = (span * 2) / wantRes
  const sx = Math.round(_tmpCenter.x / texel) * texel
  const sz = Math.round(_tmpCenter.z / texel) * texel
  activeSun.target.position.set(sx, 0, sz)
  activeSun.position.set(sx + offset.x, offset.y, sz + offset.z)
  activeSun.target.updateMatrixWorld()
  activeSun.updateMatrixWorld()
}

export function updateAtmosphereFrame(T, renderer, scene, camera, t = 0) {
  if (!scene) return
  suppressWaterLightGlare(scene)
  scene.traverse((o) => {
    if (o.userData?.updateWater) o.userData.updateWater(t)
    if (o.userData?.updateFloorReflect) o.userData.updateFloorReflect()
    if (o.userData?.updateCinemaFx) o.userData.updateCinemaFx(t, camera)
  })
  syncTightShadowRig(T, scene, camera, globalThis.FK_LOOK)
}
