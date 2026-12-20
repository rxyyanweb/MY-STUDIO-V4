import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const moduleDir = path.dirname(__filename);
const __dirname = path.basename(moduleDir) === 'dist' ? path.dirname(moduleDir) : moduleDir;

const PORT = Number(process.env.PORT || 3000);

const STUDIO_DIR = path.join(__dirname, 'studio-project');
const PUBLIC_DIR = path.join(__dirname, 'public');
const TEMPLATE_DIR = path.join(__dirname, 'roblox-shorts-v4.0', 'roblox-shorts', 'template');
const UPDATES_DIR = path.join(__dirname, 'studio-updates');
const UPDATES_MANIFEST_PATH = path.join(UPDATES_DIR, 'manifest.json');

const BRAND_DIR = path.join(STUDIO_DIR, 'textures', 'brand');
const BRAND_META_PATH = path.join(BRAND_DIR, 'brand.json');
const BRAND_HISTORY_DIR = path.join(BRAND_DIR, 'history');
const BRAND_HISTORY_META_PATH = path.join(BRAND_DIR, 'history.json');
const LOGO_PATH = path.join(BRAND_DIR, 'logo.png');
const BANNER_PATH = path.join(BRAND_DIR, 'banner.png');
const DEFAULT_LOGO_PATH = path.join(BRAND_DIR, 'default-logo.png');
const DEFAULT_BANNER_PATH = path.join(BRAND_DIR, 'default-banner.png');

const DEFAULT_LOGO_URL = '/assets/aistudio/new_logo_ee9c88a8.png';
const DEFAULT_BANNER_URL = '/assets/aistudio/new_best_c441954c.png';
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_HISTORY_ITEMS = 24;

interface BrandMeta {
  isCustomLogo: boolean;
  isCustomBanner: boolean;
  activeHistoryId?: string;
  updatedAt: number;
}

interface BrandHistoryItem {
  id: string;
  label: string;
  createdAt: number;
  isoTime: string;
  hasCustomLogo: boolean;
  hasCustomBanner: boolean;
  logoUrl: string;
  bannerUrl: string;
  isDefault?: boolean;
}

interface UpdateFileEntry {
  path: string;
  sizeBytes: number;
}

