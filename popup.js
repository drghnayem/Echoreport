(function initEchoMeasure() {
  // Auto-inject into the active PACS tab when launched from a Chrome extension popup
  if (typeof chrome !== 'undefined' && chrome.tabs && window.location.protocol === 'chrome-extension:') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs && tabs[0];
      if (!tab || !tab.id) return;

      const showPopupError = (msg) => {
        document.body.style.cssText = 'margin:0;width:300px;padding:14px;background:#16181d;color:#f5f5f7;font-family:-apple-system,sans-serif;font-size:12px;line-height:1.45;';
        document.body.innerHTML = `<strong style="color:#ff453a;">Could not open on this tab</strong><br><span style="color:#aeaeb2;">${msg}</span>`;
      };

      if (chrome.scripting && chrome.scripting.executeScript) {
        chrome.scripting.executeScript({
          target: { tabId: tab.id, allFrames: false },
          world: 'MAIN',
          func: toggleEchoHUD
        })
          .then(() => window.close())
          .catch((err) => showPopupError(err.message || 'Open a PACS study tab and ensure "scripting" + "activeTab" permissions are in manifest.json.'));
      } else if (chrome.tabs.executeScript) {
        chrome.tabs.executeScript(
          tab.id,
          { code: `(${toggleEchoHUD.toString()})();` },
          () => {
            if (chrome.runtime && chrome.runtime.lastError) {
              showPopupError(chrome.runtime.lastError.message);
            } else {
              window.close();
            }
          }
        );
      } else {
        showPopupError('Missing "scripting" permission in manifest.json.');
      }
    });
    return;
  }

  toggleEchoHUD();

  function toggleEchoHUD() {
    const existing = document.getElementById('echomeasure-hud-root');
    if (existing) {
      existing.remove();
      return;
    }

    const container = document.createElement('div');
    container.id = 'echomeasure-hud-root';
    container.innerHTML = `
      <style>
        #echomeasure-hud-root {
          position: fixed; inset: 0; width: 100vw; height: 100vh;
          z-index: 999999; pointer-events: none; background: transparent;
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        #hudPanel {
          position: absolute; top: 20px; left: 20px; width: 376px; max-width: 94vw; max-height: 90vh;
          background: rgba(22, 24, 29, 0.86);
          backdrop-filter: blur(24px) saturate(180%);
          -webkit-backdrop-filter: blur(24px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 16px;
          padding: 12px;
          color: #f5f5f7;
          pointer-events: auto;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08);
          z-index: 1000000;
          user-select: none;
          overflow-y: auto;
          transition: width 0.2s ease;
        }
        #hudPanel::-webkit-scrollbar { width: 5px; }
        #hudPanel::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.18); border-radius: 99px; }
        .em-header {
          display: flex; justify-content: space-between; align-items: center;
          padding-bottom: 10px; margin-bottom: 10px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.09);
          cursor: move; touch-action: none;
        }
        .em-title {
          display: flex; align-items: center; gap: 7px;
          font-size: 13px; font-weight: 600; letter-spacing: -0.01em; color: #f5f5f7;
        }
        .em-dot-brand {
          width: 8px; height: 8px; border-radius: 50%;
          background: linear-gradient(135deg, #ff375f, #0a84ff);
          box-shadow: 0 0 8px rgba(10, 132, 255, 0.6);
        }
        .em-win-btns { display: flex; gap: 6px; align-items: center; }
        .em-pill-btn {
          background: rgba(255, 255, 255, 0.09);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #f5f5f7; padding: 4px 9px; border-radius: 99px;
          font-size: 11px; font-weight: 500; cursor: pointer;
          transition: background 0.15s ease, transform 0.1s ease;
        }
        .em-pill-btn:hover { background: rgba(255, 255, 255, 0.16); }
        .em-pill-btn:active { transform: scale(0.97); }
        .em-pill-btn.danger { background: rgba(255, 69, 58, 0.18); border-color: rgba(255, 69, 58, 0.35); color: #ff6961; }
        .em-pill-btn.danger:hover { background: rgba(255, 69, 58, 0.3); }
        .em-pill-btn.green { background: rgba(48, 209, 88, 0.22); border-color: rgba(48, 209, 88, 0.45); color: #30d158; }

        .em-quick-row {
          display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; margin-bottom: 10px;
        }
        .em-quick-btn {
          background: rgba(255, 255, 255, 0.07);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #e5e5ea; padding: 7px 6px; border-radius: 10px;
          font-size: 11px; font-weight: 600; cursor: pointer; text-align: center;
          transition: all 0.15s ease;
        }
        .em-quick-btn:hover { background: rgba(255, 255, 255, 0.13); }
        .em-quick-btn.active-pan { background: rgba(255, 69, 58, 0.22); border-color: rgba(255, 69, 58, 0.55); color: #ff6961; }
        .em-quick-btn.active-move { background: rgba(255, 159, 10, 0.24); border-color: rgba(255, 159, 10, 0.6); color: #ffd60a; }
        .em-quick-btn.primary { background: rgba(10, 132, 255, 0.22); border-color: rgba(10, 132, 255, 0.48); color: #64d2ff; }

        .em-seg-tabs {
          display: grid; grid-template-columns: repeat(3, 1fr);
          background: rgba(0, 0, 0, 0.35); padding: 3px; border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.08); margin-bottom: 10px;
        }
        .em-seg-tab {
          background: transparent; border: none; color: #98989d;
          padding: 6px 4px; border-radius: 7px; font-size: 11px; font-weight: 600;
          cursor: pointer; transition: all 0.18s ease;
        }
        .em-seg-tab.active {
          background: rgba(255, 255, 255, 0.15); color: #ffffff;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
        }

        .em-card {
          background: rgba(255, 255, 255, 0.045);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px; padding: 8px; margin-bottom: 8px;
        }
        .em-card-label {
          display: flex; justify-content: space-between; align-items: center;
          font-size: 10px; font-weight: 600; letter-spacing: 0.04em;
          text-transform: uppercase; color: #8e8e93; margin-bottom: 6px; padding: 0 2px;
        }
        .em-row {
          display: flex; align-items: center; gap: 5px;
          padding: 4px 5px; border-radius: 8px;
          background: rgba(255, 255, 255, 0.035);
          margin-bottom: 4px;
        }
        .em-row:last-child { margin-bottom: 0; }
        .em-row-title {
          flex: 1; background: transparent; border: none; color: #f5f5f7;
          text-align: left; font-size: 11.5px; font-weight: 500; cursor: pointer; padding: 2px 3px;
        }
        .em-btn {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.11);
          color: #f5f5f7; padding: 4px 8px; border-radius: 7px;
          font-size: 10.5px; font-weight: 500; cursor: pointer;
          transition: all 0.15s ease;
        }
        .em-btn:hover { background: rgba(255, 255, 255, 0.15); }
        .em-btn.active {
          background: #0a84ff !important; border-color: #64d2ff !important;
          color: #ffffff !important; font-weight: 600 !important;
          box-shadow: 0 0 10px rgba(10, 132, 255, 0.4);
        }
        .em-btn.track {
          background: linear-gradient(135deg, #30d158, #248a3d);
          border: none; color: #ffffff; font-weight: 600;
        }
        .em-btn.track:hover { filter: brightness(1.08); }
        .em-btn.x {
          background: transparent; border: none; color: #8e8e93;
          padding: 3px 6px; font-size: 13px; font-weight: 600;
        }
        .em-btn.x:hover { color: #ff453a; background: rgba(255, 69, 58, 0.14); }
        .em-btn.full { width: 100%; padding: 7px 10px; font-size: 11.5px; font-weight: 600; border-radius: 9px; }
        .em-btn.bullseye {
          background: linear-gradient(135deg, #ff375f, #c81e45);
          border: none; color: #ffffff;
          box-shadow: 0 4px 14px rgba(255, 55, 95, 0.32);
        }
        .em-btn.finish {
          background: linear-gradient(135deg, #30d158, #1f9d45);
          border: none; color: #fff; margin-bottom: 8px;
          box-shadow: 0 4px 14px rgba(48, 209, 88, 0.35);
        }
        .em-btn.stop-loop {
          background: linear-gradient(135deg, #ff453a, #c92a2a);
          border: none; color: #fff; margin-bottom: 8px;
        }
        .em-select {
          background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.14);
          color: #f5f5f7; border-radius: 6px; font-size: 10.5px; padding: 2px 6px; cursor: pointer; outline: none;
        }
        .em-select option { background: #1c1c1e; color: #f5f5f7; }
        .em-chips {
          display: flex; flex-wrap: wrap; gap: 4px; align-items: center;
        }
        .em-output {
          padding: 9px 10px; background: rgba(0, 0, 0, 0.38);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 10.8px; color: #e5e5ea; min-height: 68px; line-height: 1.45;
          user-select: text; margin-top: 6px;
        }
        .em-footer-actions {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-top: 7px;
        }
        .em-tab-pane { display: none; }
        .em-tab-pane.active { display: block; }
        #hudCanvas {
          position: absolute; inset: 0; width: 100vw; height: 100vh;
          pointer-events: none; cursor: default; z-index: 999999; touch-action: none;
        }
      </style>

      <!-- Floating Apple-Style Glass HUD -->
      <div id="hudPanel">
        <div id="panelHeader" class="em-header">
          <div class="em-title">
            <span class="em-dot-brand"></span>
            <span>EchoMeasure Pro</span>
          </div>
          <div class="em-win-btns">
            <button id="toggleAutoPlayAll" class="em-pill-btn" title="Toggle Auto-Play Loop on Clip Navigation (Osimis & OHIF)">⏸ Auto: OFF</button>
            <button id="minimizeHud" class="em-pill-btn" title="Minimize / Restore">–</button>
            <button id="closeHud" class="em-pill-btn danger" title="Close HUD">✕</button>
          </div>
        </div>

        <div id="panelBody">
          <!-- Quick Global Controls -->
          <div class="em-quick-row">
            <button id="btnOff" class="em-quick-btn tool-btn active-pan">Pan / Scroll</button>
            <button id="btnAdjustDots" class="em-quick-btn tool-btn">Move Dots</button>
            <button id="btnSummaryReport" class="em-quick-btn primary">Report</button>
          </div>

          <!-- Contextual Action Banners -->
          <button id="btnStopStrainLoop" class="em-btn full stop-loop" style="display:none;">⏹ Stop Strain Cine Loop</button>
          <button id="btnFinishTrace" class="em-btn full finish" style="display:none;">✓ Finish Trace</button>

          <!-- Single-Parameter Focus Selector (Move Mode Only - Auto-Jumps to Image & Frame) -->
          <div id="adjustFocusBar" class="em-card" style="display:none;border-color:rgba(255,159,10,0.45);">
            <div class="em-card-label" style="color:#ffd60a;">Select Parameter (Auto-Jumps to Image & Frame)</div>
            <div id="adjustFocusChips" class="em-chips"></div>
          </div>

          <!-- Segmented Control Navigation: Measure (Default) -> Strain -> Calibration -->
          <div class="em-seg-tabs">
            <button class="em-seg-tab active" data-tab="measure">Measure</button>
            <button class="em-seg-tab" data-tab="strain">Strain</button>
            <button class="em-seg-tab" data-tab="calib">Calibration</button>
          </div>

          <!-- TAB 1 (DEFAULT): MEASUREMENTS (2D & DOPPLER) -->
          <div id="tab-measure" class="em-tab-pane active">
            <div class="em-card">
              <div class="em-card-label"><span>2D & Volumes (20-Disk / Area-Len)</span></div>

              <div class="em-row">
                <button id="btnLine" class="em-row-title tool-btn" style="border-radius:6px;">Line Distance</button>
                <button id="btnClearLine" class="em-btn x" title="Clear Lines">×</button>
              </div>

              <div class="em-row">
                <button id="lblAtrial" class="em-row-title" title="Click to finish & save Atrial Volume">Atrial Vol</button>
                <button id="btnAtrialArea" class="em-btn tool-btn">Area</button>
                <button id="btnAtrialLen" class="em-btn tool-btn">Len</button>
                <button id="btnClearAtrial" class="em-btn x" title="Clear Atrial">×</button>
              </div>

              <div class="em-row">
                <button id="lblEdv4" class="em-row-title" title="Click to finish & save EDV 4C">EDV 4C</button>
                <button id="btnEdv4Area" class="em-btn tool-btn">Area</button>
                <button id="btnEdv4Len" class="em-btn tool-btn">Len</button>
                <button id="btnClearEdv4" class="em-btn x" title="Clear EDV 4C">×</button>
              </div>

              <div class="em-row">
                <button id="lblEsv4" class="em-row-title" title="Click to finish & save ESV 4C">ESV 4C</button>
                <button id="btnEsv4Area" class="em-btn tool-btn">Area</button>
                <button id="btnEsv4Len" class="em-btn tool-btn">Len</button>
                <button id="btnClearEsv4" class="em-btn x" title="Clear ESV 4C">×</button>
              </div>

              <div class="em-row">
                <button id="lblEdv2" class="em-row-title" title="Click to finish & save EDV 2C">EDV 2C</button>
                <button id="btnEdv2Area" class="em-btn tool-btn">Area</button>
                <button id="btnEdv2Len" class="em-btn tool-btn">Len</button>
                <button id="btnClearEdv2" class="em-btn x" title="Clear EDV 2C">×</button>
              </div>

              <div class="em-row">
                <button id="lblEsv2" class="em-row-title" title="Click to finish & save ESV 2C">ESV 2C</button>
                <button id="btnEsv2Area" class="em-btn tool-btn">Area</button>
                <button id="btnEsv2Len" class="em-btn tool-btn">Len</button>
                <button id="btnClearEsv2" class="em-btn x" title="Clear ESV 2C">×</button>
              </div>
            </div>

            <div class="em-card">
              <div class="em-card-label"><span>Doppler Hemodynamics</span></div>

              <div class="em-row">
                <button id="btnPht" class="em-row-title tool-btn" style="border-radius:6px;">Pressure Half-Time (PHT)</button>
                <button id="btnClearPht" class="em-btn x" title="Clear PHT">×</button>
              </div>

              <div class="em-row">
                <button id="btnVti" class="em-row-title tool-btn" style="border-radius:6px;">Doppler VTI Trace</button>
                <button id="btnClearVti" class="em-btn x" title="Clear VTI">×</button>
              </div>

              <div class="em-row">
                <button id="btnVmax" class="em-row-title tool-btn" style="border-radius:6px;">Vmax & Peak Gradient</button>
                <button id="btnClearVmax" class="em-btn x" title="Clear Vmax">×</button>
              </div>
            </div>
          </div>

          <!-- TAB 2: STRAIN -->
          <div id="tab-strain" class="em-tab-pane">
            <div class="em-card">
              <div class="em-card-label">
                <span>LV Longitudinal Strain (3-Click or Trace)</span>
                <div style="display:flex;align-items:center;gap:4px;">
                  <span style="text-transform:none;font-weight:500;">ROI</span>
                  <select id="strainThickSelect" class="em-select">
                    <option value="2">2 mm</option>
                    <option value="3" selected>3 mm</option>
                    <option value="4">4 mm</option>
                    <option value="5">5 mm</option>
                  </select>
                </div>
              </div>

              <div class="em-row">
                <button id="lblStrain4c" class="em-row-title" title="Click to finish & close A4C trace">A4C</button>
                <button id="btnStrain4cEd" class="em-btn tool-btn">ED</button>
                <button id="btnStrain4cEs" class="em-btn tool-btn">ES</button>
                <button id="btnStrain4cTrack" class="em-btn track">Track</button>
                <button id="btnClearStrain4c" class="em-btn x" title="Clear A4C">×</button>
              </div>

              <div class="em-row">
                <button id="lblStrain2c" class="em-row-title" title="Click to finish & close A2C trace">A2C</button>
                <button id="btnStrain2cEd" class="em-btn tool-btn">ED</button>
                <button id="btnStrain2cEs" class="em-btn tool-btn">ES</button>
                <button id="btnStrain2cTrack" class="em-btn track">Track</button>
                <button id="btnClearStrain2c" class="em-btn x" title="Clear A2C">×</button>
              </div>

              <div class="em-row">
                <button id="lblStrain3c" class="em-row-title" title="Click to finish & close A3C trace">A3C</button>
                <button id="btnStrain3cEd" class="em-btn tool-btn">ED</button>
                <button id="btnStrain3cEs" class="em-btn tool-btn">ES</button>
                <button id="btnStrain3cTrack" class="em-btn track">Track</button>
                <button id="btnClearStrain3c" class="em-btn x" title="Clear A3C">×</button>
              </div>
            </div>

            <button id="btnOpenBullseye" class="em-btn full bullseye">18-Segment Bull's-Eye & GLS</button>
          </div>

          <!-- TAB 3: CALIBRATION -->
          <div id="tab-calib" class="em-tab-pane">
            <div class="em-card">
              <div class="em-card-label">
                <span>DICOM Auto-Sync</span>
                <span id="liveAutoCalibBadge" style="color:#30d158;text-transform:none;">Ready</span>
              </div>

              <button id="btnAutoCalib" class="em-btn full" style="background:rgba(48,209,88,0.16);border-color:rgba(48,209,88,0.38);color:#30d158;margin-bottom:6px;">
                Show / Refresh DICOM Scale Bars
              </button>

              <div class="em-row">
                <button id="btnCalib" class="em-row-title tool-btn" style="border-radius:6px;">+ Distance Override (3 cm)</button>
                <button id="btnClearCalib" class="em-btn x" title="Clear Distance Override">×</button>
              </div>

              <div class="em-row">
                <button id="btnVtiCalib" class="em-row-title tool-btn" style="border-radius:6px;">+ Velocity Y-Axis Override</button>
                <button id="btnClearVcalib" class="em-btn x" title="Clear Velocity Override">×</button>
              </div>

              <div class="em-row">
                <button id="btnTimeCalib" class="em-row-title tool-btn" style="border-radius:6px;">+ Time X-Axis Override</button>
                <button id="btnClearTcalib" class="em-btn x" title="Clear Time Override">×</button>
              </div>

              <div id="calibChipsBox" class="em-chips" style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.08);">
                <span style="font-size:10px;color:#8e8e93;">Detecting DICOM calibration...</span>
              </div>
            </div>
          </div>

          <!-- Recorded Measurements Tray -->
          <div class="em-card" style="margin-top:8px;margin-bottom:0;">
            <div class="em-card-label">
              <span>Recorded Items</span>
              <button id="btnDeleteSelectedItem" class="em-pill-btn danger" style="padding:2px 7px;font-size:10px;">Delete</button>
            </div>
            <div id="measItemsBar" class="em-chips">
              <span style="font-size:10px;color:#8e8e93;">No items yet</span>
            </div>
          </div>

          <!-- Live Console Output -->
          <div id="hudOutput" class="em-output">Ready. Scroll mouse wheel anytime to save & pan frames.</div>

          <!-- Footer Controls -->
          <div class="em-footer-actions">
            <button id="btnUndo" class="em-btn">↩ Undo</button>
            <button id="btnClearMeas" class="em-btn" style="color:#ff9f0a;">Clear Meas</button>
            <button id="btnClear" class="em-btn" style="color:#ff6961;">Clear All</button>
          </div>
        </div>
      </div>

      <canvas id="hudCanvas"></canvas>
    `;

    document.body.appendChild(container);

    const panel = document.getElementById('panelHeader');
    const hudPanel = document.getElementById('hudPanel');
    const panelBody = document.getElementById('panelBody');
    const minimizeBtn = document.getElementById('minimizeHud');
    const autoPlayBtn = document.getElementById('toggleAutoPlayAll');
    const finishTraceBtn = document.getElementById('btnFinishTrace');
    const stopStrainLoopBtn = document.getElementById('btnStopStrainLoop');
    const adjustFocusBar = document.getElementById('adjustFocusBar');
    const adjustFocusChips = document.getElementById('adjustFocusChips');
    const calibChipsBox = document.getElementById('calibChipsBox');
    const liveAutoCalibBadge = document.getElementById('liveAutoCalibBadge');
    const measItemsBar = document.getElementById('measItemsBar');
    const strainThickSelect = document.getElementById('strainThickSelect');
    let isMinimized = false;

    const tabBtns = hudPanel.querySelectorAll('.em-seg-tab');
    const tabPanes = hudPanel.querySelectorAll('.em-tab-pane');
    tabBtns.forEach(tb => {
      tb.onclick = (e) => {
        e.stopPropagation();
        const target = tb.dataset.tab;
        tabBtns.forEach(b => b.classList.toggle('active', b === tb));
        tabPanes.forEach(p => p.classList.toggle('active', p.id === `tab-${target}`));
      };
    });

    let activeLoopTimer = null;
    let activeLoopState = null;

    // =========================================================================
    // 1. UNIVERSAL AUTO-PLAY CONTROLLER (DEFAULT: OFF — WORKS ON OSIMIS & OHIF)
    // =========================================================================
    let autoPlayEnabled = false;
    let autoPlayCheckTimer = null;
    let lastAutoPlayedSeriesKey = null;

    function isViewerCurrentlyPlaying() {
      const ctxObj = getActiveCornerstoneContext();
      if (!ctxObj) return false;
      if (ctxObj.engine === 'osimis') {
        const pauseBtn = document.querySelector('label.wv-timeline-controls-button[ng-click*="vm.pause()"], [ng-click*="pause()"]');
        return Boolean(pauseBtn && pauseBtn.offsetParent !== null && !pauseBtn.classList.contains('ng-hide'));
      }
      if (ctxObj.cs?.utilities?.cine?.getToolState && ctxObj.vp?.element) {
        const cineState = ctxObj.cs.utilities.cine.getToolState(ctxObj.vp.element);
        if (cineState?.isPlaying) return true;
      }
      return false;
    }

    function triggerViewerPlay(forceImmediate = false) {
      if (!autoPlayEnabled || activeLoopTimer) return;
      const ctxObj = getActiveCornerstoneContext();
      if (!ctxObj) return;

      const ids = typeof ctxObj.getImageIds === 'function' ? ctxObj.getImageIds() : [];
      if (ids.length < 2) return;

      const seriesKey = String(ctxObj.imgId || '').replace(/[:?&]frame=\d+|:\d+$/, '');
      if (!forceImmediate && lastAutoPlayedSeriesKey === seriesKey) return;
      lastAutoPlayedSeriesKey = seriesKey;

      if (ctxObj.engine === 'osimis') {
        const playCandidates = Array.from(document.querySelectorAll('label.wv-timeline-controls-button[ng-click*="play"], [ng-click*="vm.play()"], .wv-timeline-controls-button .fa-play'));
        const visiblePlay = playCandidates.find(el => el.offsetParent !== null);
        if (visiblePlay) {
          visiblePlay.click();
          return;
        }
        try {
          if (window.angular) {
            const timelineEl = document.querySelector('.wv-timeline, [ng-controller*="Timeline"], wv-timeline');
            const scope = timelineEl ? window.angular.element(timelineEl).scope() : null;
            const vm = scope?.vm || scope?.$parent?.vm;
            if (vm && typeof vm.play === 'function') {
              vm.play();
              scope.$applyAsync();
            }
          }
        } catch (_) {}
      } else {
        try {
          if (ctxObj.cs?.utilities?.cine?.playClip && ctxObj.vp?.element) {
            ctxObj.cs.utilities.cine.playClip(ctxObj.vp.element, { framesPerSecond: 30 });
            return;
          }
        } catch (_) {}
        const ohifPlayBtn = document.querySelector('[data-cy="cine-btn"], button[aria-label*="Play" i], button[title*="Play" i]');
        if (ohifPlayBtn && !isViewerCurrentlyPlaying()) {
          ohifPlayBtn.click();
        }
      }
    }

    function triggerViewerPause() {
      const ctxObj = getActiveCornerstoneContext();
      if (!ctxObj) return;

      if (ctxObj.engine === 'osimis') {
        const pauseCandidates = Array.from(document.querySelectorAll('label.wv-timeline-controls-button[ng-click*="pause"], [ng-click*="vm.pause()"], .wv-timeline-controls-button .fa-pause'));
        const visiblePause = pauseCandidates.find(el => el.offsetParent !== null);
        if (visiblePause) {
          visiblePause.click();
          return;
        }
        try {
          if (window.angular) {
            const timelineEl = document.querySelector('.wv-timeline, [ng-controller*="Timeline"], wv-timeline');
            const scope = timelineEl ? window.angular.element(timelineEl).scope() : null;
            const vm = scope?.vm || scope?.$parent?.vm;
            if (vm && typeof vm.pause === 'function') {
              vm.pause();
              scope.$applyAsync();
            }
          }
        } catch (_) {}
      } else {
        try {
          if (ctxObj.cs?.utilities?.cine?.stopClip && ctxObj.vp?.element) {
            ctxObj.cs.utilities.cine.stopClip(ctxObj.vp.element);
            return;
          }
        } catch (_) {}
        if (isViewerCurrentlyPlaying()) {
          const ohifPlayBtn = document.querySelector('[data-cy="cine-btn"], button[aria-label*="Pause" i], button[title*="Pause" i]');
          if (ohifPlayBtn) ohifPlayBtn.click();
        }
      }
    }

    function scheduleViewerAutoPlay(delayMs = 340) {
      if (!autoPlayEnabled) return;
      clearTimeout(autoPlayCheckTimer);
      autoPlayCheckTimer = setTimeout(() => triggerViewerPlay(false), delayMs);
    }

    if (autoPlayBtn) {
      autoPlayBtn.onclick = (e) => {
        e.stopPropagation();
        autoPlayEnabled = !autoPlayEnabled;
        if (autoPlayEnabled) {
          autoPlayBtn.textContent = '▶ Auto: ON';
          autoPlayBtn.classList.add('green');
          lastAutoPlayedSeriesKey = null;
          triggerViewerPlay(true);
          st("▶ Auto-Play turned <strong>ON</strong> (Osimis & OHIF).");
        } else {
          autoPlayBtn.textContent = '⏸ Auto: OFF';
          autoPlayBtn.classList.remove('green');
          clearTimeout(autoPlayCheckTimer);
          triggerViewerPause();
          st("⏸ Auto-Play turned <strong>OFF</strong>.");
        }
      };
    }

    const onViewerKeyNav = (e) => {
      if (!autoPlayEnabled) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.code === 'Space' || e.key === ' ') {
        clearTimeout(autoPlayCheckTimer);
        return;
      }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        lastAutoPlayedSeriesKey = null;
        scheduleViewerAutoPlay(340);
      }
    };

    const onViewerThumbClick = (e) => {
      if (!autoPlayEnabled || hudPanel.contains(e.target)) return;
      if (e.target.closest('.wvSerieslist__seriesItem, .wv-series-list, .series-thumbnail, [data-cy*="thumbnail"], [id*="thumbnail"]')) {
        lastAutoPlayedSeriesKey = null;
        scheduleViewerAutoPlay(360);
      }
    };

    document.addEventListener('keydown', onViewerKeyNav, true);
    document.addEventListener('click', onViewerThumbClick, true);

    // =========================================================================
    // 2. CROSS-VIEWER STUDY / IMAGE & FRAME NAVIGATION CONTROLLER (OHIF + OSIMIS)
    // =========================================================================
    function extractSeriesIdentity(ctxObj) {
      if (!ctxObj) return { imageBaseId: '', seriesInstanceUid: '', frameIndex: 0 };
      const rawId = String(ctxObj.imgId || '');
      const frameIndex = typeof ctxObj.getCurrentImageIdIndex === 'function' ? ctxObj.getCurrentImageIdIndex() : 0;

      if (ctxObj.engine === 'osimis') {
        const baseNoFrame = rawId.replace(/:\d+$/, '').replace(/([?&]frame=)\d+/i, '$10');
        const uuidMatch = rawId.match(/[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}/i);
        return {
          engine: 'osimis',
          imageBaseId: baseNoFrame,
          seriesInstanceUid: uuidMatch ? uuidMatch[0] : baseNoFrame,
          frameIndex
        };
      }

      const baseNoFrame = rawId.replace(/([?&]frame=)\d+/i, '$11');
      const seriesUid = String(
        ctxObj.metaInstance?.SeriesInstanceUID ||
        ctxObj.metaInstance?.['0020000E'] ||
        baseNoFrame
      );
      return {
        engine: 'ohif',
        imageBaseId: baseNoFrame,
        seriesInstanceUid: seriesUid,
        frameIndex
      };
    }

    async function navigateToSavedLocation(loc) {
      if (!loc) return;
      triggerViewerPause();
      const ctxObj = getActiveCornerstoneContext();
      if (!ctxObj) return;

      const curLoc = extractSeriesIdentity(ctxObj);
      const isDifferentSeries =
        (loc.seriesInstanceUid && curLoc.seriesInstanceUid && loc.seriesInstanceUid !== curLoc.seriesInstanceUid) ||
        (loc.imageBaseId && curLoc.imageBaseId && loc.imageBaseId !== curLoc.imageBaseId);

      if (isDifferentSeries) {
        if (ctxObj.engine === 'osimis') {
          const targetUuid = loc.seriesInstanceUid;
          let switched = false;
          if (targetUuid) {
            const thumbs = Array.from(document.querySelectorAll('.wvSerieslist__seriesItem, .series-thumbnail, [ng-click*="selectSeries"], [ng-click*="loadSeries"]'));
            const matchThumb = thumbs.find(el => {
              const html = el.outerHTML || '';
              const ngScope = window.angular && window.angular.element(el).scope?.();
              const scopeStr = ngScope ? JSON.stringify({ s: ngScope.series?.id, i: ngScope.series?.instances?.[0] }) : '';
              return html.includes(targetUuid) || scopeStr.includes(targetUuid);
            });
            if (matchThumb) {
              matchThumb.click();
              switched = true;
            }
          }

          if (!switched && loc.imageBaseId && ctxObj.cs && ctxObj.el) {
            const targetFrame = loc.frameIndex != null ? loc.frameIndex : 0;
            const targetImgId = `${loc.imageBaseId}:${targetFrame}`;
            try {
              const loadedImg = await ctxObj.cs.loadAndCacheImage(targetImgId);
              ctxObj.cs.displayImage(ctxObj.el, loadedImg);
              const st = ctxObj.cs.getToolState && ctxObj.cs.getToolState(ctxObj.el, 'stack');
              if (st?.data?.[0]) st.data[0].currentImageIdIndex = targetFrame;
              return;
            } catch (_) {}
          }

          await new Promise(r => setTimeout(r, 260));
          const refreshedCtx = getActiveCornerstoneContext();
          if (refreshedCtx && loc.frameIndex != null && typeof refreshedCtx.setImageIdIndex === 'function') {
            refreshedCtx.setImageIdIndex(loc.frameIndex);
          }
          return;
        } else {
          const targetUid = loc.seriesInstanceUid;
          if (targetUid) {
            const ohifThumbs = Array.from(document.querySelectorAll('[data-cy*="thumbnail"], .series-thumbnail, [id*="thumbnail"]'));
            const match = ohifThumbs.find(el => (el.id || '').includes(targetUid) || (el.outerHTML || '').includes(targetUid));
            if (match) {
              match.click();
              await new Promise(r => setTimeout(r, 280));
            }
          }
          const refreshedOhif = getActiveCornerstoneContext();
          if (refreshedOhif && loc.frameIndex != null && typeof refreshedOhif.setImageIdIndex === 'function') {
            refreshedOhif.setImageIdIndex(loc.frameIndex);
          }
          return;
        }
      }

      if (loc.frameIndex != null && typeof ctxObj.setImageIdIndex === 'function') {
        ctxObj.setImageIdIndex(loc.frameIndex);
      }
    }

    // =========================================================================
    // 3. HANDS-FREE CONTINUOUS AUTO-CALIBRATION ENGINE
    // =========================================================================
    const regionsCacheByUuid = new Map();
    let lastSyncedImageKey = null;
    let silentSyncTimer = null;

    let liveAutoCalib = {
      distCmPerPx: null, velCmSecPerPx: null, velBaselineY: null, timeSecPerPx: null, imageKey: null
    };

    function getActiveDistScale() {
      const manual = getActiveCalib('dist');
      if (manual && !String(manual.id).includes('_live_')) return manual.valuePerPx;
      return liveAutoCalib.distCmPerPx || detectCurrentViewportDistScale();
    }

    function getActiveVelCalib() {
      const manual = getActiveCalib('vel');
      if (manual && !String(manual.id).includes('_live_')) return manual;
      if (liveAutoCalib.velCmSecPerPx != null) {
        return { id: 'vel_live_auto', label: 'Auto Vel', valuePerPx: liveAutoCalib.velCmSecPerPx, baselineY: liveAutoCalib.velBaselineY, color: '#bf5af2' };
      }
      return null;
    }

    function getActiveTimeCalib() {
      const manual = getActiveCalib('time');
      if (manual && !String(manual.id).includes('_live_')) return manual;
      if (liveAutoCalib.timeSecPerPx != null) {
        return { id: 'time_live_auto', label: 'Auto Time', valuePerPx: liveAutoCalib.timeSecPerPx, color: '#64d2ff' };
      }
      return null;
    }

    async function syncLiveCalibrationForCurrentFrame(drawBarsOnCanvas = false) {
      const ctxObj = getActiveCornerstoneContext();
      if (!ctxObj) return null;

      let { engine, imgId, metaInstance, regions, cols, imgPxPerCssPxX, imgPxPerCssPxY, imgToScreen } = ctxObj;
      const uuidMatch = String(imgId).match(/[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}/i);
      const cacheKey = uuidMatch ? uuidMatch[0] : String(imgId);

      if (engine === 'osimis' && (!regions || regions.length === 0)) {
        if (regionsCacheByUuid.has(cacheKey)) {
          regions = regionsCacheByUuid.get(cacheKey);
        } else {
          regions = await fetchOrthancUltrasoundRegions(imgId);
          regionsCacheByUuid.set(cacheKey, regions);
        }
      } else if (regions && regions.length > 0) {
        regions = normalizeUltrasoundRegions(regions);
        regionsCacheByUuid.set(cacheKey, regions);
      }

      let distCmPerPx = null, velCmSecPerPx = null, velBaselineY = null, timeSecPerPx = null;
      const region2D = regions.find(r =>
        Number(r.RegionDataType) === 1 ||
        (Number(r.PhysicalUnitsXDirection) === 3 && Number(r.PhysicalUnitsYDirection) === 3)
      );

      let bar2D = null;
      if (region2D && region2D.PhysicalDeltaY) {
        const unitFactor = Number(region2D.PhysicalUnitsYDirection) === 4 ? 0.1 : 1.0;
        const cmPerImgPx = Math.abs(Number(region2D.PhysicalDeltaY)) * unitFactor;
        distCmPerPx = cmPerImgPx * imgPxPerCssPxY;
        const refX = (region2D.RegionLocationMaxX1 != null && !isNaN(region2D.RegionLocationMaxX1) ? Number(region2D.RegionLocationMaxX1) - 12 : cols - 40);
        const refYStart = (region2D.RegionLocationMinY0 != null && !isNaN(region2D.RegionLocationMinY0) ? Number(region2D.RegionLocationMinY0) + 30 : 80);
        bar2D = [imgToScreen(refX, refYStart), imgToScreen(refX, refYStart + 3.0 / cmPerImgPx)];
      } else if (Array.isArray(metaInstance.PixelSpacing) && metaInstance.PixelSpacing.length >= 2) {
        const cmPerImgPx = Number(metaInstance.PixelSpacing[0]) / 10.0;
        distCmPerPx = cmPerImgPx * imgPxPerCssPxY;
        bar2D = [imgToScreen(cols - 30, 70), imgToScreen(cols - 30, 70 + 3.0 / cmPerImgPx)];
      }

      const regionDoppler = regions.find(r =>
        Number(r.RegionDataType) === 3 || Number(r.RegionSpatialFormat) === 3 ||
        (Number(r.PhysicalUnitsXDirection) === 4 && (Number(r.PhysicalUnitsYDirection) === 7 || Number(r.PhysicalUnitsYDirection) === 8))
      );

      let barVel = null, barTime = null;
      if (regionDoppler) {
        const minX = !isNaN(regionDoppler.RegionLocationMinX0) ? Number(regionDoppler.RegionLocationMinX0) : 50;
        const maxX = !isNaN(regionDoppler.RegionLocationMaxX1) ? Number(regionDoppler.RegionLocationMaxX1) : 900;
        const minY = !isNaN(regionDoppler.RegionLocationMinY0) ? Number(regionDoppler.RegionLocationMinY0) : 340;
        const maxY = !isNaN(regionDoppler.RegionLocationMaxY1) ? Number(regionDoppler.RegionLocationMaxY1) : 720;

        const rawRefY0 = regionDoppler.ReferencePixelY0 != null && !isNaN(regionDoppler.ReferencePixelY0) ? Number(regionDoppler.ReferencePixelY0) : null;
        const hasValidRefY0 = rawRefY0 !== null && rawRefY0 >= minY && rawRefY0 <= maxY;
        const drawRefImgY = hasValidRefY0 ? rawRefY0 : minY;
        velBaselineY = hasValidRefY0 ? imgToScreen(minX, rawRefY0).y : null;

        if (regionDoppler.PhysicalDeltaY) {
          const velUnitFactor = Number(regionDoppler.PhysicalUnitsYDirection) === 8 ? 100.0 : 1.0;
          const cmSecPerImgPx = Math.abs(Number(regionDoppler.PhysicalDeltaY)) * velUnitFactor;
          velCmSecPerPx = cmSecPerImgPx * imgPxPerCssPxY;
          const velDir = (drawRefImgY <= (minY + maxY) / 2) ? 1 : -1;
          barVel = [
            imgToScreen(minX + 18, drawRefImgY),
            imgToScreen(minX + 18, Math.min(maxY - 5, Math.max(minY + 5, drawRefImgY + velDir * (100 / cmSecPerImgPx))))
          ];
        }

        if (regionDoppler.PhysicalDeltaX) {
          const secPerImgPx = Math.abs(Number(regionDoppler.PhysicalDeltaX));
          timeSecPerPx = secPerImgPx * imgPxPerCssPxX;
          const barY = hasValidRefY0 ? rawRefY0 : (minY + 14);
          barTime = [imgToScreen(minX + 35, barY), imgToScreen(Math.min(maxX - 10, minX + 35 + 1.0 / secPerImgPx), barY)];
        }
      }

      liveAutoCalib = { distCmPerPx, velCmSecPerPx, velBaselineY, timeSecPerPx, imageKey: `${cacheKey}_${imgPxPerCssPxY.toFixed(4)}` };

      const parts = [];
      if (distCmPerPx) parts.push(`${(distCmPerPx * 10).toFixed(2)} mm/px`);
      if (velCmSecPerPx) parts.push(`${velCmSecPerPx.toFixed(1)} cm/s`);
      if (timeSecPerPx) parts.push(`${(timeSecPerPx * 1000).toFixed(1)} ms`);

      if (liveAutoCalibBadge) {
        liveAutoCalibBadge.textContent = parts.length > 0 ? parts.join(' · ') : 'Standby';
      }
      renderCalibChips();

      if (drawBarsOnCanvas) {
        drawnShapes = drawnShapes.filter(s => !String(s.calibId || '').includes('_auto_'));
        const summaryLines = [];
        if (bar2D && distCmPerPx) {
          drawnShapes.push({ type: 'line', subType: 'calibration', tag: 'calib', calibId: 'dcalib_auto_live', visible: true, pts: bar2D, color: '#30d158' });
          summaryLines.push(`2D Scale: ${(distCmPerPx * 10).toFixed(4)} mm/px`);
        }
        if (barVel && velCmSecPerPx) {
          drawnShapes.push({ type: 'line', subType: 'vti_calib', tag: 'vcalib', calibId: 'vcalib_auto_live', visible: true, pts: barVel, color: '#bf5af2' });
          summaryLines.push(`Velocity: ${velCmSecPerPx.toFixed(2)} (cm/s)/px`);
        }
        if (barTime && timeSecPerPx) {
          drawnShapes.push({ type: 'line', subType: 'time_calib', tag: 'tcalib', calibId: 'tcalib_auto_live', visible: true, pts: barTime, color: '#64d2ff' });
          summaryLines.push(`Time: ${(timeSecPerPx * 1000).toFixed(2)} ms/px`);
        }
        redrawCanvas();
        st(summaryLines.length > 0 ? `<strong>Auto-Calibrated:</strong><br>${summaryLines.join('<br>')}` : "No DICOM calibration tags found. Use manual overrides.");
      }
      return distCmPerPx;
    }

    const onCornerstoneImageRendered = () => {
      if (!document.getElementById('echomeasure-hud-root') || activeLoopTimer) return;
      const ctxObj = getActiveCornerstoneContext();
      if (!ctxObj) return;
      const uuidMatch = String(ctxObj.imgId).match(/[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}/i);
      const key = `${uuidMatch ? uuidMatch[0] : ctxObj.imgId}_${ctxObj.imgPxPerCssPxY.toFixed(4)}`;
      if (key === lastSyncedImageKey) return;
      lastSyncedImageKey = key;
      clearTimeout(silentSyncTimer);
      silentSyncTimer = setTimeout(() => syncLiveCalibrationForCurrentFrame(false), 80);
    };

    document.addEventListener('cornerstoneimagerendered', onCornerstoneImageRendered, true);
    setTimeout(() => syncLiveCalibrationForCurrentFrame(false), 120);

    function stopStrainLoop() {
      if (activeLoopTimer) { clearInterval(activeLoopTimer); activeLoopTimer = null; }
      activeLoopState = null;
      stopStrainLoopBtn.style.display = 'none';
      redrawCanvas();
    }

    function startStrainLoop(viewKey, frameList, framesScreen, thickScreenPx, esIdxInLoop) {
      triggerViewerPause();
      stopStrainLoop();
      if (!frameList || frameList.length === 0 || !framesScreen || framesScreen.length === 0) return;

      const v = strainStore[viewKey];
      activeLoopState = {
        viewKey, frameList, framesScreen,
        segCurves: v ? v.segCurves : null,
        esIdxInLoop: esIdxInLoop || Math.max(1, frameList.length - 1),
        thickScreenPx, idx: 0
      };
      stopStrainLoopBtn.style.display = 'block';
      canvas.style.pointerEvents = 'none';

      activeLoopTimer = setInterval(() => {
        if (!activeLoopState || !document.getElementById('echomeasure-hud-root')) { stopStrainLoop(); return; }
        const { frameList: fList, framesScreen: fPts, segCurves, esIdxInLoop: esIdx, thickScreenPx: tPx } = activeLoopState;
        const curIdx = activeLoopState.idx;
        const progress = curIdx <= esIdx
          ? (curIdx / Math.max(1, esIdx))
          : Math.max(0, 1 - ((curIdx - esIdx) / Math.max(1, fList.length - 1 - esIdx)));

        const cObj = getActiveCornerstoneContext();
        if (cObj && typeof cObj.setImageIdIndex === 'function') {
          cObj.setImageIdIndex(fList[curIdx]);
        }
        const frameSegStrains = segCurves ? segCurves.map(arr => arr[curIdx] ?? 0) : null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawTomTecStrainBandOnCtx(ctx, fPts[curIdx], tPx, progress, frameSegStrains, false);
        activeLoopState.idx = (curIdx + 1) % fList.length;
      }, 45);
    }

    stopStrainLoopBtn.onclick = (e) => {
      e.stopPropagation();
      stopStrainLoop();
      st("Cine loop stopped. Use <strong>Move Dots</strong> for live curve adjustment or open the <strong>Bull's-Eye</strong>.");
    };

    function isOpenStrainMode(m) { return /^strain_(4c|2c|3c)_(ed|es)$/.test(m); }

    function updateFinishTraceVisibility() {
      const isTraceMode = mode.endsWith('_area') || mode === 'vti' || isOpenStrainMode(mode);
      finishTraceBtn.style.display = (isTraceMode && pts.length > 2) ? 'block' : 'none';
    }

    function disableMeasurements(customStatusMsg = null) {
      stopStrainLoop();
      mode = 'off';
      setActiveButton('btnOff', customStatusMsg || "Pan / Scroll active. Calibration syncs automatically.");
    }

    minimizeBtn.onclick = (e) => {
      e.stopPropagation();
      isMinimized = !isMinimized;
      if (isMinimized) {
        disableMeasurements();
        panelBody.style.display = 'none';
        hudPanel.style.width = '240px';
        minimizeBtn.innerText = '+';
      } else {
        panelBody.style.display = 'block';
        hudPanel.style.width = '376px';
        minimizeBtn.innerText = '–';
      }
    };

    let isDraggingPanel = false, startX, startY;
    panel.onmousedown = (e) => {
      if (e.target.tagName === 'BUTTON') return;
      isDraggingPanel = true; startX = e.clientX - hudPanel.offsetLeft; startY = e.clientY - hudPanel.offsetTop; e.stopPropagation();
    };
    panel.addEventListener('touchstart', (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.tagName === 'SELECT') return;
      const t = e.touches[0]; isDraggingPanel = true; startX = t.clientX - hudPanel.offsetLeft; startY = t.clientY - hudPanel.offsetTop; e.stopPropagation();
    }, { passive: true });
    document.onmousemove = (e) => { if (!isDraggingPanel) return; hudPanel.style.left = (e.clientX - startX) + 'px'; hudPanel.style.top = (e.clientY - startY) + 'px'; };
    document.addEventListener('touchmove', (e) => { if (!isDraggingPanel) return; const t = e.touches[0]; hudPanel.style.left = (t.clientX - startX) + 'px'; hudPanel.style.top = (t.clientY - startY) + 'px'; }, { passive: true });
    document.onmouseup = () => { isDraggingPanel = false; };
    document.addEventListener('touchend', () => { isDraggingPanel = false; });

    const canvas = document.getElementById('hudCanvas');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');

    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth; canvas.height = window.innerHeight;
      if (!activeLoopTimer) redrawCanvas();
    });

    const palette = ['#ff9f0a', '#64d2ff', '#30d158', '#bf5af2', '#ff375f', '#ffd60a', '#5ac8fa'];
    let colorCursor = 0;
    function nextColor() { return palette[(colorCursor++) % palette.length]; }

    function createEmptyVolEntry() {
      return { area: null, length: null, volDisk: null, volAreaLen: null, disk: null, hasAreaShape: false, hasLenShape: false, color: '#64d2ff' };
    }

    function createEmptyStrainView(viewKey, title, segNames) {
      return {
        viewKey, title, segNames, edFrame: null, esFrame: null, edLoc: null, esLoc: null,
        edPtsScreen: null, esPtsScreen: null, edScaleCmPerPx: null, esScaleCmPerPx: null,
        trackedFramesScreen: null, frameList: null, esIdxInLoop: null,
        segPeakStrains: null, segCurves: null, glsPeak: null, glsCurve: null, thickMm: 3.0
      };
    }

    let pts = [], mode = 'off', activeFocusTag = null;
    let calibs = { dist: [], vel: [], time: [] };
    let activeCalibIds = { dist: null, vel: null, time: null };
    let drawnShapes = [], measItems = [], selectedItemId = null, volHistory = [];
    let draggedPointInfo = null;

    let volStore = {
      edv4: createEmptyVolEntry(), edv2: createEmptyVolEntry(),
      esv4: createEmptyVolEntry(), esv2: createEmptyVolEntry(), atrial: createEmptyVolEntry()
    };

    let strainStore = {
      '4c': createEmptyStrainView('4c', 'A4C', ['Basal Inferoseptal', 'Mid Inferoseptal', 'Apical Septal', 'Apical Lateral', 'Mid Anterolateral', 'Basal Anterolateral']),
      '2c': createEmptyStrainView('2c', 'A2C', ['Basal Inferior', 'Mid Inferior', 'Apical Inferior', 'Apical Anterior', 'Mid Anterior', 'Basal Anterior']),
      '3c': createEmptyStrainView('3c', 'A3C', ['Basal Inferolateral', 'Mid Inferolateral', 'Apical Lateral', 'Apical Anteroseptal', 'Mid Anteroseptal', 'Basal Anteroseptal'])
    };

    let phtData = null, vtiData = null, vmaxData = null;

    strainThickSelect.onchange = () => {
      const val = parseFloat(strainThickSelect.value) || 3.0;
      Object.values(strainStore).forEach(v => { v.thickMm = val; });
      if (activeLoopState) {
        const v = strainStore[activeLoopState.viewKey];
        const sc = v?.edScaleCmPerPx || getActiveDistScale();
        activeLoopState.thickScreenPx = sc ? ((val / 10) / sc) : 10;
      } else redrawCanvas();
    };

    function getActiveCornerstoneContext() {
      const cs = window.cornerstone;
      if (!cs || typeof cs.getEnabledElements !== 'function') return null;
      const enabled = cs.getEnabledElements();
      if (!enabled || enabled.length === 0) return null;

      let activeEntry = null, maxArea = 0;
      enabled.forEach(entry => {
        const el = entry.element || entry.viewport?.element;
        if (!el || el.offsetParent === null) return;
        const rect = el.getBoundingClientRect();
        if (rect && rect.width * rect.height > maxArea) { maxArea = rect.width * rect.height; activeEntry = entry; }
      });
      if (!activeEntry) activeEntry = enabled[enabled.length - 1];

      // BRANCH A: Osimis WebViewer / Legacy Cornerstone
      if (activeEntry && activeEntry.image && activeEntry.viewport && typeof activeEntry.viewport.scale === 'number') {
        const el = activeEntry.element;
        const csCanvas = el.querySelector('canvas') || activeEntry.canvas;
        const vpRect = csCanvas ? csCanvas.getBoundingClientRect() : el.getBoundingClientRect();
        const img = activeEntry.image, vp = activeEntry.viewport;
        const cols = Number(img.columns) || Number(img.width) || 800;
        const rows = Number(img.rows) || Number(img.height) || 600;

        let cssPxPerImgPx = null;
        if (typeof cs.pixelToCanvas === 'function') {
          try {
            const c0 = cs.pixelToCanvas(el, { x: 0, y: 0 }), c100 = cs.pixelToCanvas(el, { x: 100, y: 0 });
            if (c0 && c100 && !isNaN(c0.x) && !isNaN(c100.x)) cssPxPerImgPx = Math.abs(c100.x - c0.x) / 100;
          } catch (_) {}
        }
        if (!cssPxPerImgPx || cssPxPerImgPx <= 0) {
          const backingToCss = (csCanvas && csCanvas.width > 0 && vpRect.width > 0) ? (vpRect.width / csCanvas.width) : (1 / (window.devicePixelRatio || 1));
          cssPxPerImgPx = Number(vp.scale) * backingToCss;
        }

        const imgPxPerCssPxX = 1 / cssPxPerImgPx, imgPxPerCssPxY = 1 / cssPxPerImgPx;
        const tx = Number(vp.translation?.x) || 0, ty = Number(vp.translation?.y) || 0;
        const originX = vpRect.left + vpRect.width / 2 + (tx - cols / 2) * cssPxPerImgPx;
        const originY = vpRect.top + vpRect.height / 2 + (ty - rows / 2) * cssPxPerImgPx;

        function imgToScreen(imgX, imgY) {
          if (typeof cs.pixelToCanvas === 'function') {
            try { const pt = cs.pixelToCanvas(el, { x: imgX, y: imgY }); if (pt && !isNaN(pt.x)) return { x: vpRect.left + pt.x, y: vpRect.top + pt.y }; } catch (_) {}
          }
          return { x: originX + imgX * cssPxPerImgPx, y: originY + imgY * cssPxPerImgPx };
        }
        function screenToImg(sx, sy) {
          if (typeof cs.canvasToPixel === 'function') {
            try { const pt = cs.canvasToPixel(el, { x: sx - vpRect.left, y: sy - vpRect.top }); if (pt && !isNaN(pt.x)) return { x: pt.x, y: pt.y }; } catch (_) {}
          }
          return { x: (sx - originX) * imgPxPerCssPxX, y: (sy - originY) * imgPxPerCssPxY };
        }

        // Unified Osimis Multi-Frame Stack Controller (never uses unregistered loader schemes)
        let stackIds = [];
        let curIdx = 0;
        try {
          const stackTool = cs.getToolState && cs.getToolState(el, 'stack');
          if (stackTool && stackTool.data && stackTool.data[0] && Array.isArray(stackTool.data[0].imageIds)) {
            stackIds = stackTool.data[0].imageIds;
            curIdx = Number(stackTool.data[0].currentImageIdIndex) || 0;
          }
        } catch (_) {}

        if (stackIds.length < 2) {
          const slider = document.querySelector('input[type="range"], .wv-cine-slider, .timeline-slider');
          const maxSlider = slider ? Number(slider.max || 0) : 0;
          const rawId = String(img.imageId || '');
          const colonMatch = rawId.match(/^(.*):(\d+)$/);
          const queryMatch = rawId.match(/^(.*[?&]frame=)(\d+)(.*)$/i);
          if (colonMatch) {
            const total = Math.max(maxSlider + 1, Number(colonMatch[2]) + 1, 2);
            curIdx = Number(colonMatch[2]);
            stackIds = Array.from({ length: total }, (_, i) => `${colonMatch[1]}:${i}`);
          } else if (queryMatch) {
            const startZero = slider && Number(slider.min) === 0;
            const total = Math.max(maxSlider + (startZero ? 1 : 0), Number(queryMatch[2]), 2);
            curIdx = Number(queryMatch[2]) - (startZero ? 0 : 1);
            stackIds = Array.from({ length: total }, (_, i) => `${queryMatch[1]}${i + (startZero ? 0 : 1)}${queryMatch[3]}`);
          } else if (maxSlider > 0) {
            stackIds = Array.from({ length: maxSlider + 1 }, (_, i) => `${rawId}#frame=${i}`);
            curIdx = Number(slider.value) || 0;
          }
        }

        const getImageIds = () => stackIds;
        const getCurrentImageIdIndex = () => {
          try {
            const st = cs.getToolState && cs.getToolState(el, 'stack');
            if (st?.data?.[0]?.currentImageIdIndex != null) return Number(st.data[0].currentImageIdIndex);
          } catch (_) {}
          const slider = document.querySelector('input[type="range"], .wv-cine-slider, .timeline-slider');
          if (slider && slider.value !== '') return Number(slider.value);
          const cm = String(activeEntry.image?.imageId || '').match(/:(\d+)$/);
          return cm ? Number(cm[1]) : curIdx;
        };

        const setImageIdIndex = (targetIdx) => {
          if (targetIdx < 0 || (stackIds.length && targetIdx >= stackIds.length)) return;
          try {
            const st = cs.getToolState && cs.getToolState(el, 'stack');
            if (st?.data?.[0]) st.data[0].currentImageIdIndex = targetIdx;
          } catch (_) {}

          // 1) Drive Osimis Angular timeline controller directly
          let angularMoved = false;
          try {
            if (window.angular) {
              const timelineEl = document.querySelector('.wv-timeline, [ng-controller*="Timeline"], wv-timeline');
              const scope = timelineEl ? window.angular.element(timelineEl).scope() : null;
              const vm = scope?.vm || scope?.$parent?.vm;
              if (vm && typeof vm.setFrame === 'function') {
                vm.setFrame(targetIdx);
                scope.$applyAsync();
                angularMoved = true;
              } else if (vm && typeof vm.goToFrame === 'function') {
                vm.goToFrame(targetIdx);
                scope.$applyAsync();
                angularMoved = true;
              }
            }
          } catch (_) {}

          // 2) Drive timeline range slider input if Angular scope wasn't matched
          if (!angularMoved) {
            const slider = document.querySelector('input[type="range"], .wv-cine-slider, .timeline-slider');
            if (slider) {
              slider.value = String(targetIdx);
              slider.dispatchEvent(new Event('input', { bubbles: true }));
              slider.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }

          // 3) Also trigger Cornerstone scrollToIndex or displayImage if registered
          try {
            if (typeof cs.scrollToIndex === 'function') {
              cs.scrollToIndex(el, targetIdx);
            }
          } catch (_) {}

          const targetId = stackIds[targetIdx];
          if (targetId && !targetId.includes('#frame=') && typeof cs.loadAndCacheImage === 'function') {
            Promise.resolve()
              .then(() => cs.loadAndCacheImage(targetId))
              .then(loadedImg => { if (loadedImg) cs.displayImage(el, loadedImg); })
              .catch(() => {});
          }
        };

        const rowSpacingMm = Number(img.rowPixelSpacing) || null;
        const colSpacingMm = Number(img.columnPixelSpacing) || rowSpacingMm;
        return {
          engine: 'osimis', cs, el, csCanvas, vp, img, imgId: img.imageId || '',
          metaInstance: { Columns: cols, Rows: rows, PixelSpacing: rowSpacingMm ? [rowSpacingMm, colSpacingMm] : null },
          regions: [], vpRect, cols, rows, imgPxPerCssPxX, imgPxPerCssPxY, imgToScreen, screenToImg,
          getImageIds, getCurrentImageIdIndex, setImageIdIndex
        };
      }

      // BRANCH B: OHIF / Cornerstone3D
      const vp = activeEntry.viewport;
      if (!vp) return null;
      const imgId = typeof vp.getCurrentImageId === 'function' ? vp.getCurrentImageId() : vp.image?.imageId;
      if (!imgId || !cs.metaData) return null;

      const metaInstance = cs.metaData.get('instance', imgId) || {};
      const metaUs = cs.metaData.get('ultrasoundRegionModule', imgId) || {};
      const regions = metaInstance.SequenceOfUltrasoundRegions || metaInstance['00186011'] || metaUs.ultrasoundRegions || [];
      const vpEl = vp.element || document.querySelector('.cornerstone-canvas')?.parentElement;
      const csCanvas = vpEl ? (vpEl.querySelector('canvas.cornerstone-canvas') || vpEl.querySelector('canvas')) : document.querySelector('.cornerstone-canvas');
      const vpRect = csCanvas ? csCanvas.getBoundingClientRect() : (vpEl ? vpEl.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight });

      const cols = Number(metaInstance.Columns) || 800, rows = Number(metaInstance.Rows) || 600;
      const imgSpacing = vp.getImageData?.()?.imageData?.getSpacing?.();
      const vtkSpacingX = Array.isArray(imgSpacing) && imgSpacing[0] > 0 ? Number(imgSpacing[0]) : (Array.isArray(metaInstance.PixelSpacing) && metaInstance.PixelSpacing[1] > 0 ? Number(metaInstance.PixelSpacing[1]) : 1.0);
      const vtkSpacingY = Array.isArray(imgSpacing) && imgSpacing[1] > 0 ? Number(imgSpacing[1]) : (Array.isArray(metaInstance.PixelSpacing) && metaInstance.PixelSpacing[0] > 0 ? Number(metaInstance.PixelSpacing[0]) : 1.0);

      let imgPxPerCssPxX = null, imgPxPerCssPxY = null;
      if (typeof vp.canvasToWorld === 'function') {
        const cx = vpRect.width / 2, cy = vpRect.height / 2;
        const wO = vp.canvasToWorld([cx, cy]), wR = vp.canvasToWorld([cx + 100, cy]), wD = vp.canvasToWorld([cx, cy + 100]);
        if (wO && wR && wD) {
          imgPxPerCssPxX = (Math.hypot(wR[0] - wO[0], wR[1] - wO[1], wR[2] - wO[2]) / 100) / vtkSpacingX;
          imgPxPerCssPxY = (Math.hypot(wD[0] - wO[0], wD[1] - wO[1], wD[2] - wO[2]) / 100) / vtkSpacingY;
        }
      }
      if (!imgPxPerCssPxX || !imgPxPerCssPxY || imgPxPerCssPxX <= 0 || imgPxPerCssPxY <= 0) {
        const cam = typeof vp.getCamera === 'function' ? vp.getCamera() : null;
        if (cam && cam.parallelScale > 0 && vpRect.height > 0) {
          const wh = 2 * Number(cam.parallelScale);
          imgPxPerCssPxY = (wh / vpRect.height) / vtkSpacingY;
          imgPxPerCssPxX = (wh / vpRect.height) / vtkSpacingX;
        } else {
          const zoom = (typeof vp.getZoom === 'function') ? Number(vp.getZoom()) : 1;
          const baseFit = Math.min(vpRect.width / cols, vpRect.height / rows) * (zoom > 0 ? zoom : 1);
          imgPxPerCssPxX = 1 / baseFit; imgPxPerCssPxY = 1 / baseFit;
        }
      }

      const originX = vpRect.left + vpRect.width / 2 - (cols / 2) / imgPxPerCssPxX;
      const originY = vpRect.top + vpRect.height / 2 - (rows / 2) / imgPxPerCssPxY;

      function imgToScreen(imgX, imgY) {
        if (cs.utilities && typeof cs.utilities.imageToWorldCoords === 'function' && typeof vp.worldToCanvas === 'function') {
          try {
            const wPt = cs.utilities.imageToWorldCoords(imgId, [imgX, imgY]);
            if (wPt) { const cPt = vp.worldToCanvas(wPt); if (cPt) return { x: vpRect.left + cPt[0], y: vpRect.top + cPt[1] }; }
          } catch (_) {}
        }
        return { x: originX + imgX / imgPxPerCssPxX, y: originY + imgY / imgPxPerCssPxY };
      }
      function screenToImg(sx, sy) { return { x: (sx - originX) * imgPxPerCssPxX, y: (sy - originY) * imgPxPerCssPxY }; }

      const getImageIds = () => (typeof vp.getImageIds === 'function' ? vp.getImageIds() : []);
      const getCurrentImageIdIndex = () => (typeof vp.getCurrentImageIdIndex === 'function' ? vp.getCurrentImageIdIndex() : 0);
      const setImageIdIndex = (idx) => { if (typeof vp.setImageIdIndex === 'function') vp.setImageIdIndex(idx); };

      return {
        engine: 'ohif', cs, csCanvas, vp, imgId, metaInstance, regions, vpRect, cols, rows,
        imgPxPerCssPxX, imgPxPerCssPxY, imgToScreen, screenToImg,
        getImageIds, getCurrentImageIdIndex, setImageIdIndex
      };
    }

    function normalizeUltrasoundRegions(rawSeq) {
      if (!Array.isArray(rawSeq)) return [];
      return rawSeq.map(r => {
        const g = (name, hex) => r[name] != null ? r[name] : (r[hex]?.Value && Array.isArray(r[hex].Value) ? r[hex].Value[0] : r[hex]);
        return {
          RegionSpatialFormat: Number(g('RegionSpatialFormat', '00186012')),
          RegionDataType: Number(g('RegionDataType', '00186014')),
          RegionLocationMinX0: Number(g('RegionLocationMinX0', '00186018')),
          RegionLocationMinY0: Number(g('RegionLocationMinY0', '0018601A')),
          RegionLocationMaxX1: Number(g('RegionLocationMaxX1', '0018601C')),
          RegionLocationMaxY1: Number(g('RegionLocationMaxY1', '0018601E')),
          ReferencePixelX0: g('ReferencePixelX0', '00186020') != null ? Number(g('ReferencePixelX0', '00186020')) : null,
          ReferencePixelY0: g('ReferencePixelY0', '00186022') != null ? Number(g('ReferencePixelY0', '00186022')) : null,
          PhysicalUnitsXDirection: Number(g('PhysicalUnitsXDirection', '00186024')),
          PhysicalUnitsYDirection: Number(g('PhysicalUnitsYDirection', '00186026')),
          PhysicalDeltaX: g('PhysicalDeltaX', '0018602C') != null ? Number(g('PhysicalDeltaX', '0018602C')) : null,
          PhysicalDeltaY: g('PhysicalDeltaY', '0018602E') != null ? Number(g('PhysicalDeltaY', '0018602E')) : null
        };
      });
    }

    async function fetchOrthancUltrasoundRegions(imageId) {
      if (!imageId) return [];
      const m = String(imageId).match(/[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}/i);
      if (!m) return [];
      const uuid = m[0];
      const appIdx = window.location.pathname.indexOf('/osimis-viewer/');
      const prefix = appIdx > 0 ? window.location.pathname.slice(0, appIdx) : (window.location.pathname.includes('/dicom/') ? '/dicom' : '');
      const urls = [`${prefix}/instances/${uuid}/tags?simplify`, `/dicom/instances/${uuid}/tags?simplify`, `/instances/${uuid}/tags?simplify`, `${prefix}/instances/${uuid}/tags`];
      for (const url of urls) {
        try {
          const resp = await fetch(url, { credentials: 'same-origin' });
          if (!resp.ok) continue;
          const tags = await resp.json();
          const norm = normalizeUltrasoundRegions(tags.SequenceOfUltrasoundRegions || tags['0018,6011']?.Value || tags['00186011']?.Value);
          if (norm.length > 0) return norm;
        } catch (_) {}
      }
      return [];
    }

    function detectCurrentViewportDistScale() {
      const ctxObj = getActiveCornerstoneContext();
      if (!ctxObj) return null;
      const { metaInstance, regions, imgPxPerCssPxY } = ctxObj;
      const r2d = regions.find(r => Number(r.RegionDataType) === 1 || (Number(r.PhysicalUnitsXDirection) === 3 && Number(r.PhysicalUnitsYDirection) === 3));
      if (r2d && r2d.PhysicalDeltaY) return Math.abs(Number(r2d.PhysicalDeltaY)) * (Number(r2d.PhysicalUnitsYDirection) === 4 ? 0.1 : 1.0) * imgPxPerCssPxY;
      if (Array.isArray(metaInstance.PixelSpacing) && metaInstance.PixelSpacing.length >= 2) return (Number(metaInstance.PixelSpacing[0]) / 10.0) * imgPxPerCssPxY;
      return null;
    }

    document.getElementById('btnAutoCalib').onclick = (e) => { e.stopPropagation(); syncLiveCalibrationForCurrentFrame(true); };

    function getActiveCalib(kind) {
      const list = calibs[kind];
      if (!list || list.length === 0) return null;
      return list.find(c => c.id === activeCalibIds[kind]) || list[list.length - 1];
    }

    function renderCalibChips() {
      const all = [...calibs.dist.map(c => ({ ...c, kind: 'dist' })), ...calibs.vel.map(c => ({ ...c, kind: 'vel' })), ...calibs.time.map(c => ({ ...c, kind: 'time' }))];
      calibChipsBox.innerHTML = '';
      const autoPill = document.createElement('span');
      autoPill.style.cssText = 'padding:2px 7px;border-radius:99px;font-size:10px;background:rgba(48,209,88,0.16);border:1px solid rgba(48,209,88,0.4);color:#30d158;';
      autoPill.textContent = (liveAutoCalib.distCmPerPx || liveAutoCalib.velCmSecPerPx) ? 'DICOM Auto Active' : 'DICOM Standby';
      calibChipsBox.appendChild(autoPill);

      all.forEach(c => {
        const sel = activeCalibIds[c.kind] === c.id;
        const chip = document.createElement('span');
        chip.style.cssText = `display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:99px;font-size:10px;cursor:pointer;background:rgba(255,255,255,0.08);border:1px solid ${c.color};color:#f5f5f7;${sel ? 'box-shadow:0 0 6px ' + c.color : ''}`;
        const txt = document.createElement('span'); txt.textContent = c.label;
        txt.onclick = (e) => { e.stopPropagation(); activeCalibIds[c.kind] = c.id; renderCalibChips(); st(`Active ${c.kind.toUpperCase()} override: <strong>${c.label}</strong>`); };
        const del = document.createElement('span'); del.textContent = '×'; del.style.cssText = 'color:#ff6961;font-weight:700;cursor:pointer;padding-left:2px;';
        del.onclick = (e) => {
          e.stopPropagation();
          calibs[c.kind] = calibs[c.kind].filter(i => i.id !== c.id);
          drawnShapes = drawnShapes.filter(s => s.calibId !== c.id);
          if (activeCalibIds[c.kind] === c.id) activeCalibIds[c.kind] = calibs[c.kind].length ? calibs[c.kind][calibs[c.kind].length - 1].id : null;
          renderCalibChips(); redrawCanvas(); st(`Deleted override <strong>${c.label}</strong>.`);
        };
        chip.appendChild(txt); chip.appendChild(del); calibChipsBox.appendChild(chip);
      });
    }

    function renderMeasItemsBar() {
      if (measItems.length === 0) { measItemsBar.innerHTML = '<span style="font-size:10px;color:#8e8e93;">No items yet</span>'; return; }
      measItemsBar.innerHTML = '';
      measItems.forEach(item => {
        const sel = item.id === selectedItemId;
        const chip = document.createElement('button');
        chip.style.cssText = `display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:99px;font-size:10px;cursor:pointer;background:${sel ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.06)'};border:1px solid ${sel ? item.color : 'rgba(255,255,255,0.12)'};color:#f5f5f7;font-weight:${sel ? '600' : '400'};`;
        const dot = document.createElement('span'); dot.style.cssText = `width:6px;height:6px;border-radius:50%;background:${item.color};`;
        const lbl = document.createElement('span'); lbl.textContent = item.label;
        chip.appendChild(dot); chip.appendChild(lbl);
        chip.onclick = async (e) => {
          e.stopPropagation();
          selectedItemId = item.id;
          renderMeasItemsBar();
          if (item.loc) await navigateToSavedLocation(item.loc);
          st(item.summaryHtml);
        };
        measItemsBar.appendChild(chip);
      });
    }

    function upsertMeasItem(obj) {
      const idx = measItems.findIndex(m => m.id === obj.id);
      if (idx >= 0) measItems[idx] = { ...measItems[idx], ...obj };
      else measItems.push(obj);
      selectedItemId = obj.id;
      renderMeasItemsBar();
    }

    function removeMeasItemById(id) {
      const t = measItems.find(m => m.id === id);
      if (!t) return;
      measItems = measItems.filter(m => m.id !== id);
      if (selectedItemId === id) selectedItemId = measItems.length ? measItems[measItems.length - 1].id : null;
      if (t.kind === 'line') drawnShapes = drawnShapes.filter(s => s.itemId !== id);
      else if (t.kind === 'volume') {
        drawnShapes = drawnShapes.filter(s => s.tag !== t.tag);
        volHistory = volHistory.filter(h => h.tag !== t.tag);
        if (volStore[t.tag]) { volStore[t.tag] = createEmptyVolEntry(); updateVolumeLabel(t.tag); }
      } else if (t.kind === 'strain') { clearStrainView(t.tag); return; }
      else if (t.kind === 'pht') { drawnShapes = drawnShapes.filter(s => s.tag !== 'pht'); phtData = null; }
      else if (t.kind === 'vti') { drawnShapes = drawnShapes.filter(s => !(s.subType === 'vti' && s.itemId === id)); if (!measItems.some(m => m.kind === 'vti')) { vtiData = null; document.getElementById('btnVti').innerText = 'Doppler VTI Trace'; } }
      else if (t.kind === 'vmax') { drawnShapes = drawnShapes.filter(s => !(s.subType === 'vmax' && s.itemId === id)); if (!measItems.some(m => m.kind === 'vmax')) vmaxData = null; }
      if (mode === 'adjust') renderFocusSelector();
      renderMeasItemsBar(); redrawCanvas(); st(`Deleted <strong>${t.label}</strong>.`);
    }

    document.getElementById('btnDeleteSelectedItem').onclick = (e) => {
      e.stopPropagation();
      if (!selectedItemId) { st("Select a recorded item first."); return; }
      removeMeasItemById(selectedItemId);
    };

    const focusableTags = [
      { tag: 'edv4', label: 'EDV 4C' }, { tag: 'esv4', label: 'ESV 4C' },
      { tag: 'edv2', label: 'EDV 2C' }, { tag: 'esv2', label: 'ESV 2C' },
      { tag: 'atrial', label: 'Atrial' }, { tag: 'line', label: 'Line' },
      { tag: 'pht', label: 'PHT' }, { tag: 'vti', label: 'VTI' }, { tag: 'vmax', label: 'Vmax' },
      { tag: 'strain4c_ed', label: 'A4C ED' }, { tag: 'strain4c_es', label: 'A4C ES' },
      { tag: 'strain2c_ed', label: 'A2C ED' }, { tag: 'strain2c_es', label: 'A2C ES' },
      { tag: 'strain3c_ed', label: 'A3C ED' }, { tag: 'strain3c_es', label: 'A3C ES' }
    ];

    async function jumpToTagLocation(tag) {
      const targetShape = drawnShapes.find(s => s.tag === tag && s.loc) || drawnShapes.find(s => s.tag === tag && s.frameIndex != null);
      if (!targetShape) return;
      if (targetShape.loc) {
        await navigateToSavedLocation(targetShape.loc);
      } else if (targetShape.frameIndex != null) {
        const ctxObj = getActiveCornerstoneContext();
        if (ctxObj && typeof ctxObj.setImageIdIndex === 'function') {
          ctxObj.setImageIdIndex(targetShape.frameIndex);
        }
      }
    }

    function renderFocusSelector() {
      adjustFocusChips.innerHTML = '';
      const existingTags = focusableTags.filter(f => drawnShapes.some(s => s.tag === f.tag));
      const list = existingTags.length > 0 ? existingTags : focusableTags.slice(0, 6);
      list.forEach(({ tag, label }) => {
        const btn = document.createElement('button');
        const sel = activeFocusTag === tag;
        const matchShape = drawnShapes.find(s => s.tag === tag);
        const fBadge = matchShape?.loc?.frameIndex != null ? ` F${matchShape.loc.frameIndex + 1}` : '';
        btn.textContent = label + fBadge;
        btn.className = 'em-btn' + (sel ? ' active' : '');
        btn.onclick = async (e) => {
          e.stopPropagation();
          activeFocusTag = tag;
          await jumpToTagLocation(tag);
          applyFocusVisibility();
          renderFocusSelector();
          st(`Jumped to <strong>${label}${fBadge}</strong> — drag any dot to fine-tune.`);
        };
        adjustFocusChips.appendChild(btn);
      });
    }

    function applyFocusVisibility() {
      if (mode !== 'adjust') return;
      drawnShapes.forEach(s => { s.visible = activeFocusTag ? (s.tag === activeFocusTag) : false; });
      redrawCanvas();
    }

    // =========================================================================
    // 4. 3-CLICK ANATOMICAL LV TEMPLATE, 3-LAYER 2D TRANSMURAL MESH & FULL R-R
    // =========================================================================

    function catmullRomSpline(points, subdivisions = 14) {
      if (!points || points.length < 2) return points ? points.map(p => ({ ...p })) : [];
      if (points.length === 2) {
        const out = [];
        for (let i = 0; i <= subdivisions; i++) {
          const t = i / subdivisions;
          out.push({ x: points[0].x + (points[1].x - points[0].x) * t, y: points[0].y + (points[1].y - points[0].y) * t });
        }
        return out;
      }

      const ext = [
        { x: 2 * points[0].x - points[1].x, y: 2 * points[0].y - points[1].y },
        ...points,
        { x: 2 * points[points.length - 1].x - points[points.length - 2].x, y: 2 * points[points.length - 1].y - points[points.length - 2].y }
      ];

      const alpha = 0.5;
      const dense = [];

      for (let i = 1; i < ext.length - 2; i++) {
        const p0 = ext[i - 1], p1 = ext[i], p2 = ext[i + 1], p3 = ext[i + 2];
        const d01 = Math.max(1e-3, Math.pow(Math.hypot(p1.x - p0.x, p1.y - p0.y), alpha));
        const d12 = Math.max(1e-3, Math.pow(Math.hypot(p2.x - p1.x, p2.y - p1.y), alpha));
        const d23 = Math.max(1e-3, Math.pow(Math.hypot(p3.x - p2.x, p3.y - p2.y), alpha));
        const t0 = 0, t1 = d01, t2 = t1 + d12, t3 = t2 + d23;

        for (let s = 0; s < subdivisions; s++) {
          const t = t1 + (s / subdivisions) * (t2 - t1);
          const lerp = (a, b, ta, tb) => {
            const w = (t - ta) / Math.max(1e-5, tb - ta);
            return { x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w };
          };
          const A1 = lerp(p0, p1, t0, t1), A2 = lerp(p1, p2, t1, t2), A3 = lerp(p2, p3, t2, t3);
          const B1 = lerp(A1, A2, t0, t2), B2 = lerp(A2, A3, t1, t3);
          dense.push(lerp(B1, B2, t1, t2));
        }
      }
      dense.push({ ...points[points.length - 1] });
      return dense;
    }

    function resamplePolylineUniform(points, n) {
      if (!points || points.length < 2) return points;
      const cum = [0];
      for (let i = 1; i < points.length; i++) {
        cum.push(cum[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
      }
      const total = cum[cum.length - 1] || 1;
      const out = [];
      for (let k = 0; k < n; k++) {
        const target = (k / (n - 1)) * total;
        let idx = cum.findIndex(d => d >= target);
        if (idx <= 0) { out.push({ ...points[0] }); continue; }
        const segLen = cum[idx] - cum[idx - 1] || 1;
        const t = (target - cum[idx - 1]) / segLen;
        out.push({ x: points[idx - 1].x + (points[idx].x - points[idx - 1].x) * t, y: points[idx - 1].y + (points[idx].y - points[idx - 1].y) * t });
      }
      return out;
    }

    function projectOntoPolyline(pt, poly) {
      let bestPt = { ...poly[0] }, minD2 = Infinity;
      for (let i = 0; i < poly.length - 1; i++) {
        const a = poly[i], b = poly[i + 1];
        const vx = b.x - a.x, vy = b.y - a.y, len2 = vx * vx + vy * vy || 1;
        const t = Math.max(0, Math.min(1, ((pt.x - a.x) * vx + (pt.y - a.y) * vy) / len2));
        const px = a.x + t * vx, py = a.y + t * vy;
        const d2 = (pt.x - px) ** 2 + (pt.y - py) ** 2;
        if (d2 < minD2) { minD2 = d2; bestPt = { x: px, y: py }; }
      }
      return bestPt;
    }

    function generateThreeClickLvArch(pAnn1, pAnn2, pApex) {
      const midBase = { x: (pAnn1.x + pAnn2.x) / 2, y: (pAnn1.y + pAnn2.y) / 2 };
      const axX = pApex.x - midBase.x, axY = pApex.y - midBase.y;
      const rad1X = pAnn1.x - midBase.x, rad1Y = pAnn1.y - midBase.y;
      const rad2X = pAnn2.x - midBase.x, rad2Y = pAnn2.y - midBase.y;

      const wall1 = [];
      const wall2 = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const longFrac = Math.sin((Math.PI / 2) * t);
        const radFrac = Math.pow(Math.cos((Math.PI / 2) * t), 0.62);
        wall1.push({ x: midBase.x + axX * longFrac + rad1X * radFrac, y: midBase.y + axY * longFrac + rad1Y * radFrac });
        const u = 1 - t;
        const longFrac2 = Math.sin((Math.PI / 2) * u);
        const radFrac2 = Math.pow(Math.cos((Math.PI / 2) * u), 0.62);
        wall2.push({ x: midBase.x + axX * longFrac2 + rad2X * radFrac2, y: midBase.y + axY * longFrac2 + rad2Y * radFrac2 });
      }
      return [...resamplePolylineUniform(wall1, 19), ...resamplePolylineUniform(wall2, 19).slice(1)];
    }

    function buildAnatomicalEndoCurve(rawClicks) {
      if (!rawClicks || rawClicks.length < 2) return rawClicks ? rawClicks.map(p => ({ ...p })) : [];
      if (rawClicks.length === 2) return resamplePolylineUniform(catmullRomSpline(rawClicks, 12), 37);
      if (rawClicks.length === 3) return generateThreeClickLvArch(rawClicks[0], rawClicks[1], rawClicks[2]);

      const dense = catmullRomSpline(rawClicks, 14);
      const cum = [0];
      for (let i = 1; i < dense.length; i++) {
        cum.push(cum[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y));
      }
      const totalLen = cum[cum.length - 1] || 1;

      const pA = dense[0], pB = dense[dense.length - 1];
      const baseDx = pB.x - pA.x, baseDy = pB.y - pA.y;
      const baseLen = Math.hypot(baseDx, baseDy) || 1;
      const nx = -baseDy / baseLen, ny = baseDx / baseLen;
      const midX = (pA.x + pB.x) / 2, midY = (pA.y + pB.y) / 2;

      let bestApexIdx = Math.floor(dense.length / 2), maxScore = -Infinity;
      for (let i = 1; i < dense.length - 1; i++) {
        const frac = cum[i] / totalLen;
        if (frac < 0.28 || frac > 0.72) continue;
        const perpDist = Math.abs((dense[i].x - pA.x) * nx + (dense[i].y - pA.y) * ny);
        const radialDist = Math.hypot(dense[i].x - midX, dense[i].y - midY);
        const score = 0.75 * perpDist + 0.25 * radialDist;
        if (score > maxScore) { maxScore = score; bestApexIdx = i; }
      }

      const wall1 = resamplePolylineUniform(dense.slice(0, bestApexIdx + 1), 19);
      const wall2 = resamplePolylineUniform(dense.slice(bestApexIdx), 19);
      return [...wall1, ...wall2.slice(1)];
    }

    function getOutwardNormals(curve) {
      if (!curve || curve.length < 2) return [];
      const cx = curve.reduce((s, p) => s + p.x, 0) / curve.length;
      const cy = curve.reduce((s, p) => s + p.y, 0) / curve.length;
      return curve.map((p, i) => {
        const prev = curve[Math.max(0, i - 1)], next = curve[Math.min(curve.length - 1, i + 1)];
        const tx = next.x - prev.x, ty = next.y - prev.y;
        const len = Math.hypot(tx, ty) || 1;
        let nx = -ty / len, ny = tx / len;
        if ((p.x + nx * 5 - cx) ** 2 + (p.y + ny * 5 - cy) ** 2 < (p.x - cx) ** 2 + (p.y - cy) ** 2) { nx = -nx; ny = -ny; }
        return { nx, ny };
      });
    }

    function regularizeNormalsOnly(curve, passes = 2) {
      let cur = curve.map(p => ({ ...p }));
      for (let pass = 0; pass < passes; pass++) {
        const normals = getOutwardNormals(cur);
        cur = cur.map((p, i) => {
          if (i === 0 || i === cur.length - 1) return { ...p };
          const avgX = 0.25 * cur[i - 1].x + 0.5 * p.x + 0.25 * cur[i + 1].x;
          const avgY = 0.25 * cur[i - 1].y + 0.5 * p.y + 0.25 * cur[i + 1].y;
          const shift = (avgX - p.x) * normals[i].nx + (avgY - p.y) * normals[i].ny;
          return { x: p.x + shift * normals[i].nx, y: p.y + shift * normals[i].ny };
        });
      }
      return cur;
    }

    function applySmoothStrainDrag(curve, centerIdx, newScreenPt) {
      const dx = newScreenPt.x - curve[centerIdx].x, dy = newScreenPt.y - curve[centerIdx].y;
      const sigma = 3.2;
      for (let i = 0; i < curve.length; i++) {
        const dist = Math.abs(i - centerIdx);
        const w = Math.exp(-(dist * dist) / (2 * sigma * sigma));
        curve[i].x += dx * w; curve[i].y += dy * w;
      }
    }

    function znccMatch2D(grayPrev, grayNext, cols, rows, cx0, cy0, halfWin, searchRad, stride, initDx = 0, initDy = 0) {
      const baseNextX = Math.round(cx0 + initDx), baseNextY = Math.round(cy0 + initDy);
      if (cx0 < halfWin + 4 || cx0 >= cols - halfWin - 4 || cy0 < halfWin + 4 || cy0 >= rows - halfWin - 4 ||
          baseNextX < halfWin + searchRad + 2 || baseNextX >= cols - halfWin - searchRad - 2 ||
          baseNextY < halfWin + searchRad + 2 || baseNextY >= rows - halfWin - searchRad - 2) {
        return { dx: initDx, dy: initDy, conf: 0 };
      }

      let sumT = 0, count = 0;
      for (let dy = -halfWin; dy <= halfWin; dy += stride) {
        for (let dx = -halfWin; dx <= halfWin; dx += stride) { sumT += grayPrev[(cy0 + dy) * cols + (cx0 + dx)]; count++; }
      }
      const meanT = sumT / count;
      let varT = 0;
      for (let dy = -halfWin; dy <= halfWin; dy += stride) {
        for (let dx = -halfWin; dx <= halfWin; dx += stride) { const d = grayPrev[(cy0 + dy) * cols + (cx0 + dx)] - meanT; varT += d * d; }
      }
      const stdT = Math.sqrt(varT / Math.max(1, count));
      if (varT < 1e-2 || stdT < 4.0) return { dx: initDx, dy: initDy, conf: 0.02 };

      const gridSize = 2 * searchRad + 1;
      const scores = new Float32Array(gridSize * gridSize);
      let bestScore = -2, bestIdxX = searchRad, bestIdxY = searchRad;

      for (let iy = 0; iy < gridSize; iy++) {
        const sy = iy - searchRad;
        for (let ix = 0; ix < gridSize; ix++) {
          const sx = ix - searchRad;
          const nx0 = baseNextX + sx, ny0 = baseNextY + sy;
          let sumI = 0;
          for (let dy = -halfWin; dy <= halfWin; dy += stride) {
            const rowOff = (ny0 + dy) * cols + nx0;
            for (let dx = -halfWin; dx <= halfWin; dx += stride) sumI += grayNext[rowOff + dx];
          }
          const meanI = sumI / count;
          let num = 0, varI = 0;
          for (let dy = -halfWin; dy <= halfWin; dy += stride) {
            const rowPrev = (cy0 + dy) * cols + cx0, rowNext = (ny0 + dy) * cols + nx0;
            for (let dx = -halfWin; dx <= halfWin; dx += stride) {
              const dt = grayPrev[rowPrev + dx] - meanT, di = grayNext[rowNext + dx] - meanI;
              num += dt * di; varI += di * di;
            }
          }
          const denom = Math.sqrt(varT * varI);
          const sc = denom > 1e-5 ? num / denom : -2;
          scores[iy * gridSize + ix] = sc;
          if (sc > bestScore) { bestScore = sc; bestIdxX = ix; bestIdxY = iy; }
        }
      }

      let secondPeak = -2;
      for (let iy = 0; iy < gridSize; iy++) {
        for (let ix = 0; ix < gridSize; ix++) {
          if (Math.hypot(ix - bestIdxX, iy - bestIdxY) > 2.2 && scores[iy * gridSize + ix] > secondPeak) secondPeak = scores[iy * gridSize + ix];
        }
      }
      const peakProminence = secondPeak > -1.5 ? Math.max(0, bestScore - secondPeak) : 0.25;
      const sharpnessFactor = Math.min(1.0, 0.35 + peakProminence * 3.5);

      let echoWeight = 1.0;
      if (meanT < 18) echoWeight = Math.max(0.1, meanT / 18);
      else if (meanT > 235) echoWeight = Math.max(0.2, (255 - meanT) / 20);

      const compositeConf = Math.max(0.02, Math.min(1.0, Math.max(0, (bestScore - 0.35) / 0.65) * sharpnessFactor * echoWeight));

      let subX = 0, subY = 0;
      if (bestIdxX > 0 && bestIdxX < gridSize - 1) {
        const sL = scores[bestIdxY * gridSize + (bestIdxX - 1)], sC = scores[bestIdxY * gridSize + bestIdxX], sR = scores[bestIdxY * gridSize + (bestIdxX + 1)];
        const d = 2 * (sL - 2 * sC + sR);
        if (Math.abs(d) > 1e-5) subX = Math.max(-0.5, Math.min(0.5, (sL - sR) / d));
      }
      if (bestIdxY > 0 && bestIdxY < gridSize - 1) {
        const sU = scores[(bestIdxY - 1) * gridSize + bestIdxX], sC = scores[bestIdxY * gridSize + bestIdxX], sD = scores[(bestIdxY + 1) * gridSize + bestIdxX];
        const d = 2 * (sU - 2 * sC + sD);
        if (Math.abs(d) > 1e-5) subY = Math.max(-0.5, Math.min(0.5, (sU - sD) / d));
      }

      return { dx: (baseNextX - cx0) + (bestIdxX - searchRad) + subX, dy: (baseNextY - cy0) + (bestIdxY - searchRad) + subY, conf: compositeConf };
    }

    function refineEndocardialEdge(grayImg, cols, rows, pt, normal, maxShiftPx = 2.5) {
      let bestShift = 0, maxGrad = -Infinity;
      for (let s = -maxShiftPx; s <= maxShiftPx; s += 0.5) {
        const inX = Math.round(pt.x + normal.nx * (s - 1.5)), inY = Math.round(pt.y + normal.ny * (s - 1.5));
        const outX = Math.round(pt.x + normal.nx * (s + 1.5)), outY = Math.round(pt.y + normal.ny * (s + 1.5));
        if (inX < 1 || inX >= cols - 1 || inY < 1 || inY >= rows - 1 || outX < 1 || outX >= cols - 1 || outY < 1 || outY >= rows - 1) continue;
        const lumIn = grayImg[inY * cols + inX], lumOut = grayImg[outY * cols + outX];
        const grad = lumOut - lumIn;
        if (grad > maxGrad && lumIn < 90 && lumOut > 25) { maxGrad = grad; bestShift = s; }
      }
      const edgeConf = maxGrad > 12 ? Math.min(0.45, maxGrad / 80) : 0;
      return { dx: normal.nx * bestShift * edgeConf, dy: normal.ny * bestShift * edgeConf };
    }

    function solveTomTecDisplacementField(curvePrev, rawPts, predPts, confs, anchorTargets, iterations = 16) {
      const n = curvePrev.length;
      const normals = getOutwardNormals(curvePrev);

      const dispNorm = new Float64Array(n), dispTang = new Float64Array(n);
      const priorNorm = new Float64Array(n), priorTang = new Float64Array(n);

      for (let i = 0; i < n; i++) {
        const nx = normals[i].nx, ny = normals[i].ny, tx = -ny, ty = nx;
        const rdx = rawPts[i].x - curvePrev[i].x, rdy = rawPts[i].y - curvePrev[i].y;
        dispNorm[i] = rdx * nx + rdy * ny; dispTang[i] = rdx * tx + rdy * ty;
        const pdx = predPts[i].x - curvePrev[i].x, pdy = predPts[i].y - curvePrev[i].y;
        priorNorm[i] = pdx * nx + pdy * ny; priorTang[i] = pdx * tx + pdy * ty;
      }

      [0, 36].forEach(idx => {
        const nx = normals[idx].nx, ny = normals[idx].ny, tx = -ny, ty = nx;
        const adx = anchorTargets[idx].x - curvePrev[idx].x, ady = anchorTargets[idx].y - curvePrev[idx].y;
        dispNorm[idx] = adx * nx + ady * ny; dispTang[idx] = adx * tx + ady * ty;
        priorNorm[idx] = dispNorm[idx]; priorTang[idx] = dispTang[idx];
      });

      const apexZeroSlideTang = priorTang[18];
      dispTang[18] = apexZeroSlideTang;

      const targetTang = new Float64Array(n);
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const ease = 1 - Math.pow(1 - u, 1.35);
        targetTang[i] = dispTang[0] * (1 - ease) + apexZeroSlideTang * ease;
      }
      for (let i = 18; i < n; i++) {
        const u = (i - 18) / 18;
        const ease = Math.pow(u, 1.35);
        targetTang[i] = apexZeroSlideTang * (1 - ease) + dispTang[36] * ease;
      }

      const curN = Float64Array.from(dispNorm);
      const curT = Float64Array.from(targetTang);

      for (let iter = 0; iter < iterations; iter++) {
        const nextN = Float64Array.from(curN), nextT = Float64Array.from(curT);
        for (let i = 1; i < n - 1; i++) {
          const wData = Math.max(0.05, Math.min(0.95, confs[i]));

          const wNormData = 0.35 + 0.55 * wData;
          const lapN = 0.5 * (curN[i - 1] + curN[i + 1]) - curN[i];
          const stiffNorm = 0.58 * (1.0 - 0.65 * wData);
          nextN[i] += 0.45 * (wNormData * (dispNorm[i] - curN[i]) + (1 - wNormData) * 0.4 * (priorNorm[i] - curN[i]) + stiffNorm * lapN);

          const apexDist = Math.abs(i - 18);
          const apicalCapDamp = apexDist <= 3 ? (1.0 - (4 - apexDist) * 0.22) : 1.0;
          const wLocalTang = 0.32 * wData * apicalCapDamp;
          const lapT = 0.5 * (curT[i - 1] + curT[i + 1]) - curT[i];
          nextT[i] += 0.48 * (wLocalTang * (dispTang[i] - curT[i]) + (1 - wLocalTang) * 0.72 * (targetTang[i] - curT[i]) + 0.76 * lapT);
        }
        nextT[18] = apexZeroSlideTang;
        for (let i = 1; i < n - 1; i++) { curN[i] = nextN[i]; curT[i] = nextT[i]; }
      }

      const solved = curvePrev.map((p, i) => {
        if (i === 0 || i === 36) return { x: anchorTargets[i].x, y: anchorTargets[i].y };
        const nx = normals[i].nx, ny = normals[i].ny, tx = -ny, ty = nx;
        return { x: p.x + curN[i] * nx + curT[i] * tx, y: p.y + curN[i] * ny + curT[i] * ty };
      });

      return regularizeNormalsOnly(solved, 2);
    }

    function trackMaterialFrameImg(grayPrev, grayNext, cols, rows, curveImg, prevVelImg, priorStepImg, anchorTargets, pxPerMm) {
      const normals = getOutwardNormals(curveImg);
      const offsetSubEndo = Math.max(1.5, 1.0 * pxPerMm);
      const offsetMidMyo  = Math.max(3.5, 2.5 * pxPerMm);
      const offsetSubEpi  = Math.max(5.5, 4.2 * pxPerMm);
      const halfWin = Math.max(10, Math.round(3.0 * pxPerMm));

      const rawPts = [], confs = [], predPts = [];
      for (let k = 0; k < curveImg.length; k++) {
        const p = curveImg[k], nrm = normals[k];
        const predDx = 0.80 * prevVelImg[k].dx + 0.20 * priorStepImg[k].dx;
        const predDy = 0.80 * prevVelImg[k].dy + 0.20 * priorStepImg[k].dy;
        predPts.push({ x: p.x + predDx, y: p.y + predDy });

        if (k === 0 || k === 36) {
          rawPts.push({ x: anchorTargets[k].x, y: anchorTargets[k].y });
          confs.push(1.0);
          continue;
        }

        const sampleLayer = (offset) => {
          const cx = Math.round(p.x + nrm.nx * offset), cy = Math.round(p.y + nrm.ny * offset);
          const coarse = znccMatch2D(grayPrev, grayNext, cols, rows, cx, cy, halfWin, 4, 2, predDx, predDy);
          return znccMatch2D(grayPrev, grayNext, cols, rows, cx, cy, halfWin, 2, 1, coarse.dx, coarse.dy);
        };

        const m1 = sampleLayer(offsetSubEndo);
        const m2 = sampleLayer(offsetMidMyo);
        const m3 = sampleLayer(offsetSubEpi);

        const w1 = m1.conf * 1.0, w2 = m2.conf * 1.3, w3 = m3.conf * 0.85;
        const wSum = w1 + w2 + w3;
        let matchDx = predDx, matchDy = predDy, combinedConf = 0.05;
        if (wSum > 0.12) {
          matchDx = (m1.dx * w1 + m2.dx * w2 + m3.dx * w3) / wSum;
          matchDy = (m1.dy * w1 + m2.dy * w2 + m3.dy * w3) / wSum;
          combinedConf = Math.min(1.0, Math.max(m1.conf, m2.conf, m3.conf) * 0.65 + (wSum / 3.15) * 0.35);
        }

        const resX = matchDx - predDx, resY = matchDy - predDy, resMag = Math.hypot(resX, resY);
        const maxJump = Math.max(3.5, 2.2 * pxPerMm);
        if (resMag > maxJump) {
          matchDx = predDx + (resX / resMag) * maxJump;
          matchDy = predDy + (resY / resMag) * maxJump;
          combinedConf *= 0.4;
        }

        const candPt = { x: p.x + matchDx, y: p.y + matchDy };
        const edgeSnap = refineEndocardialEdge(grayNext, cols, rows, candPt, nrm, Math.max(2.0, 1.2 * pxPerMm));
        rawPts.push({ x: candPt.x + edgeSnap.dx, y: candPt.y + edgeSnap.dy });
        confs.push(combinedConf);
      }

      const solvedCurve = solveTomTecDisplacementField(curveImg, rawPts, predPts, confs, anchorTargets, 16);
      const nextVel = solvedCurve.map((sp, k) => ({ dx: sp.x - curveImg[k].x, dy: sp.y - curveImg[k].y }));
      return { curve: solvedCurve, vel: nextVel };
    }

    function updateStrainLabels(viewKey) {
      const v = strainStore[viewKey];
      const lblEl = document.getElementById(`lblStrain${viewKey}`);
      if (!lblEl) return;
      if (v.glsPeak !== null) {
        const color = v.glsPeak <= -18 ? '#30d158' : (v.glsPeak <= -15 ? '#ffd60a' : '#ff453a');
        lblEl.innerHTML = `${v.title} <strong style="color:${color};margin-left:4px;">${v.glsPeak.toFixed(1)}%</strong>`;
      } else if (v.edPtsScreen && v.esPtsScreen) {
        lblEl.innerHTML = `${v.title} <span style="color:#64d2ff;font-size:10px;margin-left:4px;">ED+ES ✓</span>`;
      } else if (v.edPtsScreen) {
        lblEl.innerHTML = `${v.title} <span style="color:#64d2ff;font-size:10px;margin-left:4px;">ED ✓</span>`;
      } else if (v.esPtsScreen) {
        lblEl.innerHTML = `${v.title} <span style="color:#30d158;font-size:10px;margin-left:4px;">ES ✓</span>`;
      } else {
        lblEl.textContent = v.title;
      }
    }

    function syncStrainViewToSimpsonEF(viewKey) {
      if (viewKey !== '4c' && viewKey !== '2c') return;
      const v = strainStore[viewKey];
      const syncPhase = (ptsArr, scaleVal, locVal, tag, col, fill) => {
        if (!ptsArr || ptsArr.length < 5) return;
        const p0 = ptsArr[0], pL = ptsArr[ptsArr.length - 1];
        const midBase = { x: (p0.x + pL.x) / 2, y: (p0.y + pL.y) / 2 };
        const apexPt = ptsArr[18] || ptsArr[Math.floor(ptsArr.length / 2)];
        drawnShapes = drawnShapes.filter(s => s.tag !== tag);
        drawnShapes.push({ type: 'simpson', subType: 'area', tag, itemId: `vol_${tag}`, loc: locVal, cmPerPixel: scaleVal, visible: false, pts: ptsArr.map(p => ({ ...p })), color: col, fillColor: fill });
        drawnShapes.push({ type: 'line', subType: 'length', tag, itemId: `vol_${tag}`, loc: locVal, cmPerPixel: scaleVal, visible: false, pts: [midBase, { ...apexPt }], color: '#ff9f0a' });
        tryComputeVolume(tag, false);
      };
      syncPhase(v.edPtsScreen, v.edScaleCmPerPx || v.esScaleCmPerPx || getActiveDistScale(), v.edLoc, viewKey === '4c' ? 'edv4' : 'edv2', '#64d2ff', 'rgba(100,210,255,0.18)');
      syncPhase(v.esPtsScreen, v.esScaleCmPerPx || v.edScaleCmPerPx || getActiveDistScale(), v.esLoc, viewKey === '4c' ? 'esv4' : 'esv2', '#30d158', 'rgba(48,209,88,0.18)');
    }

    function clearStrainView(viewKey) {
      if (activeLoopState && activeLoopState.viewKey === viewKey) stopStrainLoop();
      const v = strainStore[viewKey];
      const thick = v.thickMm;
      strainStore[viewKey] = createEmptyStrainView(viewKey, v.title, v.segNames);
      strainStore[viewKey].thickMm = thick;
      drawnShapes = drawnShapes.filter(s => s.tag !== `strain${viewKey}_ed` && s.tag !== `strain${viewKey}_es` && s.tag !== `strain${viewKey}_tracked`);
      measItems = measItems.filter(m => m.id !== `strain_${viewKey}`);
      if (selectedItemId === `strain_${viewKey}`) selectedItemId = measItems.length ? measItems[measItems.length - 1].id : null;
      updateStrainLabels(viewKey); renderMeasItemsBar();
      if (mode === 'adjust') renderFocusSelector();
      redrawCanvas(); st(`Cleared ${v.title} strain.`);
    }

    function liveRecomputeStrainFromCurves(viewKey) {
      const v = strainStore[viewKey];
      if (!v || !v.edPtsScreen || !v.esPtsScreen || !v.trackedFramesScreen || v.trackedFramesScreen.length < 2) return;

      const N = v.trackedFramesScreen.length;
      const esIdx = v.esIdxInLoop != null ? v.esIdxInLoop : (N - 1);
      const oldEd = v.trackedFramesScreen[0];
      const oldEs = v.trackedFramesScreen[esIdx];
      const newEd = v.edPtsScreen;
      const newEs = v.esPtsScreen;

      const deltaEd = newEd.map((p, k) => ({ x: p.x - oldEd[k].x, y: p.y - oldEd[k].y }));
      const deltaEs = newEs.map((p, k) => ({ x: p.x - oldEs[k].x, y: p.y - oldEs[k].y }));

      for (let i = 0; i < N; i++) {
        let wEs, wEd;
        if (i <= esIdx) {
          const t = i / Math.max(1, esIdx);
          wEs = 0.5 * (1 - Math.cos(Math.PI * t));
          wEd = 1 - wEs;
        } else {
          const t = (i - esIdx) / Math.max(1, N - 1 - esIdx);
          wEd = 0.5 * (1 - Math.cos(Math.PI * t));
          wEs = 1 - wEd;
        }
        v.trackedFramesScreen[i] = v.trackedFramesScreen[i].map((p, k) => ({
          x: p.x + wEd * deltaEd[k].x + wEs * deltaEs[k].x,
          y: p.y + wEd * deltaEd[k].y + wEs * deltaEs[k].y
        }));
      }

      const segLenEd = new Array(6).fill(0);
      for (let s = 0; s < 6; s++) {
        for (let k = s * 6; k < (s + 1) * 6; k++) segLenEd[s] += Math.hypot(newEd[k + 1].x - newEd[k].x, newEd[k + 1].y - newEd[k].y);
      }
      const totalEd = segLenEd.reduce((a, b) => a + b, 0) || 1;

      const segCurves = Array.from({ length: 6 }, () => []);
      const glsCurve = [];
      for (let i = 0; i < N; i++) {
        let totLen = 0;
        for (let s = 0; s < 6; s++) {
          let len = 0;
          for (let k = s * 6; k < (s + 1) * 6; k++) len += Math.hypot(v.trackedFramesScreen[i][k + 1].x - v.trackedFramesScreen[i][k].x, v.trackedFramesScreen[i][k + 1].y - v.trackedFramesScreen[i][k].y);
          totLen += len;
          segCurves[s].push(((len - segLenEd[s]) / (segLenEd[s] || 1)) * 100);
        }
        glsCurve.push(((totLen - totalEd) / totalEd) * 100);
      }

      const segEs = segCurves.map(arr => arr[esIdx]);
      const esGls = glsCurve[esIdx];
      v.segPeakStrains = segEs; v.segCurves = segCurves; v.glsPeak = esGls; v.glsCurve = glsCurve;

      const trShape = drawnShapes.find(s => s.tag === `strain${viewKey}_tracked`);
      if (trShape) {
        trShape.pts = v.trackedFramesScreen[esIdx].map(p => ({ ...p }));
        trShape.segStrains = segEs;
      }

      updateStrainLabels(viewKey);
      const segSummaryHtml = v.segNames.map((nm, idx) => `• ${nm}: <strong>${segEs[idx].toFixed(1)}%</strong>`).join('<br>');
      const globalSummary = computeGlobalStrainSummary();
      const html = `<strong style="color:#ff375f;">${v.title} GLS: ${esGls.toFixed(1)}%</strong> (Live)<br>${segSummaryHtml}${globalSummary.htmlLine}`;
      upsertMeasItem({
        id: `strain_${viewKey}`, kind: 'strain', tag: viewKey, loc: v.edLoc,
        label: `${v.title} ${esGls.toFixed(1)}%`, color: '#ff375f',
        summaryHtml: html, plainText: `${v.title} GLS: ${esGls.toFixed(1)}%`
      });
      st(html);
    }

    // Bulletproof Frame Pixel Extractor (works across OHIF & Osimis with zero loader crashes)
    async function extractFrameGrayscale(ctxObj, imgIds, fIdx) {
      const { cs, el, cols, rows } = ctxObj;
      const targetId = imgIds[fIdx];

      const pixelsToGray = (imageObj) => {
        if (!imageObj || typeof imageObj.getPixelData !== 'function') return null;
        const rgb = imageObj.getPixelData();
        if (!rgb || !rgb.length) return null;
        const strideBytes = Math.max(1, Math.round(rgb.length / (cols * rows)));
        const gray = new Float32Array(cols * rows);
        if (strideBytes >= 3) {
          for (let i = 0, j = 0; i < gray.length; i++, j += strideBytes) {
            gray[i] = 0.299 * rgb[j] + 0.587 * rgb[j + 1] + 0.114 * rgb[j + 2];
          }
        } else {
          for (let i = 0; i < gray.length; i++) gray[i] = rgb[i];
        }
        return gray;
      };

      // 1) Try registered Cornerstone imageLoader (wrapped to catch synchronous & async loader errors)
      if (targetId && !targetId.includes('#frame=') && cs?.imageLoader?.loadAndCacheImage) {
        try {
          const img = await Promise.race([
            Promise.resolve().then(() => cs.imageLoader.loadAndCacheImage(targetId)),
            new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 400))
          ]);
          const g = pixelsToGray(img);
          if (g) return g;
        } catch (_) {}
      }

      // 2) Seek frame in Osimis/OHIF viewer and read freshly rendered Cornerstone image buffer
      if (typeof ctxObj.setImageIdIndex === 'function') {
        ctxObj.setImageIdIndex(fIdx);
        await new Promise(r => setTimeout(r, 55));
      }
      try {
        const liveEnabled = el && typeof cs.getEnabledElement === 'function' ? cs.getEnabledElement(el) : null;
        const gLive = pixelsToGray(liveEnabled?.image || ctxObj.img);
        if (gLive) return gLive;
      } catch (_) {}

      return new Float32Array(cols * rows);
    }

    async function runStrainTrackingForView(viewKey) {
      stopStrainLoop();
      const v = strainStore[viewKey];
      if (!v.edPtsScreen || !v.esPtsScreen) {
        st(`Trace both <strong>${v.title} ED</strong> and <strong>ES</strong> first, then click <strong>Track</strong>.`);
        return;
      }

      const ctxObj = getActiveCornerstoneContext();
      if (!ctxObj) { st("Active PACS cine viewport not found."); return; }
      const { cols, rows, imgPxPerCssPxY, imgToScreen, screenToImg } = ctxObj;
      const imgIds = typeof ctxObj.getImageIds === 'function' ? ctxObj.getImageIds() : [];
      if (imgIds.length < 2) { st("Multi-frame cine clip required for tracking."); return; }

      let scale = v.edScaleCmPerPx || v.esScaleCmPerPx || getActiveDistScale();
      if (!v.edScaleCmPerPx) v.edScaleCmPerPx = scale;
      if (!v.esScaleCmPerPx) v.esScaleCmPerPx = scale;

      const thickMm = parseFloat(strainThickSelect.value) || 3.0;
      v.thickMm = thickMm;
      const thickScreenPx = scale ? ((thickMm / 10) / scale) : 10;
      const pxPerMm = scale ? ((0.1 / scale) * imgPxPerCssPxY) : (3.3 * imgPxPerCssPxY);

      const edF = v.edFrame != null ? v.edFrame : 0;
      const esF = v.esFrame != null ? v.esFrame : Math.min(imgIds.length - 1, edF + 15);
      if (edF === esF) { st("ED and ES are on the same frame. Scroll to ES before locking ES."); return; }

      st(`Tracking <strong>${v.title}</strong> across frames ${edF + 1} → ${esF + 1}...`);

      try {
        const step = esF > edF ? 1 : -1;
        const sysFrames = [];
        for (let f = edF; step > 0 ? f <= esF : f >= esF; f += step) sysFrames.push(f);
        const Nsys = sysFrames.length;

        const sysGrays = [];
        for (const f of sysFrames) {
          sysGrays.push(await extractFrameGrayscale(ctxObj, imgIds, f));
        }

        const edCurveImg = v.edPtsScreen.map(p => screenToImg(p.x, p.y));
        const esCurveImg = v.esPtsScreen.map(p => screenToImg(p.x, p.y));

        function getTimedAnchorCurve(tNorm, startC, endC) {
          const ease = 0.5 * (1 - Math.cos(Math.PI * tNorm));
          return startC.map((ep, k) => ({ x: ep.x + (endC[k].x - ep.x) * ease, y: ep.y + (endC[k].y - ep.y) * ease }));
        }

        const fwd = [edCurveImg.map(p => ({ ...p }))];
        let curVelFwd = edCurveImg.map((ep, k) => ({ dx: (esCurveImg[k].x - ep.x) / Math.max(1, Nsys - 1), dy: (esCurveImg[k].y - ep.y) / Math.max(1, Nsys - 1) }));
        for (let i = 0; i < Nsys - 1; i++) {
          const prevA = getTimedAnchorCurve(i / Math.max(1, Nsys - 1), edCurveImg, esCurveImg);
          const nextA = getTimedAnchorCurve((i + 1) / Math.max(1, Nsys - 1), edCurveImg, esCurveImg);
          const priorStep = nextA.map((np, k) => ({ dx: np.x - prevA[k].x, dy: np.y - prevA[k].y }));
          const res = trackMaterialFrameImg(sysGrays[i], sysGrays[i + 1], cols, rows, fwd[i], curVelFwd, priorStep, nextA, pxPerMm);
          fwd.push(res.curve); curVelFwd = res.vel;
        }

        const softEs = fwd[Nsys - 1].map((fp, k) => {
          if (k === 0) return { ...esCurveImg[0] };
          if (k === 36) return { ...esCurveImg[36] };
          const proj = projectOntoPolyline(fp, esCurveImg);
          return { x: 0.70 * proj.x + 0.30 * esCurveImg[k].x, y: 0.70 * proj.y + 0.30 * esCurveImg[k].y };
        });

        const bwd = new Array(Nsys);
        bwd[Nsys - 1] = softEs;
        let curVelBwd = softEs.map((sp, k) => ({ dx: (edCurveImg[k].x - sp.x) / Math.max(1, Nsys - 1), dy: (edCurveImg[k].y - sp.y) / Math.max(1, Nsys - 1) }));
        for (let i = Nsys - 1; i > 0; i--) {
          const prevA = getTimedAnchorCurve(i / Math.max(1, Nsys - 1), edCurveImg, esCurveImg);
          const nextA = getTimedAnchorCurve((i - 1) / Math.max(1, Nsys - 1), edCurveImg, esCurveImg);
          const priorStep = nextA.map((np, k) => ({ dx: np.x - prevA[k].x, dy: np.y - prevA[k].y }));
          const res = trackMaterialFrameImg(sysGrays[i], sysGrays[i - 1], cols, rows, bwd[i], curVelBwd, priorStep, nextA, pxPerMm);
          bwd[i - 1] = res.curve; curVelBwd = res.vel;
        }

        const sysTrackedImg = [];
        for (let i = 0; i < Nsys; i++) {
          const alpha = 0.5 * (1 - Math.cos(Math.PI * (i / Math.max(1, Nsys - 1))));
          sysTrackedImg.push(fwd[i].map((fp, k) => ({ x: (1 - alpha) * fp.x + alpha * bwd[i][k].x, y: (1 - alpha) * fp.y + alpha * bwd[i][k].y })));
        }

        let fullFrames = [...sysFrames];
        let fullTrackedImg = [...sysTrackedImg];
        const esIdxInLoop = Nsys - 1;

        if (step > 0 && esF + Math.max(6, Math.round(Nsys * 0.8)) < imgIds.length) {
          const maxDiaEnd = Math.min(imgIds.length - 1, esF + Math.round(Nsys * 1.4));
          const candStart = Math.min(maxDiaEnd, esF + Math.max(5, Math.round(Nsys * 0.7)));
          let bestNextEd = null, bestErr = Infinity;
          for (let f = candStart; f <= maxDiaEnd; f++) {
            const gCand = await extractFrameGrayscale(ctxObj, imgIds, f);
            let err = 0, cnt = 0;
            for (let i = 0; i < sysGrays[0].length; i += 32) { err += Math.abs(gCand[i] - sysGrays[0][i]); cnt++; }
            const meanDiff = err / Math.max(1, cnt);
            if (meanDiff < bestErr) { bestErr = meanDiff; bestNextEd = f; }
          }

          if (bestNextEd !== null && bestNextEd > esF + 3 && bestErr < 18.0) {
            const diaFrames = [];
            for (let f = esF; f <= bestNextEd; f++) diaFrames.push(f);
            const Ndia = diaFrames.length;
            const diaGrays = [sysGrays[Nsys - 1]];
            for (let d = 1; d < Ndia; d++) diaGrays.push(await extractFrameGrayscale(ctxObj, imgIds, diaFrames[d]));

            const diaFwd = [softEs.map(p => ({ ...p }))];
            let velDiaF = softEs.map((sp, k) => ({ dx: (edCurveImg[k].x - sp.x) / Math.max(1, Ndia - 1), dy: (edCurveImg[k].y - sp.y) / Math.max(1, Ndia - 1) }));
            for (let i = 0; i < Ndia - 1; i++) {
              const prevA = getTimedAnchorCurve(i / Math.max(1, Ndia - 1), softEs, edCurveImg);
              const nextA = getTimedAnchorCurve((i + 1) / Math.max(1, Ndia - 1), softEs, edCurveImg);
              const priorStep = nextA.map((np, k) => ({ dx: np.x - prevA[k].x, dy: np.y - prevA[k].y }));
              const res = trackMaterialFrameImg(diaGrays[i], diaGrays[i + 1], cols, rows, diaFwd[i], velDiaF, priorStep, nextA, pxPerMm);
              diaFwd.push(res.curve); velDiaF = res.vel;
            }

            const closureDriftPx = (
              Math.hypot(diaFwd[Ndia - 1][0].x - edCurveImg[0].x, diaFwd[Ndia - 1][0].y - edCurveImg[0].y) +
              Math.hypot(diaFwd[Ndia - 1][36].x - edCurveImg[36].x, diaFwd[Ndia - 1][36].y - edCurveImg[36].y)
            ) / 2;

            if (closureDriftPx <= Math.max(14, 5.0 * pxPerMm)) {
              for (let i = 1; i < Ndia; i++) {
                const alpha = 0.5 * (1 - Math.cos(Math.PI * (i / Math.max(1, Ndia - 1))));
                fullFrames.push(diaFrames[i]);
                fullTrackedImg.push(diaFwd[i].map((dp, k) => ({
                  x: (1 - alpha) * dp.x + alpha * edCurveImg[k].x,
                  y: (1 - alpha) * dp.y + alpha * edCurveImg[k].y
                })));
              }
            }
          }
        }

        const Ntotal = fullTrackedImg.length;
        for (let pass = 0; pass < 2; pass++) {
          for (let i = 1; i < Ntotal - 1; i++) {
            if (i === esIdxInLoop) continue;
            fullTrackedImg[i] = fullTrackedImg[i].map((p, k) => ({
              x: 0.25 * fullTrackedImg[i - 1][k].x + 0.5 * p.x + 0.25 * fullTrackedImg[i + 1][k].x,
              y: 0.25 * fullTrackedImg[i - 1][k].y + 0.5 * p.y + 0.25 * fullTrackedImg[i + 1][k].y
            }));
          }
        }

        v.frameList = fullFrames;
        v.esIdxInLoop = esIdxInLoop;
        v.trackedFramesScreen = fullTrackedImg.map(curve => curve.map(p => imgToScreen(p.x, p.y)));

        const segLenEd = new Array(6).fill(0);
        for (let s = 0; s < 6; s++) {
          for (let k = s * 6; k < (s + 1) * 6; k++) segLenEd[s] += Math.hypot(edCurveImg[k + 1].x - edCurveImg[k].x, edCurveImg[k + 1].y - edCurveImg[k].y);
        }
        const totalEd = segLenEd.reduce((a, b) => a + b, 0);

        const segCurves = Array.from({ length: 6 }, () => [0]);
        const glsCurve = [0];
        for (let i = 1; i < Ntotal; i++) {
          let totLen = 0;
          for (let s = 0; s < 6; s++) {
            let len = 0;
            for (let k = s * 6; k < (s + 1) * 6; k++) len += Math.hypot(fullTrackedImg[i][k + 1].x - fullTrackedImg[i][k].x, fullTrackedImg[i][k + 1].y - fullTrackedImg[i][k].y);
            totLen += len;
            segCurves[s].push(((len - segLenEd[s]) / segLenEd[s]) * 100);
          }
          glsCurve.push(((totLen - totalEd) / totalEd) * 100);
        }

        const segEs = segCurves.map(arr => arr[esIdxInLoop]);
        const esGls = glsCurve[esIdxInLoop];
        v.segPeakStrains = segEs; v.segCurves = segCurves; v.glsPeak = esGls; v.glsCurve = glsCurve;

        drawnShapes = drawnShapes.filter(s => s.tag !== `strain${viewKey}_tracked`);
        drawnShapes.push({
          type: 'strain_band', subType: 'strain_tracked', tag: `strain${viewKey}_tracked`, itemId: `strain_${viewKey}`,
          loc: v.edLoc, frameIndex: edF,
          thickMm, cmPerPixel: scale, visible: true, pts: v.trackedFramesScreen[esIdxInLoop].map(p => ({ ...p })),
          segStrains: segEs, progress: 1.0, color: '#30d158', fillColor: 'rgba(220, 38, 38, 0.30)'
        });

        updateStrainLabels(viewKey);
        syncStrainViewToSimpsonEF(viewKey);

        const cycleTag = Ntotal > Nsys ? 'Full R-R' : 'ED→ES';
        const segSummaryHtml = v.segNames.map((nm, idx) => `• ${nm}: <strong>${segEs[idx].toFixed(1)}%</strong>`).join('<br>');
        const globalSummary = computeGlobalStrainSummary();
        const ef = computeEFMetrics();
        let efLine = '';
        if (ef.efBiDisk !== null) efLine = `<br>Biplane EF: <strong>${ef.efBiDisk.toFixed(1)}%</strong> (${ef.edvBiDisk.toFixed(0)}/${ef.esvBiDisk.toFixed(0)} mL)`;
        else if (viewKey === '4c' && ef.ef4Disk !== null) efLine = `<br>4C EF: <strong>${ef.ef4Disk.toFixed(1)}%</strong> (${volStore.edv4.volDisk.toFixed(0)}/${volStore.esv4.volDisk.toFixed(0)} mL)`;
        else if (viewKey === '2c' && ef.ef2Disk !== null) efLine = `<br>2C EF: <strong>${ef.ef2Disk.toFixed(1)}%</strong> (${volStore.edv2.volDisk.toFixed(0)}/${volStore.esv2.volDisk.toFixed(0)} mL)`;

        const html = `<strong style="color:#ff375f;">${v.title} GLS: ${esGls.toFixed(1)}%</strong> <span style="color:#8e8e93;">(${cycleTag})</span><br>${segSummaryHtml}${globalSummary.htmlLine}${efLine}`;
        upsertMeasItem({
          id: `strain_${viewKey}`, kind: 'strain', tag: viewKey, loc: v.edLoc,
          label: `${v.title} ${esGls.toFixed(1)}%`, color: '#ff375f',
          summaryHtml: html, plainText: `${v.title} GLS: ${esGls.toFixed(1)}% (${v.segNames.map((nm, i) => `${nm}: ${segEs[i].toFixed(1)}%`).join(', ')})`
        });
        st(html);

        startStrainLoop(viewKey, fullFrames, v.trackedFramesScreen, thickScreenPx, esIdxInLoop);
      } catch (err) {
        st(`⚠️ Tracking error: ${err?.message || 'Unable to read cine frames'}`);
      }
    }

    function computeGlobalStrainSummary() {
      const trackedViews = ['4c', '3c', '2c'].map(vk => strainStore[vk]).filter(v => v.glsPeak !== null && Array.isArray(v.segPeakStrains));
      if (trackedViews.length === 0) return { avgGls: null, htmlLine: '' };
      const avgGls = trackedViews.reduce((acc, v) => acc + v.glsPeak, 0) / trackedViews.length;
      return { avgGls, htmlLine: `<br><strong style="color:#30d158;">Global Longitudinal Strain (GLS): ${avgGls.toFixed(1)}%</strong>` };
    }

    function getStrainRgb(val) {
      if (val === null || val === undefined || isNaN(val)) return [36, 40, 50];
      const stops = [
        { v: -22, r: 153, g: 27,  b: 27  },
        { v: -18, r: 220, g: 38,  b: 38  },
        { v: -14, r: 239, g: 68,  b: 68  },
        { v: -10, r: 248, g: 113, b: 113 },
        { v: -6,  r: 252, g: 165, b: 165 },
        { v: -2,  r: 186, g: 230, b: 253 },
        { v: 0,   r: 56,  g: 189, b: 248 },
        { v: 5,   r: 29,  g: 78,  b: 216 }
      ];
      if (val <= stops[0].v) return [stops[0].r, stops[0].g, stops[0].b];
      const last = stops[stops.length - 1];
      if (val >= last.v) return [last.r, last.g, last.b];
      for (let i = 0; i < stops.length - 1; i++) {
        const a = stops[i], b = stops[i + 1];
        if (val >= a.v && val <= b.v) {
          const t = (val - a.v) / (b.v - a.v);
          return [Math.round(a.r + (b.r - a.r) * t), Math.round(a.g + (b.g - a.g) * t), Math.round(a.b + (b.b - a.b) * t)];
        }
      }
      return [220, 38, 38];
    }

    function getStrainTextColor(val) {
      if (val === null || val === undefined || isNaN(val)) return '#8e8e93';
      return (val <= -13 || val > 0.5) ? '#ffffff' : '#111827';
    }

    function traceSmoothBezierPath(targetCtx, points, reverse = false, moveToStart = true) {
      const arr = reverse ? [...points].reverse() : points;
      if (!arr || arr.length < 2) return;
      if (moveToStart) targetCtx.moveTo(arr[0].x, arr[0].y);
      else targetCtx.lineTo(arr[0].x, arr[0].y);
      for (let i = 1; i < arr.length - 1; i++) {
        const midX = (arr[i].x + arr[i + 1].x) / 2;
        const midY = (arr[i].y + arr[i + 1].y) / 2;
        targetCtx.quadraticCurveTo(arr[i].x, arr[i].y, midX, midY);
      }
      const last = arr[arr.length - 1];
      targetCtx.lineTo(last.x, last.y);
    }

    function drawTomTecStrainBandOnCtx(targetCtx, innerScreenPts, baseThickPx, progress = 0, segStrains = null, showHandles = false, overrideStroke = null, overrideFill = null) {
      if (!innerScreenPts || innerScreenPts.length < 2) return;
      const normals = getOutwardNormals(innerScreenPts);
      const dynamicThickPx = baseThickPx * (1.0 + 0.35 * Math.max(0, Math.min(1, progress)));
      const outerScreenPts = innerScreenPts.map((p, i) => ({ x: p.x + normals[i].nx * dynamicThickPx, y: p.y + normals[i].ny * dynamicThickPx }));

      targetCtx.save();
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';

      if (innerScreenPts.length === 37 && Array.isArray(segStrains) && segStrains.length === 6) {
        for (let s = 0; s < 6; s++) {
          const iStart = s * 6, iEnd = (s + 1) * 6;
          const stVal = segStrains[s];
          const blend = Math.min(1, Math.abs(stVal) / 14);
          const [rS, gS, bS] = getStrainRgb(stVal);
          const r = Math.round(48 * (1 - blend) + rS * blend);
          const g = Math.round(209 * (1 - blend) + gS * blend);
          const b = Math.round(88 * (1 - blend) + bS * blend);

          targetCtx.beginPath();
          traceSmoothBezierPath(targetCtx, innerScreenPts.slice(iStart, iEnd + 1), false, true);
          traceSmoothBezierPath(targetCtx, outerScreenPts.slice(iStart, iEnd + 1), true, false);
          targetCtx.closePath();
          targetCtx.fillStyle = `rgba(${r},${g},${b},0.34)`;
          targetCtx.fill();
        }
      } else {
        targetCtx.beginPath();
        traceSmoothBezierPath(targetCtx, innerScreenPts, false, true);
        traceSmoothBezierPath(targetCtx, outerScreenPts, true, false);
        targetCtx.closePath();
        targetCtx.fillStyle = overrideFill || 'rgba(48,209,88,0.20)';
        targetCtx.fill();
      }

      targetCtx.beginPath();
      traceSmoothBezierPath(targetCtx, outerScreenPts, false, true);
      targetCtx.strokeStyle = overrideStroke || 'rgba(255, 69, 58, 0.72)';
      targetCtx.lineWidth = 1.25;
      targetCtx.stroke();

      targetCtx.beginPath();
      traceSmoothBezierPath(targetCtx, innerScreenPts, false, true);
      targetCtx.strokeStyle = overrideStroke || '#30d158';
      targetCtx.lineWidth = 2.0;
      targetCtx.stroke();

      if (showHandles) {
        for (let i = 0; i < innerScreenPts.length; i += 3) {
          targetCtx.beginPath();
          targetCtx.arc(innerScreenPts[i].x, innerScreenPts[i].y, 4.6, 0, Math.PI * 2);
          targetCtx.fillStyle = (i === 0 || i === 18 || i === 36) ? '#ff375f' : '#ffd60a';
          targetCtx.fill();
          targetCtx.strokeStyle = '#111827';
          targetCtx.lineWidth = 1.4;
          targetCtx.stroke();
        }
      }
      targetCtx.restore();
    }

    function renderTomTecBullseyeHeatmap(bCanvas, walls) {
      const bCtx = bCanvas.getContext('2d');
      const w = bCanvas.width, h = bCanvas.height;
      bCtx.clearRect(0, 0, w, h);

      const cx = w / 2, cy = h / 2 + 4;
      const rMax = 152, rMidBoundary = 102, rApicalBoundary = 54;
      const imgData = bCtx.createImageData(w, h), data = imgData.data;

      for (let py = 0; py < h; py++) {
        for (let px = 0; px < w; px++) {
          const dx = px - cx, dy = py - cy, r = Math.hypot(dx, dy);
          if (r > rMax) continue;

          let ang = Math.atan2(dy, dx) - (-Math.PI / 2 - Math.PI / 6);
          while (ang < 0) ang += Math.PI * 2;
          while (ang >= Math.PI * 2) ang -= Math.PI * 2;

          const sectorFloat = (ang / (Math.PI * 2)) * 6;
          const s0 = Math.floor(sectorFloat) % 6, s1 = (s0 + 1) % 6;
          const sFrac = sectorFloat - Math.floor(sectorFloat);
          const angBlend = 0.5 * (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, (sFrac - 0.15) / 0.70))));

          let u = r <= rApicalBoundary ? 0.5 * (r / rApicalBoundary) : (r <= rMidBoundary ? 0.5 + ((r - rApicalBoundary) / (rMidBoundary - rApicalBoundary)) : 1.5 + ((r - rMidBoundary) / (rMax - rMidBoundary)));
          u = Math.max(0, Math.min(2, u));
          const r0 = Math.floor(u), r1 = Math.min(2, r0 + 1), rFrac = u - r0;

          const getVal = (wIdx, rIdx) => rIdx === 0 ? walls[wIdx].apical : (rIdx === 1 ? walls[wIdx].mid : walls[wIdx].basal);
          const v00 = getVal(s0, r0), v10 = getVal(s1, r0), v01 = getVal(s0, r1), v11 = getVal(s1, r1);
          const valid = [v00, v10, v01, v11].filter(v => v !== null && !isNaN(v));

          let rgb;
          if (valid.length === 0) rgb = [36, 40, 50];
          else {
            const fb = valid.reduce((a, b) => a + b, 0) / valid.length;
            const topVal = (v00 ?? fb) * (1 - angBlend) + (v10 ?? fb) * angBlend;
            const botVal = (v01 ?? fb) * (1 - angBlend) + (v11 ?? fb) * angBlend;
            rgb = getStrainRgb(topVal * (1 - rFrac) + botVal * rFrac);
          }
          const idx = (py * w + px) * 4;
          data[idx] = rgb[0]; data[idx + 1] = rgb[1]; data[idx + 2] = rgb[2]; data[idx + 3] = 255;
        }
      }
      bCtx.putImageData(imgData, 0, 0);

      bCtx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
      bCtx.lineWidth = 1.6;
      [rApicalBoundary, rMidBoundary, rMax].forEach(rad => { bCtx.beginPath(); bCtx.arc(cx, cy, rad, 0, Math.PI * 2); bCtx.stroke(); });
      for (let idx = 0; idx < 6; idx++) {
        const ang = -Math.PI / 2 - Math.PI / 6 + idx * (Math.PI / 3);
        bCtx.beginPath(); bCtx.moveTo(cx, cy); bCtx.lineTo(cx + rMax * Math.cos(ang), cy + rMax * Math.sin(ang)); bCtx.stroke();
      }

      walls.forEach((wallObj, idx) => {
        const midAng = -Math.PI / 2 + idx * (Math.PI / 3);
        [
          { rMid: rApicalBoundary * 0.68, val: wallObj.apical },
          { rMid: (rApicalBoundary + rMidBoundary) / 2, val: wallObj.mid },
          { rMid: (rMidBoundary + rMax) / 2, val: wallObj.basal }
        ].forEach(rp => {
          const txtCol = getStrainTextColor(rp.val);
          bCtx.save();
          bCtx.shadowColor = txtCol === '#ffffff' ? 'rgba(0,0,0,0.75)' : 'rgba(255,255,255,0.45)';
          bCtx.shadowBlur = 3;
          bCtx.fillStyle = txtCol;
          bCtx.font = '600 10.5px -apple-system, sans-serif';
          bCtx.textAlign = 'center'; bCtx.textBaseline = 'middle';
          bCtx.fillText(rp.val !== null ? `${rp.val.toFixed(1)}` : '—', cx + rp.rMid * Math.cos(midAng), cy + rp.rMid * Math.sin(midAng));
          bCtx.restore();
        });
        bCtx.fillStyle = '#d1d1d6'; bCtx.font = '600 10px -apple-system, sans-serif';
        bCtx.textAlign = 'center'; bCtx.textBaseline = 'middle';
        bCtx.fillText(wallObj.name, cx + (rMax + 20) * Math.cos(midAng), cy + (rMax + 20) * Math.sin(midAng));
      });
    }

    function showStrainBullseyeModal() {
      stopStrainLoop();
      const existing = document.getElementById('echoBullseyeModal');
      if (existing) existing.remove();

      const modal = document.createElement('div');
      modal.id = 'echoBullseyeModal';
      modal.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:560px;max-width:95vw;max-height:90vh;background:rgba(22,24,29,0.94);backdrop-filter:blur(26px) saturate(180%);border:1px solid rgba(255,255,255,0.16);border-radius:18px;padding:18px;color:#f5f5f7;z-index:2000002;box-shadow:0 24px 60px rgba(0,0,0,0.8);font-family:-apple-system,BlinkMacSystemFont,sans-serif;overflow-y:auto;user-select:text;';

      const summary = computeGlobalStrainSummary();
      const ef = computeEFMetrics();
      const s4 = strainStore['4c'].segPeakStrains, s2 = strainStore['2c'].segPeakStrains, s3 = strainStore['3c'].segPeakStrains;

      const walls = [
        { name: 'Anterior', basal: s2 ? s2[5] : null, mid: s2 ? s2[4] : null, apical: s2 ? s2[3] : null },
        { name: 'AntLat',   basal: s4 ? s4[5] : null, mid: s4 ? s4[4] : null, apical: s4 ? s4[3] : null },
        { name: 'InfLat',   basal: s3 ? s3[0] : null, mid: s3 ? s3[1] : null, apical: s3 ? s3[2] : null },
        { name: 'Inferior', basal: s2 ? s2[0] : null, mid: s2 ? s2[1] : null, apical: s2 ? s2[2] : null },
        { name: 'InfSept',  basal: s4 ? s4[0] : null, mid: s4 ? s4[1] : null, apical: s4 ? s4[2] : null },
        { name: 'AntSept',  basal: s3 ? s3[5] : null, mid: s3 ? s3[4] : null, apical: s3 ? s3[3] : null }
      ];

      const glsText = summary.avgGls !== null ? `${summary.avgGls.toFixed(1)}%` : '—';
      const perViewGlsHtml = ['4c', '3c', '2c'].map(vk => strainStore[vk]).filter(v => v.glsPeak !== null).map(v => `${v.title}: <b>${v.glsPeak.toFixed(1)}%</b>`).join(' · ');

      const efLines = [];
      if (ef.efBiDisk !== null) efLines.push(`<strong style="color:#30d158;font-size:14px;">Biplane EF ${ef.efBiDisk.toFixed(1)}%</strong> <span style="font-size:11px;color:#aeaeb2;">(${ef.edvBiDisk.toFixed(0)} / ${ef.esvBiDisk.toFixed(0)} mL)</span>`);
      if (ef.ef4Disk !== null) efLines.push(`<span style="font-size:11px;color:#64d2ff;">4C EF <b>${ef.ef4Disk.toFixed(1)}%</b> (${volStore.edv4.volDisk.toFixed(0)}/${volStore.esv4.volDisk.toFixed(0)} mL)</span>`);
      if (ef.ef2Disk !== null) efLines.push(`<span style="font-size:11px;color:#64d2ff;">2C EF <b>${ef.ef2Disk.toFixed(1)}%</b> (${volStore.edv2.volDisk.toFixed(0)}/${volStore.esv2.volDisk.toFixed(0)} mL)</span>`);
      const efDisplayHtml = efLines.length ? efLines.join('<br>') : '<span style="color:#8e8e93;">Trace A4C / A2C ED & ES</span>';

      modal.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:10px;margin-bottom:12px;">
          <strong style="font-size:15px;letter-spacing:-0.01em;">18-Segment LV Longitudinal Strain</strong>
          <button id="closeBullseyeModal" style="background:rgba(255,69,58,0.2);border:1px solid rgba(255,69,58,0.4);color:#ff6961;padding:3px 10px;border-radius:99px;cursor:pointer;font-size:11px;font-weight:600;">✕</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;background:rgba(255,255,255,0.05);padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,0.08);font-size:12px;">
          <div>
            <span style="color:#8e8e93;font-size:11px;">Global Longitudinal Strain</span><br>
            <strong style="font-size:20px;color:#30d158;">${glsText}</strong>
            ${perViewGlsHtml ? `<div style="font-size:11px;color:#d1d1d6;margin-top:3px;">${perViewGlsHtml}</div>` : ''}
          </div>
          <div>
            <span style="color:#8e8e93;font-size:11px;">Simpson's Method of Disks</span><br>
            ${efDisplayHtml}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;align-items:center;margin-bottom:12px;">
          <canvas id="bullseyeCanvas" width="380" height="360" style="max-width:100%;"></canvas>
          <div style="display:flex;align-items:center;gap:8px;font-size:10.5px;color:#aeaeb2;margin-top:4px;">
            <span>-22% (High)</span>
            <div style="width:170px;height:10px;border-radius:99px;background:linear-gradient(90deg, #991b1b 0%, #dc2626 28%, #f87171 52%, #fca5a5 68%, #bae6fd 82%, #38bdf8 92%, #1d4ed8 100%);border:1px solid rgba(255,255,255,0.2);"></div>
            <span>+5% (Low / Dysk.)</span>
          </div>
        </div>

        <div style="background:rgba(0,0,0,0.35);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:10px;margin-bottom:12px;">
          <div style="font-size:11px;color:#aeaeb2;font-weight:600;margin-bottom:4px;">Segmental Strain Curves (Cardiac Cycle %)</div>
          <canvas id="strainCurvesCanvas" width="500" height="145" style="width:100%;height:145px;"></canvas>
        </div>

        <div style="display:flex;gap:8px;">
          <button id="copyStrainBtn" style="flex:1;background:linear-gradient(135deg,#ff375f,#c81e45);border:none;color:#fff;padding:9px;border-radius:10px;cursor:pointer;font-size:12px;font-weight:600;">Copy Strain Summary</button>
          <button id="closeBullseyeBtn" style="flex:1;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.12);color:#fff;padding:9px;border-radius:10px;cursor:pointer;font-size:12px;font-weight:500;">Done</button>
        </div>
      `;
      document.body.appendChild(modal);

      renderTomTecBullseyeHeatmap(document.getElementById('bullseyeCanvas'), walls);

      const cCanvas = document.getElementById('strainCurvesCanvas'), cCtx = cCanvas.getContext('2d');
      const padL = 34, padR = 12, padT = 10, padB = 18, plotW = cCanvas.width - padL - padR, plotH = cCanvas.height - padT - padB;
      const mapY = (val) => padT + ((5 - Math.max(-28, Math.min(5, val))) / 33) * plotH;

      cCtx.strokeStyle = 'rgba(255,255,255,0.12)'; cCtx.lineWidth = 1;
      [0, -10, -20].forEach(tick => {
        const y = mapY(tick);
        cCtx.beginPath(); cCtx.moveTo(padL, y); cCtx.lineTo(padL + plotW, y); cCtx.stroke();
        cCtx.fillStyle = '#8e8e93'; cCtx.font = '10px monospace'; cCtx.textAlign = 'right';
        cCtx.fillText(`${tick}%`, padL - 5, y + 3);
      });

      const curveColors = ['#64d2ff', '#30d158', '#ffd60a', '#bf5af2', '#ff375f', '#ff9f0a'];
      const trackedViews = Object.values(strainStore).filter(v => Array.isArray(v.segCurves));
      if (trackedViews.length === 0) {
        cCtx.fillStyle = '#8e8e93'; cCtx.font = '11px -apple-system,sans-serif'; cCtx.textAlign = 'center';
        cCtx.fillText('Click 3 landmarks (Left Annulus, Right Annulus, Apex) on ED & ES, then Track', cCanvas.width / 2, cCanvas.height / 2);
      } else {
        trackedViews.forEach(v => {
          v.segCurves.forEach((arr, sIdx) => {
            if (!arr || arr.length < 2) return;
            cCtx.beginPath();
            arr.forEach((val, fIdx) => {
              const x = padL + (fIdx / (arr.length - 1)) * plotW, y = mapY(val);
              if (fIdx === 0) cCtx.moveTo(x, y); else cCtx.lineTo(x, y);
            });
            cCtx.strokeStyle = curveColors[sIdx % curveColors.length]; cCtx.lineWidth = 1.7; cCtx.stroke();
          });
        });
      }

      document.getElementById('copyStrainBtn').onclick = async () => {
        const lines = ['LV Longitudinal Strain Summary', '=============================='];
        ['4c', '3c', '2c'].forEach(vk => { const v = strainStore[vk]; if (v.glsPeak !== null) lines.push(`${v.title} GLS: ${v.glsPeak.toFixed(1)}%`); });
        lines.push(`Global Longitudinal Strain (GLS): ${glsText}`);
        if (ef.efBiDisk !== null) lines.push(`Biplane Simpson EF: ${ef.efBiDisk.toFixed(1)}% (EDV ${ef.edvBiDisk.toFixed(1)} mL | ESV ${ef.esvBiDisk.toFixed(1)} mL)`);
        if (ef.ef4Disk !== null) lines.push(`4C Simpson EF: ${ef.ef4Disk.toFixed(1)}% (EDV ${volStore.edv4.volDisk.toFixed(1)} mL | ESV ${volStore.esv4.volDisk.toFixed(1)} mL)`);
        if (ef.ef2Disk !== null) lines.push(`2C Simpson EF: ${ef.ef2Disk.toFixed(1)}% (EDV ${volStore.edv2.volDisk.toFixed(1)} mL | ESV ${volStore.esv2.volDisk.toFixed(1)} mL)`);
        lines.push('');
        ['4c', '3c', '2c'].forEach(vk => {
          const v = strainStore[vk];
          if (v.glsPeak !== null) { lines.push(`${v.title} Segments:`); v.segNames.forEach((nm, i) => lines.push(`  - ${nm}: ${v.segPeakStrains[i].toFixed(1)}%`)); }
        });
        try { await navigator.clipboard.writeText(lines.join('\n')); } catch (_) {}
        const btn = document.getElementById('copyStrainBtn');
        btn.textContent = '✓ Copied';
        setTimeout(() => { if (btn) btn.textContent = 'Copy Strain Summary'; }, 1500);
      };

      document.getElementById('closeBullseyeModal').onclick = () => modal.remove();
      document.getElementById('closeBullseyeBtn').onclick = () => modal.remove();
    }

    document.getElementById('btnOpenBullseye').onclick = (e) => { e.stopPropagation(); showStrainBullseyeModal(); };

    ['4c', '2c', '3c'].forEach(vk => {
      document.getElementById(`lblStrain${vk}`).onclick = async (e) => {
        e.stopPropagation();
        if ((mode === `strain_${vk}_ed` || mode === `strain_${vk}_es`) && pts.length > 2) {
          await finishActiveTrace();
          return;
        }
        if (mode !== 'off') disableMeasurements();
        const v = strainStore[vk];
        if (v.glsPeak !== null) {
          st(`<strong style="color:#ff375f;">${v.title} GLS: ${v.glsPeak.toFixed(1)}%</strong><br>` + v.segNames.map((nm, i) => `• ${nm}: <strong>${v.segPeakStrains[i].toFixed(1)}%</strong>`).join('<br>'));
        } else {
          st(`<strong>${v.title}</strong>: Click <strong>ED</strong>, tap 3 landmarks (Left Annulus → Right Annulus → Apex), repeat on <strong>ES</strong>, then click <strong>Track</strong>.`);
        }
      };
      document.getElementById(`btnStrain${vk}Ed`).onclick = (e) => {
        e.stopPropagation(); triggerViewerPause(); stopStrainLoop();
        mode = `strain_${vk}_ed`;
        drawnShapes.forEach(s => { if (s.tag === `strain${vk}_es`) s.visible = false; });
        setActiveButton(`btnStrain${vk}Ed`, `${strainStore[vk].title} ED: Click 1. Left Annulus → 2. Right Annulus → 3. Apex.`);
      };
      document.getElementById(`btnStrain${vk}Es`).onclick = (e) => {
        e.stopPropagation(); triggerViewerPause(); stopStrainLoop();
        mode = `strain_${vk}_es`;
        drawnShapes.forEach(s => { if (s.tag === `strain${vk}_ed`) s.visible = false; });
        setActiveButton(`btnStrain${vk}Es`, `${strainStore[vk].title} ES: Scroll to ES frame, then click 1. Left Annulus → 2. Right Annulus → 3. Apex.`);
      };
      document.getElementById(`btnStrain${vk}Track`).onclick = (e) => { e.stopPropagation(); runStrainTrackingForView(vk); };
      document.getElementById(`btnClearStrain${vk}`).onclick = (e) => { e.stopPropagation(); clearStrainView(vk); };
    });

    // =========================================================================
    // 5. VOLUMES, DOPPLER & REPORT ENGINE
    // =========================================================================
    function computePolygonAreaPx(points) {
      if (!points || points.length < 3) return 0;
      let a = 0;
      for (let i = 0; i < points.length; i++) { const j = (i + 1) % points.length; a += points[i].x * points[j].y - points[j].x * points[i].y; }
      return Math.abs(a) / 2;
    }

    function getChordDiameterPxAtStation(polyPts, pStart, pEnd, t) {
      if (!polyPts || polyPts.length < 3 || !pStart || !pEnd) return 0;
      const dx = pEnd.x - pStart.x, dy = pEnd.y - pStart.y, len = Math.hypot(dx, dy);
      if (len < 1e-6) return 0;
      const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const sx = pStart.x + dx * t, sy = pStart.y + dy * t;
      const coords = [];
      for (let i = 0; i < polyPts.length; i++) {
        const a = polyPts[i], b = polyPts[(i + 1) % polyPts.length];
        const da = (a.x - sx) * ux + (a.y - sy) * uy, db = (b.x - sx) * ux + (b.y - sy) * uy;
        if ((da <= 0 && db >= 0) || (db <= 0 && da >= 0)) {
          const denom = da - db, alpha = Math.abs(denom) > 1e-6 ? Math.min(1, Math.max(0, da / denom)) : 0;
          const sc = (a.x + (b.x - a.x) * alpha - sx) * nx + (a.y + (b.y - a.y) * alpha - sy) * ny;
          if (!coords.some(e => Math.abs(e - sc) < 1.5)) coords.push(sc);
        }
      }
      if (coords.length < 2) return 0;
      coords.sort((a, b) => a - b);
      return Math.abs(coords[coords.length - 1] - coords[0]);
    }

    function computeDisksVolumeCm3(polyPts, lenPts, pxToCm, numDisks = 20) {
      if (!polyPts || polyPts.length < 3 || !lenPts || lenPts.length < 2 || !pxToCm) return null;
      const lengthCm = Math.hypot(lenPts[1].x - lenPts[0].x, lenPts[1].y - lenPts[0].y) * pxToCm;
      if (lengthCm <= 0) return null;
      const hCm = lengthCm / numDisks, diamsCm = [];
      let sumSq = 0;
      for (let k = 0; k < numDisks; k++) {
        const dCm = getChordDiameterPxAtStation(polyPts, lenPts[0], lenPts[1], (k + 0.5) / numDisks) * pxToCm;
        diamsCm.push(dCm); sumSq += dCm * dCm;
      }
      return { volMl: (Math.PI / 4) * hCm * sumSq, lengthCm, diamsCm, hCm };
    }

    function computeBiplaneDisksVolumeCm3(d4, d2, numDisks = 20) {
      if (!d4 || !d2 || !d4.diamsCm || !d2.diamsCm) return null;
      const hCm = ((d4.lengthCm + d2.lengthCm) / 2) / numDisks;
      let sum = 0;
      for (let k = 0; k < numDisks; k++) sum += (d4.diamsCm[k] || 0) * (d2.diamsCm[k] || 0);
      return (Math.PI / 4) * hCm * sum;
    }

    function computeSingleAreaLengthCm3(tag, areaCm2, lengthCm) {
      if (areaCm2 === null || lengthCm === null || lengthCm <= 0) return null;
      return tag === 'atrial' ? (8 * areaCm2 * areaCm2) / (3 * Math.PI * lengthCm) : (0.85 * areaCm2 * areaCm2) / lengthCm;
    }

    function computeVtiHemodynamics(points, vScale = 1.0, tScale = 0.01, bYOverride = null) {
      if (!points || points.length < 3) return null;
      const minY = Math.min(...points.map(p => p.y)), maxY = Math.max(...points.map(p => p.y));
      const bY = (bYOverride != null && bYOverride >= minY - 15 && bYOverride <= maxY + 15) ? bYOverride : ((Math.abs(points[0].y - minY) < Math.abs(points[0].y - maxY)) ? minY : maxY);
      const vtiCm = computePolygonAreaPx(points) * vScale * tScale;
      let maxVel = 0, minX = Infinity, maxX = -Infinity;
      points.forEach(p => {
        const v = Math.abs(p.y - bY) * vScale;
        if (v > maxVel) maxVel = v;
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
      });
      const totalTimeSec = Math.abs(maxX - minX) * tScale;
      const vMean = totalTimeSec > 0 ? vtiCm / totalTimeSec : 0;
      return { vtiCm, vMax: maxVel, vMean, peakPg: 4 * Math.pow(maxVel / 100, 2), meanPg: 4 * Math.pow(vMean / 100, 2) };
    }

    function computeTwoLinePht(peakLinePts, slopeLinePts, vScale = 1.0, tScale = 0.01) {
      const vMax = Math.abs(peakLinePts[1].y - peakLinePts[0].y) * vScale;
      const peakPg = 4 * Math.pow(vMax / 100, 2);
      const dtSlopeMs = Math.abs(slopeLinePts[1].x - slopeLinePts[0].x) * tScale * 1000;
      const dvSlope = Math.max(Math.abs(slopeLinePts[1].y - slopeLinePts[0].y) * vScale, 0.25);
      const msPerCmSec = dtSlopeMs / dvSlope;
      const phtMs = msPerCmSec * Math.max(vMax * (1 - Math.SQRT1_2), 5);
      const dtMs = msPerCmSec * Math.max(vMax, 10);
      return { phtMs, dtMs, mva: phtMs > 0 ? (220 / phtMs).toFixed(2) : "N/A", vMax, peakPg };
    }

    function formatPhtReadout(m) {
      return `PHT: <strong>${m.phtMs.toFixed(0)} ms</strong> | DT: ${m.dtMs.toFixed(0)} ms | MVA: <strong>${m.mva} cm²</strong><br>Vmax: <strong>${m.vMax.toFixed(0)} cm/s</strong> | Peak PG: <strong>${m.peakPg.toFixed(0)} mmHg</strong>`;
    }

    function formatSimpsonCopyBlock(edv, esv, ef, prefix = '') {
      return `Simpson EF${prefix ? ` [${prefix}]` : ''}: EDV ${edv != null ? edv.toFixed(1) : '---'} mL | ESV ${esv != null ? esv.toFixed(1) : '---'} mL | <strong>EF ${ef != null ? ef.toFixed(1) : '---'}%</strong>`;
    }

    function computeEFMetrics() {
      const r = { ef4Disk: null, sv4Disk: null, ef4Al: null, sv4Al: null, ef2Disk: null, sv2Disk: null, ef2Al: null, sv2Al: null, edvBiDisk: null, esvBiDisk: null, svBiDisk: null, efBiDisk: null, edvBiAl: null, esvBiAl: null, svBiAl: null, efBiAl: null };
      if (volStore.edv4.volDisk > 0.5 && volStore.esv4.volDisk > 0.5) { r.sv4Disk = volStore.edv4.volDisk - volStore.esv4.volDisk; r.ef4Disk = (r.sv4Disk / volStore.edv4.volDisk) * 100; }
      if (volStore.edv4.volAreaLen > 0.5 && volStore.esv4.volAreaLen > 0.5) { r.sv4Al = volStore.edv4.volAreaLen - volStore.esv4.volAreaLen; r.ef4Al = (r.sv4Al / volStore.edv4.volAreaLen) * 100; }
      if (volStore.edv2.volDisk > 0.5 && volStore.esv2.volDisk > 0.5) { r.sv2Disk = volStore.edv2.volDisk - volStore.esv2.volDisk; r.ef2Disk = (r.sv2Disk / volStore.edv2.volDisk) * 100; }
      if (volStore.edv2.volAreaLen > 0.5 && volStore.esv2.volAreaLen > 0.5) { r.sv2Al = volStore.edv2.volAreaLen - volStore.esv2.volAreaLen; r.ef2Al = (r.sv2Al / volStore.edv2.volAreaLen) * 100; }
      if (r.ef4Disk !== null && r.ef2Disk !== null && volStore.edv4.disk && volStore.edv2.disk && volStore.esv4.disk && volStore.esv2.disk) {
        r.edvBiDisk = computeBiplaneDisksVolumeCm3(volStore.edv4.disk, volStore.edv2.disk, 20);
        r.esvBiDisk = computeBiplaneDisksVolumeCm3(volStore.esv4.disk, volStore.esv2.disk, 20);
        r.svBiDisk = r.edvBiDisk - r.esvBiDisk;
        r.efBiDisk = r.edvBiDisk > 0.5 ? (r.svBiDisk / r.edvBiDisk) * 100 : null;
      }
      if (r.ef4Al !== null && r.ef2Al !== null && volStore.edv4.length && volStore.edv2.length && volStore.esv4.length && volStore.esv2.length) {
        const mEd = (volStore.edv4.length + volStore.edv2.length) / 2, mEs = (volStore.esv4.length + volStore.esv2.length) / 2;
        r.edvBiAl = (0.85 * volStore.edv4.area * volStore.edv2.area) / mEd;
        r.esvBiAl = (0.85 * volStore.esv4.area * volStore.esv2.area) / mEs;
        r.svBiAl = r.edvBiAl - r.esvBiAl;
        r.efBiAl = r.edvBiAl > 0.5 ? (r.svBiAl / r.edvBiAl) * 100 : null;
      }
      return r;
    }

    function recordVolumeHistory(tag, entry) {
      if (!entry || entry.volDisk === null) return;
      const names = { edv4: 'EDV 4C', edv2: 'EDV 2C', esv4: 'ESV 4C', esv2: 'ESV 2C', atrial: 'Atrial Volume' };
      const rec = { tag, name: names[tag] || tag.toUpperCase(), volDisk: entry.volDisk, volAreaLen: entry.volAreaLen, area: entry.area, length: entry.length, color: entry.color || '#64d2ff' };
      const idx = volHistory.findIndex(i => i.tag === tag);
      if (idx >= 0) volHistory[idx] = rec; else volHistory.push(rec);
    }

    function showParameterInfo(tag) {
      const e = volStore[tag];
      const names = { edv4: 'EDV 4C', edv2: 'EDV 2C', esv4: 'ESV 4C', esv2: 'ESV 2C', atrial: 'Atrial Volume' };
      if (!e) return;
      if (e.volDisk !== null) {
        let info = `<strong style="color:${e.color};">${names[tag]}</strong>: 20-Disk <strong>${e.volDisk.toFixed(1)} mL</strong> | A-L <strong>${e.volAreaLen.toFixed(1)} mL</strong><br>Area ${e.area.toFixed(2)} cm² · Len ${e.length.toFixed(2)} cm`;
        const ef = computeEFMetrics();
        if ((tag === 'edv4' || tag === 'esv4') && ef.ef4Disk !== null) info += `<br>${formatSimpsonCopyBlock(volStore.edv4.volDisk, volStore.esv4.volDisk, ef.ef4Disk, '4C')}`;
        if ((tag === 'edv2' || tag === 'esv2') && ef.ef2Disk !== null) info += `<br>${formatSimpsonCopyBlock(volStore.edv2.volDisk, volStore.esv2.volDisk, ef.ef2Disk, '2C')}`;
        if (ef.efBiDisk !== null) info += `<br>${formatSimpsonCopyBlock(ef.edvBiDisk, ef.esvBiDisk, ef.efBiDisk, 'Biplane')}`;
        st(info);
      } else st(`<strong>${names[tag]}</strong>: Click Area and Len to compute volume.`);
    }

    function updateVolumeLabel(tag) {
      const map = { edv4: ['lblEdv4', 'EDV 4C'], edv2: ['lblEdv2', 'EDV 2C'], esv4: ['lblEsv4', 'ESV 4C'], esv2: ['lblEsv2', 'ESV 2C'], atrial: ['lblAtrial', 'Atrial Vol'] };
      const info = map[tag]; if (!info) return;
      const el = document.getElementById(info[0]); if (!el) return;
      const e = volStore[tag];
      if (e && e.volDisk !== null) el.innerHTML = `${info[1]} <strong style="color:${e.color};margin-left:3px;">${e.volDisk.toFixed(0)} mL</strong>`;
      else if (e && e.hasAreaShape) el.innerHTML = `${info[1]} <span style="color:#64d2ff;font-size:10px;">A✓</span>`;
      else if (e && e.hasLenShape) el.innerHTML = `${info[1]} <span style="color:#ff9f0a;font-size:10px;">L✓</span>`;
      else el.textContent = info[1];
    }

    function tryComputeVolume(tag, autoFinishWhenComplete = true) {
      const e = volStore[tag]; if (!e) return;
      const aShape = drawnShapes.find(s => s.tag === tag && s.subType === 'area');
      const lShape = drawnShapes.find(s => s.tag === tag && s.subType === 'length');
      e.hasAreaShape = Boolean(aShape); e.hasLenShape = Boolean(lShape); e.area = null; e.length = null;
      const sc = (lShape && lShape.cmPerPixel) || (aShape && aShape.cmPerPixel) || getActiveDistScale();
      e.color = (lShape && lShape.color) || (aShape && aShape.color) || e.color || '#64d2ff';
      const savedLoc = (lShape && lShape.loc) || (aShape && aShape.loc) || null;

      if (aShape && sc) e.area = computePolygonAreaPx(aShape.pts) * sc * sc;
      if (lShape && sc) e.length = Math.hypot(lShape.pts[1].x - lShape.pts[0].x, lShape.pts[1].y - lShape.pts[0].y) * sc;

      if (aShape && lShape && sc) {
        const disk = computeDisksVolumeCm3(aShape.pts, lShape.pts, sc, 20);
        const alVol = computeSingleAreaLengthCm3(tag, e.area, e.length);
        if (disk && alVol !== null) {
          e.disk = disk; e.volDisk = disk.volMl; e.volAreaLen = alVol; e.length = disk.lengthCm;
          recordVolumeHistory(tag, e); updateVolumeLabel(tag);
          const shortMap = { edv4: 'EDV4', edv2: 'EDV2', esv4: 'ESV4', esv2: 'ESV2', atrial: 'ATR' };
          const m = computeEFMetrics();
          let html = `<strong style="color:${e.color};">${tag.toUpperCase()}</strong>: 20-Disk <strong>${e.volDisk.toFixed(1)} mL</strong> | A-L ${e.volAreaLen.toFixed(1)} mL`;
          if (tag !== 'atrial') {
            if ((tag === 'edv4' || tag === 'esv4') && m.ef4Disk !== null) html += `<br>${formatSimpsonCopyBlock(volStore.edv4.volDisk, volStore.esv4.volDisk, m.ef4Disk, '4C')}`;
            if ((tag === 'edv2' || tag === 'esv2') && m.ef2Disk !== null) html += `<br>${formatSimpsonCopyBlock(volStore.edv2.volDisk, volStore.esv2.volDisk, m.ef2Disk, '2C')}`;
            if (m.efBiDisk !== null) html += `<br>${formatSimpsonCopyBlock(m.edvBiDisk, m.esvBiDisk, m.efBiDisk, 'Biplane')}`;
          }
          upsertMeasItem({
            id: `vol_${tag}`, kind: 'volume', tag, loc: savedLoc,
            label: `${shortMap[tag]} ${e.volDisk.toFixed(0)}mL`, color: e.color,
            summaryHtml: html, plainText: `${tag.toUpperCase()}: 20-Disk ${e.volDisk.toFixed(1)} mL | A-L ${e.volAreaLen.toFixed(1)} mL`
          });

          if (autoFinishWhenComplete && mode !== 'adjust' && mode !== 'off') {
            disableMeasurements(html + `<br><span style="color:#30d158;">✓ Saved & switched to Pan / Scroll.</span>`);
          } else {
            st(html);
          }
          return;
        }
      }
      e.disk = null; e.volDisk = null; e.volAreaLen = null; updateVolumeLabel(tag);
      if (e.area !== null) st(`${tag.toUpperCase()} Area: <strong>${e.area.toFixed(2)} cm²</strong>. Now click Len.`);
      else if (e.length !== null) st(`${tag.toUpperCase()} Length: <strong>${e.length.toFixed(2)} cm</strong>. Now click Area.`);
    }

    function buildPlainTextReport() {
      const lines = ['EchoMeasure Clinical Summary', '============================'];
      const stSum = computeGlobalStrainSummary();
      if (stSum.avgGls !== null) {
        lines.push(`Global Longitudinal Strain (GLS): ${stSum.avgGls.toFixed(1)}%`);
        ['4c', '3c', '2c'].forEach(vk => { const v = strainStore[vk]; if (v.glsPeak !== null) lines.push(`  ${v.title} GLS: ${v.glsPeak.toFixed(1)}% (${v.segNames.map((nm, i) => `${nm}: ${v.segPeakStrains[i].toFixed(1)}%`).join(', ')})`); });
        lines.push('');
      }
      const m = computeEFMetrics();
      if (m.efBiDisk !== null) lines.push(`Biplane Simpson EF: ${m.efBiDisk.toFixed(1)}% (EDV ${m.edvBiDisk.toFixed(1)} mL | ESV ${m.esvBiDisk.toFixed(1)} mL)`);
      if (m.ef4Disk !== null) lines.push(`4C Simpson EF: ${m.ef4Disk.toFixed(1)}% (EDV ${volStore.edv4.volDisk.toFixed(1)} mL | ESV ${volStore.esv4.volDisk.toFixed(1)} mL)`);
      if (m.ef2Disk !== null) lines.push(`2C Simpson EF: ${m.ef2Disk.toFixed(1)}% (EDV ${volStore.edv2.volDisk.toFixed(1)} mL | ESV ${volStore.esv2.volDisk.toFixed(1)} mL)`);
      if (volHistory.length) { lines.push(''); volHistory.forEach(h => lines.push(`${h.name}: 20-Disk ${h.volDisk.toFixed(1)} mL | A-L ${h.volAreaLen.toFixed(1)} mL`)); }
      const lineItems = measItems.filter(i => i.kind === 'line');
      if (lineItems.length) { lines.push(''); lineItems.forEach(li => lines.push(li.plainText)); }
      if (phtData) lines.push(`PHT: ${phtData.phtMs.toFixed(0)} ms | MVA: ${phtData.mva} cm2 | Vmax: ${phtData.vMax.toFixed(0)} cm/s`);
      if (vtiData) lines.push(`VTI: ${vtiData.vtiCm.toFixed(1)} cm | Vmax: ${vtiData.vMax.toFixed(0)} cm/s | Mean PG: ${vtiData.meanPg.toFixed(0)} mmHg`);
      if (vmaxData) lines.push(`Vmax: ${vmaxData.vmax.toFixed(0)} cm/s | Max PG: ${vmaxData.maxPg.toFixed(0)} mmHg`);
      return lines.join('\n');
    }

    document.getElementById('btnSummaryReport').onclick = (e) => {
      e.stopPropagation();
      const existing = document.getElementById('echoSummaryModal'); if (existing) existing.remove();
      const modal = document.createElement('div');
      modal.id = 'echoSummaryModal';
      modal.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:480px;max-width:92vw;max-height:85vh;background:rgba(22,24,29,0.94);backdrop-filter:blur(26px);border:1px solid rgba(255,255,255,0.16);border-radius:16px;padding:18px;color:#f5f5f7;z-index:2000000;box-shadow:0 24px 60px rgba(0,0,0,0.8);font-family:-apple-system,sans-serif;overflow-y:auto;user-select:text;';

      const stSum = computeGlobalStrainSummary(), m = computeEFMetrics();
      let sections = '';
      if (stSum.avgGls !== null) {
        const vLines = ['4c', '3c', '2c'].map(vk => strainStore[vk]).filter(v => v.glsPeak !== null).map(v => `${v.title}: <b>${v.glsPeak.toFixed(1)}%</b>`).join(' · ');
        sections += `<div style="margin-bottom:10px;padding:10px;background:rgba(255,255,255,0.05);border-radius:10px;"><strong style="color:#ff375f;">LV Longitudinal Strain</strong><br>Global Longitudinal Strain: <b>${stSum.avgGls.toFixed(1)}%</b><br>${vLines}</div>`;
      }
      const efBlocks = [];
      if (m.efBiDisk !== null) efBlocks.push(formatSimpsonCopyBlock(m.edvBiDisk, m.esvBiDisk, m.efBiDisk, 'Biplane'));
      if (m.ef4Disk !== null) efBlocks.push(formatSimpsonCopyBlock(volStore.edv4.volDisk, volStore.esv4.volDisk, m.ef4Disk, '4C'));
      if (m.ef2Disk !== null) efBlocks.push(formatSimpsonCopyBlock(volStore.edv2.volDisk, volStore.esv2.volDisk, m.ef2Disk, '2C'));
      if (efBlocks.length) sections += `<div style="margin-bottom:10px;padding:10px;background:rgba(255,255,255,0.05);border-radius:10px;"><strong style="color:#30d158;">Simpson EF</strong><br>${efBlocks.join('<br>')}</div>`;

      const lineItems = measItems.filter(i => i.kind === 'line');
      if (lineItems.length) sections += `<div style="margin-bottom:10px;padding:10px;background:rgba(255,255,255,0.05);border-radius:10px;"><strong style="color:#64d2ff;">Lines</strong><br>${lineItems.map(li => `• ${li.plainText}`).join('<br>')}</div>`;
      if (phtData || vtiData || vmaxData) {
        const d = [];
        if (phtData) d.push(`PHT ${phtData.phtMs.toFixed(0)} ms · MVA ${phtData.mva} cm²`);
        if (vtiData) d.push(`VTI ${vtiData.vtiCm.toFixed(1)} cm · Peak/Mean PG ${vtiData.peakPg.toFixed(0)}/${vtiData.meanPg.toFixed(0)} mmHg`);
        if (vmaxData) d.push(`Vmax ${vmaxData.vmax.toFixed(0)} cm/s · Max PG ${vmaxData.maxPg.toFixed(0)} mmHg`);
        sections += `<div style="margin-bottom:10px;padding:10px;background:rgba(255,255,255,0.05);border-radius:10px;"><strong style="color:#bf5af2;">Doppler</strong><br>${d.join('<br>')}</div>`;
      }
      if (!sections) sections = '<div style="color:#8e8e93;padding:12px 0;">No measurements recorded yet.</div>';

      modal.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:10px;margin-bottom:12px;">
          <strong style="font-size:15px;">Clinical Summary Report</strong>
          <button id="closeModal" style="background:rgba(255,69,58,0.2);border:1px solid rgba(255,69,58,0.4);color:#ff6961;padding:3px 10px;border-radius:99px;cursor:pointer;font-size:11px;">✕</button>
        </div>
        <div style="font-size:12px;line-height:1.6;">${sections}</div>
        <div style="display:flex;gap:8px;margin-top:12px;">
          <button id="copyReportBtn" style="flex:1;background:#0a84ff;border:none;color:#fff;padding:9px;border-radius:10px;cursor:pointer;font-size:12px;font-weight:600;">Copy Report</button>
          <button id="closeModalBtn" style="flex:1;background:rgba(255,255,255,0.1);border:none;color:#fff;padding:9px;border-radius:10px;cursor:pointer;font-size:12px;">Done</button>
        </div>
      `;
      document.body.appendChild(modal);
      document.getElementById('copyReportBtn').onclick = async () => {
        try { await navigator.clipboard.writeText(buildPlainTextReport()); } catch (_) {}
        const b = document.getElementById('copyReportBtn'); b.textContent = '✓ Copied';
        setTimeout(() => { if (b) b.textContent = 'Copy Report'; }, 1500);
      };
      document.getElementById('closeModal').onclick = () => modal.remove();
      document.getElementById('closeModalBtn').onclick = () => modal.remove();
    };

    // =========================================================================
    // 6. TOOL STATE & INTERACTION HANDLERS
    // =========================================================================
    const toolButtons = hudPanel.querySelectorAll('.tool-btn');
    async function setActiveButton(activeId, text) {
      toolButtons.forEach(b => b.classList.remove('active', 'active-pan', 'active-move'));
      const activeBtn = hudPanel.querySelector('#' + activeId);
      if (activeBtn) {
        if (activeId === 'btnOff') activeBtn.classList.add('active-pan');
        else if (activeId === 'btnAdjustDots') activeBtn.classList.add('active-move');
        else activeBtn.classList.add('active');
      }

      adjustFocusBar.style.display = (activeId === 'btnAdjustDots') ? 'block' : 'none';

      if (activeId === 'btnOff') {
        canvas.style.pointerEvents = 'none';
        drawnShapes.forEach(s => s.visible = false);
        redrawCanvas();
      } else if (activeId === 'btnAdjustDots') {
        canvas.style.pointerEvents = 'auto'; canvas.style.cursor = 'grab';
        if (!activeFocusTag || !drawnShapes.some(s => s.tag === activeFocusTag)) {
          const first = focusableTags.find(f => drawnShapes.some(s => s.tag === f.tag));
          activeFocusTag = first ? first.tag : 'edv4';
        }
        await jumpToTagLocation(activeFocusTag);
        renderFocusSelector();
        applyFocusVisibility();
      } else {
        canvas.style.pointerEvents = 'auto'; canvas.style.cursor = 'crosshair';
        const tagMap = {
          btnStrain4cEd: 'strain4c_ed', btnStrain4cEs: 'strain4c_es', btnStrain2cEd: 'strain2c_ed', btnStrain2cEs: 'strain2c_es',
          btnStrain3cEd: 'strain3c_ed', btnStrain3cEs: 'strain3c_es', btnEdv4Area: 'edv4', btnEdv4Len: 'edv4',
          btnEdv2Area: 'edv2', btnEdv2Len: 'edv2', btnEsv4Area: 'esv4', btnEsv4Len: 'esv4', btnEsv2Area: 'esv2', btnEsv2Len: 'esv2',
          btnAtrialArea: 'atrial', btnAtrialLen: 'atrial', btnPht: 'pht', btnVti: 'vti', btnVmax: 'vmax', btnLine: 'line'
        };
        const curTag = tagMap[activeId];
        if (curTag) activeFocusTag = curTag;
        drawnShapes.forEach(s => {
          if (s.tag === 'calib' || s.tag === 'vcalib' || s.tag === 'tcalib') s.visible = true;
          else s.visible = Boolean(curTag && s.tag === curTag);
        });
        redrawCanvas();
      }
      pts = []; updateFinishTraceVisibility();
      if (text) st(text);
    }

    function clearParameter(tag) {
      drawnShapes = drawnShapes.filter(s => s.tag !== tag);
      volHistory = volHistory.filter(i => i.tag !== tag);
      measItems = measItems.filter(i => i.tag !== tag);
      if (selectedItemId && !measItems.some(m => m.id === selectedItemId)) selectedItemId = measItems.length ? measItems[measItems.length - 1].id : null;
      if (volStore[tag]) { volStore[tag] = createEmptyVolEntry(); updateVolumeLabel(tag); }
      if (tag === 'pht') phtData = null;
      if (tag === 'vti') { vtiData = null; document.getElementById('btnVti').innerText = 'Doppler VTI Trace'; }
      if (tag === 'vmax') vmaxData = null;
      if (mode === 'adjust') renderFocusSelector();
      renderMeasItemsBar(); redrawCanvas(); st(`Cleared ${tag.toUpperCase()}.`);
    }

    ['edv4', 'esv4', 'edv2', 'esv2', 'atrial'].forEach(t => {
      const cap = t.charAt(0).toUpperCase() + t.slice(1);
      document.getElementById(`lbl${cap}`).onclick = async (e) => {
        e.stopPropagation();
        if (mode === `${t}_area` && pts.length > 2) {
          await finishActiveTrace();
          if (mode !== 'off') disableMeasurements(`✓ Finished & saved ${t.toUpperCase()}.`);
          return;
        }
        if (mode === `${t}_area` || mode === `${t}_length`) {
          disableMeasurements(`✓ Closed ${t.toUpperCase()} & switched to Pan / Scroll.`);
          showParameterInfo(t);
          return;
        }
        showParameterInfo(t);
      };
      document.getElementById(`btnClear${cap}`).onclick = (e) => { e.stopPropagation(); clearParameter(t); };
      document.getElementById(`btn${cap}Area`).onclick = async (e) => {
        e.stopPropagation(); triggerViewerPause(); stopStrainLoop(); await syncLiveCalibrationForCurrentFrame(false);
        mode = `${t}_area`; setActiveButton(`btn${cap}Area`, `${t.toUpperCase()} Area: Click border, then click "${t.toUpperCase()}", double-click, or scroll wheel to finish.`);
      };
      document.getElementById(`btn${cap}Len`).onclick = async (e) => {
        e.stopPropagation(); triggerViewerPause(); stopStrainLoop(); await syncLiveCalibrationForCurrentFrame(false);
        mode = `${t}_length`; setActiveButton(`btn${cap}Len`, `${t.toUpperCase()} Length: Click 2 points (annulus to apex).`);
      };
    });

    document.getElementById('btnClearLine').onclick = (e) => { e.stopPropagation(); clearParameter('line'); };
    document.getElementById('btnClearPht').onclick = (e) => { e.stopPropagation(); clearParameter('pht'); };
    document.getElementById('btnClearVti').onclick = (e) => { e.stopPropagation(); clearParameter('vti'); };
    document.getElementById('btnClearVmax').onclick = (e) => { e.stopPropagation(); clearParameter('vmax'); };
    document.getElementById('btnClearCalib').onclick = (e) => { e.stopPropagation(); calibs.dist = []; activeCalibIds.dist = null; drawnShapes = drawnShapes.filter(s => s.subType !== 'calibration'); renderCalibChips(); redrawCanvas(); st("Distance overrides cleared."); };
    document.getElementById('btnClearVcalib').onclick = (e) => { e.stopPropagation(); calibs.vel = []; activeCalibIds.vel = null; drawnShapes = drawnShapes.filter(s => s.subType !== 'vti_calib'); renderCalibChips(); redrawCanvas(); st("Velocity overrides cleared."); };
    document.getElementById('btnClearTcalib').onclick = (e) => { e.stopPropagation(); calibs.time = []; activeCalibIds.time = null; drawnShapes = drawnShapes.filter(s => s.subType !== 'time_calib'); renderCalibChips(); redrawCanvas(); st("Time overrides cleared."); };

    document.getElementById('btnOff').onclick = (e) => { e.stopPropagation(); disableMeasurements(); };
    document.getElementById('btnAdjustDots').onclick = (e) => { e.stopPropagation(); triggerViewerPause(); stopStrainLoop(); mode = 'adjust'; setActiveButton('btnAdjustDots', "Move Mode: Select a parameter to jump to its exact image & frame."); };
    document.getElementById('btnCalib').onclick = (e) => { e.stopPropagation(); triggerViewerPause(); stopStrainLoop(); mode = 'calibration'; setActiveButton('btnCalib', "Distance Override: Click 2 ends of scale bar (default 3.0 cm)."); };
    document.getElementById('btnVtiCalib').onclick = (e) => { e.stopPropagation(); triggerViewerPause(); stopStrainLoop(); mode = 'vti_calibration'; setActiveButton('btnVtiCalib', "Velocity Override: Click Baseline, then velocity tick."); };
    document.getElementById('btnTimeCalib').onclick = (e) => { e.stopPropagation(); triggerViewerPause(); stopStrainLoop(); mode = 'time_calibration'; setActiveButton('btnTimeCalib', "Time Override: Click 2 points across known time span."); };

    document.getElementById('btnLine').onclick = async (e) => {
      e.stopPropagation();
      if (mode === 'line') { disableMeasurements("✓ Closed Line Distance & switched to Pan / Scroll."); return; }
      triggerViewerPause(); stopStrainLoop(); await syncLiveCalibrationForCurrentFrame(false);
      mode = 'line'; setActiveButton('btnLine', "Line Distance: Click 2 points (or click Line Distance again / scroll to finish).");
    };
    document.getElementById('btnVmax').onclick = async (e) => {
      e.stopPropagation();
      if (mode === 'vmax') { disableMeasurements("✓ Closed Vmax & switched to Pan / Scroll."); return; }
      triggerViewerPause(); stopStrainLoop(); await syncLiveCalibrationForCurrentFrame(false);
      mode = 'vmax'; setActiveButton('btnVmax', "Vmax: Click Baseline → Peak.");
    };
    document.getElementById('btnPht').onclick = async (e) => {
      e.stopPropagation();
      if (mode === 'pht' || mode === 'pht_peak' || mode === 'pht_slope') { disableMeasurements("✓ Closed PHT & switched to Pan / Scroll."); return; }
      triggerViewerPause(); stopStrainLoop(); await syncLiveCalibrationForCurrentFrame(false);
      drawnShapes = drawnShapes.filter(s => s.tag !== 'pht'); measItems = measItems.filter(m => m.kind !== 'pht'); phtData = null;
      mode = 'pht_peak'; renderMeasItemsBar(); setActiveButton('btnPht', "PHT 1/2: Click Vmax peak → X-axis baseline.");
    };
    document.getElementById('btnVti').onclick = async (e) => {
      e.stopPropagation();
      if (mode === 'vti') {
        if (pts.length > 2) await finishActiveTrace();
        disableMeasurements("✓ Finished VTI & switched to Pan / Scroll.");
        return;
      }
      triggerViewerPause(); stopStrainLoop(); await syncLiveCalibrationForCurrentFrame(false);
      mode = 'vti'; setActiveButton('btnVti', "Doppler VTI: Trace envelope, then click Doppler VTI Trace, double-click, or scroll to finish.");
    };

    function resetMeasurementsOnly() {
      stopStrainLoop();
      drawnShapes = drawnShapes.filter(s => s.tag === 'calib' || s.tag === 'vcalib' || s.tag === 'tcalib');
      pts = []; updateFinishTraceVisibility(); volHistory = []; measItems = []; selectedItemId = null;
      volStore = { edv4: createEmptyVolEntry(), edv2: createEmptyVolEntry(), esv4: createEmptyVolEntry(), esv2: createEmptyVolEntry(), atrial: createEmptyVolEntry() };
      ['edv4', 'edv2', 'esv4', 'esv2', 'atrial'].forEach(updateVolumeLabel);
      ['4c', '2c', '3c'].forEach(vk => { const th = strainStore[vk].thickMm; strainStore[vk] = createEmptyStrainView(vk, strainStore[vk].title, strainStore[vk].segNames); strainStore[vk].thickMm = th; updateStrainLabels(vk); });
      phtData = null; vtiData = null; vmaxData = null;
      document.getElementById('btnVti').innerText = 'Doppler VTI Trace';
      if (mode === 'adjust') renderFocusSelector();
      renderMeasItemsBar(); redrawCanvas();
    }

    document.getElementById('btnClearMeas').onclick = (e) => { e.stopPropagation(); resetMeasurementsOnly(); st("Cleared measurements & strain."); };
    document.getElementById('btnClear').onclick = (e) => {
      e.stopPropagation(); resetMeasurementsOnly();
      drawnShapes = []; calibs = { dist: [], vel: [], time: [] }; activeCalibIds = { dist: null, vel: null, time: null };
      renderCalibChips(); redrawCanvas(); syncLiveCalibrationForCurrentFrame(false); st("Cleared all overlays.");
    };

    document.getElementById('btnUndo').onclick = (e) => {
      e.stopPropagation();
      if (pts.length > 0) { pts.pop(); updateFinishTraceVisibility(); redrawCanvas(); st("Undid last point."); return; }
      if (drawnShapes.length > 0) {
        const rem = drawnShapes.pop();
        if (rem?.itemId) { measItems = measItems.filter(m => m.id !== rem.itemId); if (selectedItemId === rem.itemId) selectedItemId = measItems.length ? measItems[measItems.length - 1].id : null; }
        if (rem && volStore[rem.tag]) { volHistory = volHistory.filter(i => i.tag !== rem.tag); measItems = measItems.filter(m => m.tag !== rem.tag); tryComputeVolume(rem.tag, false); }
        if (rem?.tag === 'pht') { drawnShapes = drawnShapes.filter(s => s.tag !== 'pht'); measItems = measItems.filter(m => m.kind !== 'pht'); phtData = null; }
        if (mode === 'adjust') renderFocusSelector();
        renderMeasItemsBar(); redrawCanvas(); st("Removed last measurement.");
      }
    };

    document.getElementById('closeHud').onclick = (e) => {
      e.stopPropagation(); stopStrainLoop(); clearTimeout(autoPlayCheckTimer); clearTimeout(silentSyncTimer);
      document.removeEventListener('keydown', onViewerKeyNav, true);
      document.removeEventListener('click', onViewerThumbClick, true);
      document.removeEventListener('cornerstoneimagerendered', onCornerstoneImageRendered, true);
      container.remove();
    };

    function st(txt) { document.getElementById('hudOutput').innerHTML = txt; }

    function getClientCoords(e) {
      if (e.touches && e.touches.length) return { clientX: e.touches[0].clientX, clientY: e.touches[0].clientY };
      if (e.changedTouches && e.changedTouches.length) return { clientX: e.changedTouches[0].clientX, clientY: e.changedTouches[0].clientY };
      return { clientX: e.clientX, clientY: e.clientY };
    }

    function getCanvasCoords(e) {
      const { clientX, clientY } = getClientCoords(e), r = canvas.getBoundingClientRect();
      return { x: (clientX - r.left) * (canvas.width / r.width), y: (clientY - r.top) * (canvas.height / r.height) };
    }

    function redrawCanvas() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawnShapes.forEach(shape => {
        if (shape.visible === false) return;
        if (shape.type === 'strain_band') {
          const thickMm = parseFloat(strainThickSelect.value) || shape.thickMm || 3.0;
          const sc = shape.cmPerPixel || getActiveDistScale();
          const thickPx = sc ? ((thickMm / 10) / sc) : 10;
          const prog = shape.progress != null ? shape.progress : (shape.phase === 'es' ? 1.0 : 0.0);
          drawTomTecStrainBandOnCtx(ctx, shape.pts, thickPx, prog, shape.segStrains || null, mode === 'adjust' && shape.tag === activeFocusTag, shape.subType === 'strain_tracked' ? null : shape.color, shape.subType === 'strain_tracked' ? null : shape.fillColor);
          return;
        }

        const sel = shape.itemId && shape.itemId === selectedItemId;
        ctx.beginPath();
        if (shape.pts.length) { ctx.moveTo(shape.pts[0].x, shape.pts[0].y); shape.pts.forEach(p => ctx.lineTo(p.x, p.y)); }
        if (shape.fillColor) { ctx.closePath(); ctx.fillStyle = shape.fillColor; ctx.fill(); }
        ctx.strokeStyle = shape.color || '#64d2ff'; ctx.lineWidth = sel ? 3.2 : 2; ctx.stroke();
        shape.pts.forEach(p => {
          ctx.fillStyle = sel ? '#ffffff' : '#ffd60a'; ctx.beginPath(); ctx.arc(p.x, p.y, sel ? 4.2 : 3.2, 0, Math.PI * 2); ctx.fill();
        });
      });

      if (pts.length > 0) {
        if (isOpenStrainMode(mode)) {
          if (pts.length >= 2) {
            const preview = buildAnatomicalEndoCurve(pts);
            const sc = getActiveDistScale(), thickMm = parseFloat(strainThickSelect.value) || 3.0;
            const thickPx = sc ? ((thickMm / 10) / sc) : 10;
            const col = mode.endsWith('_ed') ? '#64d2ff' : '#30d158';
            const fill = mode.endsWith('_ed') ? 'rgba(100,210,255,0.20)' : 'rgba(48,209,88,0.20)';
            drawTomTecStrainBandOnCtx(ctx, preview, thickPx, mode.endsWith('_es') ? 1.0 : 0.0, null, false, col, fill);
          }
          pts.forEach((p, idx) => {
            ctx.fillStyle = (idx === pts.length - 1) ? '#30d158' : '#ffd60a';
            ctx.beginPath(); ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2); ctx.fill();
          });
          return;
        }
        ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); pts.forEach(p => ctx.lineTo(p.x, p.y));
        if (pts.length >= 2 && (mode.endsWith('_area') || mode === 'vti')) { ctx.closePath(); ctx.fillStyle = 'rgba(100,210,255,0.22)'; ctx.fill(); }
        ctx.strokeStyle = '#64d2ff'; ctx.lineWidth = 2; ctx.stroke();
        pts.forEach((p, i) => { ctx.fillStyle = i === pts.length - 1 ? '#30d158' : '#ffd60a'; ctx.beginPath(); ctx.arc(p.x, p.y, 3.8, 0, Math.PI * 2); ctx.fill(); });
      }
    }

    function recalculateShape(shape) {
      if (shape.type === 'strain_band' && shape.viewKey && shape.phase) {
        const v = strainStore[shape.viewKey];
        if (v) {
          if (shape.phase === 'ed') v.edPtsScreen = shape.pts;
          else v.esPtsScreen = shape.pts;
          syncStrainViewToSimpsonEF(shape.viewKey);
          liveRecomputeStrainFromCurves(shape.viewKey);
        }
        return;
      }
      if (shape.subType === 'area' || shape.subType === 'length') tryComputeVolume(shape.tag, false);
      else if (shape.subType === 'line') {
        const px = Math.hypot(shape.pts[1].x - shape.pts[0].x, shape.pts[1].y - shape.pts[0].y);
        const txt = shape.cmPerPixel ? `${(px * shape.cmPerPixel).toFixed(2)} cm` : `${px.toFixed(0)} px`;
        const html = `<strong style="color:${shape.color};">${shape.label || 'Line'}: ${txt}</strong>`;
        upsertMeasItem({ id: shape.itemId, kind: 'line', tag: 'line', loc: shape.loc, label: `${shape.label} ${txt}`, color: shape.color, summaryHtml: html, plainText: `${shape.label}: ${txt}` });
        st(html);
      } else if (shape.subType === 'vmax') {
        const vmax = Math.abs(shape.pts[0].y - shape.pts[1].y) * (shape.velocityPerPixelY ?? 1.0), maxPg = 4 * Math.pow(vmax / 100, 2);
        vmaxData = { vmax, maxPg };
        const html = `Vmax: <strong>${vmax.toFixed(0)} cm/s</strong> | Max PG: <strong>${maxPg.toFixed(0)} mmHg</strong>`;
        upsertMeasItem({ id: shape.itemId || 'vmax_main', kind: 'vmax', tag: 'vmax', loc: shape.loc, label: `Vmax ${vmax.toFixed(0)}`, color: shape.color, summaryHtml: html, plainText: `Vmax ${vmax.toFixed(0)} cm/s | Max PG ${maxPg.toFixed(0)} mmHg` });
        st(html);
      } else if (shape.subType === 'pht_peak' || shape.subType === 'pht_slope') {
        const pk = drawnShapes.find(s => s.tag === 'pht' && s.subType === 'pht_peak'), sl = drawnShapes.find(s => s.tag === 'pht' && s.subType === 'pht_slope');
        if (pk && sl) {
          const m = computeTwoLinePht(pk.pts, sl.pts, sl.velocityPerPixelY, sl.timePerPixelX); phtData = m;
          const html = formatPhtReadout(m);
          upsertMeasItem({ id: 'pht_main', kind: 'pht', tag: 'pht', loc: shape.loc, label: `PHT ${m.phtMs.toFixed(0)}ms`, color: shape.color, summaryHtml: html, plainText: `PHT ${m.phtMs.toFixed(0)} ms | MVA ${m.mva} cm2` });
          st(html);
        }
      } else if (shape.subType === 'vti') {
        const h = computeVtiHemodynamics(shape.pts, shape.velocityPerPixelY, shape.timePerPixelX, shape.baselineY); vtiData = h;
        document.getElementById('btnVti').innerText = `VTI: ${h.vtiCm.toFixed(1)} cm`;
        const html = `VTI: <strong>${h.vtiCm.toFixed(1)} cm</strong> | Vmax ${h.vMax.toFixed(0)} cm/s<br>Peak/Mean PG: ${h.peakPg.toFixed(0)} / ${h.meanPg.toFixed(0)} mmHg`;
        upsertMeasItem({ id: shape.itemId || 'vti_main', kind: 'vti', tag: 'vti', loc: shape.loc, label: `VTI ${h.vtiCm.toFixed(1)}cm`, color: shape.color, summaryHtml: html, plainText: `VTI ${h.vtiCm.toFixed(1)} cm | Peak PG ${h.peakPg.toFixed(0)} mmHg` });
        st(html);
      }
    }

    async function finishActiveTrace() {
      await syncLiveCalibrationForCurrentFrame(false);
      const ctxObj = getActiveCornerstoneContext();
      const loc = extractSeriesIdentity(ctxObj);
      const frameIndex = loc.frameIndex;

      if (isOpenStrainMode(mode) && pts.length > 2) {
        const [, vk, phase] = mode.match(/^strain_(4c|2c|3c)_(ed|es)$/);
        const v = strainStore[vk];
        const scale = getActiveDistScale(), thickMm = parseFloat(strainThickSelect.value) || 3.0;
        v.thickMm = thickMm;

        const smoothCurve = buildAnatomicalEndoCurve(pts);
        const shapeTag = `strain${vk}_${phase}`;
        drawnShapes = drawnShapes.filter(s => s.tag !== shapeTag);
        drawnShapes.push({
          type: 'strain_band', subType: `strain_${phase}`, tag: shapeTag, viewKey: vk, phase, frameIndex, loc,
          thickMm, cmPerPixel: scale, visible: true, pts: smoothCurve,
          color: phase === 'ed' ? '#64d2ff' : '#30d158',
          fillColor: phase === 'ed' ? 'rgba(100,210,255,0.20)' : 'rgba(48,209,88,0.20)'
        });

        if (phase === 'ed') { v.edFrame = frameIndex; v.edLoc = loc; v.edPtsScreen = smoothCurve; v.edScaleCmPerPx = scale; }
        else { v.esFrame = frameIndex; v.esLoc = loc; v.esPtsScreen = smoothCurve; v.esScaleCmPerPx = scale; }

        pts = []; updateFinishTraceVisibility(); updateStrainLabels(vk); syncStrainViewToSimpsonEF(vk); redrawCanvas();

        if (phase === 'ed' && !v.esPtsScreen) {
          disableMeasurements();
          drawnShapes.forEach(s => { if (s.tag === shapeTag) s.visible = false; });
          redrawCanvas();
          st(`<strong>${v.title} ED</strong> locked (Frame ${frameIndex + 1}). Scroll to <strong>ES</strong> frame and click <strong>ES</strong>.`);
        } else if (v.edPtsScreen && v.esPtsScreen) {
          st(`<strong>${v.title} ED & ES</strong> ready. Click <strong>Track</strong> (or <strong>Move Dots</strong> to fine-tune).`);
        }
        return;
      }

      if (mode.endsWith('_area') && pts.length > 2) {
        const tag = mode.replace('_area', ''), md = getActiveCalib('dist'), sc = md ? md.valuePerPx : getActiveDistScale(), col = md ? md.color : '#64d2ff';
        drawnShapes = drawnShapes.filter(s => !(s.tag === tag && s.subType === 'area'));
        drawnShapes.push({ type: tag === 'atrial' ? 'atrial_trace' : 'simpson', subType: 'area', tag, itemId: `vol_${tag}`, frameIndex, loc, cmPerPixel: sc, visible: true, pts: [...pts], color: col, fillColor: 'rgba(100,210,255,0.2)' });
        pts = []; updateFinishTraceVisibility(); redrawCanvas(); tryComputeVolume(tag, true);
      } else if (mode === 'vti' && pts.length > 2) {
        const vc = getActiveVelCalib(), tc = getActiveTimeCalib();
        const vScale = vc ? vc.valuePerPx : 1.0, tScale = tc ? tc.valuePerPx : 0.01, bY = vc ? vc.baselineY : null, col = vc ? vc.color : '#bf5af2';
        const itemId = 'vti_' + Date.now();
        const shape = { type: 'vti_trace', subType: 'vti', tag: 'vti', itemId, frameIndex, loc, velocityPerPixelY: vScale, timePerPixelX: tScale, baselineY: bY, visible: true, pts: [...pts], color: col, fillColor: 'rgba(191,90,242,0.2)' };
        drawnShapes.push(shape); pts = []; updateFinishTraceVisibility(); redrawCanvas(); recalculateShape(shape);
      }
    }

    finishTraceBtn.onclick = (e) => { e.stopPropagation(); finishActiveTrace(); };

    canvas.oncontextmenu = (e) => {
      e.preventDefault();
      const c = getCanvasCoords(e); let del = null;
      drawnShapes = drawnShapes.filter(s => { if (s.visible === false || del) return true; if (s.pts.some(p => Math.hypot(p.x - c.x, p.y - c.y) < 15)) { del = s; return false; } return true; });
      if (del) {
        if (del.itemId) removeMeasItemById(del.itemId);
        else { redrawCanvas(); st(`Deleted ${del.tag}.`); }
      }
    };

    async function handleCanvasPointerDown(e, isTouch = false) {
      const { clientX, clientY } = getClientCoords(e), pr = hudPanel.getBoundingClientRect();
      if (clientX >= pr.left && clientX <= pr.right && clientY >= pr.top && clientY <= pr.bottom) return;

      const coords = getCanvasCoords(e);
      if (mode === 'adjust') {
        const hitRad = isTouch ? 24 : 15; let found = null, minD = Infinity;
        drawnShapes.forEach((shape, sIdx) => {
          if (shape.visible === false) return;
          const step = shape.type === 'strain_band' ? 3 : 1;
          for (let pIdx = 0; pIdx < shape.pts.length; pIdx += step) {
            const d = Math.hypot(shape.pts[pIdx].x - coords.x, shape.pts[pIdx].y - coords.y);
            if (d < hitRad && d < minD) { minD = d; found = { shapeIndex: sIdx, pointIndex: pIdx }; }
          }
        });
        if (found) { draggedPointInfo = found; canvas.style.cursor = 'grabbing'; }
        return;
      }

      if (mode === 'off') return;
      if (pts.length === 0) await syncLiveCalibrationForCurrentFrame(false);
      pts.push(coords); updateFinishTraceVisibility(); redrawCanvas();

      const curLoc = extractSeriesIdentity(getActiveCornerstoneContext());

      if (isOpenStrainMode(mode)) {
        if (pts.length === 1) st("Click 2/3: Right Mitral Annulus");
        else if (pts.length === 2) st("Click 3/3: LV Apex (auto-completes contour)");
        else if (pts.length === 3) {
          await finishActiveTrace();
        }
        return;
      }

      if (mode === 'calibration' && pts.length === 2) {
        const px = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const val = parseFloat(prompt("Physical distance (cm):", "3.0"));
        if (val > 0 && px > 0) {
          const col = nextColor(), id = 'dcalib_' + Date.now(), label = `D${calibs.dist.length + 1} (${val.toFixed(1)}cm)`;
          calibs.dist.push({ id, label, valuePerPx: val / px, color: col }); activeCalibIds.dist = id;
          drawnShapes.push({ type: 'line', subType: 'calibration', tag: 'calib', calibId: id, loc: curLoc, visible: true, pts: [...pts], color: col });
          renderCalibChips(); st(`Added override <strong>${label}</strong>.`);
        }
        pts = []; redrawCanvas();
      } else if (mode === 'vti_calibration' && pts.length === 2) {
        const px = Math.abs(pts[1].y - pts[0].y), val = parseFloat(prompt("Velocity (cm/s):", "200"));
        if (val > 0 && px > 0) {
          const col = nextColor(), id = 'vcalib_' + Date.now(), label = `V${calibs.vel.length + 1} (${val.toFixed(0)}cm/s)`;
          calibs.vel.push({ id, label, valuePerPx: val / px, baselineY: pts[0].y, color: col }); activeCalibIds.vel = id;
          drawnShapes.push({ type: 'line', subType: 'vti_calib', tag: 'vcalib', calibId: id, loc: curLoc, visible: true, pts: [...pts], color: col });
          renderCalibChips(); st(`Added override <strong>${label}</strong>.`);
        }
        pts = []; redrawCanvas();
      } else if (mode === 'time_calibration' && pts.length === 2) {
        const px = Math.abs(pts[1].x - pts[0].x), val = parseFloat(prompt("Time span (sec):", "1.0"));
        if (val > 0 && px > 0) {
          const col = nextColor(), id = 'tcalib_' + Date.now(), label = `T${calibs.time.length + 1} (${val.toFixed(2)}s)`;
          calibs.time.push({ id, label, valuePerPx: val / px, color: col }); activeCalibIds.time = id;
          drawnShapes.push({ type: 'line', subType: 'time_calib', tag: 'tcalib', calibId: id, loc: curLoc, visible: true, pts: [...pts], color: col });
          renderCalibChips(); st(`Added override <strong>${label}</strong>.`);
        }
        pts = []; redrawCanvas();
      } else if (mode === 'line' && pts.length === 2) {
        const md = getActiveCalib('dist'), sc = md ? md.valuePerPx : getActiveDistScale(), col = md ? md.color : nextColor();
        const cnt = measItems.filter(m => m.kind === 'line').length + 1;
        const shape = { type: 'line', subType: 'line', tag: 'line', itemId: 'line_' + Date.now(), frameIndex: curLoc.frameIndex, loc: curLoc, label: `L${cnt}`, cmPerPixel: sc, visible: true, pts: [...pts], color: col };
        drawnShapes.push(shape); pts = []; redrawCanvas(); recalculateShape(shape);
      } else if (mode === 'vmax' && pts.length === 2) {
        const vc = getActiveVelCalib();
        const shape = { type: 'line', subType: 'vmax', tag: 'vmax', itemId: 'vmax_' + Date.now(), frameIndex: curLoc.frameIndex, loc: curLoc, velocityPerPixelY: vc ? vc.valuePerPx : 1.0, visible: true, pts: [...pts], color: vc ? vc.color : '#bf5af2' };
        drawnShapes.push(shape); pts = []; redrawCanvas(); recalculateShape(shape);
      } else if (mode === 'pht_peak' && pts.length === 2) {
        const vc = getActiveVelCalib();
        drawnShapes.push({ type: 'line', subType: 'pht_peak', tag: 'pht', itemId: 'pht_main', frameIndex: curLoc.frameIndex, loc: curLoc, velocityPerPixelY: vc ? vc.valuePerPx : 1.0, visible: true, pts: [...pts], color: vc ? vc.color : '#bf5af2' });
        pts = []; mode = 'pht_slope'; redrawCanvas(); st("PHT 2/2: Draw slope line (2 clicks).");
      } else if (mode === 'pht_slope' && pts.length === 2) {
        const vc = getActiveVelCalib(), tc = getActiveTimeCalib();
        const shape = { type: 'line', subType: 'pht_slope', tag: 'pht', itemId: 'pht_main', frameIndex: curLoc.frameIndex, loc: curLoc, velocityPerPixelY: vc ? vc.valuePerPx : 1.0, timePerPixelX: tc ? tc.valuePerPx : 0.01, visible: true, pts: [...pts], color: '#64d2ff' };
        drawnShapes.push(shape); pts = []; mode = 'pht'; redrawCanvas(); recalculateShape(shape);
      } else if (mode.endsWith('_length') && pts.length === 2) {
        const tag = mode.replace('_length', ''), md = getActiveCalib('dist'), sc = md ? md.valuePerPx : getActiveDistScale();
        drawnShapes = drawnShapes.filter(s => !(s.tag === tag && s.subType === 'length'));
        drawnShapes.push({ type: 'line', subType: 'length', tag, itemId: `vol_${tag}`, frameIndex: curLoc.frameIndex, loc: curLoc, cmPerPixel: sc, visible: true, pts: [...pts], color: md ? md.color : '#ff9f0a' });
        pts = []; redrawCanvas(); tryComputeVolume(tag, true);
      }
    }

    function handleCanvasPointerMove(e) {
      if (!draggedPointInfo || mode !== 'adjust') return;
      const coords = getCanvasCoords(e), shape = drawnShapes[draggedPointInfo.shapeIndex];
      if (!shape) return;
      if (shape.type === 'strain_band') applySmoothStrainDrag(shape.pts, draggedPointInfo.pointIndex, coords);
      else shape.pts[draggedPointInfo.pointIndex] = coords;
      recalculateShape(shape); redrawCanvas();
    }

    function handleCanvasPointerUp() {
      if (draggedPointInfo) { draggedPointInfo = null; if (mode === 'adjust') canvas.style.cursor = 'grab'; }
    }

    canvas.onmousedown = (e) => { if (e.button === 0) handleCanvasPointerDown(e, false); };
    canvas.onmousemove = (e) => handleCanvasPointerMove(e);
    canvas.onmouseup = () => handleCanvasPointerUp();
    canvas.addEventListener('touchstart', (e) => { if (mode === 'off') return; e.preventDefault(); handleCanvasPointerDown(e, true); }, { passive: false });
    canvas.addEventListener('touchmove', (e) => { if (mode === 'off') return; e.preventDefault(); handleCanvasPointerMove(e); }, { passive: false });
    canvas.addEventListener('touchend', (e) => { if (mode === 'off') return; e.preventDefault(); handleCanvasPointerUp(); }, { passive: false });
    canvas.ondblclick = (e) => {
      if (mode === 'off' || mode === 'adjust') return;
      const pr = hudPanel.getBoundingClientRect();
      if (e.clientX >= pr.left && e.clientX <= pr.right && e.clientY >= pr.top && e.clientY <= pr.bottom) return;
      finishActiveTrace();
    };

    canvas.addEventListener('wheel', async (e) => {
      if (mode === 'off' || mode === 'adjust') return;
      const pr = hudPanel.getBoundingClientRect();
      if (e.clientX >= pr.left && e.clientX <= pr.right && e.clientY >= pr.top && e.clientY <= pr.bottom) return;

      const isTraceMode = mode.endsWith('_area') || mode === 'vti' || isOpenStrainMode(mode);
      if (isTraceMode && pts.length > 2) {
        await finishActiveTrace();
      }
      disableMeasurements("✓ Saved & switched to Pan / Scroll (scroll frames freely).");
    }, { passive: true });
  }
})();
