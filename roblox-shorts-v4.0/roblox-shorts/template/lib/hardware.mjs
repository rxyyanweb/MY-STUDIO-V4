// Adaptive hardware detection, 3-frame warm-up probe, and execution profile selection (v4.0).
// Automatically chooses between High-Power parallel GPU rendering, Balanced GPU rendering,
// and Low-End / CPU-only software WebGL scaling (55%-70% internal 3D canvas while keeping 2D overlays/captions 1080p).
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const SOFT = 'swiftshader'
const withLimit = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(`${what} did not answer in ${ms / 1000} s`)), ms))])

/** Locate a usable Chromium/Chrome executable (supports PUPPETEER_EXECUTABLE_PATH, system/Termux chromium, or Puppeteer's bundled browser). */
export function findBrowserExecutable() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH && fs.existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
    return process.env.PUPPETEER_EXECUTABLE_PATH
  }
  const candidates = [
    '/data/user/0/ai.antigem/files/usr/bin/chromium',
    '/data/data/com.termux/files/usr/bin/chromium',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ]
  for (const p of candidates) if (fs.existsSync(p)) return p
  if (process.platform !== 'win32') {
    for (const cmd of ['chromium', 'chromium-browser', 'google-chrome']) {
      const r = spawnSync('which', [cmd], { encoding: 'utf8' })
      if (r.status === 0 && r.stdout.trim()) return r.stdout.trim().split('\n')[0]
    }
  }
  return undefined
}

/** Probe GPU / WebGL backends and return { browser, softGL, backend, gpuName, gpuLabel, cores, totalGB, freeGB }. */
export async function detectHardware(puppeteer, { root, glFile, quiet = false } = {}) {
  const cores = Math.max(1, os.availableParallelism?.() || os.cpus()?.length || 2)
  const totalGB = os.totalmem() / 1e9
  const freeGB = os.freemem() / 1e9
  const executablePath = findBrowserExecutable()
  const hard = process.platform === 'darwin' ? ['metal'] : process.platform === 'win32' ? ['d3d11', 'gl'] : ['vulkan', 'gl-egl', 'gl']
  const known = (() => {
    try {
      const [m, at] = fs.readFileSync(glFile, 'utf8').trim().split(' ')
      return m === SOFT && Date.now() - Number(at || 0) > 3 * 864e5 ? '' : m
    } catch { return '' }
  })()
  const mine = known && (known === SOFT || hard.includes(known)) ? known : ''
  const order = process.env.FK_GL === 'software'
    ? [SOFT]
    : process.env.FK_GL
      ? [process.env.FK_GL, ...hard, SOFT]
      : mine === SOFT
        ? [SOFT]
        : mine
          ? [...new Set([mine, ...hard, SOFT])]
          : [...hard, SOFT]

  let browser = null, lastErr = null, softGL = false, backend = SOFT, gpuName = 'software'
  for (const gl of order) {
    const hardTry = gl !== SOFT
    if (order.length > 1 && !mine && !quiet) console.log(`starting the drawing browser (${hardTry ? 'graphics card: ' + gl : 'software'})...`)
    try {
      const launchOpts = {
        headless: true,
        protocolTimeout: 600000,
        timeout: hardTry ? 30000 : 90000,
        ...(executablePath ? { executablePath } : {}),
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--enable-webgl',
          '--ignore-gpu-blocklist',
          '--enable-gpu',
          `--use-angle=${gl}`,
          ...(gl === SOFT ? ['--enable-unsafe-swiftshader'] : []),
          '--autoplay-policy=no-user-gesture-required',
          '--disable-renderer-backgrounding',
          '--disable-background-timer-throttling',
          '--disable-backgrounding-occluded-windows',
        ],
      }
      browser = await puppeteer.launch(launchOpts)
      const probe = await withLimit(browser.newPage(), hardTry ? 25000 : 60000, 'the browser')
      const name = await withLimit(probe.evaluate(() => {
        const g = document.createElement('canvas').getContext('webgl2')
        if (!g) return null
        const x = g.getExtension('WEBGL_debug_renderer_info')
        return String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER))
      }), hardTry ? 25000 : 60000, 'the graphics test')
      await probe.close()
      const soft = !name || /swiftshader|llvmpipe|software|basic render/i.test(name)
      if (soft && gl !== SOFT) { await browser.close(); browser = null; continue }
      if (!name) { await browser.close(); browser = null; lastErr = new Error('no WebGL'); continue }
      softGL = soft
      backend = gl
      gpuName = soft ? 'software' : name
      if (!process.env.FK_GL && !soft && glFile) try { fs.writeFileSync(glFile, `${gl} ${Date.now()}`) } catch {}
      break
    } catch (e) {
      lastErr = e
      if (hardTry && !quiet) console.log(`  that graphics mode did not start (${String(e.message).split('\n')[0].slice(0, 80)}), trying the next`)
      try { browser?.process()?.kill('SIGKILL') } catch {}
      try { await withLimit(browser?.close() ?? Promise.resolve(), 3000, 'close') } catch {}
      browser = null
    }
  }
  if (!browser) {
    throw new Error(`the rendering browser could not start (${String(lastErr?.message).split('\n')[0]}). Run: node setup.mjs`)
  }
  const gpuLabel = softGL ? `software (${backend})` : `${gpuName} [${backend}]`
  return { browser, softGL, backend, gpuName, gpuLabel, cores, totalGB, freeGB, executablePath }
}

