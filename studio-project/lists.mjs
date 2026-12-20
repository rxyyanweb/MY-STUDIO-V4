// node lists.mjs [what]: every name a story may use, read live from the engine (never a stale copy in the guide).
//   what: genres | builds | rooms | faces | styles | roles | personalities | gestures | loops | sequences | custom | models | cameras | frames | captions | weather | lighting | sounds | beds | moods | sfx | hairs | outfits | all (default)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const ROOT = path.dirname(fileURLToPath(import.meta.url)), rd = (f) => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8') } catch { return '' } }
const keysOf = (src, head) => { const a = src.indexOf(head); if (a < 0) return []; let depth = 0, i = src.indexOf('{', a), out = [], tok = ''
  for (; i < src.length; i++) { const ch = src[i]; if (ch === '{') { depth++; if (depth === 1) { tok = ''; continue } } if (ch === '}') { depth--; if (depth === 0) break }
    if (depth === 1) { if (/[\w' -]/.test(ch)) tok += ch; else if (ch === ':') { const k = tok.trim().replace(/^'|'$/g, ''); if (k && !/\s{2,}/.test(k)) out.push(k); tok = '' } else if (ch === ',' || ch === '\n') tok = '' } }
  return [...new Set(out)] }
const L = {}
L.genres = Object.entries((await import('./genre.mjs')).GENRES).map(([k, g]) => `${k}: ${g.premise}`)
{ const places = rd('lib/blocky/places.js'), building = rd('lib/blocky/building.js')
  const worlds = (/WORLD_KINDS = \[([^\]]*)\]/.exec(places)?.[1] ?? '').match(/'([^']+)'/g)?.map((x) => x.slice(1, -1)) ?? []
  L.builds = [`world:<kind>   kinds: ${worlds.join(', ')}`, `building:<type>:<room>   types: ${keysOf(building, 'export const BUILDINGS').join(', ')}`, 'city:<building type>   (the outside of that building on a town street)', 'rooms: see "rooms"']
  L.rooms = keysOf(places, '\nconst KINDS = {') }
{ const pack = JSON.parse(rd('faces/pack.json') || '{}'), fp = await import('./lib/blocky/facepair.js')
  L.faces = [...new Set([...Object.keys(pack.faces ?? {}), ...Object.keys(fp.EXPR ?? {}), 'neutral', 'talk', 'smirk', 'cry', 'laugh', 'scream', 'shout'])].sort()
  L.roles = Object.keys(fp.ROLE_THEMES ?? {}); L.personalities = Object.keys(fp.PERSONALITY_THEMES ?? {}) }
{ const st = await import('./lib/blocky/style.js').catch(() => null); L.styles = st ? Object.entries(st.STYLES).map(([k, v]) => `${k}: ${v.why ?? ''}`) : [] }
{ const an = await import('./lib/blocky/anim.js'); L.gestures = an.GESTURE_NAMES; L.loops = an.LOOP_NAMES; L.sequences = Object.keys(an.SEQUENCES ?? {})
  try { const lib = JSON.parse(fs.readFileSync(path.join((await import('node:os')).homedir(), '.roblox-shorts', 'library', 'anim.json'), 'utf8')); L.gestures = [...L.gestures, ...Object.keys(lib.gestures ?? {}).map((n) => n + ' (library)')]; L.loops = [...L.loops, ...Object.keys(lib.loops ?? {}).map((n) => n + ' (library)')]; L.sequences = [...L.sequences, ...Object.keys(lib.sequences ?? {}).map((n) => n + ' (library)')] } catch {} }
{ try { L.custom = fs.readdirSync(path.join(ROOT, 'custom')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).sort() } catch { L.custom = [] } }
{ const sk = JSON.parse(rd('shuriken.json') || '{}'), kt = JSON.parse(rd('kits/index.json') || '{}')
  const skSlugs = Object.entries(sk.kits ?? {}).flatMap(([kitName, kit]) => Object.keys(kit.models ?? {}).map((m) => `${m} (${kitName})`))
  L.models = [`kits/index.json (${Object.keys(kt).length} shipped)`, ...Object.keys(kt).slice(0, 20), `shuriken.json (${skSlugs.length} free downloadable models)`, ...skSlugs.filter((s) => /mansion|villa|school|bus|helicopter|limousine|tower|snowy|ice-palace|house/.test(s)).slice(0, 25)] }
L.cameras = ['front', 'left', 'right', 'profile-left', 'profile-right', 'low', 'top', 'wide', 'two', 'over', 'pov']
L.frames = ['medium', 'face', 'close', 'low', 'top', 'wide', 'establish', 'insert', 'ots', 'two', 'pov']
L.captions = ['viral-pop (default)', 'clean-natural', 'impact-caps', 'karaoke-pill', 'game', 'low']
L.weather = ['snow', 'rain']
L.lighting = ['day', 'bright', 'golden', 'evening', 'cinematic', 'moody', 'neon', 'winter', 'drama', 'drama-blue', 'drama-red', 'drama-gold']
{ const SY = await import('./audio/sfx.mjs').catch(() => null); L.sounds = Object.keys(SY?.SFX ?? {}); L.beds = Object.keys(SY?.BEDS ?? {}); L.moods = ['tense', 'mystery', 'curious', 'upbeat', 'playful', 'warm', 'epic', 'sad'] }
L.sfx = (/const SFX_NAMES = \[([^\]]*)\]/.exec(rd('plan-scene.mjs'))?.[1] ?? '').match(/'([^']+)'/g)?.map((x) => x.slice(1, -1)) ?? []
L.hairs = Object.entries(JSON.parse(rd('hair/index.json') || '{}')).map(([id, h]) => `${id}  ${h.name}`)
L.outfits = JSON.parse(rd('outfits/catalog.json') || '[]').map((o) => `${o.id}  ${o.name}  [${o.tags}]${o.hair === 'none' ? '  (bald: gets a Roblox hair)' : ''}`)
const want = process.argv[2] ?? 'all'
for (const [k, v] of Object.entries(L)) if (want === 'all' || want === k) console.log(`== ${k} (${v.length})\n  ${v.join(want === 'all' && v.length > 30 && !['outfits', 'faces', 'models'].includes(k) ? ', ' : '\n  ')}\n`)
if (want !== 'all' && !L[want]) console.log(`lists: ${Object.keys(L).join(', ')}`)
