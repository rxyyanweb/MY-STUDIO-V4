// Detailed 3D Elevator Module (plotpop-studio custom thing)
// Story use:
//   { "thing": "elevator", "custom": "elevator", "at": "center", "fromFloor": 2, "toFloor": 15,
//     "door": "open-arrive", "travelDur": 2.4, "fromTheme": "lobby", "toTheme": "penthouse" }
// Features:
//   - Brushed stainless steel cabin with ceiling LED diffuser & interior fill light
//   - Real planar Reflector back mirror wall (with _FK_IN_REFLECTOR & overrideMaterial guards + CPU fallback)
//   - Recessed flush side control panel with crisp aligned 1..15 floor buttons (zero floating offsets)
//   - Live digital CanvasTexture floor counter (2 -> 15 + UP/DOWN LED chevron, cached per floor step)
//   - Smooth sliding inner/outer doors + floor theme transformation upon arrival
//   - userData.noCut = true, userData.elevator = true, frustumCulled = false on dynamic parts
import { Reflector } from 'three/addons/objects/Reflector.js'

const FLOOR_THEMES = {
  lobby: { trim: '#d6b26e', glow: '#ffe7b3', strip: '#ffcf70', wall: '#cfd6e0' },
  office: { trim: '#6b93c9', glow: '#d9ecff', strip: '#5eb5ff', wall: '#dce4ef' },
  penthouse: { trim: '#38bdf8', glow: '#c8f2ff', strip: '#38bdf8', wall: '#202938' },
  neon: { trim: '#c04dff', glow: '#f3d4ff', strip: '#e056fd', wall: '#1a1626' },
  horror: { trim: '#ef233c', glow: '#ffb3bd', strip: '#ff2e47', wall: '#1f171a' },
  gold: { trim: '#f5b942', glow: '#fff0c2', strip: '#ffc845', wall: '#362d22' },
  hospital: { trim: '#36d1b6', glow: '#d9fff8', strip: '#45e6ca', wall: '#eef4f7' },
}

function drawDisplay(canvas, floorNum, dir, themeGlow) {
  const ctx = canvas.getContext('2d')
  const w = canvas.width, h = canvas.height
  ctx.fillStyle = '#090d14'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#253247'
  ctx.lineWidth = 4
  ctx.strokeRect(3, 3, w - 6, h - 6)

  // Arrow indicator
  ctx.fillStyle = dir === 0 ? '#64748b' : (dir > 0 ? '#38bdf8' : '#ef233c')
  ctx.beginPath()
  if (dir >= 0) {
    ctx.moveTo(46, 28)
    ctx.lineTo(26, 62)
    ctx.lineTo(66, 62)
  } else {
    ctx.moveTo(46, 64)
    ctx.lineTo(26, 30)
    ctx.lineTo(66, 30)
  }
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#94a3b8'
  ctx.font = 'bold 16px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(dir > 0 ? 'UP' : dir < 0 ? 'DOWN' : 'DOOR', 46, 84)

  // Digital floor number
  ctx.fillStyle = themeGlow || '#eef8ff'
  ctx.font = 'bold 58px monospace'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(floorNum).padStart(2, '0'), w - 24, h / 2 + 2)
}

function makeButtonBadgeTex(T, num, active) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 64
  const x = cv.getContext('2d')
  x.fillStyle = active ? '#0c2338' : '#181e29'
  x.fillRect(0, 0, 64, 64)
  x.strokeStyle = active ? '#38bdf8' : '#7b8798'
  x.lineWidth = 6
  x.beginPath()
  x.arc(32, 32, 26, 0, Math.PI * 2)
  x.stroke()
  x.fillStyle = active ? '#e0f6ff' : '#d8dee8'
  x.font = 'bold 26px sans-serif'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText(String(num), 32, 33)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

