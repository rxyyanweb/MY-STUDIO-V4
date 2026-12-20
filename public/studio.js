import { createReport, inspect, exportBitrates } from '/quality.js';
    const qs = new URLSearchParams(location.search);
    const FORMAT_SIZES = { vertical: [1080, 1920], wide: [1920, 1080], square: [1080, 1080] };

    const state = {
      formatPref: ['vertical', 'wide', 'square'].includes(qs.get('format')) ? qs.get('format') : 'auto',
      storyFormat: 'vertical',
      res: qs.get('res') === '720' ? 720 : 1080,
      visual: qs.get('visual') === 'classic' ? 'classic' : 'shorts',
      quality: ['ultra', 'high', 'balanced'].includes(qs.get('quality')) ? qs.get('quality') : 'ultra',
      compute: ['auto', 'low', 'cpu'].includes(qs.get('compute')) ? qs.get('compute') : 'auto',
      fps: Number(qs.get('fps')) || 0,
      demo: qs.get('demo') === '1',
      engineLoaded: false,
      engineReady: false,
      engineLoading: false,
      isStarterDemo: false,
      dur: 30,
      beats: [],
      size: [1080, 1920],
      story: {},
      supportedVideoCfg: null,
      fpsSupportMap: new Map(),
      chosenFileHandle: null,
      isPlaying: false,
      isRendering: false,
      abortRequested: false,
      seekBusy: false,
      pendingSeekT: null,
      rafId: null,
      lastBlobUrl: null,
      lastMp4Blob: null,
      sessionBrandPasscode: '',
      pendingLogoDataUrl: '',
      pendingBannerDataUrl: '',
      activeBrandHistoryId: 'default-plotpop',
    };

    const $ = (id) => document.getElementById(id);
    const toastStack = $('toastStack');
    const brandTitleEl = $('brandTitle');
    const metaStrip = $('metaStrip');
    const stageModeLabel = $('stageModeLabel');
    const stageResBadge = $('stageResBadge');
    const deviceShell = $('deviceShell');
    const engineFrame = $('engineFrame');
    const stageOverlay = $('stageOverlay');
    const overlayBadge = $('overlayBadge');
    const overlayTitle = $('overlayTitle');
    const overlayDetail = $('overlayDetail');
    const engineLoadWrap = $('engineLoadWrap');
    const engineLoadFill = $('engineLoadFill');
    const engineLoadStage = $('engineLoadStage');
    const engineLoadPct = $('engineLoadPct');
    const btnLoadEngine = $('btnLoadEngine');

    const titleCardPanel = $('titleCardPanel');
    const shortTitleDisplay = $('shortTitleDisplay');
    const shortTagsDisplay = $('shortTagsDisplay');
    const btnCopyTitle = $('btnCopyTitle');
    const btnCleanCache = $('btnCleanCache');

    const btnPlay = $('btnPlay');
    const btnRender = $('btnRender');
    const btnAbort = $('btnAbort');
    const scrubber = $('scrubber');
    const timecode = $('timecode');
    const captionLine = $('captionLine');

    const fmtAutoBtn = $('fmtAuto');
    const fmtVertBtn = $('fmtVert');
    const fmtWideBtn = $('fmtWide');
    const fmtSqBtn = $('fmtSq');
    const res1080Btn = $('res1080');
    const res720Btn = $('res720');
    const fps60Btn = $('fps60');
    const fps48Btn = $('fps48');
    const fps30Btn = $('fps30');
    const qualUltraBtn = $('qualUltra');
    const qualHighBtn = $('qualHigh');
    const qualFastBtn = $('qualFast');
    const compAutoBtn = $('compAuto');
    const compLowBtn = $('compLow');
    const compCpuBtn = $('compCpu');

    const outputFilenameInput = $('outputFilename');
    const saveLocationLabel = $('saveLocationLabel');
    const btnChooseLocation = $('btnChooseLocation');
    const btnClearLocation = $('btnClearLocation');
    const iframeLocationHint = $('iframeLocationHint');
    const openFullTabLink = $('openFullTabLink');
    const autoSaveToggle = $('autoSaveToggle');
    const gpuNameEl = $('gpuName');
    const codecStatusEl = $('codecStatus');
    const audioStatusEl = $('audioStatus');
    const errorNotice = $('errorNotice');
    const progressWrap = $('progressWrap');
    const progressFill = $('progressFill');
    const progressFrames = $('progressFrames');
    const progressSpeed = $('progressSpeed');
    const renderResult = $('renderResult');
    const renderedVideo = $('renderedVideo');
    const saveMp4Link = $('saveMp4Link');
    const fileSizeLabel = $('fileSizeLabel');
    const btnSaveAs = $('btnSaveAs');
    const beatsList = $('beatsList');
    const beatCountLabel = $('beatCountLabel');
    const audioTracksList = $('audioTracksList');
    const audioSummaryLabel = $('audioSummaryLabel');
    const updatesTotalSize = $('updatesTotalSize');
    const updatesList = $('updatesList');
    const btnCaptureUpdate = $('btnCaptureUpdate');

    const btnBrandSettings = $('btnBrandSettings');
    const brandModal = $('brandModal');
    const btnCloseBrandModal = $('btnCloseBrandModal');
    const brandLockPane = $('brandLockPane');
    const brandEditorPane = $('brandEditorPane');
    const brandPasscodeInput = $('brandPasscodeInput');
    const btnUnlockBrand = $('btnUnlockBrand');
    const brandAuthError = $('brandAuthError');
    const brandModeStatus = $('brandModeStatus');
    const brandPreviewLogoImg = $('brandPreviewLogoImg');
    const brandPreviewBannerImg = $('brandPreviewBannerImg');
    const brandHistoryGrid = $('brandHistoryGrid');
    const logoFileInput = $('logoFileInput');
    const bannerFileInput = $('bannerFileInput');
    const brandSaveError = $('brandSaveError');
    const btnSaveBrand = $('btnSaveBrand');
    const btnResetBrand = $('btnResetBrand');

    const sample = $('sample');
    const sampleStrip = $('sampleStrip');
    const shots = [...sampleStrip.querySelectorAll('.shot')];
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    const monitor = document.querySelector('.monitor');
    const selectTab = (selected) => {
      for (const tab of tabs) {
        const active = tab === selected;
        tab.setAttribute('aria-selected',String(active));
        tab.tabIndex = active ? 0 : -1;
        $(tab.getAttribute('aria-controls')).hidden = !active;
      }
    };
    tabs.forEach((tab,index) => {
      tab.onclick = () => selectTab(tab);
      tab.onkeydown = event => {
        const next = {ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:tabs.length-1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const target = tabs[(next+tabs.length)%tabs.length];
        selectTab(target);
        target.focus();
      };
    });
    $('resetSettings').onclick = () => onSettingChange(() => {
      Object.assign(state,{formatPref:'auto',res:1080,fps:60,visual:'shorts',quality:'ultra',compute:'auto'});
    }, 'Video settings reset');
    function updateSample() {
      if (sample.hidden) return;
      const t = sample.currentTime;
      scrubber.value = String(t);
      timecode.textContent = fmtTime(t)+' / 00:04.4';
      const index = shots.findLastIndex(shot => Number(shot.dataset.start) <= t + 0.001);
      shots.forEach((shot,i) => shot.setAttribute('aria-current',String(i===index)));
      paintTimeline();
    }
    function paintTimeline() {
      scrubber.style.setProperty('--played', (100*Number(scrubber.value)/Number(scrubber.max))+'%');
    }
    function seekSample(t) {
      sample.pause();
      sample.currentTime = t;
      updateSample();
    }
    function playSample() {
      if (!sample.paused) return sample.pause();
      pauseAllStandaloneAudio();
      sample.play().catch(()=>showToast('Could not play the sample. Check browser playback permissions.','warn'));
    }
    sample.addEventListener('click', playSample);
    sample.addEventListener('timeupdate', updateSample);
    sample.addEventListener('play',()=>setPreviewButtonsState(true));
    sample.addEventListener('pause',()=>setPreviewButtonsState(false));
    shots.forEach(shot=>shot.onclick=()=>seekSample(Number(shot.dataset.start)));
    $('mute').onclick=()=>{
      previewAudio.muted = sample.muted = !sample.muted;
      $('mute').setAttribute('aria-label',sample.muted?'Unmute':'Mute');
      $('mute').title = sample.muted?'Unmute':'Mute';
      $('mute').classList.toggle('muted',sample.muted);
    };
    $('expand').onclick=async()=>{
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (monitor.requestFullscreen) await monitor.requestFullscreen();
        else monitor.classList.toggle('expanded');
      } catch { monitor.classList.toggle('expanded'); }
    };
    document.addEventListener('keydown',event=>{
      if (event.key==='Escape') {
        if (!brandModal.classList.contains('hidden')) closeBrandModal();
        monitor.classList.remove('expanded');
      }
      if (event.code==='Space' && event.target===document.body && !btnPlay.disabled) {
        event.preventDefault(); btnPlay.click();
      }
    });

    function showToast(msg, tone = 'info', durationMs = 3400) {
      if (!toastStack || !msg) return;
      const el = document.createElement('div');
      el.className = `toast ${tone}`;
      const dot = document.createElement('span');
      dot.className = 'toast-dot';
      const txt = document.createElement('span');
      txt.textContent = String(msg);
      el.append(dot, txt);
      toastStack.appendChild(el);
      while (toastStack.children.length > 4) toastStack.firstElementChild?.remove();
      setTimeout(() => {
        el.classList.add('leaving');
        setTimeout(() => el.remove(), 270);
      }, durationMs);
    }

    function showError(msg) {
      errorNotice.textContent = String(msg || '');
      errorNotice.classList.remove('hidden');
    }
    function clearError() {
      errorNotice.textContent = '';
      errorNotice.classList.add('hidden');
    }

    function fmtTime(sec) {
      const s = Math.max(0, Number(sec) || 0);
      const mins = Math.floor(s / 60);
      const rem = (s % 60).toFixed(1).padStart(4, '0');
      return `${String(mins).padStart(2, '0')}:${rem}`;
    }

    function effectiveFormat() {
      if (state.formatPref !== 'auto') return state.formatPref;
      return FORMAT_SIZES[state.storyFormat] ? state.storyFormat : 'vertical';
    }

    function effectiveDims() {
      const fmt = effectiveFormat();
      const base = FORMAT_SIZES[fmt] || FORMAT_SIZES.vertical;
      return base.map((v) => (state.res < 1080 ? Math.round((v * state.res) / 1080 / 2) * 2 : v));
    }

    function syncUrlInPlace() {
      const u = new URL(location.href);
      if (state.formatPref === 'auto') u.searchParams.delete('format');
      else u.searchParams.set('format', state.formatPref);
      if (state.res === 1080) u.searchParams.delete('res');
      else u.searchParams.set('res', String(state.res));
      if (state.fps) u.searchParams.set('fps', String(state.fps));
      else u.searchParams.delete('fps');
      u.searchParams.set('visual',state.visual);
      u.searchParams.set('quality', state.quality);
      u.searchParams.set('compute', state.compute);
      if (state.demo) u.searchParams.set('demo', '1');
      else u.searchParams.delete('demo');
      history.replaceState(null, '', u.toString());
      openFullTabLink.href = u.pathname + u.search;
    }

    function updateSettingsUi() {
      const fmt = effectiveFormat();
      const [W, H] = effectiveDims();
      const highRes = FORMAT_SIZES[fmt];
      const lowRes = highRes.map((v) => Math.round((v * 720) / 1080 / 2) * 2);

      fmtAutoBtn.classList.toggle('active', state.formatPref === 'auto');
      fmtVertBtn.classList.toggle('active', state.formatPref === 'vertical');
      fmtWideBtn.classList.toggle('active', state.formatPref === 'wide');
      fmtSqBtn.classList.toggle('active', state.formatPref === 'square');

      res1080Btn.textContent = `${highRes[0]}×${highRes[1]}`;
      res720Btn.textContent = `${lowRes[0]}×${lowRes[1]}`;
      res1080Btn.classList.toggle('active', state.res === 1080);
      res720Btn.classList.toggle('active', state.res === 720);

      fps60Btn.classList.toggle('active', state.fps === 60);
      fps48Btn.classList.toggle('active', state.fps === 48);
      fps30Btn.classList.toggle('active', state.fps === 30);

      for (const style of ['shorts','classic']) {
        const button = $(style+'Look');
        button.classList.toggle('active',state.visual === style);
        button.setAttribute('aria-pressed', String(state.visual === style));
      }
      qualUltraBtn.classList.toggle('active', state.quality === 'ultra');
      qualHighBtn.classList.toggle('active', state.quality === 'high');
      qualFastBtn.classList.toggle('active', state.quality === 'balanced');

      compAutoBtn.classList.toggle('active', state.compute === 'auto');
      compLowBtn.classList.toggle('active', state.compute === 'low');
      compCpuBtn.classList.toggle('active', state.compute === 'cpu');

      deviceShell.classList.remove('mode-vertical', 'mode-wide', 'mode-square');
      deviceShell.classList.add(fmt === 'wide' ? 'mode-wide' : fmt === 'square' ? 'mode-square' : 'mode-vertical');

      stageResBadge.textContent = [W+' × '+H, state.fps+' fps', state.visual === 'shorts' ? 'Shorts' : 'Classic'].join('   ·   ');
      document.querySelectorAll('.seg-btn').forEach(button => {
        button.setAttribute('aria-pressed', String(button.classList.contains('active')));
      });
    }

    async function pickVideoCodecConfig(width, height, fps, computeMode = state.compute) {
      if (typeof VideoEncoder === 'undefined') return null;
      const bitrates = exportBitrates(width,height,fps,state.quality);
      const codecs = ['avc1.640033', 'avc1.640032', 'avc1.64002a', 'avc1.4d0032', 'avc1.4d002a', 'avc1.42002a', 'avc1.42001f'];
      const hwOrder = computeMode === 'cpu'
        ? ['prefer-software', 'no-preference', 'prefer-hardware']
        : computeMode === 'low'
          ? ['no-preference', 'prefer-hardware', 'prefer-software']
          : ['prefer-hardware', 'no-preference', 'prefer-software'];
      for (const bitrate of bitrates) for (const hardwareAcceleration of hwOrder) {
        for (const codec of codecs) {
          try {
            const res = await VideoEncoder.isConfigSupported({ codec, width, height, bitrate, framerate: fps, hardwareAcceleration });
            if (res.supported) return res.config;
          } catch {}
        }
      }
      return null;
    }

    let codecRequest = 0;
    async function refreshCodecSupport() {
      const [W, H] = effectiveDims();
      const id = ++codecRequest;
      const support = new Map();
      for (const f of [60, 48, 30]) {
        support.set(f, await pickVideoCodecConfig(W, H, f, state.compute));
        if (id !== codecRequest) return false;
      }
      state.fpsSupportMap = support;
      const maxFps = [60, 48, 30].find((f) => Boolean(support.get(f))) || 30;
      if (!state.fps) state.fps = maxFps;
      const cfg = support.get(state.fps) || await pickVideoCodecConfig(W, H, state.fps, state.compute);
      if (id !== codecRequest) return false;
      state.supportedVideoCfg = cfg;
      if (!state.supportedVideoCfg || typeof AudioEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
        codecStatusEl.textContent = 'Chrome/Edge Desktop Needed';
      } else {
        const accelTag = state.supportedVideoCfg.hardwareAcceleration === 'prefer-hardware'
          ? 'GPU'
          : state.supportedVideoCfg.hardwareAcceleration === 'prefer-software'
            ? 'CPU'
            : 'Auto';
        codecStatusEl.textContent = `${state.fps} fps · ${(cfg.bitrate/1e6).toFixed(1)} Mbps · ${accelTag}`;
      }
      updateSettingsUi();
    }

    function getRunnerWin() {
      return engineFrame.contentWindow || null;
    }
    function getRunnerCanvas() {
      return engineFrame.contentDocument?.getElementById('out') || null;
    }

    function classifyGpuFromRunner() {
      const rw = getRunnerWin();
      const gl = rw?.FK_GL;
      if (!gl) return { label: 'Undetected (CPU Fallback)', tier: 'cpu' };
      let raw = '';
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) raw = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      if (!raw) raw = String(gl.getParameter(gl.RENDERER) || '');
      const clean = raw.replace(/^ANGLE \((.*)\)$/, '$1').trim();
      const lower = clean.toLowerCase();
      const isSw = /swiftshader|llvmpipe|software|microsoft basic render|mesa offscreen/.test(lower);
      const isDedicated = /nvidia|geforce|\brtx\b|\bgtx\b|quadro|radeon rx|intel arc|\barc a\d/.test(lower);
      const isIntegrated = !isDedicated && /intel|uhd|iris|hd graphics|vega|radeon\(tm\)|apple gpu|adreno|mali|powervr/.test(lower);
      const tier = isSw || !clean ? 'cpu' : isDedicated ? 'dedicated' : isIntegrated ? 'integrated' : 'gpu';
      const tag = tier === 'cpu' ? 'CPU / Software' : tier === 'dedicated' ? 'Dedicated GPU' : tier === 'integrated' ? 'Integrated GPU' : 'WebGL2 GPU';
      return { label: `${(clean || 'Software Rasterizer').slice(0, 32)} (${tag})`, tier };
    }

    async function loadOrReloadEngine(reasonMsg = null) {
      if (state.isRendering) return;
      stopPreview();
      clearError();
      resetQuality();
      state.engineLoading = true;
      state.engineReady = false;
      state.engineLoaded = true;
      syncUrlInPlace();
      updateSettingsUi();

      sample.pause();
      sample.hidden = sampleStrip.hidden = deviceShell.hidden = true;
      $('beatPanel').hidden = true;
      btnPlay.disabled = true;
      btnLoadEngine.hidden = false;
      $('loadText').textContent = 'Loading…';
      stageModeLabel.textContent = 'Loading';
      overlayTitle.textContent = 'Preparing your scene';
      overlayDetail.textContent = state.story?.title || '';
      overlayBadge.textContent = '3D PREVIEW';
      btnRender.classList.add('hidden');
      scrubber.disabled = true;

      stageOverlay.classList.remove('hidden');
      engineFrame.classList.add('hidden');
      engineLoadWrap.classList.remove('hidden');
      engineLoadFill.style.width = '5%';
      engineLoadStage.textContent = 'Booting WebGL2 context...';
      engineLoadPct.textContent = '5%';
      btnLoadEngine.disabled = true;

      const eqParams = new URLSearchParams();
      eqParams.set('format', effectiveFormat());
      if (state.res === 720) eqParams.set('res', '720');
      eqParams.set('visual',state.visual);
      eqParams.set('quality', state.quality);
      eqParams.set('compute', state.compute);
      eqParams.set('fps', String(state.fps || 60));
      eqParams.set('_t', String(Date.now()));
      if (reasonMsg) showToast(reasonMsg, 'info', 2500);
      engineFrame.src = `/engine-runner.html?${eqParams.toString()}`;
    }

    window.addEventListener('message', async (ev) => {
      if (ev.source !== engineFrame.contentWindow || ev.origin !== location.origin || !ev.data) return;
      const d = ev.data;
      if (d.type === 'fk-load') {
        const pct = Math.max(0, Math.min(100, Number(d.pct) || 0));
        engineLoadFill.style.width = `${pct}%`;
        engineLoadPct.textContent = `${pct}%`;
        engineLoadStage.textContent = String(d.stage || 'Loading...');
      } else if (d.type === 'fk-error') {
        state.engineLoading = false;
        state.engineReady = false;
        btnLoadEngine.disabled = false;
        btnLoadEngine.hidden = false;
        $('loadText').textContent = 'Retry';
        stageModeLabel.textContent = 'Error';
        deviceShell.hidden = true;
        engineLoadWrap.classList.add('hidden');
        stageOverlay.classList.remove('hidden');
        overlayBadge.textContent = 'ENGINE ERROR';
        overlayTitle.textContent = 'Scene Initialization Failed';
        overlayDetail.textContent = String(d.message || 'Unknown error');
        showError(String(d.message || 'Engine failed to initialize'));
        showToast(`Engine error: ${d.message}`, 'error', 5500);
      } else if (d.type === 'fk-ready') {
        state.engineLoading = false;
        state.engineReady = true;
        btnLoadEngine.disabled = false;
        engineLoadFill.style.width = '100%';
        engineLoadPct.textContent = '100%';
        engineLoadStage.textContent = 'Ready';

        state.size = d.size || effectiveDims();
        state.dur = Number(d.dur) || 30;
        state.fps = Number(d.fps) || state.fps || 60;
        state.beats = Array.isArray(d.beats) ? d.beats : [];

        const gpu = classifyGpuFromRunner();
        gpuNameEl.textContent = gpu.label;
        if (gpu.tier === 'cpu' && state.compute !== 'cpu') {
          showToast('Software WebGL detected — switch to CPU Mode if choppy', 'warn', 4500);
        }

        stageOverlay.classList.add('hidden');
        deviceShell.hidden = false;
        engineFrame.classList.remove('hidden');
        stageModeLabel.textContent = 'Live 3D';
        brandTitleEl.textContent = state.story?.title || 'Studio preview';
        metaStrip.textContent = '';
        btnLoadEngine.hidden = true;
        $('beatPanel').hidden = false;
        btnPlay.disabled = scrubber.disabled = qualityButton.disabled = false;
        qualityButton.classList.remove('hidden');
        btnRender.classList.remove('hidden');
        btnRender.disabled = !state.supportedVideoCfg || typeof AudioEncoder === 'undefined' || typeof VideoFrame === 'undefined';
        if (btnRender.disabled) showError('MP4 export needs a browser with H.264 and AAC encoding. Try desktop Chrome or Edge.');
        rebuildBeatsList();
        syncReadout(0);
      }
    });

    function onSettingChange(applyFn, label) {
      if (state.isRendering) return;
      btnRender.disabled = qualityButton.disabled = true;
      applyFn();
      syncUrlInPlace();
      updateSettingsUi();
      refreshCodecSupport().then(current => {
        if (current === false) return;
        if (state.engineLoaded && !state.isRendering) {
          loadOrReloadEngine(label);
        } else {
          showToast(label, 'info', 2300);
        }
      });
    }

    fmtAutoBtn.addEventListener('click', () => { if (state.formatPref !== 'auto') onSettingChange(() => { state.formatPref = 'auto'; }, 'Ratio set to Auto-Detect'); });
    fmtVertBtn.addEventListener('click', () => { if (state.formatPref !== 'vertical') onSettingChange(() => { state.formatPref = 'vertical'; }, 'Ratio set to 9:16 Shorts'); });
    fmtWideBtn.addEventListener('click', () => { if (state.formatPref !== 'wide') onSettingChange(() => { state.formatPref = 'wide'; }, 'Ratio set to 16:9 Widescreen'); });
    fmtSqBtn.addEventListener('click', () => { if (state.formatPref !== 'square') onSettingChange(() => { state.formatPref = 'square'; }, 'Ratio set to 1:1 Square'); });

    res1080Btn.addEventListener('click', () => { if (state.res !== 1080) onSettingChange(() => { state.res = 1080; }, 'Resolution updated to 1080p'); });
    res720Btn.addEventListener('click', () => { if (state.res !== 720) onSettingChange(() => { state.res = 720; }, 'Resolution updated to 720p'); });

    fps60Btn.addEventListener('click', () => { if (state.fps !== 60) onSettingChange(() => { state.fps = 60; }, 'Frame rate set to 60 fps'); });
    fps48Btn.addEventListener('click', () => { if (state.fps !== 48) onSettingChange(() => { state.fps = 48; }, 'Frame rate set to 48 fps'); });
    fps30Btn.addEventListener('click', () => { if (state.fps !== 30) onSettingChange(() => { state.fps = 30; }, 'Frame rate set to 30 fps'); });

    for (const style of ['shorts','classic']) {
      $(style+'Look').addEventListener('click', () => {
        if (state.visual !== style) onSettingChange(() => {
          state.visual = style;
            }, style === 'shorts' ? 'Shorts style enabled' : 'Classic style enabled');
      });
    }
    qualUltraBtn.addEventListener('click', () => { if (state.quality !== 'ultra') onSettingChange(() => { state.quality = 'ultra'; }, 'Graphics set to Ultra'); });
    qualHighBtn.addEventListener('click', () => { if (state.quality !== 'high') onSettingChange(() => { state.quality = 'high'; }, 'Graphics set to High'); });
    qualFastBtn.addEventListener('click', () => { if (state.quality !== 'balanced') onSettingChange(() => { state.quality = 'balanced'; }, 'Graphics set to Fast'); });

    compAutoBtn.addEventListener('click', () => { if (state.compute !== 'auto') onSettingChange(() => { state.compute = 'auto'; }, 'Compute Mode: Auto GPU'); });
    compLowBtn.addEventListener('click', () => { if (state.compute !== 'low') onSettingChange(() => { state.compute = 'low'; }, 'Compute Mode: Low Power / iGPU'); });
    compCpuBtn.addEventListener('click', () => { if (state.compute !== 'cpu') onSettingChange(() => { state.compute = 'cpu'; }, 'Compute Mode: CPU Software'); });

    btnLoadEngine.addEventListener('click', () => {
      if (state.isStarterDemo) state.demo = true;
      loadOrReloadEngine('Loading PlotPop 3D Studio Engine...');
    });
    // ----------------- Cache Clean & Modular /studio-updates/ -----------------
    btnCleanCache.addEventListener('click', async () => {
      btnCleanCache.disabled = true;
      try {
        const res = await fetch('/api/cache/clean', { method: 'POST' });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'Cache clean failed');
        showToast(`Cache cleaned: freed ${data.freedHuman} (${data.cleanedCount} temp files)`, 'ok', 3600);
      } catch (err) {
        showToast(`Cache clean error: ${err?.message || err}`, 'error');
      } finally {
        btnCleanCache.disabled = false;
      }
    });

    async function loadUpdatesList() {
      try {
        const res = await fetch('/api/updates', { cache: 'no-store' });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) return;
        updatesTotalSize.textContent = `${data.totalSizeHuman || '0 B'} total`;
        updatesList.textContent = '';
        const list = Array.isArray(data.updates) ? data.updates : [];
        if (!list.length) {
          const empty = document.createElement('div');
          empty.style.fontSize = '0.75rem';
          empty.style.color = 'var(--text-dim)';
          empty.textContent = 'No modular asset snapshots captured yet.';
          updatesList.appendChild(empty);
          return;
        }
        for (const u of list) {
          const card = document.createElement('div');
          card.className = 'update-card';
          const top = document.createElement('div');
          top.className = 'update-card-top';
          const nameEl = document.createElement('span');
          nameEl.className = 'audio-title';
          nameEl.textContent = String(u.name || u.folder);
          const szEl = document.createElement('span');
          szEl.className = 'audio-time';
          szEl.style.color = 'var(--sky)';
          szEl.textContent = String(u.sizeHuman || '0 B');
          top.append(nameEl, szEl);

          const meta = document.createElement('div');
          meta.className = 'audio-sub';
          const fCount = Array.isArray(u.files) ? u.files.length : 0;
          meta.textContent = `${u.date || ''} ${u.time || ''} · ${fCount} file${fCount === 1 ? '' : 's'} · ${u.folder || ''}`;
          card.append(top, meta);
          updatesList.appendChild(card);
        }
      } catch {}
    }

    btnCaptureUpdate.addEventListener('click', async () => {
      btnCaptureUpdate.disabled = true;
      try {
        const titleHint = String(state.story?.title || 'Reusable Scene Assets').slice(0, 48);
        const res = await fetch('/api/updates/capture', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: titleHint,
            summary: 'Snapshot of custom props & active scene module for modular AI reuse.',
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'Failed to capture assets');
        showToast(`Saved pack "${data.update.folder}" (${data.update.sizeHuman})`, 'ok', 4200);
        await loadUpdatesList();
      } catch (err) {
        showToast(`Capture failed: ${err?.message || err}`, 'error');
      } finally {
        btnCaptureUpdate.disabled = false;
      }
    });

    // ----------------- Story Metadata, Title & Beats -----------------
    function formatViralShortTitle(story) {
      const raw = String(story?.shortTitle || story?.videoTitle || story?.title || 'Untitled Short').trim();
      if (!raw || story?.example) return '';
      if (/[\p{Extended_Pictographic}]/u.test(raw)) return raw;
      const lower = raw.toLowerCase();
      const map = [
        [/elevator|lift|floor|penthouse/, ['🛗', '😱']],
        [/ghost|haunt|scary|horror|3\s*am|midnight|dark/, ['👻', '😱']],
        [/cash|money|billionaire|\$|rich|million|prize/, ['💸', '🔥']],
        [/school|teacher|class|exam|principal|detention/, ['🏫', '🤯']],
        [/phone|text|chat|message|battery|1%|call/, ['📱', '⚠️']],
        [/family|mom|dad|sister|brother|grandma/, ['😳', '🏠']],
        [/police|cop|arrest|jail|cctv/, ['🚨', '👀']],
      ];
      let pair = ['🔥', '🎬'];
      for (const [rx, emojis] of map) {
        if (rx.test(lower)) { pair = emojis; break; }
      }
      return `${pair[0]} ${raw} ${pair[1]}`;
    }

    let beatButtons = [];
    function rebuildBeatsList() {
      beatsList.textContent = '';
      beatButtons = [];
      scrubber.max = String(state.dur || 30);
      scrubber.step = String((1 / (state.fps || 60)).toFixed(4));

      if (!state.beats.length) {
        beatCountLabel.textContent = 'No video loaded';
        const empty = document.createElement('div');
        empty.style.cssText = 'font-size:0.78rem;color:var(--text-dim);padding:0.7rem;border:1px dashed rgba(255,255,255,0.12);border-radius:0.55rem;';
        empty.textContent = 'Scene beats appear automatically once an AI generates your story.json & voiceover, or when you preview the demo.';
        beatsList.appendChild(empty);
        return;
      }

      beatCountLabel.textContent = `${state.beats.length} beats`;
      state.beats.forEach((b, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'beat-item';
        const num = document.createElement('span');
        num.className = 'beat-num';
        num.textContent = String(idx + 1).padStart(2, '0');
        const txt = document.createElement('span');
        txt.className = 'beat-text';
        txt.textContent = String(b.line || '');
        const tm = document.createElement('span');
        tm.className = 'beat-time';
        tm.textContent = fmtTime(b.start || 0);
        btn.append(num, txt, tm);
        btn.addEventListener('click', () => jumpToTime((b.start || 0) + 0.02));
        beatsList.appendChild(btn);
        beatButtons.push(btn);
      });
    }

    function syncReadout(t) {
      timecode.textContent = `${fmtTime(t)} / ${fmtTime(state.dur)}`;
      scrubber.value = String(t);
      paintTimeline();
      if (!state.beats.length) return;
      let activeIdx = 0;
      for (let i = state.beats.length - 1; i >= 0; i--) {
        if (t >= (state.beats[i].start || 0)) { activeIdx = i; break; }
      }
      const curBeat = state.beats[activeIdx];
      if (curBeat) captionLine.textContent = `Beat ${activeIdx + 1}/${state.beats.length}: ${curBeat.line}`;
      beatButtons.forEach((el, i) => el.classList.toggle('active', i === activeIdx));
    }

    // ----------------- Save Location & Filename -----------------
    const savedFilename = localStorage.getItem('fk_output_filename');
    if (savedFilename) outputFilenameInput.value = savedFilename;

    function getCleanFilename() {
      const raw = (outputFilenameInput.value || 'studio-video.mp4').trim().replace(/[\\/:*?"<>|]/g, '-');
      return raw.toLowerCase().endsWith('.mp4') ? raw : `${raw}.mp4`;
    }

    outputFilenameInput.addEventListener('change', () => {
      const clean = getCleanFilename();
      outputFilenameInput.value = clean;
      localStorage.setItem('fk_output_filename', clean);
      saveMp4Link.download = clean;
      showToast(`Output filename set to ${clean}`, 'info', 2300);
    });
    saveMp4Link.download = getCleanFilename();

    function updateLocationUi() {
      if (state.chosenFileHandle) {
        saveLocationLabel.textContent = `Custom File: ${state.chosenFileHandle.name}`;
        btnClearLocation.style.display = 'inline-flex';
      } else {
        saveLocationLabel.textContent = 'Downloads';
        btnClearLocation.style.display = 'none';
      }
    }

    async function pickSaveFileHandle() {
      clearError();
      iframeLocationHint.classList.add('hidden');
      if (typeof window.showSaveFilePicker !== 'function') {
        showError('Folder Save As picker requires desktop Chrome or Edge. File will save to Browser Downloads.');
        showToast('Save picker unsupported — using Downloads folder', 'warn');
        return null;
      }
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: getCleanFilename(),
          types: [{ description: 'MP4 Video', accept: { 'video/mp4': ['.mp4'] } }],
        });
        state.chosenFileHandle = handle;
        outputFilenameInput.value = handle.name;
        saveMp4Link.download = handle.name;
        localStorage.setItem('fk_output_filename', handle.name);
        updateLocationUi();
        showToast(`Save location locked: ${handle.name}`, 'ok');
        return handle;
      } catch (err) {
        if (err?.name === 'AbortError') return null;
        if (err?.name === 'SecurityError' || window.self !== window.top) {
          iframeLocationHint.classList.remove('hidden');
          showToast('Open Studio in full Chrome tab to pick folder', 'warn');
          return null;
        }
        showError(`Save picker error: ${err?.message || err}`);
        return null;
      }
    }

    btnChooseLocation.addEventListener('click', pickSaveFileHandle);
    btnClearLocation.addEventListener('click', () => {
      state.chosenFileHandle = null;
      updateLocationUi();
      showToast('Save location reset to Browser Downloads', 'info');
    });

    btnCopyTitle.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(shortTitleDisplay.textContent || '');
        btnCopyTitle.textContent = 'Copied!';
        showToast('Short title copied to clipboard!', 'ok', 2200);
        setTimeout(() => { btnCopyTitle.textContent = 'Copy Title'; }, 1500);
      } catch {}
    });

    // ----------------- Multi-Track Audio Studio -----------------
    let trackStates = [];
    let availableTracks = [];
    let selectedTrack = null;
    const previewAudio = new Audio();
    previewAudio.preload = 'auto';

    async function probeAudioTracks() {
      const musicPath = state.story?.music ? (state.story.music.startsWith('/') ? state.story.music : `/${state.story.music}`) : '/audio/bg.mp3';
      const candidateTracks = [
        { id: 'final', title: 'Final Mastered Audio', sub: 'out/final.mp3 · Voice + SFX + Music', url: '/out/final.mp3' },
        { id: 'voice', title: 'Combined AI Voiceover', sub: 'voice/voice.mp3 · Stitched Voice Track', url: '/voice/voice.mp3' },
        { id: 'music', title: 'Background Music', sub: `${musicPath.replace(/^\//, '')} · Score bed`, url: musicPath },
      ];
      trackStates = await Promise.all(candidateTracks.map(async (track) => {
        try {
          const resp = await fetch(track.url, { method: 'HEAD', cache: 'no-store' });
          if (!resp.ok) return { ...track, available: false, duration: 0 };
          const audio = new Audio(track.url);
          audio.preload = 'metadata';
          const dur = await new Promise((resolve) => {
            const done = () => resolve(Number.isFinite(audio.duration) ? audio.duration : 0);
            audio.addEventListener('loadedmetadata', done, { once: true });
            audio.addEventListener('error', () => resolve(0), { once: true });
            setTimeout(done, 2000);
          });
          return { ...track, available: true, duration: dur, el: audio };
        } catch {
          return { ...track, available: false, duration: 0 };
        }
      }));

      availableTracks = trackStates.filter((t) => t.available);
      selectedTrack = availableTracks[0] || trackStates[2];
      if (selectedTrack?.available) {
        previewAudio.src = selectedTrack.url;
        audioStatusEl.textContent = selectedTrack.url.replace(/^\//, '');
      } else {
        audioStatusEl.textContent = 'None ready';
      }

      audioSummaryLabel.textContent = `${availableTracks.length}/${trackStates.length} ready`;
      audioTracksList.textContent = '';

      for (const ts of trackStates) {
        const card = document.createElement('div');
        card.className = `audio-card${ts.available ? '' : ' unavailable'}${selectedTrack?.id === ts.id ? ' selected' : ''}`;
        ts.cardEl = card;

        const topRow = document.createElement('div');
        topRow.className = 'audio-card-top';
        const nameWrap = document.createElement('div');
        nameWrap.className = 'audio-name-wrap';
        const tEl = document.createElement('span');
        tEl.className = 'audio-title';
        tEl.textContent = ts.title;
        const sEl = document.createElement('span');
        sEl.className = 'audio-sub';
        sEl.textContent = ts.available ? ts.sub : `${ts.sub} (not generated yet)`;
        nameWrap.append(tEl, sEl);

        const useBtn = document.createElement('button');
        useBtn.type = 'button';
        useBtn.className = 'btn-sm';
        useBtn.disabled = !ts.available;
        useBtn.textContent = 'Use in Video';
        useBtn.addEventListener('click', () => selectExportTrack(ts));
        topRow.append(nameWrap, useBtn);
        card.appendChild(topRow);

        if (ts.available && ts.el) {
          const ctrl = document.createElement('div');
          ctrl.className = 'audio-controls-row';
          const pBtn = document.createElement('button');
          pBtn.type = 'button';
          pBtn.className = 'btn-sm';
          pBtn.textContent = 'Play';
          pBtn.style.minWidth = '64px';
          ts.playBtn = pBtn;

          const range = document.createElement('input');
          range.type = 'range';
          range.className = 'audio-seek';
          range.min = '0';
          range.max = String(ts.duration || state.dur || 30);
          range.step = '0.05';
          range.value = '0';

          const timeLbl = document.createElement('span');
          timeLbl.className = 'audio-time';
          timeLbl.textContent = `00:00.0 / ${fmtTime(ts.duration || state.dur)}`;

          pBtn.addEventListener('click', async () => {
            if (!ts.el.paused) {
              ts.el.pause();
              pBtn.textContent = 'Play';
              return;
            }
            stopPreview();
            pauseAllStandaloneAudio(ts.id);
            try {
              await ts.el.play();
              pBtn.textContent = 'Pause';
            } catch (err) {
              showError(`Audio playback blocked: ${err?.message || err}`);
            }
          });

          ts.el.addEventListener('timeupdate', () => {
            range.value = String(ts.el.currentTime);
            const d = Number.isFinite(ts.el.duration) ? ts.el.duration : (ts.duration || state.dur);
            if (d) range.max = String(d);
            timeLbl.textContent = `${fmtTime(ts.el.currentTime)} / ${fmtTime(d)}`;
          });
          ts.el.addEventListener('ended', () => { pBtn.textContent = 'Play'; ts.el.currentTime = 0; });
          range.addEventListener('input', () => { ts.el.currentTime = Number(range.value) || 0; });
          ctrl.append(pBtn, range, timeLbl);
          card.appendChild(ctrl);
        }
        audioTracksList.appendChild(card);
      }
    }

    function pauseAllStandaloneAudio(exceptId = null) {
      for (const ts of trackStates) {
        if (ts.id !== exceptId && ts.el && !ts.el.paused) {
          ts.el.pause();
          if (ts.playBtn) ts.playBtn.textContent = 'Play';
        }
      }
    }

    function setPreviewButtonsState(playing) {
      btnPlay.setAttribute('aria-label',playing?'Pause':'Play');
      btnPlay.classList.toggle('playing',playing);
    }

    function stopPreview() {
      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      if (!previewAudio.paused) previewAudio.pause();
      state.isPlaying = false;
      setPreviewButtonsState(false);
    }

    function selectExportTrack(track) {
      if (!track?.available) return;
      const wasPlaying = state.isPlaying;
      stopPreview();
      selectedTrack = track;
      previewAudio.src = track.url;
      previewAudio.currentTime = Number(scrubber.value) || 0;
      audioStatusEl.textContent = track.url.replace(/^\//, '');
      trackStates.forEach((ts) => ts.cardEl?.classList.toggle('selected', ts.id === track.id));
      showToast(`Export audio set to ${track.title}`, 'info', 2300);
      if (wasPlaying) togglePlay();
    }

    async function safeSeek(t) {
      const rw = getRunnerWin();
      if (!rw || typeof rw.seek !== 'function') return;
      if (state.seekBusy) { state.pendingSeekT = t; return; }
      state.seekBusy = true;
      try {
        await rw.seek(t);
        syncReadout(t);
      } finally {
        state.seekBusy = false;
        if (state.pendingSeekT !== null && !state.isRendering) {
          const next = state.pendingSeekT;
          state.pendingSeekT = null;
          await safeSeek(next);
        }
      }
    }

    async function jumpToTime(t) {
      if (state.isRendering || !state.engineReady) return;
      const clamped = Math.max(0, Math.min(state.dur - 0.001, t));
      previewAudio.currentTime = clamped;
      await safeSeek(clamped);
    }

    async function tickPreview() {
      if (!state.isPlaying || state.isRendering || !state.engineReady) return;
      const t = previewAudio.currentTime;
      if (t >= state.dur || previewAudio.ended) {
        stopPreview();
        await jumpToTime(0);
        return;
      }
      if (!state.seekBusy) {
        const rw = getRunnerWin();
        if (rw && typeof rw.seek === 'function') {
          state.seekBusy = true;
          try {
            await rw.seek(t);
            syncReadout(t);
          } finally {
            state.seekBusy = false;
          }
        }
      }
      if (state.isPlaying) state.rafId = requestAnimationFrame(tickPreview);
    }

    async function togglePlay() {
      if (state.isRendering || !state.engineReady) return;
      if (state.isPlaying) { stopPreview(); return; }
      clearError();
      pauseAllStandaloneAudio();
      if (previewAudio.currentTime >= state.dur - 0.1) previewAudio.currentTime = 0;
      try {
        await previewAudio.play();
        state.isPlaying = true;
        setPreviewButtonsState(true);
        state.rafId = requestAnimationFrame(tickPreview);
      } catch (err) {
        showError(`Audio playback blocked or failed: ${err?.message || err}`);
      }
    }

    btnPlay.addEventListener('click', () => sample.hidden ? togglePlay() : playSample());
    scrubber.addEventListener('input', () => {
      if (!sample.hidden) return seekSample(Number(scrubber.value));
      if (!state.engineReady) return;
      if (state.isPlaying) stopPreview();
      jumpToTime(Number(scrubber.value));
    });

    // ----------------- WebCodecs MP4 Render + Stereo Resampling -----------------
    async function pickSupportedAudioSampleRate(numberOfChannels = 2) {
      if (typeof AudioEncoder === 'undefined') return 44100;
      for (const sampleRate of [48000, 44100]) {
        try {
          const res = await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', numberOfChannels, sampleRate, bitrate: 192_000 });
          if (res.supported) return sampleRate;
        } catch {}
      }
      return 44100;
    }

    async function resampleStereoAudioBuffer(decoded, targetSampleRate) {
      if (!decoded) throw new Error('Empty decoded audio buffer');
      if (decoded.sampleRate === targetSampleRate && decoded.numberOfChannels === 2) return decoded;
      const frameCount = Math.max(1, Math.ceil(decoded.duration * targetSampleRate));
      const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!OfflineCtx) throw new Error('OfflineAudioContext unavailable');
      const offline = new OfflineCtx(2, frameCount, targetSampleRate);
      const srcBuf = offline.createBuffer(2, decoded.length, decoded.sampleRate);
      const in0 = decoded.getChannelData(0);
      const in1 = decoded.numberOfChannels > 1 ? decoded.getChannelData(1) : in0;
      srcBuf.getChannelData(0).set(in0);
      srcBuf.getChannelData(1).set(in1);
      const src = offline.createBufferSource();
      src.buffer = srcBuf;
      src.connect(offline.destination);
      src.start(0);
      return await offline.startRendering();
    }

    async function fetchAudioBufferForRender(targetSampleRate) {
      const tryList = selectedTrack?.available
        ? [selectedTrack.url, ...availableTracks.filter((t) => t.id !== selectedTrack.id).map((t) => t.url)]
        : availableTracks.map((t) => t.url);
      let lastErr = null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      for (const url of tryList) {
        let actx = null;
        try {
          const resp = await fetch(url, { cache: 'no-store' });
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const buf = await resp.arrayBuffer();
          try { actx = new AudioCtx({ sampleRate: targetSampleRate }); } catch { actx = new AudioCtx(); }
          const decoded = await actx.decodeAudioData(buf);
          const normalized = await resampleStereoAudioBuffer(decoded, targetSampleRate);
          audioStatusEl.textContent = `${url.replace(/^\//, '')} (${normalized.sampleRate}Hz)`;
          return normalized;
        } catch (err) {
          lastErr = err;
        } finally {
          if (actx) await actx.close().catch(() => {});
        }
      }
      throw lastErr || new Error('No playable audio track available');
    }

    btnSaveAs.addEventListener('click', async () => {
      if (!state.lastMp4Blob) return;
      const handle = await pickSaveFileHandle();
      if (!handle) return;
      try {
        const writable = await handle.createWritable();
        await writable.write(state.lastMp4Blob);
        await writable.close();
        fileSizeLabel.textContent = `Saved to ${handle.name} (${(state.lastMp4Blob.size / (1024 * 1024)).toFixed(1)} MB)`;
        showToast(`MP4 saved to ${handle.name}`, 'ok');
      } catch (err) {
        showError(`Failed to write file: ${err?.message || err}`);
        showToast(`Save failed: ${err?.message || err}`, 'error');
      }
    });

    const qualityButton = $('qualityButton');
    const qualitySummary = $('qualitySummary');
    const qualityList = $('qualityList');

    function resetQuality() {
      qualityButton.classList.add('hidden');
      qualitySummary.textContent = '';
      qualityList.replaceChildren();
    }

    function displayQuality(result) {
      qualityList.replaceChildren();
      qualitySummary.dataset.level = result.errors ? 'error' : result.warnings || result.unchecked ? 'warning' : 'ok';
      qualitySummary.textContent = [
        result.frames + ' frames reviewed',
        result.errors + ' blocking issues',
        result.warnings + ' warnings',
        result.unchecked ? result.unchecked + ' frames without 3D checks' : ''
      ].filter(Boolean).join(' · ');
      for (const item of result.rows) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quality-item';
        btn.dataset.level = item.level;
        btn.textContent = (item.level === 'error' ? 'Fix' : 'Review') + ' · ' +
          item.time.toFixed(3) + 's · Frame ' + (item.frame+1) + ' — ' + item.message +
          (item.count > 1 ? ' (' + item.count + ' frames)' : '');
        btn.addEventListener('click', async () => {
          if (state.isRendering) return;
          stopPreview();
          await jumpToTime(item.time);
        });
        qualityList.append(btn);
      }
    }

    async function renderMp4Gpu(checkOnly = false) {
      const rw = getRunnerWin();
      const canvas = getRunnerCanvas();
      if (state.isRendering || !state.engineReady || !rw || !canvas || (!checkOnly && !state.supportedVideoCfg)) return;
      if (rw.FPS !== state.fps || canvas.width !== state.size[0] || canvas.height !== state.size[1]) {
        showError('The preview settings have changed. Reload the engine before checking or rendering.');
        return;
      }
      clearError();
      stopPreview();
      pauseAllStandaloneAudio();

      const [W, H] = state.size;
      const FPS = state.fps || 60;
      const DUR = state.dur;
      const outName = getCleanFilename();
      saveMp4Link.download = outName;

      let customWritable = null;
      let audioEncoder, videoEncoder;
      const previousTime = Number(scrubber.value) || 0;
      const renderDisabled = btnRender.disabled;
      const report = createReport(FPS);
      const totalFrames = Math.max(1, Math.ceil(DUR * FPS));
      state.pendingSeekT = null;
      qualityButton.disabled = true;
      qualityList.replaceChildren();
      qualitySummary.textContent = '';
      state.isRendering = true;
      state.abortRequested = false;
      btnRender.disabled = true;
      btnPlay.disabled = true;
      scrubber.disabled = true;
      btnChooseLocation.disabled = true;
      outputFilenameInput.disabled = true;
      btnAbort.disabled = false;
      btnAbort.style.display = 'inline-flex';
      progressWrap.classList.remove('hidden');
      renderResult.classList.add('hidden');
      progressFill.style.width = '0%';
      progressFrames.textContent = 'Checking camera, framing and collisions…';
      progressSpeed.textContent = `Preparing ${W}×${H} @ ${FPS}fps`;

      try {
        while (state.seekBusy) await new Promise(r => setTimeout(r, 8));
        const result = await inspect(rw,totalFrames,report,(n,total) => {
          progressFill.style.width = (100*n/total)+'%';
          progressFrames.textContent = 'Checking '+n+' / '+total+' frames';
          progressSpeed.textContent = Math.round(n*100/total)+'%';
        }, () => state.abortRequested);
        displayQuality(result);
        if (checkOnly || result.errors) {
          const t = result.rows[0]?.time ?? previousTime;
          await rw.seek(t);
          syncReadout(t);
          previewAudio.currentTime = t;
          if (result.errors) showError('Resolve the flagged frame issues before exporting. Select an issue to preview it.');
          return;
        }
        if (state.abortRequested) throw new Error('Render aborted by user.');
        progressFill.style.width = '0%';
        progressFrames.textContent = 'Preparing audio…';
        progressSpeed.textContent = '';
        if (state.chosenFileHandle) {
          try {
            customWritable = await state.chosenFileHandle.createWritable();
          } catch {
            showToast('Custom save location unavailable — saving to Downloads', 'warn');
            state.chosenFileHandle = null;
            updateLocationUi();
            customWritable = null;
          }
        }
  
        const { Muxer, ArrayBufferTarget } = await import('mp4-muxer');
        const targetSampleRate = await pickSupportedAudioSampleRate(2);
        const audioBuf = await fetchAudioBufferForRender(targetSampleRate);
        const sampleRate = audioBuf.sampleRate;

        const target = new ArrayBufferTarget();
        const muxer = new Muxer({
          target,
          video: { codec: 'avc', width: W, height: H },
          audio: { codec: 'aac', numberOfChannels: 2, sampleRate },
          fastStart: 'in-memory',
        });

        let encoderErr = null;
        audioEncoder = new AudioEncoder({
          output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
          error: (e) => { encoderErr = e; },
        });
        audioEncoder.configure({ codec: 'mp4a.40.2', numberOfChannels: 2, sampleRate, bitrate: 192_000 });

        const ch0 = audioBuf.getChannelData(0);
        const ch1 = audioBuf.numberOfChannels > 1 ? audioBuf.getChannelData(1) : ch0;
        const totalSamples = Math.max(1, Math.min(audioBuf.length, Math.ceil(DUR * sampleRate)));
        const chunkSamples = 4096;

        for (let offset = 0; offset < totalSamples; offset += chunkSamples) {
          if (encoderErr) throw encoderErr;
          if (state.abortRequested) throw new Error('Render aborted by user.');
          const n = Math.min(chunkSamples, totalSamples - offset);
          const planar = new Float32Array(n * 2);
          for (let i = 0; i < n; i++) {
            planar[i] = Number.isFinite(ch0[offset + i]) ? ch0[offset + i] : 0;
            planar[n + i] = Number.isFinite(ch1[offset + i]) ? ch1[offset + i] : 0;
          }
          const ad = new AudioData({
            format: 'f32-planar',
            sampleRate,
            numberOfFrames: n,
            numberOfChannels: 2,
            timestamp: Math.round((offset * 1_000_000) / sampleRate),
            data: planar,
          });
          try { audioEncoder.encode(ad); } finally { ad.close(); }
          if (audioEncoder.encodeQueueSize > 16) await new Promise((r) => setTimeout(r, 2));
        }

        videoEncoder = new VideoEncoder({
          output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
          error: (e) => { encoderErr = e; },
        });
        videoEncoder.configure(state.supportedVideoCfg);

        const frameTime = n => Math.round(n * 1_000_000 / FPS);
        const tStart = performance.now();

        for (let n = 0; n < totalFrames; n++) {
          if (state.abortRequested) throw new Error('Render aborted by user.');
          if (encoderErr) throw encoderErr;

          const t = n / FPS;
          await rw.seek(t);
          syncReadout(t);
          for (const msg of rw.FK_STABILITY ?? []) report.add(n,'warning',msg,rw.FK_SHOT);
          if (rw.FK_ISSUES?.length) {
            for (const msg of rw.FK_ISSUES) report.add(n,'error',msg,rw.FK_SHOT);
            displayQuality(report.snapshot());
            previewAudio.currentTime = t;
            throw new Error('A scene error appeared at frame '+(n+1)+'. Select it in the quality report.');
          }

          while (videoEncoder.encodeQueueSize > 8) {
            if (encoderErr) throw encoderErr;
            if (state.abortRequested) throw new Error('Render aborted by user.');
            await new Promise((r) => setTimeout(r, 4));
          }

          const vf = new VideoFrame(canvas, {
            timestamp: frameTime(n),
            duration: frameTime(n+1)-frameTime(n),
          });
          try { videoEncoder.encode(vf, { keyFrame: n % (FPS * 2) === 0 }); } finally { vf.close(); }

          if (n % 2 === 0 || n === totalFrames - 1) {
            const done = n + 1;
            const pct = Math.round((done / totalFrames) * 100);
            const elapsed = Math.max(0.1, (performance.now() - tStart) / 1000);
            const rate = done / elapsed;
            const eta = Math.max(0, Math.round((totalFrames - done) / Math.max(0.1, rate)));
            progressFill.style.width = `${pct}%`;
            progressFrames.textContent = `${done} / ${totalFrames} frames (${pct}%)`;
            progressSpeed.textContent = `${rate.toFixed(1)} fps · ETA ${eta}s`;
            await new Promise((r) => setTimeout(r, 0));
          }
        }

        progressFrames.textContent = 'Finalizing MP4 container...';
        progressSpeed.textContent = 'Muxing streams';
        await videoEncoder.flush();
        await audioEncoder.flush();
        videoEncoder.close();
        audioEncoder.close();
        if (encoderErr) throw encoderErr;

        if (state.abortRequested) throw new Error('Render aborted by user.');
        displayQuality(report.snapshot());
        muxer.finalize();
        const mp4Blob = new Blob([target.buffer], { type: 'video/mp4' });
        state.lastMp4Blob = mp4Blob;
        if (state.lastBlobUrl) URL.revokeObjectURL(state.lastBlobUrl);
        state.lastBlobUrl = URL.createObjectURL(mp4Blob);

        renderedVideo.src = state.lastBlobUrl;
        saveMp4Link.href = state.lastBlobUrl;
        const sizeMb = (mp4Blob.size / (1024 * 1024)).toFixed(1);

        if (customWritable) {
          progressFrames.textContent = `Writing MP4 to ${state.chosenFileHandle.name}...`;
          await customWritable.write(mp4Blob);
          await customWritable.close();
          customWritable = null;
          fileSizeLabel.textContent = `Saved to ${state.chosenFileHandle.name} (${sizeMb} MB · ${W}×${H} · ${FPS}fps)`;
          showToast(`Render complete! Saved ${state.chosenFileHandle.name} (${sizeMb} MB)`, 'ok', 5000);
        } else {
          fileSizeLabel.textContent = `MP4 ready (${sizeMb} MB · ${W}×${H} · ${FPS}fps)`;
          if (autoSaveToggle.checked) saveMp4Link.click();
          showToast(`Render complete! ${outName} ready (${sizeMb} MB)`, 'ok', 5000);
        }
        renderResult.classList.remove('hidden');
      } catch (err) {
        if (customWritable) {
          await customWritable.abort().catch(() => {});
          customWritable = null;
        }
        const action = checkOnly ? 'Quality check' : 'Render';
        const msg = err?.message === 'Render aborted by user.' ? action+' cancelled.' : action+' failed: '+(err?.message || err);
        showError(msg);
        showToast(msg, err?.message === 'Render aborted by user.' ? 'warn' : 'error', 6000);
      } finally {
        for (const encoder of [audioEncoder,videoEncoder]) {
          if (encoder && encoder.state !== 'closed') encoder.close();
        }
        progressWrap.classList.add('hidden');
        qualityButton.disabled = false;
        state.isRendering = false;
        state.abortRequested = false;
        btnAbort.style.display = 'none';
        btnRender.disabled = renderDisabled;
        btnPlay.disabled = false;
        scrubber.disabled = false;
        btnChooseLocation.disabled = false;
        outputFilenameInput.disabled = false;
      }
    }

    qualityButton.addEventListener('click', () => renderMp4Gpu(true));
    btnRender.addEventListener('click', () => renderMp4Gpu());
    btnAbort.addEventListener('click', () => {
      state.abortRequested = true;
      btnAbort.disabled = true;
      showToast('Cancelling render...', 'warn', 2400);
    });

    // ----------------- Passcode-Protected In-Video Brand Settings + History -----------------
    function applyVideoBrandMetadata(brand) {
      if (!brand) return;
      const logoUrl = brand.logoUrl || '/assets/aistudio/new_logo_ee9c88a8.png';
      const bannerUrl = brand.bannerUrl || '/assets/aistudio/new_best_c441954c.png';
      state.activeBrandHistoryId = brand.activeHistoryId || 'default-plotpop';
      brandPreviewLogoImg.src = logoUrl;
      brandPreviewBannerImg.src = bannerUrl;
      if (brand.isCustomLogo && brand.isCustomBanner) brandModeStatus.textContent = 'Custom Logo + Wall Banner';
      else if (brand.isCustomLogo) brandModeStatus.textContent = 'Custom Logo + Default Banner';
      else if (brand.isCustomBanner) brandModeStatus.textContent = 'Default Logo + Custom Banner';
      else brandModeStatus.textContent = 'Default PlotPop Frenzy';
    }

    async function loadBrandHistory() {
      try {
        const res = await fetch('/api/brand/history', { cache: 'no-store' });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) return;
        state.activeBrandHistoryId = data.activeHistoryId || state.activeBrandHistoryId;
        brandHistoryGrid.textContent = '';
        for (const item of data.items || []) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `history-card${item.id === state.activeBrandHistoryId ? ' active' : ''}`;
          const thumbs = document.createElement('div');
          thumbs.className = 'history-thumbs';
          const i1 = document.createElement('img');
          i1.src = item.logoUrl;
          i1.alt = 'Logo';
          const i2 = document.createElement('img');
          i2.src = item.bannerUrl;
          i2.alt = 'Banner';
          thumbs.append(i1, i2);

          const lbl = document.createElement('span');
          lbl.style.cssText = 'font-size:0.72rem;font-weight:600;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
          lbl.textContent = String(item.label || item.id);
          btn.append(thumbs, lbl);
          btn.addEventListener('click', () => applyHistoryPreset(item.id));
          brandHistoryGrid.appendChild(btn);
        }
      } catch {}
    }

    async function applyHistoryPreset(id) {
      if (!state.sessionBrandPasscode) return;
      try {
        const res = await fetch('/api/brand/select-history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: state.sessionBrandPasscode, id }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'Could not restore preset');
        applyVideoBrandMetadata(data);
        await loadBrandHistory();
        const rw = getRunnerWin();
        if (rw && typeof rw.FK_RELOAD_BRAND === 'function') {
          await rw.FK_RELOAD_BRAND();
          if (state.engineReady) await safeSeek(Number(scrubber.value) || 0);
        }
        showToast('Applied brand preset from history!', 'ok', 3200);
      } catch (err) {
        brandSaveError.textContent = err?.message || String(err);
        brandSaveError.classList.remove('hidden');
      }
    }

    function openBrandModal() {
      brandAuthError.classList.add('hidden');
      brandSaveError.classList.add('hidden');
      brandModal.classList.remove('hidden');
      document.querySelector('main').inert = document.querySelector('.bar').inert = true;
      btnCloseBrandModal.focus();
      if (state.sessionBrandPasscode) {
        brandLockPane.classList.add('hidden');
        brandEditorPane.classList.remove('hidden');
        loadBrandHistory();
      } else {
        brandLockPane.classList.remove('hidden');
        brandEditorPane.classList.add('hidden');
        brandPasscodeInput.value = '';
        setTimeout(() => brandPasscodeInput.focus(), 40);
      }
    }

    function closeBrandModal() {
      brandModal.classList.add('hidden');
      document.querySelector('main').inert = document.querySelector('.bar').inert = false;
      btnBrandSettings.focus();
    }
    btnBrandSettings.addEventListener('click', openBrandModal);
    btnCloseBrandModal.addEventListener('click', closeBrandModal);
    brandModal.addEventListener('click', (e) => { if (e.target === brandModal) closeBrandModal(); });

    async function unlockBrandSettings() {
      const code = String(brandPasscodeInput.value || '').trim();
      brandAuthError.classList.add('hidden');
      if (!code) {
        brandAuthError.textContent = 'Please enter passcode.';
        brandAuthError.classList.remove('hidden');
        return;
      }
      btnUnlockBrand.disabled = true;
      try {
        const res = await fetch('/api/brand/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: code }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          brandAuthError.textContent = data.error || 'Incorrect passcode.';
          brandAuthError.classList.remove('hidden');
          showToast(data.error || 'Incorrect passcode', 'error', 2800);
          return;
        }
        state.sessionBrandPasscode = code;
        brandLockPane.classList.add('hidden');
        brandEditorPane.classList.remove('hidden');
        await loadBrandHistory();
        showToast('Brand Settings unlocked', 'ok', 2200);
      } catch (err) {
        brandAuthError.textContent = `Verification error: ${err?.message || err}`;
        brandAuthError.classList.remove('hidden');
      } finally {
        btnUnlockBrand.disabled = false;
      }
    }

    btnUnlockBrand.addEventListener('click', unlockBrandSettings);
    brandPasscodeInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); unlockBrandSettings(); } });

    function readFileAsDataUrl(file, maxMb = 8) {
      return new Promise((resolve, reject) => {
        if (!file) return resolve('');
        if (file.size > maxMb * 1024 * 1024) return reject(new Error(`File exceeds ${maxMb} MB limit.`));
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });
    }

    logoFileInput.addEventListener('change', async () => {
      brandSaveError.classList.add('hidden');
      try {
        const f = logoFileInput.files?.[0];
        if (!f) return;
        const dataUrl = await readFileAsDataUrl(f);
        state.pendingLogoDataUrl = dataUrl;
        brandPreviewLogoImg.src = dataUrl;
        showToast(`Prop logo staged: ${f.name}`, 'info', 2200);
      } catch (err) {
        brandSaveError.textContent = err?.message || String(err);
        brandSaveError.classList.remove('hidden');
      }
    });

    bannerFileInput.addEventListener('change', async () => {
      brandSaveError.classList.add('hidden');
      try {
        const f = bannerFileInput.files?.[0];
        if (!f) return;
        const dataUrl = await readFileAsDataUrl(f);
        state.pendingBannerDataUrl = dataUrl;
        brandPreviewBannerImg.src = dataUrl;
        showToast(`Wall banner staged: ${f.name}`, 'info', 2200);
      } catch (err) {
        brandSaveError.textContent = err?.message || String(err);
        brandSaveError.classList.remove('hidden');
      }
    });

    btnSaveBrand.addEventListener('click', async () => {
      brandSaveError.classList.add('hidden');
      if (!state.pendingLogoDataUrl && !state.pendingBannerDataUrl) {
        brandSaveError.textContent = 'Select a new Logo or Wall Banner image first.';
        brandSaveError.classList.remove('hidden');
        return;
      }
      btnSaveBrand.disabled = true;
      btnResetBrand.disabled = true;
      try {
        const res = await fetch('/api/brand/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            passcode: state.sessionBrandPasscode,
            logoDataUrl: state.pendingLogoDataUrl,
            bannerDataUrl: state.pendingBannerDataUrl,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'Failed to save brand settings.');
        state.pendingLogoDataUrl = '';
        state.pendingBannerDataUrl = '';
        logoFileInput.value = '';
        bannerFileInput.value = '';
        applyVideoBrandMetadata(data);
        await loadBrandHistory();
        const rw = getRunnerWin();
        if (rw && typeof rw.FK_RELOAD_BRAND === 'function') {
          await rw.FK_RELOAD_BRAND();
          if (state.engineReady) await safeSeek(Number(scrubber.value) || 0);
        }
        showToast('In-video Brand saved & added to history!', 'ok', 3600);
      } catch (err) {
        brandSaveError.textContent = err?.message || String(err);
        brandSaveError.classList.remove('hidden');
      } finally {
        btnSaveBrand.disabled = false;
        btnResetBrand.disabled = false;
      }
    });

    btnResetBrand.addEventListener('click', async () => {
      await applyHistoryPreset('default-plotpop');
    });

    // ----------------- Lightweight Initial Boot (Zero WebGL Until Load Click) -----------------
    (async function bootStandby() {
      const [story, brand] = await Promise.all([
        fetch('/story.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
        fetch('/api/brand', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);

      state.story = story || {};
      state.storyFormat = FORMAT_SIZES[story?.format] ? story.format : 'vertical';
      state.isStarterDemo = Boolean(story?.example);
      if (!qs.has('visual') && story?.visualPreset === 'classic') state.visual = 'classic';
      state.fps = Number(qs.get('fps')) || (state.isStarterDemo && state.visual === 'shorts' ? 60 : Number(story?.fps) || 60);

      if (brand) applyVideoBrandMetadata(brand);
      updateSettingsUi();
      syncUrlInPlace();

      if (state.isStarterDemo) {
        sample.src = '/Platform-Seven-1080p60.mp4';
        sample.preload = 'metadata';
        sample.hidden = sampleStrip.hidden = btnPlay.disabled = scrubber.disabled = false;
        stageOverlay.classList.add('hidden');
        stageModeLabel.textContent = 'Sample';
        brandTitleEl.textContent = 'Platform Seven';
        $('loadText').textContent = 'Load 3D demo';
        metaStrip.textContent = 'Load the Balloons demo to edit settings and export a 3D scene.';
        updateSample();
      } else {
        const formatted = formatViralShortTitle(story);
        brandTitleEl.textContent = formatted || 'PlotPop Frenzy Studio';
        document.title = `${formatted || 'PlotPop Frenzy'} — Render Studio V4`;
        const bCount = Array.isArray(story?.beats) ? story.beats.length : 0;
        metaStrip.textContent = bCount+' beats · Load the engine to preview and export.';
        titleCardPanel.classList.remove('hidden');
        shortTitleDisplay.textContent = formatted;
        const tags = Array.isArray(story?.hashtags)
          ? story.hashtags
          : (Array.isArray(story?.keys) ? story.keys.slice(0, 5).map((k) => `#${String(k).replace(/\s+/g, '')}`) : []);
        if (tags.length) {
          shortTagsDisplay.hidden = false;
          shortTagsDisplay.textContent = tags.join(' ');
        }
        if (!savedFilename && story?.title) {
          const slug = String(story.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 42) || 'studio-video';
          outputFilenameInput.value = `${slug}.mp4`;
          saveMp4Link.download = outputFilenameInput.value;
        }
      }

      await Promise.all([refreshCodecSupport(), probeAudioTracks(), loadUpdatesList()]);

      if (state.demo) {
        loadOrReloadEngine('Loading Built-in Demo...');
      }
    })();
