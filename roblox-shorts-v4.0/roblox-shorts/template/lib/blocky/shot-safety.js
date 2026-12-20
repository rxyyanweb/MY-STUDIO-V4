// Sweep the whole lens path against nearby solids, including gaps between rendered frames.
export function segmentHits(a,b,box,pad = 0.12) {
  let near = 0, far = 1
  for (const axis of ['x','y','z']) {
    const v = b[axis]-a[axis], lo = box.min[axis]-pad, hi = box.max[axis]+pad
    if (Math.abs(v) < 1e-8) {
      if (a[axis] < lo || a[axis] > hi) return false
    } else {
      const x = (lo-a[axis])/v, y = (hi-a[axis])/v
      near = Math.max(near,Math.min(x,y))
      far = Math.min(far,Math.max(x,y))
      if (near > far) return false
    }
  }
  return true
}

export function glidePoint(a,b,arc,u) {
  return a.clone().lerp(b,u).addScaledVector(arc,Math.sin(Math.PI*u))
}

export function chooseGlide(a,b,arc,boxes) {
  const solids = boxes.filter(x => !x.cut)
  const clear = (p,q) => !solids.some(box => segmentHits(p,q,box))
  if (arc.lengthSq() > 0) {
    let p = a
    for (let i = 1; i <= 12; i++) {
      const q = glidePoint(a,b,arc,i/12)
      if (!clear(p,q)) break
      if (i === 12) return arc
      p = q
    }
  }
  return clear(a,b) ? arc.clone().set(0,0,0) : null
}

export function resetHistory({ cut, still, transition, changedShot, changedScene, dt, fps, distance }) {
  return !!(cut || still || changedScene || (changedShot && !transition) ||
    !(dt > 0 && dt <= Math.min(0.15, 2.5 / Math.max(1, fps))) || distance > 12)
}