export default {
  kind: 'thing',
  build({ T, size = 1, fromFloor = 2, toFloor = 15, maxFloors = 15 }) {
    const g = new T.Group()
    g.userData.elevator = true
    g.userData.noCut = true
    g.userData.noBatch = true
    g.userData.tex = 'none'

    const S = Math.max(0.65, Number(size) || 1)
    const W = 7.4 * S
    const D = 6.8 * S
    const H = 9.6 * S

    const steelMat = new T.MeshStandardMaterial({ color: '#c4cdd8', metalness: 0.72, roughness: 0.28 })
    const darkSteelMat = new T.MeshStandardMaterial({ color: '#2a323e', metalness: 0.68, roughness: 0.34 })
    const trimMat = new T.MeshStandardMaterial({ color: '#d6b26e', metalness: 0.55, roughness: 0.32 })
    const floorMat = new T.MeshStandardMaterial({
      color: '#1e242e',
      metalness: 0.22,
      roughness: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -3,
    })
    const railMat = new T.MeshStandardMaterial({ color: '#dfe6ef', metalness: 0.82, roughness: 0.22 })

    const addPart = (mesh, cast = false, recv = true) => {
      mesh.castShadow = cast
      mesh.receiveShadow = recv
      mesh.frustumCulled = false
      mesh.userData.elevator = true
      mesh.userData.noCut = true
      mesh.userData.tex = 'none'
      g.add(mesh)
      return mesh
    }

    // 1. Floor slab & brass sill threshold (anti-Z-fighting offset)
    const floor = new T.Mesh(new T.BoxGeometry(W, 0.14 * S, D), floorMat)
    floor.position.set(0, 0.07 * S, 0)
    addPart(floor, false, true)

    const sill = new T.Mesh(
      new T.BoxGeometry(W * 0.86, 0.16 * S, 0.34 * S),
      new T.MeshStandardMaterial({ color: '#9ca8b8', metalness: 0.78, roughness: 0.24, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }),
    )
    sill.position.set(0, 0.08 * S, D / 2 - 0.17 * S)
    addPart(sill, false, true)

    // 2. Side walls & back backing wall
    const wallT = 0.22 * S
    const leftWall = new T.Mesh(new T.BoxGeometry(wallT, H, D), steelMat)
    leftWall.position.set(-W / 2 + wallT / 2, H / 2, 0)
    addPart(leftWall, true, true)

    const rightWall = new T.Mesh(new T.BoxGeometry(wallT, H, D), steelMat)
    rightWall.position.set(W / 2 - wallT / 2, H / 2, 0)
    addPart(rightWall, true, true)

    const backWall = new T.Mesh(new T.BoxGeometry(W, H, wallT), darkSteelMat)
    backWall.position.set(0, H / 2, -D / 2 + wallT / 2)
    addPart(backWall, true, true)

    // 3. Ceiling + glowing LED diffuser + interior cabin light
    const ceiling = new T.Mesh(new T.BoxGeometry(W, 0.26 * S, D), darkSteelMat)
    ceiling.position.set(0, H - 0.13 * S, 0)
    addPart(ceiling, false, true)

    const ledDiffuser = new T.Mesh(
      new T.BoxGeometry(W * 0.62, 0.08 * S, D * 0.56),
      new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#e6f4ff', emissiveIntensity: 0.9, roughness: 0.2 }),
    )
    ledDiffuser.position.set(0, H - 0.28 * S, 0)
    addPart(ledDiffuser, false, false)

    const cabinLight = new T.PointLight('#f5f9ff', 14, 18 * S, 1.3)
    cabinLight.position.set(0, H - 1.2 * S, 0.2 * S)
    cabinLight.userData.elevatorLight = true
    g.add(cabinLight)

    // 4. Brushed steel handrails (back + left + right walls)
    const railBack = new T.Mesh(new T.CylinderGeometry(0.08 * S, 0.08 * S, W - 0.9 * S, 14), railMat)
    railBack.rotation.z = Math.PI / 2
    railBack.position.set(0, 2.55 * S, -D / 2 + 0.42 * S)
    addPart(railBack, true, true)

    for (const sx of [-1, 1]) {
      const rSide = new T.Mesh(new T.CylinderGeometry(0.075 * S, 0.075 * S, D - 1.4 * S, 14), railMat)
      rSide.rotation.x = Math.PI / 2
      rSide.position.set(sx * (W / 2 - 0.42 * S), 2.55 * S, -0.1 * S)
      addPart(rSide, true, true)
    }

    // 5. Real Planar Back Mirror Wall (with CPU fallback & _FK_IN_REFLECTOR recursion guard)
    const mirrorW = W * 0.78
    const mirrorH = H * 0.56
    const mirrorY = 5.45 * S
    const mirrorZ = -D / 2 + wallT + 0.06 * S

    const mirrorFrame = new T.Mesh(new T.BoxGeometry(mirrorW + 0.24 * S, mirrorH + 0.24 * S, 0.08 * S), trimMat)
    mirrorFrame.position.set(0, mirrorY, mirrorZ - 0.02 * S)
    addPart(mirrorFrame, false, true)

    const mirrorGeo = new T.PlaneGeometry(mirrorW, mirrorH)
    const mirror = new Reflector(mirrorGeo, {
      color: new T.Color('#d2e2f2'),
      textureWidth: 512,
      textureHeight: 512,
      clipBias: 0.003,
      multisample: 0,
    })
    mirror.position.set(0, mirrorY, mirrorZ + 0.03 * S)
    mirror.userData.elevator = true
    mirror.userData.noCut = true
    mirror.userData.noBatch = true
    mirror.userData.af = true
    mirror.userData.tex = 'none'
    mirror.frustumCulled = false

    const mirrorFallback = new T.Mesh(
      mirrorGeo.clone(),
      new T.MeshStandardMaterial({ color: '#b8cbe0', metalness: 0.92, roughness: 0.12 }),
    )
    mirrorFallback.position.copy(mirror.position)
    mirrorFallback.visible = false
    mirrorFallback.frustumCulled = false
    mirrorFallback.userData.elevator = true
    mirrorFallback.userData.noCut = true
    mirrorFallback.userData.tex = 'none'

    const origBefore = mirror.onBeforeRender.bind(mirror)
    mirror.onBeforeRender = function (renderer, scene, camera, geometry, material, group) {
      if (scene?.overrideMaterial) return
      if (globalThis._FK_IN_REFLECTOR) return
      const cpu = globalThis.FK_COMPUTE_MODE === 'cpu'
      mirror.visible = !cpu
      mirrorFallback.visible = cpu
      if (cpu) return
      globalThis._FK_IN_REFLECTOR = true
      try {
        origBefore(renderer, scene, camera, geometry, material, group)
      } finally {
        globalThis._FK_IN_REFLECTOR = false
      }
    }
    g.add(mirror, mirrorFallback)

    // 6. Front Portal Frame, Landing Accent Trim Strips & Dual Sliding Doors
    const doorOpenW = W * 0.72
    const sideJambW = (W - doorOpenW) / 2
    const doorH = 8.1 * S
    const frontZ = D / 2 - 0.16 * S

    for (const sx of [-1, 1]) {
      const jamb = new T.Mesh(new T.BoxGeometry(sideJambW, H, 0.34 * S), darkSteelMat)
      jamb.position.set(sx * (W / 2 - sideJambW / 2), H / 2, frontZ)
      addPart(jamb, true, true)

      // Theme accent LED pillar strip (changes color dynamically when arriving at destination floor)
      const pillarLed = new T.Mesh(
        new T.BoxGeometry(0.1 * S, doorH, 0.08 * S),
        new T.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.9, roughness: 0.25 }),
      )
      pillarLed.position.set(sx * (doorOpenW / 2 + 0.14 * S), doorH / 2, frontZ + 0.18 * S)
      pillarLed.userData.themeLed = true
      addPart(pillarLed, false, false)
    }

    const lintel = new T.Mesh(new T.BoxGeometry(doorOpenW + 0.2 * S, H - doorH, 0.34 * S), darkSteelMat)
    lintel.position.set(0, doorH + (H - doorH) / 2, frontZ)
    addPart(lintel, true, true)

    // Sliding Door Leaves (left & right)
    const leafW = doorOpenW / 2 + 0.04 * S
    const doorMat = new T.MeshStandardMaterial({ color: '#aeb8c6', metalness: 0.76, roughness: 0.24 })
    const doorL = new T.Mesh(new T.BoxGeometry(leafW, doorH, 0.12 * S), doorMat)
    doorL.position.set(-leafW / 2, doorH / 2, frontZ - 0.04 * S)
    addPart(doorL, true, true)

    const doorR = new T.Mesh(new T.BoxGeometry(leafW, doorH, 0.12 * S), doorMat)
    doorR.position.set(leafW / 2, doorH / 2, frontZ - 0.04 * S)
    addPart(doorR, true, true)

    // 7. Recessed Flush Control Panel (mounted cleanly on inner right wall near front door — zero floating buttons)
    const panelGroup = new T.Group()
    panelGroup.position.set(W / 2 - wallT - 0.02 * S, 4.35 * S, D / 2 - 1.35 * S)
    panelGroup.rotation.y = -Math.PI / 2 // Faces inward (-x) toward actors in the cabin
    panelGroup.userData.elevator = true
    panelGroup.userData.noCut = true
    g.add(panelGroup)

    const bezel = new T.Mesh(
      new T.BoxGeometry(1.15 * S, 3.25 * S, 0.1 * S),
      new T.MeshStandardMaterial({
        color: '#1b222c',
        metalness: 0.55,
        roughness: 0.35,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -2,
      }),
    )
    bezel.frustumCulled = false
    panelGroup.add(bezel)

    // Inner small aligned floor buttons (3 columns x 5 rows = 15 numbered floors, strictly flush inside bezel)
    const totalBtns = Math.max(4, Math.min(15, Number(maxFloors) || 15))
    const cols = 3
    const rows = Math.ceil(totalBtns / cols)
    const btnMeshes = []
    const btnInactiveTex = new Map()
    const btnActiveTex = new Map()

    for (let i = 0; i < totalBtns; i++) {
      const floorNo = i + 1
      const cIdx = i % cols
      const rIdx = Math.floor(i / cols)
      const bx = (cIdx - 1) * 0.31 * S
      const by = (0.38 - (rIdx / Math.max(1, rows - 1)) * 1.48) * S
      const tIdle = makeButtonBadgeTex(T, floorNo, false)
      const tAct = makeButtonBadgeTex(T, floorNo, true)
      btnInactiveTex.set(floorNo, tIdle)
      btnActiveTex.set(floorNo, tAct)

      const bMat = new T.MeshStandardMaterial({
        map: tIdle,
        emissive: new T.Color('#000000'),
        emissiveMap: tIdle,
        emissiveIntensity: 0.0,
        roughness: 0.35,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -5,
      })
      const btn = new T.Mesh(new T.CylinderGeometry(0.115 * S, 0.115 * S, 0.04 * S, 16), bMat)
      btn.rotation.x = Math.PI / 2
      btn.position.set(bx, by, 0.058 * S) // Strictly seated 0.008*S proud of the 0.1*S bezel face
      btn.frustumCulled = false
      btn.userData.elevator = true
      btn.userData.noCut = true
      panelGroup.add(btn)
      btnMeshes.push({ floorNo, mesh: btn, mat: bMat })
    }

    // 8. Live Digital Floor Display (above button panel AND exterior lintel)
    const dispCanvas = document.createElement('canvas')
    dispCanvas.width = 256
    dispCanvas.height = 112
    drawDisplay(dispCanvas, Number(fromFloor) || 2, toFloor > fromFloor ? 1 : -1, '#38bdf8')
    const dispTex = new T.CanvasTexture(dispCanvas)
    dispTex.colorSpace = T.SRGBColorSpace

    const dispMat = new T.MeshStandardMaterial({
      map: dispTex,
      emissive: new T.Color('#ffffff'),
      emissiveMap: dispTex,
      emissiveIntensity: 0.72,
      roughness: 0.2,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -5,
    })

    const panelDisplay = new T.Mesh(new T.PlaneGeometry(0.86 * S, 0.42 * S), dispMat)
    panelDisplay.position.set(0, 1.15 * S, 0.058 * S)
    panelDisplay.frustumCulled = false
    panelGroup.add(panelDisplay)

    const transomDisplay = new T.Mesh(new T.PlaneGeometry(1.65 * S, 0.72 * S), dispMat)
    transomDisplay.position.set(0, doorH + 0.74 * S, frontZ + 0.19 * S)
    transomDisplay.frustumCulled = false
    addPart(transomDisplay, false, false)

    // Exterior corridor floor theme backdrop trim frame
    const landingBack = new T.Mesh(
      new T.BoxGeometry(W + 0.5 * S, H, 0.18 * S),
      new T.MeshStandardMaterial({ color: FLOOR_THEMES.lobby.wall, roughness: 0.7 }),
    )
    landingBack.position.set(0, H / 2, frontZ + 0.04 * S)
    landingBack.visible = false // Only visual accent via trim/pillars so doorway remains open
    g.add(landingBack)

    g.userData.elParts = {
      S,
      W,
      D,
      H,
      leafW,
      doorL,
      doorR,
      doorOpenW,
      frontZ,
      trimMat,
      cabinLight,
      ledDiffuser,
      dispCanvas,
      dispTex,
      btnMeshes,
      btnInactiveTex,
      btnActiveTex,
      themeLeds: g.children.filter((ch) => ch.userData?.themeLed),
      lastDispKey: '',
      lastActiveFloor: -1,
    }
    return g
  },

  update(root, {
    te = 0,
    shotTe = 0,
    fromFloor = 2,
    toFloor = 15,
    travelDur = 2.4,
    travelDelay = 0.25,
    door = 'auto', // 'open' | 'closed' | 'open-arrive' | 'close-go' | 'auto' | number 0..1
    fromTheme = 'lobby',
    toTheme = 'penthouse',
  } = {}) {
    const g = root.userData.g ?? root
    const P = g.userData.elParts
    if (!P) return

    const f0 = Math.round(Number(fromFloor) || 1)
    const f1 = Math.round(Number(toFloor) || f0)
    const delay = Math.max(0, Number(travelDelay) || 0)
    const dur = Math.max(0.4, Number(travelDur) || 2.4)
    const localT = Math.max(0, te)
    const prog = Math.max(0, Math.min(1, (localT - delay) / dur))
    const smooth = prog * prog * (3 - 2 * prog)
    const curFloor = Math.round(f0 + (f1 - f0) * smooth)
    const dir = f1 > f0 ? (prog < 1 ? 1 : 0) : f1 < f0 ? (prog < 1 ? -1 : 0) : 0

    // Door animation (0 = closed, 1 = open)
    let openAmt = 0
    if (typeof door === 'number') {
      openAmt = Math.max(0, Math.min(1, door))
    } else if (door === 'open') {
      openAmt = Math.min(1, shotTe / 0.55)
    } else if (door === 'closed') {
      openAmt = 0
    } else if (door === 'close-go') {
      openAmt = Math.max(0, 1 - localT / Math.max(0.25, delay + 0.3))
    } else {
      // 'auto' or 'open-arrive': closed during travel, opens cleanly upon arrival
      if (prog >= 0.99) {
        const afterArrive = Math.max(0, localT - (delay + dur))
        openAmt = Math.min(1, afterArrive / 0.55)
      } else {
        openAmt = 0
      }
    }
    const eOpen = openAmt * openAmt * (3 - 2 * openAmt)
    const slide = P.leafW * 0.92 * eOpen
    P.doorL.position.x = -P.leafW / 2 - slide
    P.doorR.position.x = P.leafW / 2 + slide

    // Theme blend (fromFloor theme -> toFloor penthouse/neon/etc. theme upon arrival)
    const thA = FLOOR_THEMES[fromTheme] ?? FLOOR_THEMES.lobby
    const thB = FLOOR_THEMES[toTheme] ?? FLOOR_THEMES.penthouse
    const themeMix = prog >= 0.95 ? Math.min(1, (prog - 0.95) * 20 + eOpen * 0.5) : 0
    const activeTheme = themeMix > 0.5 ? thB : thA

    for (const led of P.themeLeds) {
      led.material.color.set(activeTheme.strip)
      led.material.emissive.set(activeTheme.strip)
    }
    P.trimMat.color.set(activeTheme.trim)
    P.cabinLight.color.set(activeTheme.glow)

    // Update active floor button glow on recessed control panel
    const targetBtnFloor = prog >= 1 ? curFloor : f1
    if (P.lastActiveFloor !== targetBtnFloor) {
      P.lastActiveFloor = targetBtnFloor
      for (const b of P.btnMeshes) {
        const isTarget = b.floorNo === targetBtnFloor
        const tex = isTarget ? P.btnActiveTex.get(b.floorNo) : P.btnInactiveTex.get(b.floorNo)
        b.mat.map = tex
        b.mat.emissiveMap = tex
        b.mat.emissive.set(isTarget ? '#38bdf8' : '#000000')
        b.mat.emissiveIntensity = isTarget ? 1.25 : 0.0
        b.mat.needsUpdate = true
      }
    }

    // Update digital display CanvasTexture only on actual floor/direction change
    const dispKey = `${curFloor}:${dir}:${activeTheme.strip}`
    if (P.lastDispKey !== dispKey) {
      P.lastDispKey = dispKey
      drawDisplay(P.dispCanvas, curFloor, dir, activeTheme.strip)
      P.dispTex.needsUpdate = true
    }

    // Subtle elevator motion hum micro-vibration during travel (zero camera shake conflict)
    const moving = prog > 0.02 && prog < 0.98
    P.ledDiffuser.material.emissiveIntensity = moving ? 0.85 + Math.sin(te * 24) * 0.08 : 0.95
  },
}