/** Measure actual frame render time on a 3-frame warm-up probe across the timeline. */
export async function probeWarmup(page, dur = 5, fps = 30) {
  const N = Math.max(3, Math.round(dur * fps))
  const samples = [0.05, 0.45, 0.85].map((u) => Math.min(N - 1, Math.floor(u * N)) / fps)
  const times = []
  const lumas = []
  for (const t of samples) {
    const a = Date.now()
    await page.evaluate((v) => window.frame(v), t)
    times.push(Date.now() - a)
    lumas.push(await page.evaluate(() => window.FK_LUMA?.() ?? 128))
  }
  const avgMs = times.reduce((x, y) => x + y, 0) / times.length
  const sorted = times.slice().sort((a, b) => a - b)
  return {
    times,
    avgMs,
    medMs: sorted[Math.floor(sorted.length / 2)],
    luma: lumas.reduce((x, y) => x + y, 0) / lumas.length,
  }
}

/** Choose the optimal execution profile while honoring manual CLI overrides (--res, --draft, --full, --lite, --workers). */
export function selectProfile(hw, probeMs = null, opts = {}) {
  const { cmd = 'video', resArg = 0, full = false, liteFlag = false, draft = false, workersArg = 0, storyFps = 30 } = opts
  const highCap = !hw.softGL && hw.totalGB >= 12 && hw.cores >= 6
  const balancedCap = !hw.softGL && !highCap

  let tier = highCap ? 'high-power' : balancedCap ? 'balanced' : 'low-end/cpu'
  // Auto internal 3D scale: full 1.0 on GPU, 0.55..0.70 on CPU/software WebGL (2D captions/overlays always 1080p)
  let lite = 1
  if (full) lite = 1
  else if (liteFlag) lite = 0.6
  else if (tier === 'low-end/cpu') {
    if (hw.cores >= 8 && hw.totalGB >= 8 && (probeMs == null || probeMs < 1100)) lite = 0.7
    else if (hw.freeGB < 2.2 || (probeMs != null && probeMs > 1800)) lite = 0.55
    else lite = 0.62
  } else if (tier === 'balanced' && probeMs != null && probeMs > 600) {
    lite = 0.85
  }

  // Output resolution: stills/line default to 540 unless --full or --res; video defaults to 1080 unless --res 540|720
  const res = [540, 720, 1080].includes(resArg)
    ? resArg
    : ['stills', 'line'].includes(cmd) && !full
      ? 540
      : 0

  const fps = draft ? Math.max(12, Math.round((storyFps || 30) / 2)) : 0

  // Safe parallel worker pool strictly capped by available free RAM (~2.2 GB per Chromium WebGL tab)
  const ramCap = Math.max(1, Math.floor(hw.freeGB / 2.2))
  const cpuCap = Math.max(1, Math.floor(hw.cores / 3))
  let workers = 1
  if (workersArg > 0) {
    workers = Math.max(1, Math.min(4, workersArg, Math.max(1, Math.floor(hw.freeGB / 1.2))))
  } else if (tier === 'high-power' && cmd === 'video' && (probeMs == null || probeMs < 1500)) {
    workers = Math.max(1, Math.min(4, ramCap, cpuCap))
  }

  const shadow = full ? null : tier === 'low-end/cpu' ? 512 : tier === 'balanced' ? 1024 : null
  const msaa = full ? 4 : tier === 'low-end/cpu' ? 0 : tier === 'balanced' ? 2 : 4
  const bloom = full ? true : tier === 'low-end/cpu' && probeMs != null && probeMs > 1600 ? false : true
  const ao = full ? true : tier === 'low-end/cpu' && probeMs != null && probeMs > 1800 ? false : true
  const ffmpegPreset = tier === 'high-power' ? 'fast' : 'veryfast'

  const label = `${tier} (${Math.round(lite * 100)}% 3D${res ? `, ${res}p` : ', 1080p'}, ${workers} worker${workers > 1 ? 's' : ''}, preset ${ffmpegPreset})`
  return { tier, lite, res, fps, workers, shadow, msaa, bloom, ao, ffmpegPreset, label }
}

/** Format the single-line startup report required by v4.0. */
export function formatHardwareReport(hw, profile) {
  return `HARDWARE: ${hw.cores} cores | ${hw.freeGB.toFixed(1)}/${hw.totalGB.toFixed(1)} GB RAM | GPU: ${hw.gpuLabel} | PROFILE: ${profile.label}`
}
