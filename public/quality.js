// Shared by the inspector and the MP4 encoder. Frame indices are zero based.
export function createReport(fps) {
  const groups = new Map()
  let errors = 0, warnings = 0, unchecked = 0, frames = 0
  function add(frame, level, message, shot) {
    const key = JSON.stringify([shot,level,message])
    const prev = groups.get(key)
    if (prev) { if (prev.last !== frame) prev.count++; prev.last = frame; return }
    if (level === 'error') errors++
    else warnings++
    groups.set(key, { frame, last: frame, count: 1, level, message, shot, time: frame/fps })
  }
  return {
    add,
    record(frame, result) {
      frames++
      if (!result.covered) unchecked++
      for (const msg of result.errors ?? []) add(frame,'error',String(msg),result.shot)
      for (const msg of result.warnings ?? []) add(frame,'warning',String(msg),result.shot)
    },
    snapshot() {
      return { fps, frames, errors, warnings, unchecked,
        rows: [...groups.values()].sort((a,b) => (a.level === b.level ? a.frame-b.frame : a.level === 'error' ? -1 : 1)) }
    }
  }
}

export async function inspect(runner, total, report, progress, cancelled) {
  if (typeof runner.inspectFrames !== 'function') throw new Error('Reload the studio to enable frame checks.')
  for (let first = 0; first < total; first += 8) {
    if (cancelled()) throw new Error('Render aborted by user.')
    const end = Math.min(total, first+8)
    const results = await runner.inspectFrames(first,end)
    if (results.length !== end-first) throw new Error('Incomplete frame check. Reload the studio.')
    results.forEach((result,i) => report.record(first+i,result))
    progress(end,total)
    await new Promise(resolve => setTimeout(resolve,0))
  }
  if (cancelled()) throw new Error('Render aborted by user.')
  return report.snapshot()
}

export function exportBitrates(width,height,fps,quality) {
  const base = Math.max(width,height) >= 1600 ? 8_500_000 : 4_500_000
  const normal = Math.round(base * (fps >= 55 ? 1.45 : fps >= 45 ? 1.25 : 1))
  const scale = quality === 'ultra' ? 1.65 : quality === 'high' ? 1.28 : 1
  return [...new Set([Math.round(normal*scale/1000)*1000,normal])]
}
