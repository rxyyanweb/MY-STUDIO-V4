// Original PlotPop Shorts preset. Distances use the studio's world units.
export function shortsLook(lighting, time, place) {
  const tag = [lighting,time,place].join(' ').toLowerCase()
  const lab = /neon|laboratory|sci-fi|\blab\b/.test(tag)
  const dark = lab || /night|moody|horror|dusk|midnight/.test(tag)
  const warm = !dark && /sunset|golden|evening/.test(tag)
  // Keep faces neutral. The cool tint lives mostly in the shadows.
  return {
    sat: lab ? 1.11 : dark ? 1.04 : 1.055,
    contrast: dark ? 1.075 : 1.055,
    lift: dark ? 0.945 : 0.985,
    wb: lab ? [0.98,1.015,1.035] : warm ? [1.04,1,0.975] : [1,0.988,1.015],
    shadow: lab ? [-0.014,0.017,0.048] : dark ? [0.005,0.002,0.047] : [0.006,0.004,0.023],
    rim: lab ? ['#82e8ff',0.62] : dark ? ['#abbfff',0.53] : warm ? ['#ffcf9a',0.47] : ['#e1eeff',0.38],
    bloom: lab ? 0.135 : dark ? 0.11 : 0.054,
    threshold: lab ? 0.91 : dark ? 0.99 : 1.18
  }
}

export function shortsGlide(shot) {
  if (shot?.cut === 'hard' || ['cut','hard'].includes(shot?.transition)) return false
  return ['glide','whip'].includes(shot?.transition)
}

// A short constant-speed move with a soft stop. The frame solver sets the maximum safe travel.
export function shortsTravel(seconds, distance, frame, limit) {
  const speed = frame === 'face' || frame === 'close' ? 0.06 : frame === 'wide' ? 0.043 : 0.073
  const u = Math.max(0,seconds)
  const travel = distance * speed * (u <= 1 ? u : 1 + 0.42*(1-Math.exp(-(u-1)/0.42)))
  return Math.max(0, Math.min(limit,travel))
}

export function draftWords(line, duration) {
  const words = String(line ?? '').trim().split(/\s+/).filter(Boolean)
  const weights = words.map(w => 0.65 + Math.min(w.length,10)*0.055 + (/[,.!?]$/.test(w) ? 0.38 : 0))
  const scale = duration / (weights.reduce((a,b)=>a+b,0) || 1)
  let cursor = 0
  return words.map((word,i) => {
    const start = cursor
    cursor += weights[i]*scale
    return { word, start, end:cursor }
  })
}

export function wordAt(words, raw) {
  let lo = 0, hi = words.length
  while (lo < hi) {
    const mid = (lo+hi) >>> 1
    if (words[mid].start <= raw + 0.00001) lo = mid+1
    else hi = mid
  }
  const active = words[lo-1]
  if (!active || raw > (active.end ?? Infinity)+0.14) return ''
  return String(active.word).replace(/^[\s“”"‘’]+|[\s“”"‘’.,!?;:…]+$/gu,'')
}