interface StudioUpdatePack {
  id: string;
  folder: string;
  name: string;
  summary: string;
  createdAt: number;
  date: string;
  time: string;
  sizeBytes: number;
  sizeHuman: string;
  files: UpdateFileEntry[];
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let val = bytes;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val >= 100 || idx === 0 ? Math.round(val) : val.toFixed(2)} ${units[idx]}`;
}

function getDirSizeBytes(dirPath: string): number {
  if (!fs.existsSync(dirPath)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) total += getDirSizeBytes(full);
    else if (entry.isFile()) total += fs.statSync(full).size;
  }
  return total;
}

function safeId(raw: unknown): string {
  const s = String(raw ?? '').trim();
  return /^[a-zA-Z0-9_-]{1,64}$/.test(s) ? s : '';
}

function slugify(raw: unknown): string {
  const s = String(raw ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return s || 'asset-pack';
}

function getExpectedPasscode(): string {
  const configured = String(process.env.STUDIO_BRAND_PASSCODE || '').trim();
  return configured;
}

function verifyPasscode(candidate: unknown): boolean {
  const input = Buffer.from(String(candidate ?? '').trim(), 'utf8');
  const expected = Buffer.from(getExpectedPasscode(), 'utf8');
  if (!input.length || input.length !== expected.length) return false;
  return crypto.timingSafeEqual(input, expected);
}

function ensureBrandDefaults(): void {
  fs.mkdirSync(BRAND_DIR, { recursive: true });
  fs.mkdirSync(BRAND_HISTORY_DIR, { recursive: true });
  const fallbackLogo = path.join(PUBLIC_DIR, 'assets', 'aistudio', 'new_logo_ee9c88a8.png');
  const fallbackBanner = path.join(PUBLIC_DIR, 'assets', 'aistudio', 'new_best_c441954c.png');
  if (!fs.existsSync(DEFAULT_LOGO_PATH)) {
    if (fs.existsSync(LOGO_PATH)) fs.copyFileSync(LOGO_PATH, DEFAULT_LOGO_PATH);
    else if (fs.existsSync(fallbackLogo)) fs.copyFileSync(fallbackLogo, DEFAULT_LOGO_PATH);
  }
  if (!fs.existsSync(DEFAULT_BANNER_PATH)) {
    if (fs.existsSync(BANNER_PATH)) fs.copyFileSync(BANNER_PATH, DEFAULT_BANNER_PATH);
    else if (fs.existsSync(fallbackBanner)) fs.copyFileSync(fallbackBanner, DEFAULT_BANNER_PATH);
  }
  if (!fs.existsSync(LOGO_PATH) && fs.existsSync(DEFAULT_LOGO_PATH)) {
    fs.copyFileSync(DEFAULT_LOGO_PATH, LOGO_PATH);
  }
  if (!fs.existsSync(BANNER_PATH) && fs.existsSync(DEFAULT_BANNER_PATH)) {
    fs.copyFileSync(DEFAULT_BANNER_PATH, BANNER_PATH);
  }
  if (!fs.existsSync(BRAND_META_PATH)) {
    fs.writeFileSync(
      BRAND_META_PATH,
      JSON.stringify(
        {
          isCustomLogo: false,
          isCustomBanner: false,
          activeHistoryId: 'default-plotpop',
          updatedAt: Date.now(),
        },
        null,
        2,
      ) + '\n',
      'utf8',
    );
  }
  if (!fs.existsSync(BRAND_HISTORY_META_PATH)) {
    const initial: BrandHistoryItem[] = [
      {
        id: 'default-plotpop',
        label: 'PlotPop Frenzy Default',
        createdAt: Date.now(),
        isoTime: new Date().toISOString(),
        hasCustomLogo: false,
        hasCustomBanner: false,
        logoUrl: DEFAULT_LOGO_URL,
        bannerUrl: DEFAULT_BANNER_URL,
        isDefault: true,
      },
    ];
    fs.writeFileSync(BRAND_HISTORY_META_PATH, JSON.stringify(initial, null, 2) + '\n', 'utf8');
  }
}

function readBrandMeta(): BrandMeta {
  ensureBrandDefaults();
  try {
    const parsed = JSON.parse(fs.readFileSync(BRAND_META_PATH, 'utf8'));
    return {
      isCustomLogo: Boolean(parsed?.isCustomLogo),
      isCustomBanner: Boolean(parsed?.isCustomBanner),
      activeHistoryId: safeId(parsed?.activeHistoryId) || (parsed?.isCustomLogo || parsed?.isCustomBanner ? 'custom-current' : 'default-plotpop'),
      updatedAt: Number(parsed?.updatedAt) || Date.now(),
    };
  } catch {
    return { isCustomLogo: false, isCustomBanner: false, activeHistoryId: 'default-plotpop', updatedAt: Date.now() };
  }
}

function writeBrandMeta(meta: BrandMeta): void {
  fs.mkdirSync(BRAND_DIR, { recursive: true });
  fs.writeFileSync(BRAND_META_PATH, JSON.stringify(meta, null, 2) + '\n', 'utf8');
}

function readBrandHistory(): BrandHistoryItem[] {
  ensureBrandDefaults();
  try {
    const parsed = JSON.parse(fs.readFileSync(BRAND_HISTORY_META_PATH, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x) => x && safeId(x.id));
  } catch {
    return [];
  }
}

function writeBrandHistory(items: BrandHistoryItem[]): void {
  fs.mkdirSync(BRAND_DIR, { recursive: true });
  fs.writeFileSync(BRAND_HISTORY_META_PATH, JSON.stringify(items, null, 2) + '\n', 'utf8');
}

function buildBrandResponse(meta: BrandMeta) {
  const v = meta.updatedAt || Date.now();
  return {
    ok: true,
    isCustomLogo: meta.isCustomLogo,
    isCustomBanner: meta.isCustomBanner,
    activeHistoryId: meta.activeHistoryId || 'default-plotpop',
    updatedAt: v,
    logoUrl: meta.isCustomLogo ? `/textures/brand/logo.png?v=${v}` : DEFAULT_LOGO_URL,
    bannerUrl: meta.isCustomBanner ? `/textures/brand/banner.png?v=${v}` : DEFAULT_BANNER_URL,
  };
}

function hasValidImageMagicBytes(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return true;
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return true;
  }
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return true;
  }
  return false;
}

function decodeImageDataUrl(dataUrl: unknown): Buffer {
  const raw = String(dataUrl ?? '').trim();
  const match = raw.match(/^data:image\/(?:png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) {
    throw new Error('Invalid image format. Please upload a PNG, JPG, or WEBP image.');
  }
  const buf = Buffer.from(match[1].replace(/\s+/g, ''), 'base64');
  if (!buf.length || buf.length > MAX_IMAGE_BYTES) {
    throw new Error('Image size must be between 1 byte and 8 MB.');
  }
  if (!hasValidImageMagicBytes(buf)) {
    throw new Error('Uploaded file failed image header validation (PNG/JPG/WEBP required).');
  }
  return buf;
}

function syncFileToTargetDir(srcFile: string, targetDir: string, filename: string): void {
  if (!fs.existsSync(srcFile)) return;
  const resolvedSrc = fs.realpathSync(srcFile);
  fs.mkdirSync(targetDir, { recursive: true });
  const destFile = path.join(targetDir, filename);
  try {
    if (fs.existsSync(destFile) && fs.realpathSync(destFile) === resolvedSrc) {
      return;
    }
  } catch {
    // Proceed to copy
  }
  fs.copyFileSync(resolvedSrc, destFile);
}

function copyDirRecursive(srcDir: string, destDir: string): void {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) continue;
    const src = path.join(srcDir, entry.name);
    const dst = path.join(destDir, entry.name);
    if (entry.isDirectory()) copyDirRecursive(src, dst);
    else if (entry.isFile()) fs.copyFileSync(src, dst);
  }
}

function syncBrandToPublicAndTemplate(): void {
  const files = ['logo.png', 'banner.png', 'default-logo.png', 'default-banner.png', 'brand.json', 'history.json'];
  const targets = [
    path.join(PUBLIC_DIR, 'textures', 'brand'),
    path.join(TEMPLATE_DIR, 'textures', 'brand'),
  ];
  for (const targetDir of targets) {
    const targetParent = path.dirname(path.dirname(targetDir));
    if (!fs.existsSync(targetParent)) continue;
    for (const file of files) {
      syncFileToTargetDir(path.join(BRAND_DIR, file), targetDir, file);
    }
    copyDirRecursive(BRAND_HISTORY_DIR, path.join(targetDir, 'history'));
  }
}

function ensureUpdatesRepo(): StudioUpdatePack[] {
  fs.mkdirSync(UPDATES_DIR, { recursive: true });
  if (!fs.existsSync(UPDATES_MANIFEST_PATH)) {
    fs.writeFileSync(UPDATES_MANIFEST_PATH, JSON.stringify({ updates: [] }, null, 2) + '\n', 'utf8');
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(UPDATES_MANIFEST_PATH, 'utf8'));
    const list: StudioUpdatePack[] = Array.isArray(parsed?.updates) ? parsed.updates : [];
    // Re-verify sizes against disk cleanly
    const verified = list
      .filter((u) => u && typeof u.folder === 'string' && !u.folder.includes('..'))
      .map((u) => {
        const dir = path.resolve(UPDATES_DIR, u.folder);
        if (!dir.startsWith(UPDATES_DIR + path.sep) || !fs.existsSync(dir)) return u;
        const sizeBytes = getDirSizeBytes(dir);
        return {
          ...u,
          sizeBytes,
          sizeHuman: formatBytes(sizeBytes),
        };
      });
    return verified;
  } catch {
    return [];
  }
}

function writeUpdatesManifest(updates: StudioUpdatePack[]): void {
  fs.mkdirSync(UPDATES_DIR, { recursive: true });
  fs.writeFileSync(UPDATES_MANIFEST_PATH, JSON.stringify({ updates }, null, 2) + '\n', 'utf8');
}

const ALLOWED_CAPTURE_ROOTS = new Set(['custom', 'scenes', 'models', 'textures', 'styles', 'kits', 'places']);

function resolveStudioAssetFile(relPathRaw: unknown): { rel: string; abs: string } | null {
  const rel = String(relPathRaw ?? '')
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .trim();
  if (!rel || rel.includes('..') || rel.startsWith('.')) return null;
  const top = rel.split('/')[0];
  if (!ALLOWED_CAPTURE_ROOTS.has(top)) return null;
  const abs = path.resolve(STUDIO_DIR, rel);
  if (!abs.startsWith(STUDIO_DIR + path.sep)) return null;
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) return null;
  return { rel, abs };
}

function collectDefaultCapturableAssets(): string[] {
  const candidates: string[] = [];
  const customDir = path.join(STUDIO_DIR, 'custom');
  if (fs.existsSync(customDir)) {
    for (const entry of fs.readdirSync(customDir, { withFileTypes: true })) {
      if (entry.isFile() && !entry.name.startsWith('.')) {
        candidates.push(`custom/${entry.name}`);
      }
    }
  }
  const storyScene = path.join(STUDIO_DIR, 'scenes', 'story.js');
  if (fs.existsSync(storyScene)) {
    candidates.push('scenes/story.js');
  }
  return candidates;
}

function emptyDirectoryContents(dirPath: string): { freedBytes: number; removedCount: number } {
  if (!fs.existsSync(dirPath)) return { freedBytes: 0, removedCount: 0 };
  let freedBytes = 0;
  let removedCount = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (entry.name.startsWith('.git')) continue;
    const full = path.join(dirPath, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      const sub = emptyDirectoryContents(full);
      freedBytes += sub.freedBytes;
      removedCount += sub.removedCount;
      try {
        fs.rmdirSync(full);
      } catch {
        // Ignore non-empty
      }
    } else if (entry.isFile()) {
      const st = fs.statSync(full);
      freedBytes += st.size;
      fs.unlinkSync(full);
      removedCount++;
    }
  }
  return { freedBytes, removedCount };
}

async function startServer() {
  ensureBrandDefaults();
  syncBrandToPublicAndTemplate();
  ensureUpdatesRepo();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '24mb' }));

  app.get('/api/brand', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(buildBrandResponse(readBrandMeta()));
  });

  app.get('/api/brand/history', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const meta = readBrandMeta();
    const items = readBrandHistory();
    res.json({
      ok: true,
      activeHistoryId: meta.activeHistoryId || 'default-plotpop',
      items,
    });
  });

  app.post('/api/brand/verify', (req, res) => {
    if (!getExpectedPasscode()) {
      res.status(503).json({ ok: false, error: 'Set STUDIO_BRAND_PASSCODE in the local .env file and restart the studio.' });
      return;
    }
    if (!verifyPasscode(req.body?.passcode)) {
      res.status(403).json({ ok: false, error: 'Incorrect passcode.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/brand/save', (req, res) => {
    try {
      if (!verifyPasscode(req.body?.passcode)) {
        res.status(403).json({ ok: false, error: 'Incorrect or expired passcode.' });
        return;
      }
      const { logoDataUrl, bannerDataUrl, label } = req.body || {};
      if (!logoDataUrl && !bannerDataUrl) {
        res.status(400).json({ ok: false, error: 'Please provide a logo or banner image.' });
        return;
      }

      const meta = readBrandMeta();
      if (logoDataUrl) {
        const logoBuf = decodeImageDataUrl(logoDataUrl);
        fs.writeFileSync(LOGO_PATH, logoBuf);
        meta.isCustomLogo = true;
      }
      if (bannerDataUrl) {
        const bannerBuf = decodeImageDataUrl(bannerDataUrl);
        fs.writeFileSync(BANNER_PATH, bannerBuf);
        meta.isCustomBanner = true;
      }

      const now = Date.now();
      const historyId = `brand_${now}_${crypto.randomBytes(2).toString('hex')}`;
      const snapDir = path.join(BRAND_HISTORY_DIR, historyId);
      fs.mkdirSync(snapDir, { recursive: true });
      if (fs.existsSync(LOGO_PATH)) fs.copyFileSync(LOGO_PATH, path.join(snapDir, 'logo.png'));
      if (fs.existsSync(BANNER_PATH)) fs.copyFileSync(BANNER_PATH, path.join(snapDir, 'banner.png'));

      const cleanLabel = String(label ?? '').trim().slice(0, 48) || `Brand Pack ${new Date(now).toISOString().slice(0, 16).replace('T', ' ')}`;
      const historyItem: BrandHistoryItem = {
        id: historyId,
        label: cleanLabel,
        createdAt: now,
        isoTime: new Date(now).toISOString(),
        hasCustomLogo: meta.isCustomLogo,
        hasCustomBanner: meta.isCustomBanner,
        logoUrl: meta.isCustomLogo ? `/textures/brand/history/${historyId}/logo.png` : DEFAULT_LOGO_URL,
        bannerUrl: meta.isCustomBanner ? `/textures/brand/history/${historyId}/banner.png` : DEFAULT_BANNER_URL,
      };

      const existing = readBrandHistory().filter((item) => item.id !== historyId);
      const defaults = existing.filter((x) => x.isDefault);
      const customs = [historyItem, ...existing.filter((x) => !x.isDefault)];
      if (customs.length > MAX_HISTORY_ITEMS) {
        const removed = customs.splice(MAX_HISTORY_ITEMS);
        for (const rem of removed) {
          const rDir = path.resolve(BRAND_HISTORY_DIR, rem.id);
          if (rDir.startsWith(BRAND_HISTORY_DIR + path.sep) && fs.existsSync(rDir)) {
            fs.rmSync(rDir, { recursive: true, force: true });
          }
        }
      }
      writeBrandHistory([...customs, ...defaults]);

      meta.activeHistoryId = historyId;
      meta.updatedAt = now;
      writeBrandMeta(meta);
      syncBrandToPublicAndTemplate();

      res.setHeader('Cache-Control', 'no-store');
      res.json({ ...buildBrandResponse(meta), historyItem });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save brand assets.';
      res.status(400).json({ ok: false, error: msg });
    }
  });

  app.post('/api/brand/select-history', (req, res) => {
    try {
      if (!verifyPasscode(req.body?.passcode)) {
        res.status(403).json({ ok: false, error: 'Incorrect or expired passcode.' });
        return;
      }
      const id = safeId(req.body?.id);
      if (!id) {
        res.status(400).json({ ok: false, error: 'Invalid history selection id.' });
        return;
      }

      ensureBrandDefaults();
      if (id === 'default-plotpop') {
        if (fs.existsSync(DEFAULT_LOGO_PATH)) fs.copyFileSync(DEFAULT_LOGO_PATH, LOGO_PATH);
        if (fs.existsSync(DEFAULT_BANNER_PATH)) fs.copyFileSync(DEFAULT_BANNER_PATH, BANNER_PATH);
        const meta: BrandMeta = {
          isCustomLogo: false,
          isCustomBanner: false,
          activeHistoryId: 'default-plotpop',
          updatedAt: Date.now(),
        };
        writeBrandMeta(meta);
        syncBrandToPublicAndTemplate();
        res.setHeader('Cache-Control', 'no-store');
        res.json(buildBrandResponse(meta));
        return;
      }

      const history = readBrandHistory();
      const target = history.find((item) => item.id === id);
      const snapDir = path.resolve(BRAND_HISTORY_DIR, id);
      if (!target || !snapDir.startsWith(BRAND_HISTORY_DIR + path.sep) || !fs.existsSync(snapDir)) {
        res.status(404).json({ ok: false, error: 'Selected brand preset not found in history.' });
        return;
      }

      const snapLogo = path.join(snapDir, 'logo.png');
      const snapBanner = path.join(snapDir, 'banner.png');
      if (target.hasCustomLogo && fs.existsSync(snapLogo)) {
        fs.copyFileSync(snapLogo, LOGO_PATH);
      } else if (fs.existsSync(DEFAULT_LOGO_PATH)) {
        fs.copyFileSync(DEFAULT_LOGO_PATH, LOGO_PATH);
      }
      if (target.hasCustomBanner && fs.existsSync(snapBanner)) {
        fs.copyFileSync(snapBanner, BANNER_PATH);
      } else if (fs.existsSync(DEFAULT_BANNER_PATH)) {
        fs.copyFileSync(DEFAULT_BANNER_PATH, BANNER_PATH);
      }

      const meta: BrandMeta = {
        isCustomLogo: Boolean(target.hasCustomLogo),
        isCustomBanner: Boolean(target.hasCustomBanner),
        activeHistoryId: id,
        updatedAt: Date.now(),
      };
      writeBrandMeta(meta);
      syncBrandToPublicAndTemplate();

      res.setHeader('Cache-Control', 'no-store');
      res.json(buildBrandResponse(meta));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to apply brand preset.';
      res.status(500).json({ ok: false, error: msg });
    }
  });

  app.post('/api/brand/reset', (req, res) => {
    try {
      if (!verifyPasscode(req.body?.passcode)) {
        res.status(403).json({ ok: false, error: 'Incorrect or expired passcode.' });
        return;
      }
      ensureBrandDefaults();
      if (fs.existsSync(DEFAULT_LOGO_PATH)) fs.copyFileSync(DEFAULT_LOGO_PATH, LOGO_PATH);
      if (fs.existsSync(DEFAULT_BANNER_PATH)) fs.copyFileSync(DEFAULT_BANNER_PATH, BANNER_PATH);

      const meta: BrandMeta = {
        isCustomLogo: false,
        isCustomBanner: false,
        activeHistoryId: 'default-plotpop',
        updatedAt: Date.now(),
      };
      writeBrandMeta(meta);
      syncBrandToPublicAndTemplate();

      res.setHeader('Cache-Control', 'no-store');
      res.json(buildBrandResponse(meta));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to reset brand assets.';
      res.status(500).json({ ok: false, error: msg });
    }
  });

  // Modular /studio-updates/ asset repository API
  app.get('/api/updates', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const updates = ensureUpdatesRepo();
    const totalSizeBytes = getDirSizeBytes(UPDATES_DIR);
    res.json({
      ok: true,
      updatesFolder: 'studio-updates',
      totalSizeBytes,
      totalSizeHuman: formatBytes(totalSizeBytes),
      updates,
    });
  });

  app.post('/api/updates/capture', (req, res) => {
    try {
      const name = String(req.body?.name ?? '').trim().slice(0, 64) || 'Reusable Studio Asset Pack';
      const summary =
        String(req.body?.summary ?? '').trim().slice(0, 240) ||
        'Captured modular custom assets and scene presets for zero-rework reuse.';
      const requestedFiles = Array.isArray(req.body?.files) && req.body.files.length
        ? req.body.files
        : collectDefaultCapturableAssets();

      const resolvedFiles: { rel: string; abs: string }[] = [];
      for (const f of requestedFiles) {
        const hit = resolveStudioAssetFile(f);
        if (hit) resolvedFiles.push(hit);
      }

      if (!resolvedFiles.length) {
        res.status(400).json({
          ok: false,
          error: 'No valid custom/scene files found to capture into /studio-updates/.',
        });
        return;
      }

      const now = Date.now();
      const iso = new Date(now).toISOString();
      const date = iso.slice(0, 10);
      const time = iso.slice(11, 19);
      const stamp = `${date}_${time.replace(/:/g, '-')}`;
      const slug = slugify(name);
      const folder = `${stamp}_${slug}`;
      const targetDir = path.resolve(UPDATES_DIR, folder);
      if (!targetDir.startsWith(UPDATES_DIR + path.sep)) {
        res.status(400).json({ ok: false, error: 'Invalid update pack folder path.' });
        return;
      }
      fs.mkdirSync(targetDir, { recursive: true });

      const fileEntries: UpdateFileEntry[] = [];
      for (const item of resolvedFiles) {
        const dest = path.resolve(targetDir, item.rel);
        if (!dest.startsWith(targetDir + path.sep)) continue;
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(item.abs, dest);
        fileEntries.push({
          path: item.rel,
          sizeBytes: fs.statSync(dest).size,
        });
      }

      const sizeBytes = getDirSizeBytes(targetDir);
      const pack: StudioUpdatePack = {
        id: folder,
        folder,
        name,
        summary,
        createdAt: now,
        date,
        time: `${time} UTC`,
        sizeBytes,
        sizeHuman: formatBytes(sizeBytes),
        files: fileEntries,
      };
      fs.writeFileSync(path.join(targetDir, 'meta.json'), JSON.stringify(pack, null, 2) + '\n', 'utf8');

      const existing = ensureUpdatesRepo().filter((u) => u.id !== pack.id);
      const updated = [pack, ...existing];
      writeUpdatesManifest(updated);

      const totalSizeBytes = getDirSizeBytes(UPDATES_DIR);
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        update: pack,
        totalSizeBytes,
        totalSizeHuman: formatBytes(totalSizeBytes),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to capture modular studio update.';
      res.status(500).json({ ok: false, error: msg });
    }
  });

  // Safe temporary cache cleanup (never deletes final.mp3, voice.mp3, story.json, custom props, or shaders)
  app.post('/api/cache/clean', (_req, res) => {
    try {
      let freedBytes = 0;
      let cleanedCount = 0;

      const safeDirs = [
        path.join(STUDIO_DIR, 'voice', 'cache'),
        path.join(PUBLIC_DIR, 'voice', 'cache'),
      ];
      for (const dir of safeDirs) {
        const result = emptyDirectoryContents(dir);
        freedBytes += result.freedBytes;
        cleanedCount += result.removedCount;
      }

      const outDir = path.join(STUDIO_DIR, 'out');
      if (fs.existsSync(outDir)) {
        for (const entry of fs.readdirSync(outDir, { withFileTypes: true })) {
          if (!entry.isFile()) continue;
          if (entry.name.endsWith('.tmp') || entry.name.endsWith('.part') || /^render-.*\.(mp4|webm)$/i.test(entry.name)) {
            const p = path.join(outDir, entry.name);
            freedBytes += fs.statSync(p).size;
            fs.unlinkSync(p);
            cleanedCount++;
          }
        }
      }

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        freedBytes,
        freedHuman: formatBytes(freedBytes),
        cleanedCount,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Cache clean failed.';
      res.status(500).json({ ok: false, error: msg });
    }
  });

  app.use(
    '/textures/brand',
    express.static(BRAND_DIR, {
      setHeaders: (res) => {
        res.setHeader('Cache-Control', 'no-store');
      },
    }),
  );

  for (const folder of [
    'scenes',
    'styles',
    'lib',
    'custom',
    'faces',
    'fonts',
    'hair',
    'outfits',
    'kits',
    'textures',
    'models',
    'audio',
    'voice',
    'out',
  ]) {
    const dir = path.join(STUDIO_DIR, folder);
    if (fs.existsSync(dir)) {
      app.use(`/${folder}`, express.static(dir));
    }
  }
  for (const rootFile of ['engine.js', 'story.json']) {
    app.get(`/${rootFile}`, (req, res, next) => {
      const p = path.join(STUDIO_DIR, rootFile);
      if (fs.existsSync(p)) {
        res.setHeader('Cache-Control', 'no-store');
        res.sendFile(p);
      } else {
        next();
      }
    });
  }

  app.get('/', (_req, res) => res.sendFile(path.join(PUBLIC_DIR, 'studio.html')));
  app.get('/Platform-Seven-1080p60.mp4', (_req, res) => res.sendFile(path.join(__dirname, 'Platform-Seven-1080p60.mp4')));
  app.use(express.static(PUBLIC_DIR));

  app.listen(PORT, process.env.HOST || '127.0.0.1', () => {
    console.log(`PlotPop Studio server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PlotPop Studio server:', err);
  process.exit(1);
});
