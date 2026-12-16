(function toggleEchoHUD() {
  const existing = document.getElementById('echomeasure-hud-root');
  if (existing) {
    existing.remove();
    return;
  }

  const container = document.createElement('div');
  container.id = 'echomeasure-hud-root';
  container.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:999999;pointer-events:none;background:transparent;';

  container.innerHTML = `
    <!-- Draggable Floating Panel -->
    <div id="hudPanel" style="position:absolute;top:20px;left:20px;width:435px;max-width:94vw;max-height:92vh;background:rgba(15,23,42,0.98);border:1px solid #334155;border-radius:10px;padding:14px;color:#f8fafc;pointer-events:auto;font-family:sans-serif;box-shadow:0 12px 30px rgba(0,0,0,0.7);z-index:1000000;user-select:none;overflow-y:auto;">
      <div id="panelHeader" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid #334155;padding-bottom:8px;cursor:move;touch-action:none;">
        <strong style="color:#38bdf8;font-size:13px;">🫀 EchoMeasure Pro HUD</strong>
        <div style="display:flex;gap:6px;align-items:center;">
          <button id="toggleAutoPlayOsimis" style="background:#065f46;border:1px solid #34d399;color:#ecfdf5;padding:4px 8px;border-radius:5px;cursor:pointer;font-size:10px;font-weight:bold;display:none;" title="Toggle Continuous Auto-Play Loop in Osimis">▶ Auto-Play: ON</button>
          <button id="minimizeHud" style="background:#334155;border:1px solid #64748b;color:white;padding:4px 10px;border-radius:5px;cursor:pointer;font-size:12px;font-weight:bold;" title="Minimize / Restore Panel">− Min</button>
          <button id="closeHud" style="background:#ef4444;border:none;color:white;padding:4px 9px;border-radius:5px;cursor:pointer;font-size:11px;font-weight:bold;" title="Close HUD">✕</button>
        </div>
      </div>

      <div id="panelBody">
        <!-- Summary Report Button -->
        <button id="btnSummaryReport" style="width:100%;background:#0284c7;border:1px solid #38bdf8;color:white;padding:7px;border-radius:5px;cursor:pointer;font-size:11px;font-weight:bold;margin-bottom:8px;">📋 View Measurements Summary Report</button>

        <div style="display:flex;flex-direction:column;gap:5px;">
          <button id="btnOff" class="tool-btn" style="background:#7f1d1d;border:1px solid #fca5a5;color:#fca5a5;padding:6px;border-radius:4px;text-align:left;cursor:pointer;font-size:11px;font-weight:bold;">🔴 Disable Tools / Pan PACS (Scroll Study)</button>
          <button id="btnAdjustDots" class="tool-btn" style="background:#1e293b;border:1px solid #f59e0b;color:#fde68a;padding:6px;border-radius:4px;text-align:left;cursor:pointer;font-size:11px;font-weight:bold;">Move</button>

          <!-- Stop Strain Loop Button -->
          <button id="btnStopStrainLoop" style="display:none;width:100%;background:#b91c1c;border:1px solid #fca5a5;color:#ffffff;padding:7px;border-radius:5px;text-align:center;cursor:pointer;font-size:11px;font-weight:bold;">⏹ Stop Strain Cine Loop</button>

          <!-- Mobile / Touch Polygon Finish Button -->
          <button id="btnFinishTrace" style="display:none;width:100%;background:#15803d;border:1px solid #4ade80;color:#ffffff;padding:8px;border-radius:5px;text-align:center;cursor:pointer;font-size:12px;font-weight:bold;box-shadow:0 4px 12px rgba(21,128,61,0.45);">✅ Finish Trace</button>

          <!-- Single-Parameter Focus Selector -->
          <div id="adjustFocusBar" style="display:none;background:#0f172a;border:1px solid #f59e0b;border-radius:5px;padding:6px;gap:4px;flex-wrap:wrap;">
            <span style="width:100%;font-size:10px;color:#fbbf24;font-weight:bold;margin-bottom:2px;">Pick parameter to adjust dots (1 contour at a time):</span>
          </div>

          <!-- UPPER GROUP: CALIBRATION ONLY -->
          <div style="margin-top:2px;border-top:1px dashed #334155;padding-top:6px;display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:10px;color:#38bdf8;font-weight:bold;">CALIBRATION (AUTO-SYNCED ON SCROLL):</span>
              <span id="liveAutoCalibBadge" style="font-size:10px;color:#34d399;font-weight:bold;">⚡ Live Auto-Sync: Ready</span>
            </div>

            <button id="btnAutoCalib" style="width:100%;background:#065f46;border:1px solid #34d399;color:#ecfdf5;padding:6px;border-radius:4px;text-align:left;cursor:pointer;font-size:11px;font-weight:bold;">⚡ Show / Refresh Calibration Bars on Image</button>

            <div style="display:flex;gap:4px;">
              <button id="btnCalib" class="tool-btn" style="flex:1;background:#1e293b;border:1px solid #475569;color:#f8fafc;padding:5px;border-radius:4px;text-align:left;cursor:pointer;font-size:11px;">1. + Add Distance Calib (Default 3 cm)</button>
              <button id="btnClearCalib" style="background:#7f1d1d;border:none;color:#fca5a5;padding:5px 8px;border-radius:4px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear All Distance Calibrations">×</button>
            </div>

            <div style="display:flex;gap:4px;">
              <button id="btnVtiCalib" class="tool-btn" style="flex:1;background:#1e293b;border:1px solid #475569;color:#f8fafc;padding:5px;border-radius:4px;text-align:left;cursor:pointer;font-size:11px;">1b. + Add Velocity Y-Axis Calib</button>
              <button id="btnClearVcalib" style="background:#7f1d1d;border:none;color:#fca5a5;padding:5px 8px;border-radius:4px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear All Velocity Calibrations">×</button>
            </div>

            <div style="display:flex;gap:4px;">
              <button id="btnTimeCalib" class="tool-btn" style="flex:1;background:#1e293b;border:1px solid #475569;color:#f8fafc;padding:5px;border-radius:4px;text-align:left;cursor:pointer;font-size:11px;">1c. + Add Time X-Axis Calib</button>
              <button id="btnClearTcalib" style="background:#7f1d1d;border:none;color:#fca5a5;padding:5px 8px;border-radius:4px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear All Time Calibrations">×</button>
            </div>

            <!-- Saved Calibrations Chips -->
            <div id="calibChipsBox" style="background:#0f172a;border:1px solid #334155;border-radius:4px;padding:5px;display:flex;flex-wrap:wrap;gap:4px;align-items:center;">
              <span style="font-size:10px;color:#94a3b8;">Saved Calibs: Auto-detecting from PACS...</span>
            </div>
          </div>

          <!-- LOWER GROUP: 1. LINE DISTANCE -> 2. ATRIAL VOLUME -> 3. DOPPLER MEASURES -> 4. LV MEASURES -->
          <div style="margin-top:4px;border-top:1px dashed #334155;padding-top:6px;display:flex;flex-direction:column;gap:5px;">
            <span style="font-size:10px;color:#38bdf8;font-weight:bold;">MEASUREMENTS:</span>

            <!-- 1. Line Distance Measurement + Clear X -->
            <div style="display:flex;gap:4px;">
              <button id="btnLine" class="tool-btn" style="flex:1;background:#1e293b;border:1px solid #475569;color:#f8fafc;padding:6px;border-radius:4px;text-align:left;cursor:pointer;font-size:11px;">Line Distance Measurement (Multiple Allowed)</button>
              <button id="btnClearLine" style="background:#7f1d1d;border:none;color:#fca5a5;padding:5px 8px;border-radius:4px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear All Line Measurements">×</button>
            </div>

            <!-- 2. Atrial Volume -->
            <div style="display:flex;gap:4px;align-items:center;background:#1e293b;border:1px solid #475569;border-radius:4px;padding:3px 5px;">
              <button id="lblAtrial" style="flex:1;background:transparent;border:none;color:#f8fafc;text-align:left;cursor:pointer;font-size:11px;padding:2px;">Atrial Volume</button>
              <button id="btnAtrialArea" class="tool-btn" style="background:#0f172a;border:1px solid #475569;color:#e2e8f0;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;">Area</button>
              <button id="btnAtrialLen" class="tool-btn" style="background:#0f172a;border:1px solid #475569;color:#e2e8f0;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;">Length</button>
              <button id="btnClearAtrial" style="background:#7f1d1d;border:none;color:#fca5a5;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear Atrial">×</button>
            </div>

            <!-- 3. Doppler Measures -->
            <span style="font-size:10px;color:#38bdf8;font-weight:bold;margin-top:2px;">DOPPLER MEASURES:</span>

            <div style="display:flex;gap:4px;">
              <button id="btnPht" class="tool-btn" style="flex:1;background:#1e293b;border:1px solid #475569;color:#f8fafc;padding:6px;border-radius:4px;text-align:left;cursor:pointer;font-size:11px;">Pressure Half-Time (2 Lines: Vmax➔X, then Slope)</button>
              <button id="btnClearPht" style="background:#7f1d1d;border:none;color:#fca5a5;padding:5px 8px;border-radius:4px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear PHT">×</button>
            </div>

            <div style="display:flex;gap:4px;">
              <button id="btnVti" class="tool-btn" style="flex:1;background:#1e293b;border:1px solid #475569;color:#f8fafc;padding:6px;border-radius:4px;text-align:left;cursor:pointer;font-size:11px;">Doppler VTI Trace</button>
              <button id="btnClearVti" style="background:#7f1d1d;border:none;color:#fca5a5;padding:5px 8px;border-radius:4px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear VTI">×</button>
            </div>

            <div style="display:flex;gap:4px;">
              <button id="btnVmax" class="tool-btn" style="flex:1;background:#1e293b;border:1px solid #475569;color:#f8fafc;padding:6px;border-radius:4px;text-align:left;cursor:pointer;font-size:11px;">Vmax & Peak Gradient</button>
              <button id="btnClearVmax" style="background:#7f1d1d;border:none;color:#fca5a5;padding:5px 8px;border-radius:4px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear Vmax">×</button>
            </div>

            <!-- 4. LV Measures -->
            <span style="font-size:10px;color:#38bdf8;font-weight:bold;margin-top:2px;">LV MEASURES (20-DISK & AREA-LENGTH):</span>

            <div style="display:flex;gap:4px;align-items:center;background:#1e293b;border:1px solid #475569;border-radius:4px;padding:3px 5px;">
              <button id="lblEdv4" style="flex:1;background:transparent;border:none;color:#f8fafc;text-align:left;cursor:pointer;font-size:11px;padding:2px;">EDV 4C</button>
              <button id="btnEdv4Area" class="tool-btn" style="background:#0f172a;border:1px solid #475569;color:#e2e8f0;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;">Area</button>
              <button id="btnEdv4Len" class="tool-btn" style="background:#0f172a;border:1px solid #475569;color:#e2e8f0;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;">Length</button>
              <button id="btnClearEdv4" style="background:#7f1d1d;border:none;color:#fca5a5;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear EDV 4C">×</button>
            </div>

            <div style="display:flex;gap:4px;align-items:center;background:#1e293b;border:1px solid #475569;border-radius:4px;padding:3px 5px;">
              <button id="lblEsv4" style="flex:1;background:transparent;border:none;color:#f8fafc;text-align:left;cursor:pointer;font-size:11px;padding:2px;">ESV 4C</button>
              <button id="btnEsv4Area" class="tool-btn" style="background:#0f172a;border:1px solid #475569;color:#e2e8f0;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;">Area</button>
              <button id="btnEsv4Len" class="tool-btn" style="background:#0f172a;border:1px solid #475569;color:#e2e8f0;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;">Length</button>
              <button id="btnClearEsv4" style="background:#7f1d1d;border:none;color:#fca5a5;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear ESV 4C">×</button>
            </div>

            <div style="display:flex;gap:4px;align-items:center;background:#1e293b;border:1px solid #475569;border-radius:4px;padding:3px 5px;">
              <button id="lblEdv2" style="flex:1;background:transparent;border:none;color:#f8fafc;text-align:left;cursor:pointer;font-size:11px;padding:2px;">EDV 2C</button>
              <button id="btnEdv2Area" class="tool-btn" style="background:#0f172a;border:1px solid #475569;color:#e2e8f0;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;">Area</button>
              <button id="btnEdv2Len" class="tool-btn" style="background:#0f172a;border:1px solid #475569;color:#e2e8f0;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;">Length</button>
              <button id="btnClearEdv2" style="background:#7f1d1d;border:none;color:#fca5a5;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear EDV 2C">×</button>
            </div>

            <div style="display:flex;gap:4px;align-items:center;background:#1e293b;border:1px solid #475569;border-radius:4px;padding:3px 5px;">
              <button id="lblEsv2" style="flex:1;background:transparent;border:none;color:#f8fafc;text-align:left;cursor:pointer;font-size:11px;padding:2px;">ESV 2C</button>
              <button id="btnEsv2Area" class="tool-btn" style="background:#0f172a;border:1px solid #475569;color:#e2e8f0;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;">Area</button>
              <button id="btnEsv2Len" class="tool-btn" style="background:#0f172a;border:1px solid #475569;color:#e2e8f0;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;">Length</button>
              <button id="btnClearEsv2" style="background:#7f1d1d;border:none;color:#fca5a5;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear ESV 2C">×</button>
            </div>
          </div>
        </div>

        <!-- Recorded Measurements Icons Bar + Delete Selected Button -->
        <div style="margin-top:8px;background:#0f172a;border:1px solid #334155;border-radius:5px;padding:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-size:10px;color:#38bdf8;font-weight:bold;">MEASUREMENT ITEMS (CLICK TO SELECT):</span>
            <button id="btnDeleteSelectedItem" style="background:#991b1b;border:1px solid #f87171;color:#fecaca;padding:2px 7px;border-radius:4px;cursor:pointer;font-size:10px;font-weight:bold;">🗑️ Delete Selected</button>
          </div>
          <div id="measItemsBar" style="display:flex;flex-wrap:wrap;gap:4px;">
            <span style="font-size:10px;color:#94a3b8;">No items yet</span>
          </div>
        </div>

        <div style="display:flex;gap:4px;margin-top:8px;">
          <button id="btnUndo" style="flex:1;background:#334155;border:1px solid #64748b;color:#f8fafc;padding:6px;border-radius:4px;cursor:pointer;font-size:10px;">↩ Undo</button>
          <button id="btnClearMeas" style="flex:1;background:#7f1d1d;border:none;color:#fca5a5;padding:6px;border-radius:4px;cursor:pointer;font-size:10px;" title="Clear Measurements Only">Clear Meas</button>
          <button id="btnClear" style="flex:1;background:#7f1d1d;border:none;color:#fca5a5;padding:6px;border-radius:4px;cursor:pointer;font-size:10px;" title="Clear All Including Calibration">Clear All</button>
        </div>

        <div id="hudOutput" style="margin-top:8px;padding:8px;background:#020617;border-radius:4px;font-family:monospace;font-size:11px;color:#38bdf8;min-height:95px;line-height:1.4;user-select:text;">Mode: Ready. Calibration syncs automatically as you scroll!</div>

        <!-- LV LONGITUDINAL STRAIN (PLACED AT BOTTOM BELOW SUMMARY & OUTPUT) -->
        <div style="margin-top:10px;border-top:1px dashed #475569;padding-top:8px;display:flex;flex-direction:column;gap:4px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;color:#f43f5e;font-weight:bold;">🍩 LV LONGITUDINAL STRAIN (2D STE + EF):</span>
            <div style="display:flex;align-items:center;gap:4px;">
              <span style="font-size:10px;color:#94a3b8;">Band:</span>
              <select id="strainThickSelect" style="background:#1e293b;border:1px solid #475569;color:#f8fafc;border-radius:3px;font-size:10px;padding:1px 4px;cursor:pointer;">
                <option value="2">2 mm</option>
                <option value="3" selected>3 mm</option>
                <option value="4">4 mm</option>
                <option value="5">5 mm</option>
              </select>
            </div>
          </div>

          <!-- A4C Strain Row -->
          <div style="display:flex;gap:3px;align-items:center;background:#1e293b;border:1px solid #475569;border-radius:4px;padding:3px 5px;">
            <button id="lblStrain4c" style="flex:1;background:transparent;border:none;color:#f8fafc;text-align:left;cursor:pointer;font-size:11px;padding:2px;">A4C GLS</button>
            <button id="btnStrain4cEd" class="tool-btn" style="background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;padding:3px 6px;border-radius:3px;cursor:pointer;font-size:10px;">ED</button>
            <button id="btnStrain4cEs" class="tool-btn" style="background:#0f172a;border:1px solid #4ade80;color:#86efac;padding:3px 6px;border-radius:3px;cursor:pointer;font-size:10px;">ES</button>
            <button id="btnStrain4cTrack" style="background:#15803d;border:none;color:#ffffff;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;font-weight:bold;" title="Run Continuous Loop Speckle Tracking">⚡ Track</button>
            <button id="btnClearStrain4c" style="background:#7f1d1d;border:none;color:#fca5a5;padding:3px 6px;border-radius:3px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear A4C Strain">×</button>
          </div>

          <!-- A2C Strain Row -->
          <div style="display:flex;gap:3px;align-items:center;background:#1e293b;border:1px solid #475569;border-radius:4px;padding:3px 5px;">
            <button id="lblStrain2c" style="flex:1;background:transparent;border:none;color:#f8fafc;text-align:left;cursor:pointer;font-size:11px;padding:2px;">A2C GLS</button>
            <button id="btnStrain2cEd" class="tool-btn" style="background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;padding:3px 6px;border-radius:3px;cursor:pointer;font-size:10px;">ED</button>
            <button id="btnStrain2cEs" class="tool-btn" style="background:#0f172a;border:1px solid #4ade80;color:#86efac;padding:3px 6px;border-radius:3px;cursor:pointer;font-size:10px;">ES</button>
            <button id="btnStrain2cTrack" style="background:#15803d;border:none;color:#ffffff;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;font-weight:bold;" title="Run Continuous Loop Speckle Tracking">⚡ Track</button>
            <button id="btnClearStrain2c" style="background:#7f1d1d;border:none;color:#fca5a5;padding:3px 6px;border-radius:3px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear A2C Strain">×</button>
          </div>

          <!-- A3C Strain Row -->
          <div style="display:flex;gap:3px;align-items:center;background:#1e293b;border:1px solid #475569;border-radius:4px;padding:3px 5px;">
            <button id="lblStrain3c" style="flex:1;background:transparent;border:none;color:#f8fafc;text-align:left;cursor:pointer;font-size:11px;padding:2px;">A3C GLS</button>
            <button id="btnStrain3cEd" class="tool-btn" style="background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;padding:3px 6px;border-radius:3px;cursor:pointer;font-size:10px;">ED</button>
            <button id="btnStrain3cEs" class="tool-btn" style="background:#0f172a;border:1px solid #4ade80;color:#86efac;padding:3px 6px;border-radius:3px;cursor:pointer;font-size:10px;">ES</button>
            <button id="btnStrain3cTrack" style="background:#15803d;border:none;color:#ffffff;padding:3px 7px;border-radius:3px;cursor:pointer;font-size:10px;font-weight:bold;" title="Run Continuous Loop Speckle Tracking">⚡ Track</button>
            <button id="btnClearStrain3c" style="background:#7f1d1d;border:none;color:#fca5a5;padding:3px 6px;border-radius:3px;cursor:pointer;font-size:11px;font-weight:bold;" title="Clear A3C Strain">×</button>
          </div>

          <button id="btnOpenBullseye" style="width:100%;background:#9f1239;border:1px solid #fb7185;color:#fff1f2;padding:6px;border-radius:4px;cursor:pointer;font-size:11px;font-weight:bold;">🍩 View 18-Segment Bullseye, GLS & Simpson EF</button>
        </div>
      </div>
    </div>

    <!-- Drawing Canvas -->
    <canvas id="hudCanvas" style="position:absolute;top:0;left:0;width:100vw;height:100vh;pointer-events:none;cursor:default;z-index:999999;touch-action:none;"></canvas>
  `;

  document.body.appendChild(container);

  const panel = document.getElementById('panelHeader');
  const hudPanel = document.getElementById('hudPanel');
  const panelBody = document.getElementById('panelBody');
  const minimizeBtn = document.getElementById('minimizeHud');
  const autoPlayBtn = document.getElementById('toggleAutoPlayOsimis');
  const finishTraceBtn = document.getElementById('btnFinishTrace');
  const stopStrainLoopBtn = document.getElementById('btnStopStrainLoop');
  const adjustFocusBar = document.getElementById('adjustFocusBar');
  const calibChipsBox = document.getElementById('calibChipsBox');
  const liveAutoCalibBadge = document.getElementById('liveAutoCalibBadge');
  const measItemsBar = document.getElementById('measItemsBar');
  const strainThickSelect = document.getElementById('strainThickSelect');
  let isMinimized = false;

  let activeLoopTimer = null;
  let activeLoopState = null;

  // =========================================================================
  // 1. OSIMIS NATIVE PLAY / PAUSE AUTO-PLAY CONTROLLER (vm.play() / vm.pause())
  // =========================================================================
  const isOsimisPage = window.location.pathname.includes('osimis-viewer');
  let autoPlayOsimisEnabled = isOsimisPage;
  let autoPlayCheckTimer = null;
  let lastAutoPlayedSeriesUuid = null;

  function getOsimisTimelineButtons() {
    const playLabel = document.querySelector('label.wv-timeline-controls-button[ng-click*="vm.play()"]');
    const pauseLabel = document.querySelector('label.wv-timeline-controls-button[ng-click*="vm.pause()"]');
    return { playLabel, pauseLabel };
  }

  function clickOsimisPlay() {
    if (!autoPlayOsimisEnabled || !isOsimisPage) return;
    if (activeLoopTimer) return;

    const ctxObj = getActiveCornerstoneContext();
    if (!ctxObj || ctxObj.engine !== 'osimis') return;

    const rawId = String(ctxObj.imgId || '');
    const instanceUuid = rawId.split(':')[0];
    if (!instanceUuid) return;

    const frameSlider = document.querySelector('input[type="range"], .wv-cine-slider, .timeline-slider');
    const maxFrames = frameSlider ? Number(frameSlider.max || 0) : 0;
    const isMultiFrame = maxFrames > 1 || /:\d+$/.test(rawId);
    if (!isMultiFrame) return;

    if (lastAutoPlayedSeriesUuid === instanceUuid) return;
    lastAutoPlayedSeriesUuid = instanceUuid;

    const { playLabel } = getOsimisTimelineButtons();
    if (playLabel && playLabel.offsetParent !== null) {
      playLabel.click();
    }
  }

  function clickOsimisPause() {
    if (!isOsimisPage) return;
    const { pauseLabel } = getOsimisTimelineButtons();
    if (pauseLabel && pauseLabel.offsetParent !== null) {
      pauseLabel.click();
    }
  }

  function scheduleOsimisAutoPlay(delayMs = 340) {
    if (!autoPlayOsimisEnabled || !isOsimisPage) return;
    clearTimeout(autoPlayCheckTimer);
    autoPlayCheckTimer = setTimeout(() => clickOsimisPlay(), delayMs);
  }

  if (isOsimisPage && autoPlayBtn) {
    autoPlayBtn.style.display = 'inline-block';
    autoPlayBtn.onclick = (e) => {
      e.stopPropagation();
      autoPlayOsimisEnabled = !autoPlayOsimisEnabled;
      if (autoPlayOsimisEnabled) {
        autoPlayBtn.textContent = '▶ Auto-Play: ON';
        autoPlayBtn.style.background = '#065f46';
        autoPlayBtn.style.borderColor = '#34d399';
        autoPlayBtn.style.color = '#ecfdf5';
        lastAutoPlayedSeriesUuid = null;
        scheduleOsimisAutoPlay(120);
      } else {
        autoPlayBtn.textContent = '⏸ Auto-Play: OFF';
        autoPlayBtn.style.background = '#334155';
        autoPlayBtn.style.borderColor = '#64748b';
        autoPlayBtn.style.color = '#cbd5e1';
        clearTimeout(autoPlayCheckTimer);
        clickOsimisPause();
      }
    };
  }

  const onOsimisKeyNav = (e) => {
    if (!isOsimisPage) return;
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

    if (e.code === 'Space' || e.key === ' ') {
      clearTimeout(autoPlayCheckTimer);
      return;
    }

    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      if (autoPlayOsimisEnabled) {
        lastAutoPlayedSeriesUuid = null;
        scheduleOsimisAutoPlay(340);
      }
    }
  };

  const onOsimisThumbClick = (e) => {
    if (!autoPlayOsimisEnabled || !isOsimisPage) return;
    if (hudPanel.contains(e.target)) return;
    if (e.target.closest('.wvSerieslist__seriesItem, .wv-series-list, .series-thumbnail')) {
      lastAutoPlayedSeriesUuid = null;
      scheduleOsimisAutoPlay(340);
    }
  };

  document.addEventListener('keydown', onOsimisKeyNav, true);
  document.addEventListener('click', onOsimisThumbClick, true);

  // =========================================================================
  // 2. HANDS-FREE CONTINUOUS AUTO-CALIBRATION ENGINE (CACHED PER IMAGE)
  // =========================================================================
  const regionsCacheByUuid = new Map();
  let lastSyncedImageKey = null;
  let silentSyncTimer = null;

  let liveAutoCalib = {
    distCmPerPx: null,
    velCmSecPerPx: null,
    velBaselineY: null,
    timeSecPerPx: null,
    imageKey: null
  };

  function getActiveDistScale() {
    const manualOrExplicit = getActiveCalib('dist');
    if (manualOrExplicit && !String(manualOrExplicit.id).includes('_live_')) {
      return manualOrExplicit.valuePerPx;
    }
    return liveAutoCalib.distCmPerPx || detectCurrentViewportDistScale();
  }

  function getActiveVelCalib() {
    const manualOrExplicit = getActiveCalib('vel');
    if (manualOrExplicit && !String(manualOrExplicit.id).includes('_live_')) {
      return manualOrExplicit;
    }
    if (liveAutoCalib.velCmSecPerPx != null) {
      return {
        id: 'vel_live_auto',
        label: 'Auto Vel',
        valuePerPx: liveAutoCalib.velCmSecPerPx,
        baselineY: liveAutoCalib.velBaselineY,
        color: '#e879f9'
      };
    }
    return null;
  }

  function getActiveTimeCalib() {
    const manualOrExplicit = getActiveCalib('time');
    if (manualOrExplicit && !String(manualOrExplicit.id).includes('_live_')) {
      return manualOrExplicit;
    }
    if (liveAutoCalib.timeSecPerPx != null) {
      return {
        id: 'time_live_auto',
        label: 'Auto Time',
        valuePerPx: liveAutoCalib.timeSecPerPx,
        color: '#38bdf8'
      };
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

    let distCmPerPx = null;
    let velCmSecPerPx = null;
    let velBaselineY = null;
    let timeSecPerPx = null;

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
      const imgPxFor3Cm = 3.0 / cmPerImgPx;
      bar2D = [imgToScreen(refX, refYStart), imgToScreen(refX, refYStart + imgPxFor3Cm)];
    } else if (Array.isArray(metaInstance.PixelSpacing) && metaInstance.PixelSpacing.length >= 2) {
      const cmPerImgPx = Number(metaInstance.PixelSpacing[0]) / 10.0;
      distCmPerPx = cmPerImgPx * imgPxPerCssPxY;
      const refX = cols - 30;
      const refYStart = 70;
      const imgPxFor3Cm = 3.0 / cmPerImgPx;
      bar2D = [imgToScreen(refX, refYStart), imgToScreen(refX, refYStart + imgPxFor3Cm)];
    }

    const regionDoppler = regions.find(r =>
      Number(r.RegionDataType) === 3 ||
      Number(r.RegionSpatialFormat) === 3 ||
      (Number(r.PhysicalUnitsXDirection) === 4 && (Number(r.PhysicalUnitsYDirection) === 7 || Number(r.PhysicalUnitsYDirection) === 8))
    );

    let barVel = null;
    let barTime = null;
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
        const imgPxFor100 = 100 / cmSecPerImgPx;
        barVel = [
          imgToScreen(minX + 18, drawRefImgY),
          imgToScreen(minX + 18, Math.min(maxY - 5, Math.max(minY + 5, drawRefImgY + velDir * imgPxFor100)))
        ];
      }

      if (regionDoppler.PhysicalDeltaX) {
        const secPerImgPx = Math.abs(Number(regionDoppler.PhysicalDeltaX));
        timeSecPerPx = secPerImgPx * imgPxPerCssPxX;

        const imgPxFor1Sec = 1.0 / secPerImgPx;
        const barY = hasValidRefY0 ? rawRefY0 : (minY + 14);
        barTime = [
          imgToScreen(minX + 35, barY),
          imgToScreen(Math.min(maxX - 10, minX + 35 + imgPxFor1Sec), barY)
        ];
      }
    }

    liveAutoCalib = {
      distCmPerPx,
      velCmSecPerPx,
      velBaselineY,
      timeSecPerPx,
      imageKey: `${cacheKey}_${imgPxPerCssPxY.toFixed(4)}`
    };

    const parts = [];
    if (distCmPerPx) parts.push(`2D ${(distCmPerPx * 10).toFixed(3)} mm/px`);
    if (velCmSecPerPx) parts.push(`Vel ${velCmSecPerPx.toFixed(2)} (cm/s)/px`);
    if (timeSecPerPx) parts.push(`Time ${(timeSecPerPx * 1000).toFixed(2)} ms/px`);

    if (liveAutoCalibBadge) {
      liveAutoCalibBadge.textContent = parts.length > 0 ? `⚡ Synced: ${parts.join(' | ')}` : '⚡ Live Auto-Sync: Waiting for DICOM';
    }
    renderCalibChips();

    if (drawBarsOnCanvas) {
      drawnShapes = drawnShapes.filter(s => !String(s.calibId || '').includes('_auto_'));
      const summaryLines = [];

      if (bar2D && distCmPerPx) {
        const col = '#4ade80';
        drawnShapes.push({
          type: 'line', subType: 'calibration', tag: 'calib',
          calibId: 'dcalib_auto_live', visible: true, pts: bar2D, color: col
        });
        summaryLines.push(`📏 <strong style="color:${col};">2D Scale</strong>: ${(distCmPerPx * 10).toFixed(4)} mm/px`);
      }
      if (barVel && velCmSecPerPx) {
        const vCol = '#e879f9';
        drawnShapes.push({
          type: 'line', subType: 'vti_calib', tag: 'vcalib',
          calibId: 'vcalib_auto_live', visible: true, pts: barVel, color: vCol
        });
        summaryLines.push(`🌊 <strong style="color:${vCol};">Velocity</strong>: ${velCmSecPerPx.toFixed(2)} (cm/s)/px`);
      }
      if (barTime && timeSecPerPx) {
        const tCol = '#38bdf8';
        drawnShapes.push({
          type: 'line', subType: 'time_calib', tag: 'tcalib',
          calibId: 'tcalib_auto_live', visible: true, pts: barTime, color: tCol
        });
        summaryLines.push(`⏱️ <strong style="color:${tCol};">Time</strong>: ${(timeSecPerPx * 1000).toFixed(2)} ms/px`);
      }

      redrawCanvas();
      if (summaryLines.length > 0) {
        st(`⚡ <strong>Auto-Calibrated Active Image:</strong><br>${summaryLines.join('<br>')}`);
      } else {
        st("⚠️ No DICOM calibration tags found on this image. Use manual calibration buttons.");
      }
    }

    return distCmPerPx;
  }

  const onCornerstoneImageRendered = () => {
    if (!document.getElementById('echomeasure-hud-root')) return;
    if (activeLoopTimer) return;
    const ctxObj = getActiveCornerstoneContext();
    if (!ctxObj) return;
    const uuidMatch = String(ctxObj.imgId).match(/[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}/i);
    const key = `${uuidMatch ? uuidMatch[0] : ctxObj.imgId}_${ctxObj.imgPxPerCssPxY.toFixed(4)}`;
    if (key === lastSyncedImageKey) return;
    lastSyncedImageKey = key;

    clearTimeout(silentSyncTimer);
    silentSyncTimer = setTimeout(() => {
      syncLiveCalibrationForCurrentFrame(false);
    }, 80);
  };

  document.addEventListener('cornerstoneimagerendered', onCornerstoneImageRendered, true);
  setTimeout(() => syncLiveCalibrationForCurrentFrame(false), 120);

  function stopStrainLoop() {
    if (activeLoopTimer) {
      clearInterval(activeLoopTimer);
      activeLoopTimer = null;
    }
    activeLoopState = null;
    stopStrainLoopBtn.style.display = 'none';
    redrawCanvas();
  }

  function startStrainLoop(viewKey, frameList, framesScreen, thickScreenPx, vp) {
    clickOsimisPause();
    stopStrainLoop();
    if (!frameList || frameList.length === 0 || !framesScreen || framesScreen.length === 0) return;

    const v = strainStore[viewKey];
    activeLoopState = {
      viewKey,
      frameList,
      framesScreen,
      segCurves: v ? v.segCurves : null,
      thickScreenPx,
      idx: 0,
      vp
    };
    stopStrainLoopBtn.style.display = 'block';
    canvas.style.pointerEvents = 'none';

    activeLoopTimer = setInterval(() => {
      if (!activeLoopState || !document.getElementById('echomeasure-hud-root')) {
        stopStrainLoop();
        return;
      }
      const { frameList: fList, framesScreen: fPts, segCurves, thickScreenPx: tPx, vp: viewport } = activeLoopState;
      const curIdx = activeLoopState.idx;
      const maxIdx = Math.max(1, fList.length - 1);
      const progress = curIdx / maxIdx; // 0 at ED -> 1 at ES
      if (viewport && typeof viewport.setImageIdIndex === 'function') {
        viewport.setImageIdIndex(fList[curIdx]);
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
    st("⏹ Strain cine loop stopped. Click <strong>Move</strong> to fine-tune ED/ES dots or <strong>🍩 View 18-Segment Bullseye</strong>.");
  };

  function isOpenStrainMode(m) {
    return /^strain_(4c|2c|3c)_(ed|es)$/.test(m);
  }

  function updateFinishTraceVisibility() {
    const isTraceMode = mode.endsWith('_area') || mode === 'vti' || isOpenStrainMode(mode);
    if (isTraceMode && pts.length > 2) {
      finishTraceBtn.style.display = 'block';
    } else {
      finishTraceBtn.style.display = 'none';
    }
  }

  function disableMeasurements() {
    stopStrainLoop();
    mode = 'off';
    setActiveButton('btnOff', "Mode: Pan PACS. Calibration auto-syncs as you scroll images.");
  }

  minimizeBtn.onclick = (e) => {
    e.stopPropagation();
    isMinimized = !isMinimized;
    if (isMinimized) {
      disableMeasurements();
      panelBody.style.display = 'none';
      hudPanel.style.width = isOsimisPage ? '315px' : '230px';
      minimizeBtn.innerText = '🗖 Max';
      minimizeBtn.title = 'Restore Panel';
    } else {
      panelBody.style.display = 'block';
      hudPanel.style.width = '435px';
      minimizeBtn.innerText = '− Min';
      minimizeBtn.title = 'Minimize Panel';
    }
  };

  let isDraggingPanel = false, startX, startY;

  panel.onmousedown = (e) => {
    isDraggingPanel = true;
    startX = e.clientX - hudPanel.offsetLeft;
    startY = e.clientY - hudPanel.offsetTop;
    e.stopPropagation();
  };

  panel.addEventListener('touchstart', (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'SELECT') return;
    const touch = e.touches[0];
    isDraggingPanel = true;
    startX = touch.clientX - hudPanel.offsetLeft;
    startY = touch.clientY - hudPanel.offsetTop;
    e.stopPropagation();
  }, { passive: true });

  document.onmousemove = (e) => {
    if (!isDraggingPanel) return;
    hudPanel.style.left = (e.clientX - startX) + 'px';
    hudPanel.style.top = (e.clientY - startY) + 'px';
  };

  document.addEventListener('touchmove', (e) => {
    if (!isDraggingPanel) return;
    const touch = e.touches[0];
    hudPanel.style.left = (touch.clientX - startX) + 'px';
    hudPanel.style.top = (touch.clientY - startY) + 'px';
  }, { passive: true });

  document.onmouseup = () => { isDraggingPanel = false; };
  document.addEventListener('touchend', () => { isDraggingPanel = false; });

  const canvas = document.getElementById('hudCanvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (!activeLoopTimer) redrawCanvas();
  });

  const palette = ['#f59e0b', '#38bdf8', '#4ade80', '#e879f9', '#fb7185', '#a3e635', '#2dd4bf', '#fbbf24'];
  let colorCursor = 0;
  function nextColor() {
    const c = palette[colorCursor % palette.length];
    colorCursor++;
    return c;
  }

  function createEmptyVolEntry() {
    return {
      area: null,
      length: null,
      volDisk: null,
      volAreaLen: null,
      disk: null,
      hasAreaShape: false,
      hasLenShape: false,
      color: '#38bdf8'
    };
  }

  function createEmptyStrainView(viewKey, title, segNames) {
    return {
      viewKey,
      title,
      segNames,
      edFrame: null,
      esFrame: null,
      edPtsScreen: null,
      esPtsScreen: null,
      edScaleCmPerPx: null,
      esScaleCmPerPx: null,
      trackedFramesScreen: null,
      segPeakStrains: null,
      segCurves: null,
      glsPeak: null,
      glsCurve: null,
      thickMm: 3.0
    };
  }

  let pts = [];
  let mode = 'off';
  let activeFocusTag = null;

  let calibs = {
    dist: [],
    vel: [],
    time: []
  };
  let activeCalibIds = {
    dist: null,
    vel: null,
    time: null
  };

  let drawnShapes = [];
  let measItems = [];
  let selectedItemId = null;
  let volHistory = [];

  let draggedPointInfo = null;
  let volStore = {
    edv4: createEmptyVolEntry(),
    edv2: createEmptyVolEntry(),
    esv4: createEmptyVolEntry(),
    esv2: createEmptyVolEntry(),
    atrial: createEmptyVolEntry()
  };

  let strainStore = {
    '4c': createEmptyStrainView('4c', 'A4C', ['Basal Inferoseptal', 'Mid Inferoseptal', 'Apical Septal', 'Apical Lateral', 'Mid Anterolateral', 'Basal Anterolateral']),
    '2c': createEmptyStrainView('2c', 'A2C', ['Basal Inferior', 'Mid Inferior', 'Apical Inferior', 'Apical Anterior', 'Mid Anterior', 'Basal Anterior']),
    '3c': createEmptyStrainView('3c', 'A3C', ['Basal Inferolateral', 'Mid Inferolateral', 'Apical Lateral', 'Apical Anteroseptal', 'Mid Anteroseptal', 'Basal Anteroseptal'])
  };

  let phtData = null;
  let vtiData = null;
  let vmaxData = null;

  strainThickSelect.onchange = () => {
    const val = parseFloat(strainThickSelect.value) || 3.0;
    Object.values(strainStore).forEach(v => { v.thickMm = val; });
    if (activeLoopState) {
      const v = strainStore[activeLoopState.viewKey];
      const sc = v?.edScaleCmPerPx || getActiveDistScale();
      activeLoopState.thickScreenPx = sc ? ((val / 10) / sc) : 10;
    } else {
      redrawCanvas();
    }
  };

  function getActiveCornerstoneContext() {
    const cs = window.cornerstone;
    if (!cs || typeof cs.getEnabledElements !== 'function') return null;
    const enabled = cs.getEnabledElements();
    if (!enabled || enabled.length === 0) return null;

    let activeEntry = null;
    let maxArea = 0;
    enabled.forEach(entry => {
      const el = entry.element || entry.viewport?.element;
      if (!el || el.offsetParent === null) return;
      const rect = el.getBoundingClientRect();
      if (rect && rect.width * rect.height > maxArea) {
        maxArea = rect.width * rect.height;
        activeEntry = entry;
      }
    });
    if (!activeEntry) activeEntry = enabled[enabled.length - 1];

    // BRANCH A: Osimis WebViewer / Legacy Cornerstone
    if (activeEntry && activeEntry.image && activeEntry.viewport && typeof activeEntry.viewport.scale === 'number') {
      const el = activeEntry.element;
      const csCanvas = el.querySelector('canvas') || activeEntry.canvas;
      const vpRect = csCanvas ? csCanvas.getBoundingClientRect() : el.getBoundingClientRect();
      const img = activeEntry.image;
      const vp = activeEntry.viewport;

      const cols = Number(img.columns) || Number(img.width) || 800;
      const rows = Number(img.rows) || Number(img.height) || 600;

      let cssPxPerImgPx = null;
      if (typeof cs.pixelToCanvas === 'function') {
        try {
          const c0 = cs.pixelToCanvas(el, { x: 0, y: 0 });
          const c100 = cs.pixelToCanvas(el, { x: 100, y: 0 });
          if (c0 && c100 && !isNaN(c0.x) && !isNaN(c100.x)) {
            cssPxPerImgPx = Math.abs(c100.x - c0.x) / 100;
          }
        } catch (_) {}
      }

      if (!cssPxPerImgPx || cssPxPerImgPx <= 0) {
        const backingToCss = (csCanvas && csCanvas.width > 0 && vpRect.width > 0)
          ? (vpRect.width / csCanvas.width)
          : (1 / (window.devicePixelRatio || 1));
        cssPxPerImgPx = Number(vp.scale) * backingToCss;
      }

      const imgPxPerCssPxX = 1 / cssPxPerImgPx;
      const imgPxPerCssPxY = 1 / cssPxPerImgPx;

      const tx = Number(vp.translation?.x) || 0;
      const ty = Number(vp.translation?.y) || 0;
      const originX = vpRect.left + vpRect.width / 2 + (tx - cols / 2) * cssPxPerImgPx;
      const originY = vpRect.top + vpRect.height / 2 + (ty - rows / 2) * cssPxPerImgPx;

      function imgToScreen(imgX, imgY) {
        if (typeof cs.pixelToCanvas === 'function') {
          try {
            const pt = cs.pixelToCanvas(el, { x: imgX, y: imgY });
            if (pt && !isNaN(pt.x)) return { x: vpRect.left + pt.x, y: vpRect.top + pt.y };
          } catch (_) {}
        }
        return { x: originX + imgX * cssPxPerImgPx, y: originY + imgY * cssPxPerImgPx };
      }

      function screenToImg(sx, sy) {
        if (typeof cs.canvasToPixel === 'function') {
          try {
            const pt = cs.canvasToPixel(el, { x: sx - vpRect.left, y: sy - vpRect.top });
            if (pt && !isNaN(pt.x)) return { x: pt.x, y: pt.y };
          } catch (_) {}
        }
        return { x: (sx - originX) * imgPxPerCssPxX, y: (sy - originY) * imgPxPerCssPxY };
      }

      const rowSpacingMm = Number(img.rowPixelSpacing) || null;
      const colSpacingMm = Number(img.columnPixelSpacing) || rowSpacingMm;

      return {
        engine: 'osimis',
        cs,
        el,
        vp,
        img,
        imgId: img.imageId || '',
        metaInstance: {
          Columns: cols,
          Rows: rows,
          PixelSpacing: rowSpacingMm ? [rowSpacingMm, colSpacingMm] : null
        },
        regions: [],
        vpRect,
        cols,
        rows,
        imgPxPerCssPxX,
        imgPxPerCssPxY,
        imgToScreen,
        screenToImg
      };
    }

    // BRANCH B: OHIF Viewer / Cornerstone3D
    const vp = activeEntry.viewport;
    if (!vp) return null;
    const imgId = typeof vp.getCurrentImageId === 'function' ? vp.getCurrentImageId() : vp.image?.imageId;
    if (!imgId || !cs.metaData) return null;

    const metaInstance = cs.metaData.get('instance', imgId) || {};
    const metaUs = cs.metaData.get('ultrasoundRegionModule', imgId) || {};
    const regions = metaInstance.SequenceOfUltrasoundRegions || metaInstance['00186011'] || metaUs.ultrasoundRegions || [];

    const vpEl = vp.element || document.querySelector('.cornerstone-canvas')?.parentElement;
    const csCanvas = vpEl ? (vpEl.querySelector('canvas.cornerstone-canvas') || vpEl.querySelector('canvas')) : document.querySelector('.cornerstone-canvas');
    const vpRect = csCanvas
      ? csCanvas.getBoundingClientRect()
      : (vpEl ? vpEl.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight });

    const cols = Number(metaInstance.Columns) || 800;
    const rows = Number(metaInstance.Rows) || 600;

    const imgSpacing = vp.getImageData?.()?.imageData?.getSpacing?.();
    const vtkSpacingX = Array.isArray(imgSpacing) && imgSpacing[0] > 0
      ? Number(imgSpacing[0])
      : (Array.isArray(metaInstance.PixelSpacing) && metaInstance.PixelSpacing[1] > 0 ? Number(metaInstance.PixelSpacing[1]) : 1.0);
    const vtkSpacingY = Array.isArray(imgSpacing) && imgSpacing[1] > 0
      ? Number(imgSpacing[1])
      : (Array.isArray(metaInstance.PixelSpacing) && metaInstance.PixelSpacing[0] > 0 ? Number(metaInstance.PixelSpacing[0]) : 1.0);

    let imgPxPerCssPxX = null;
    let imgPxPerCssPxY = null;

    if (typeof vp.canvasToWorld === 'function') {
      const cx = vpRect.width / 2;
      const cy = vpRect.height / 2;
      const wOrigin = vp.canvasToWorld([cx, cy]);
      const wRight = vp.canvasToWorld([cx + 100, cy]);
      const wDown = vp.canvasToWorld([cx, cy + 100]);

      if (wOrigin && wRight && wDown) {
        const worldMm100X = Math.hypot(wRight[0] - wOrigin[0], wRight[1] - wOrigin[1], wRight[2] - wOrigin[2]);
        const worldMm100Y = Math.hypot(wDown[0] - wOrigin[0], wDown[1] - wOrigin[1], wDown[2] - wOrigin[2]);
        imgPxPerCssPxX = (worldMm100X / 100) / vtkSpacingX;
        imgPxPerCssPxY = (worldMm100Y / 100) / vtkSpacingY;
      }
    }

    if (!imgPxPerCssPxX || !imgPxPerCssPxY || imgPxPerCssPxX <= 0 || imgPxPerCssPxY <= 0) {
      const cam = typeof vp.getCamera === 'function' ? vp.getCamera() : null;
      if (cam && cam.parallelScale > 0 && vpRect.height > 0) {
        const worldHeight = 2 * Number(cam.parallelScale);
        imgPxPerCssPxY = (worldHeight / vpRect.height) / vtkSpacingY;
        imgPxPerCssPxX = (worldHeight / vpRect.height) / vtkSpacingX;
      } else {
        const zoom = (typeof vp.getZoom === 'function') ? Number(vp.getZoom()) : 1;
        const baseFit = Math.min(vpRect.width / cols, vpRect.height / rows) * (zoom > 0 ? zoom : 1);
        imgPxPerCssPxX = 1 / baseFit;
        imgPxPerCssPxY = 1 / baseFit;
      }
    }

    const originX = vpRect.left + vpRect.width / 2 - (cols / 2) / imgPxPerCssPxX;
    const originY = vpRect.top + vpRect.height / 2 - (rows / 2) / imgPxPerCssPxY;

    function imgToScreen(imgX, imgY) {
      if (cs.utilities && typeof cs.utilities.imageToWorldCoords === 'function' && typeof vp.worldToCanvas === 'function') {
        try {
          const worldPt = cs.utilities.imageToWorldCoords(imgId, [imgX, imgY]);
          if (worldPt) {
            const canvasPt = vp.worldToCanvas(worldPt);
            if (canvasPt) {
              return { x: vpRect.left + canvasPt[0], y: vpRect.top + canvasPt[1] };
            }
          }
        } catch (_) {}
      }
      return {
        x: originX + imgX / imgPxPerCssPxX,
        y: originY + imgY / imgPxPerCssPxY
      };
    }

    function screenToImg(sx, sy) {
      return {
        x: (sx - originX) * imgPxPerCssPxX,
        y: (sy - originY) * imgPxPerCssPxY
      };
    }

    return {
      engine: 'ohif',
      cs, vp, imgId, metaInstance, regions, vpRect, cols, rows,
      imgPxPerCssPxX, imgPxPerCssPxY, imgToScreen, screenToImg
    };
  }

  function normalizeUltrasoundRegions(rawSeq) {
    if (!Array.isArray(rawSeq)) return [];
    return rawSeq.map(r => {
      const getVal = (name, hex) => {
        if (r[name] != null) return r[name];
        if (r[hex]?.Value && Array.isArray(r[hex].Value)) return r[hex].Value[0];
        return r[hex];
      };
      return {
        RegionSpatialFormat: Number(getVal('RegionSpatialFormat', '00186012')),
        RegionDataType: Number(getVal('RegionDataType', '00186014')),
        RegionLocationMinX0: Number(getVal('RegionLocationMinX0', '00186018')),
        RegionLocationMinY0: Number(getVal('RegionLocationMinY0', '0018601A')),
        RegionLocationMaxX1: Number(getVal('RegionLocationMaxX1', '0018601C')),
        RegionLocationMaxY1: Number(getVal('RegionLocationMaxY1', '0018601E')),
        ReferencePixelX0: getVal('ReferencePixelX0', '00186020') != null ? Number(getVal('ReferencePixelX0', '00186020')) : null,
        ReferencePixelY0: getVal('ReferencePixelY0', '00186022') != null ? Number(getVal('ReferencePixelY0', '00186022')) : null,
        PhysicalUnitsXDirection: Number(getVal('PhysicalUnitsXDirection', '00186024')),
        PhysicalUnitsYDirection: Number(getVal('PhysicalUnitsYDirection', '00186026')),
        PhysicalDeltaX: getVal('PhysicalDeltaX', '0018602C') != null ? Number(getVal('PhysicalDeltaX', '0018602C')) : null,
        PhysicalDeltaY: getVal('PhysicalDeltaY', '0018602E') != null ? Number(getVal('PhysicalDeltaY', '0018602E')) : null
      };
    });
  }

  async function fetchOrthancUltrasoundRegions(imageId) {
    if (!imageId) return [];
    const uuidMatch = String(imageId).match(/[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}-[a-f0-9]{8}/i);
    if (!uuidMatch) return [];
    const instanceUuid = uuidMatch[0];

    const appIdx = window.location.pathname.indexOf('/osimis-viewer/');
    const prefix = appIdx > 0 ? window.location.pathname.slice(0, appIdx) : (window.location.pathname.includes('/dicom/') ? '/dicom' : '');

    const candidateUrls = [
      `${prefix}/instances/${instanceUuid}/tags?simplify`,
      `/dicom/instances/${instanceUuid}/tags?simplify`,
      `/instances/${instanceUuid}/tags?simplify`,
      `${prefix}/instances/${instanceUuid}/tags`
    ];

    for (const url of candidateUrls) {
      try {
        const resp = await fetch(url, { credentials: 'same-origin' });
        if (!resp.ok) continue;
        const tags = await resp.json();
        const rawSeq = tags.SequenceOfUltrasoundRegions || tags['0018,6011']?.Value || tags['00186011']?.Value;
        const normalized = normalizeUltrasoundRegions(rawSeq);
        if (normalized.length > 0) return normalized;
      } catch (_) {}
    }
    return [];
  }

  function detectCurrentViewportDistScale() {
    const ctxObj = getActiveCornerstoneContext();
    if (!ctxObj) return null;
    const { metaInstance, regions, imgPxPerCssPxY } = ctxObj;
    const region2D = regions.find(r =>
      Number(r.RegionDataType) === 1 ||
      (Number(r.PhysicalUnitsXDirection) === 3 && Number(r.PhysicalUnitsYDirection) === 3)
    );
    if (region2D && region2D.PhysicalDeltaY) {
      const unitFactor = Number(region2D.PhysicalUnitsYDirection) === 4 ? 0.1 : 1.0;
      return Math.abs(Number(region2D.PhysicalDeltaY)) * unitFactor * imgPxPerCssPxY;
    }
    if (Array.isArray(metaInstance.PixelSpacing) && metaInstance.PixelSpacing.length >= 2) {
      return (Number(metaInstance.PixelSpacing[0]) / 10.0) * imgPxPerCssPxY;
    }
    return null;
  }

  document.getElementById('btnAutoCalib').onclick = (e) => {
    e.stopPropagation();
    syncLiveCalibrationForCurrentFrame(true);
  };

  function getActiveCalib(kind) {
    const list = calibs[kind];
    if (!list || list.length === 0) return null;
    const found = list.find(c => c.id === activeCalibIds[kind]);
    return found || list[list.length - 1];
  }

  function renderCalibChips() {
    const manualAll = [
      ...calibs.dist.map(c => ({ ...c, kind: 'dist' })),
      ...calibs.vel.map(c => ({ ...c, kind: 'vel' })),
      ...calibs.time.map(c => ({ ...c, kind: 'time' }))
    ];

    calibChipsBox.innerHTML = '';

    const autoPill = document.createElement('span');
    autoPill.style.cssText = 'display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:4px;font-size:10px;background:#064e3b;border:1px solid #34d399;color:#ecfdf5;';
    autoPill.textContent = liveAutoCalib.distCmPerPx || liveAutoCalib.velCmSecPerPx
      ? '⚡ Auto DICOM Active'
      : '⚡ Auto DICOM Standby';
    calibChipsBox.appendChild(autoPill);

    manualAll.forEach(c => {
      const isSelected = activeCalibIds[c.kind] === c.id;
      const chip = document.createElement('span');
      chip.style.cssText = `display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:4px;font-size:10px;cursor:pointer;background:#1e293b;border:1.5px solid ${c.color};color:#f8fafc;box-shadow:${isSelected ? '0 0 6px ' + c.color : 'none'};`;
      const dot = document.createElement('span');
      dot.style.cssText = `width:8px;height:8px;border-radius:50%;background:${c.color};display:inline-block;`;
      const txt = document.createElement('span');
      txt.textContent = c.label;
      txt.onclick = (e) => {
        e.stopPropagation();
        activeCalibIds[c.kind] = c.id;
        renderCalibChips();
        st(`🎨 Active Manual ${c.kind.toUpperCase()} Override: <strong style="color:${c.color};">${c.label}</strong>`);
      };

      const delBtn = document.createElement('span');
      delBtn.textContent = '×';
      delBtn.style.cssText = 'color:#fca5a5;font-weight:bold;cursor:pointer;padding-left:2px;';
      delBtn.title = 'Delete Manual Override (Reverts to Auto DICOM)';
      delBtn.onclick = (e) => {
        e.stopPropagation();
        calibs[c.kind] = calibs[c.kind].filter(item => item.id !== c.id);
        drawnShapes = drawnShapes.filter(s => s.calibId !== c.id);
        if (activeCalibIds[c.kind] === c.id) {
          activeCalibIds[c.kind] = calibs[c.kind].length > 0 ? calibs[c.kind][calibs[c.kind].length - 1].id : null;
        }
        renderCalibChips();
        redrawCanvas();
        st(`🗑️ Deleted manual override <strong>${c.label}</strong> (Auto DICOM active).`);
      };

      chip.appendChild(dot);
      chip.appendChild(txt);
      chip.appendChild(delBtn);
      calibChipsBox.appendChild(chip);
    });
  }

  function renderMeasItemsBar() {
    if (measItems.length === 0) {
      measItemsBar.innerHTML = '<span style="font-size:10px;color:#94a3b8;">No items yet</span>';
      return;
    }

    measItemsBar.innerHTML = '';
    measItems.forEach(item => {
      const isSel = item.id === selectedItemId;
      const chip = document.createElement('button');
      chip.style.cssText = `display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:4px;font-size:10px;cursor:pointer;background:${isSel ? '#334155' : '#1e293b'};border:1.5px solid ${item.color};color:#f8fafc;font-weight:${isSel ? 'bold' : 'normal'};`;

      const icon = document.createElement('span');
      icon.style.cssText = `width:8px;height:8px;border-radius:2px;background:${item.color};display:inline-block;`;

      const lbl = document.createElement('span');
      lbl.textContent = item.label;

      chip.appendChild(icon);
      chip.appendChild(lbl);

      chip.onclick = (e) => {
        e.stopPropagation();
        selectedItemId = item.id;
        renderMeasItemsBar();
        st(item.summaryHtml);
      };

      measItemsBar.appendChild(chip);
    });
  }

  function upsertMeasItem(itemObj) {
    const idx = measItems.findIndex(m => m.id === itemObj.id);
    if (idx >= 0) {
      measItems[idx] = itemObj;
    } else {
      measItems.push(itemObj);
    }
    selectedItemId = itemObj.id;
    renderMeasItemsBar();
  }

  function removeMeasItemById(id) {
    const target = measItems.find(m => m.id === id);
    if (!target) return;
    measItems = measItems.filter(m => m.id !== id);
    if (selectedItemId === id) {
      selectedItemId = measItems.length > 0 ? measItems[measItems.length - 1].id : null;
    }

    if (target.kind === 'line') {
      drawnShapes = drawnShapes.filter(s => s.itemId !== id);
    } else if (target.kind === 'volume') {
      drawnShapes = drawnShapes.filter(s => s.tag !== target.tag);
      volHistory = volHistory.filter(h => h.tag !== target.tag);
      if (volStore[target.tag]) {
        volStore[target.tag] = createEmptyVolEntry();
        updateVolumeLabel(target.tag);
      }
    } else if (target.kind === 'strain') {
      clearStrainView(target.tag);
      return;
    } else if (target.kind === 'pht') {
      drawnShapes = drawnShapes.filter(s => s.tag !== 'pht');
      phtData = null;
    } else if (target.kind === 'vti') {
      drawnShapes = drawnShapes.filter(s => s.subType === 'vti' && s.itemId !== id);
      if (!measItems.some(m => m.kind === 'vti')) {
        vtiData = null;
        document.getElementById('btnVti').innerText = 'Doppler VTI Trace';
      }
    } else if (target.kind === 'vmax') {
      drawnShapes = drawnShapes.filter(s => s.subType === 'vmax' && s.itemId !== id);
      if (!measItems.some(m => m.kind === 'vmax')) {
        vmaxData = null;
      }
    }

    if (mode === 'adjust') renderFocusSelector();
    renderMeasItemsBar();
    redrawCanvas();
    st(`🗑️ Deleted <strong>${target.label}</strong>.`);
  }

  document.getElementById('btnDeleteSelectedItem').onclick = (e) => {
    e.stopPropagation();
    if (!selectedItemId) {
      st("⚠️ Select an item icon first, then press Delete Selected.");
      return;
    }
    removeMeasItemById(selectedItemId);
  };

  const focusableTags = [
    { tag: 'strain4c_ed', label: 'A4C ED' },
    { tag: 'strain4c_es', label: 'A4C ES' },
    { tag: 'strain2c_ed', label: 'A2C ED' },
    { tag: 'strain2c_es', label: 'A2C ES' },
    { tag: 'strain3c_ed', label: 'A3C ED' },
    { tag: 'strain3c_es', label: 'A3C ES' },
    { tag: 'line', label: 'Line' },
    { tag: 'atrial', label: 'Atrial' },
    { tag: 'pht', label: 'PHT' },
    { tag: 'vti', label: 'VTI' },
    { tag: 'vmax', label: 'Vmax' },
    { tag: 'edv4', label: 'EDV 4C' },
    { tag: 'esv4', label: 'ESV 4C' },
    { tag: 'edv2', label: 'EDV 2C' },
    { tag: 'esv2', label: 'ESV 2C' }
  ];

  function renderFocusSelector() {
    adjustFocusBar.innerHTML = '<span style="width:100%;font-size:10px;color:#fbbf24;font-weight:bold;margin-bottom:2px;">Pick parameter to adjust dots (1 contour at a time):</span>';
    focusableTags.forEach(({ tag, label }) => {
      const hasShape = drawnShapes.some(s => s.tag === tag);
      const btn = document.createElement('button');
      const isSelected = activeFocusTag === tag;
      btn.textContent = label + (hasShape ? '' : ' (—)');
      btn.style.cssText = `padding:3px 7px;border-radius:4px;font-size:10px;cursor:pointer;border:1px solid ${isSelected ? '#fbbf24' : '#475569'};background:${isSelected ? '#b45309' : '#1e293b'};color:#ffffff;font-weight:${isSelected ? 'bold' : 'normal'};`;
      btn.onclick = (e) => {
        e.stopPropagation();
        activeFocusTag = tag;
        const stShape = drawnShapes.find(s => s.tag === tag && s.frameIndex != null);
        if (stShape) {
          const ctxObj = getActiveCornerstoneContext();
          if (ctxObj && typeof ctxObj.vp.setImageIdIndex === 'function') {
            ctxObj.vp.setImageIdIndex(stShape.frameIndex);
          }
        }
        applyFocusVisibility();
        renderFocusSelector();
        st(`🎯 Adjusting dots for <strong>${label}</strong> only. Drag any yellow dot, then click <strong>⚡ Track</strong>.`);
      };
      adjustFocusBar.appendChild(btn);
    });
  }

  function applyFocusVisibility() {
    if (mode !== 'adjust') return;
    drawnShapes.forEach(s => {
      s.visible = activeFocusTag ? (s.tag === activeFocusTag) : false;
    });
    redrawCanvas();
  }

  // =========================================================================
  // TOMTEC-STYLE PHYSIOLOGIC ENDOCARDIAL 2D SPECKLE-TRACKING ENGINE
  // =========================================================================

  function resampleOpenCurve(points, n = 37) {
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
      out.push({
        x: points[idx - 1].x + (points[idx].x - points[idx - 1].x) * t,
        y: points[idx - 1].y + (points[idx].y - points[idx - 1].y) * t
      });
    }
    return out;
  }

  function getOutwardNormals(curve) {
    if (!curve || curve.length < 2) return [];
    const cx = curve.reduce((s, p) => s + p.x, 0) / curve.length;
    const cy = curve.reduce((s, p) => s + p.y, 0) / curve.length;
    return curve.map((p, i) => {
      const prev = curve[Math.max(0, i - 1)];
      const next = curve[Math.min(curve.length - 1, i + 1)];
      const tx = next.x - prev.x, ty = next.y - prev.y;
      const len = Math.hypot(tx, ty) || 1;
      let nx = -ty / len, ny = tx / len;
      if ((p.x + nx * 5 - cx) ** 2 + (p.y + ny * 5 - cy) ** 2 < (p.x - cx) ** 2 + (p.y - cy) ** 2) {
        nx = -nx; ny = -ny;
      }
      return { nx, ny };
    });
  }

  function regularizeNormalsOnly(curve, passes = 2) {
    let cur = curve.map(p => ({ ...p }));
    for (let pass = 0; pass < passes; pass++) {
      const normals = getOutwardNormals(cur);
      const next = cur.map((p, i) => {
        if (i === 0 || i === cur.length - 1) return { ...p };
        const avgX = 0.25 * cur[i - 1].x + 0.5 * p.x + 0.25 * cur[i + 1].x;
        const avgY = 0.25 * cur[i - 1].y + 0.5 * p.y + 0.25 * cur[i + 1].y;
        const diffX = avgX - p.x;
        const diffY = avgY - p.y;
        const normalShift = diffX * normals[i].nx + diffY * normals[i].ny;
        return {
          x: p.x + normalShift * normals[i].nx,
          y: p.y + normalShift * normals[i].ny
        };
      });
      cur = next;
    }
    return cur;
  }

  function applySmoothStrainDrag(curve, centerIdx, newScreenPt) {
    const dx = newScreenPt.x - curve[centerIdx].x;
    const dy = newScreenPt.y - curve[centerIdx].y;
    const sigma = 3.2;
    for (let i = 0; i < curve.length; i++) {
      const dist = Math.abs(i - centerIdx);
      const w = Math.exp(-(dist * dist) / (2 * sigma * sigma));
      curve[i].x += dx * w;
      curve[i].y += dy * w;
    }
  }

  // Multi-Cue Confidence ZNCC (evaluates correlation strength, peak prominence vs sidelobes, and tissue contrast)
  function znccMatch2D(grayPrev, grayNext, cols, rows, cx0, cy0, halfWin, searchRad, stride, initDx = 0, initDy = 0) {
    const baseNextX = Math.round(cx0 + initDx);
    const baseNextY = Math.round(cy0 + initDy);
    if (cx0 < halfWin + 4 || cx0 >= cols - halfWin - 4 ||
        cy0 < halfWin + 4 || cy0 >= rows - halfWin - 4 ||
        baseNextX < halfWin + searchRad + 2 || baseNextX >= cols - halfWin - searchRad - 2 ||
        baseNextY < halfWin + searchRad + 2 || baseNextY >= rows - halfWin - searchRad - 2) {
      return { dx: initDx, dy: initDy, conf: 0 };
    }

    let sumT = 0, count = 0;
    for (let dy = -halfWin; dy <= halfWin; dy += stride) {
      for (let dx = -halfWin; dx <= halfWin; dx += stride) {
        sumT += grayPrev[(cy0 + dy) * cols + (cx0 + dx)];
        count++;
      }
    }
    const meanT = sumT / count;
    let varT = 0;
    for (let dy = -halfWin; dy <= halfWin; dy += stride) {
      for (let dx = -halfWin; dx <= halfWin; dx += stride) {
        const d = grayPrev[(cy0 + dy) * cols + (cx0 + dx)] - meanT;
        varT += d * d;
      }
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
        const nx0 = baseNextX + sx;
        const ny0 = baseNextY + sy;

        let sumI = 0;
        for (let dy = -halfWin; dy <= halfWin; dy += stride) {
          const rowOff = (ny0 + dy) * cols + nx0;
          for (let dx = -halfWin; dx <= halfWin; dx += stride) {
            sumI += grayNext[rowOff + dx];
          }
        }
        const meanI = sumI / count;
        let num = 0, varI = 0;
        for (let dy = -halfWin; dy <= halfWin; dy += stride) {
          const rowPrev = (cy0 + dy) * cols + cx0;
          const rowNext = (ny0 + dy) * cols + nx0;
          for (let dx = -halfWin; dx <= halfWin; dx += stride) {
            const dt = grayPrev[rowPrev + dx] - meanT;
            const di = grayNext[rowNext + dx] - meanI;
            num += dt * di;
            varI += di * di;
          }
        }
        const denom = Math.sqrt(varT * varI);
        const sc = denom > 1e-5 ? num / denom : -2;
        scores[iy * gridSize + ix] = sc;
        if (sc > bestScore) {
          bestScore = sc;
          bestIdxX = ix;
          bestIdxY = iy;
        }
      }
    }

    let secondPeak = -2;
    for (let iy = 0; iy < gridSize; iy++) {
      for (let ix = 0; ix < gridSize; ix++) {
        if (Math.hypot(ix - bestIdxX, iy - bestIdxY) > 2.2) {
          if (scores[iy * gridSize + ix] > secondPeak) {
            secondPeak = scores[iy * gridSize + ix];
          }
        }
      }
    }
    const peakProminence = secondPeak > -1.5 ? Math.max(0, bestScore - secondPeak) : 0.25;
    const sharpnessFactor = Math.min(1.0, 0.35 + peakProminence * 3.5);

    let echoWeight = 1.0;
    if (meanT < 18) echoWeight = Math.max(0.1, meanT / 18);
    else if (meanT > 235) echoWeight = Math.max(0.2, (255 - meanT) / 20);

    const rawCorrWeight = Math.max(0, (bestScore - 0.35) / 0.65);
    const compositeConf = Math.max(0.02, Math.min(1.0, rawCorrWeight * sharpnessFactor * echoWeight));

    let subX = 0, subY = 0;
    if (bestIdxX > 0 && bestIdxX < gridSize - 1) {
      const sL = scores[bestIdxY * gridSize + (bestIdxX - 1)];
      const sC = scores[bestIdxY * gridSize + bestIdxX];
      const sR = scores[bestIdxY * gridSize + (bestIdxX + 1)];
      const d = 2 * (sL - 2 * sC + sR);
      if (Math.abs(d) > 1e-5) subX = Math.max(-0.5, Math.min(0.5, (sL - sR) / d));
    }
    if (bestIdxY > 0 && bestIdxY < gridSize - 1) {
      const sU = scores[(bestIdxY - 1) * gridSize + bestIdxX];
      const sC = scores[bestIdxY * gridSize + bestIdxX];
      const sD = scores[(bestIdxY + 1) * gridSize + bestIdxX];
      const d = 2 * (sU - 2 * sC + sD);
      if (Math.abs(d) > 1e-5) subY = Math.max(-0.5, Math.min(0.5, (sU - sD) / d));
    }

    return {
      dx: (baseNextX - cx0) + (bestIdxX - searchRad) + subX,
      dy: (baseNextY - cy0) + (bestIdxY - searchRad) + subY,
      conf: compositeConf
    };
  }

  // Endocardial Blood-Tissue Interface Edge Gradient Snapper
  function refineEndocardialEdge(grayImg, cols, rows, pt, normal, maxShiftPx = 2.5) {
    let bestShift = 0;
    let maxGrad = -Infinity;
    for (let s = -maxShiftPx; s <= maxShiftPx; s += 0.5) {
      const inX = Math.round(pt.x + normal.nx * (s - 1.5));
      const inY = Math.round(pt.y + normal.ny * (s - 1.5));
      const outX = Math.round(pt.x + normal.nx * (s + 1.5));
      const outY = Math.round(pt.y + normal.ny * (s + 1.5));
      if (inX < 1 || inX >= cols - 1 || inY < 1 || inY >= rows - 1 ||
          outX < 1 || outX >= cols - 1 || outY < 1 || outY >= rows - 1) continue;
      const lumIn = grayImg[inY * cols + inX];
      const lumOut = grayImg[outY * cols + outX];
      const grad = lumOut - lumIn;
      if (grad > maxGrad && lumIn < 90 && lumOut > 25) {
        maxGrad = grad;
        bestShift = s;
      }
    }
    const edgeConf = maxGrad > 12 ? Math.min(0.45, maxGrad / 80) : 0;
    return {
      dx: normal.nx * bestShift * edgeConf,
      dy: normal.ny * bestShift * edgeConf
    };
  }

  // Decomposed Normal/Tangential Displacement Solver:
  // 1) Anchors mitral annuli (0, 36) and apical cap (18) to user-traced trajectory
  // 2) Enforces a smooth base-to-apex tangential displacement field (eliminating tick-mark sliding & 0% vs -38% accordion artifacts)
  // 3) Preserves real regional hypokinesis/akinesis along the normal (radial thickening) axis where speckle confidence is high
  function solveTomTecDisplacementField(curvePrev, rawPts, predPts, confs, anchorTargets, iterations = 16) {
    const n = curvePrev.length;
    const normals = getOutwardNormals(curvePrev);

    // Decompose raw image-matched displacement and prior predicted displacement into Normal & Tangential components
    const dispNorm = new Float64Array(n);
    const dispTang = new Float64Array(n);
    const priorNorm = new Float64Array(n);
    const priorTang = new Float64Array(n);

    for (let i = 0; i < n; i++) {
      const nx = normals[i].nx, ny = normals[i].ny;
      const tx = -ny, ty = nx; // Unit tangent along curve

      const rdx = rawPts[i].x - curvePrev[i].x;
      const rdy = rawPts[i].y - curvePrev[i].y;
      dispNorm[i] = rdx * nx + rdy * ny;
      dispTang[i] = rdx * tx + rdy * ty;

      const pdx = predPts[i].x - curvePrev[i].x;
      const pdy = predPts[i].y - curvePrev[i].y;
      priorNorm[i] = pdx * nx + pdy * ny;
      priorTang[i] = pdx * tx + pdy * ty;
    }

    // Lock anatomical anchors (0 = Left Annulus, 18 = Apex, 36 = Right Annulus)
    const lockIndices = [0, 18, 36];
    lockIndices.forEach(idx => {
      const nx = normals[idx].nx, ny = normals[idx].ny;
      const tx = -ny, ty = nx;
      const adx = anchorTargets[idx].x - curvePrev[idx].x;
      const ady = anchorTargets[idx].y - curvePrev[idx].y;
      dispNorm[idx] = adx * nx + ady * ny;
      dispTang[idx] = adx * tx + ady * ty;
      priorNorm[idx] = dispNorm[idx];
      priorTang[idx] = dispTang[idx];
    });

    const curN = Float64Array.from(dispNorm);
    const curT = Float64Array.from(dispTang);

    for (let iter = 0; iter < iterations; iter++) {
      const nextN = Float64Array.from(curN);
      const nextT = Float64Array.from(curT);

      for (let i = 0; i < n; i++) {
        if (i === 0 || i === 18 || i === 36) continue;

        const wData = Math.max(0.05, Math.min(0.95, confs[i]));

        // Normal (radial inward thickening): adaptive elasticity preserves true RWMA when speckle confidence is strong
        const wNormData = 0.25 + 0.65 * wData;
        const lapN = 0.5 * (curN[i - 1] + curN[i + 1]) - curN[i];
        const pullPriorN = priorNorm[i] - curN[i];
        const pullDataN = dispNorm[i] - curN[i];
        const stiffNorm = 0.65 * (1.0 - 0.65 * wData);
        nextN[i] += 0.45 * (wNormData * pullDataN + (1 - wNormData) * 0.6 * pullPriorN + stiffNorm * lapN);

        // Tangential (longitudinal base-to-apex shortening): strong smooth gradient prevents tick-mark bunching/lagging
        const wTangData = 0.15 + 0.40 * wData;
        const lapT = 0.5 * (curT[i - 1] + curT[i + 1]) - curT[i];
        const pullPriorT = priorTang[i] - curT[i];
        const pullDataT = dispTang[i] - curT[i];
        nextT[i] += 0.50 * (wTangData * pullDataT + (1 - wTangData) * 0.75 * pullPriorT + 0.78 * lapT);
      }

      for (let i = 0; i < n; i++) {
        curN[i] = nextN[i];
        curT[i] = nextT[i];
      }
    }

    const solved = curvePrev.map((p, i) => {
      if (i === 0 || i === 18 || i === 36) {
        return { x: anchorTargets[i].x, y: anchorTargets[i].y };
      }
      const nx = normals[i].nx, ny = normals[i].ny;
      const tx = -ny, ty = nx;
      return {
        x: p.x + curN[i] * nx + curT[i] * tx,
        y: p.y + curN[i] * ny + curT[i] * ty
      };
    });

    return regularizeNormalsOnly(solved, 1);
  }

  // Dual-Layer Myocardial Tracking with Velocity Prediction & Narrow Corridor
  function trackMaterialFrameImg(grayPrev, grayNext, cols, rows, curveImg, prevVelImg, priorStepImg, anchorTargets, pxPerMm) {
    const normals = getOutwardNormals(curveImg);
    const offsetSubEndo = Math.max(2.0, 1.5 * pxPerMm);
    const offsetMidMyo = Math.max(4.5, 3.2 * pxPerMm);
    const halfWin = Math.max(10, Math.round(3.0 * pxPerMm));

    const rawPts = [];
    const confs = [];
    const predPts = [];

    for (let k = 0; k < curveImg.length; k++) {
      const p = curveImg[k];
      const nrm = normals[k];

      const predDx = 0.55 * prevVelImg[k].dx + 0.45 * priorStepImg[k].dx;
      const predDy = 0.55 * prevVelImg[k].dy + 0.45 * priorStepImg[k].dy;
      predPts.push({ x: p.x + predDx, y: p.y + predDy });

      if (k === 0 || k === 18 || k === 36) {
        rawPts.push({ x: anchorTargets[k].x, y: anchorTargets[k].y });
        confs.push(1.0);
        continue;
      }

      // Layer 1: Subendocardial speckles
      const c1x = Math.round(p.x + nrm.nx * offsetSubEndo);
      const c1y = Math.round(p.y + nrm.ny * offsetSubEndo);
      const coarse1 = znccMatch2D(grayPrev, grayNext, cols, rows, c1x, c1y, halfWin, 4, 2, predDx, predDy);
      const fine1 = znccMatch2D(grayPrev, grayNext, cols, rows, c1x, c1y, halfWin, 2, 1, coarse1.dx, coarse1.dy);

      // Layer 2: Mid-myocardial speckles
      const c2x = Math.round(p.x + nrm.nx * offsetMidMyo);
      const c2y = Math.round(p.y + nrm.ny * offsetMidMyo);
      const coarse2 = znccMatch2D(grayPrev, grayNext, cols, rows, c2x, c2y, halfWin, 4, 2, predDx, predDy);
      const fine2 = znccMatch2D(grayPrev, grayNext, cols, rows, c2x, c2y, halfWin, 2, 1, coarse2.dx, coarse2.dy);

      const wSum = fine1.conf + fine2.conf;
      let matchDx = predDx;
      let matchDy = predDy;
      let combinedConf = 0.05;

      if (wSum > 0.08) {
        matchDx = (fine1.dx * fine1.conf + fine2.dx * fine2.conf) / wSum;
        matchDy = (fine1.dy * fine1.conf + fine2.dy * fine2.conf) / wSum;
        combinedConf = Math.max(fine1.conf, fine2.conf) * 0.7 + (wSum / 2) * 0.3;
      }

      const residualX = matchDx - predDx;
      const residualY = matchDy - predDy;
      const resMag = Math.hypot(residualX, residualY);
      const maxJump = Math.max(3.5, 2.2 * pxPerMm);
      if (resMag > maxJump) {
        matchDx = predDx + (residualX / resMag) * maxJump;
        matchDy = predDy + (residualY / resMag) * maxJump;
        combinedConf *= 0.4;
      }

      const candPt = { x: p.x + matchDx, y: p.y + matchDy };
      const edgeSnap = refineEndocardialEdge(grayNext, cols, rows, candPt, nrm, Math.max(2.0, 1.2 * pxPerMm));

      rawPts.push({
        x: candPt.x + edgeSnap.dx,
        y: candPt.y + edgeSnap.dy
      });
      confs.push(combinedConf);
    }

    const solvedCurve = solveTomTecDisplacementField(curveImg, rawPts, predPts, confs, anchorTargets, 16);
    const nextVel = solvedCurve.map((sp, k) => ({
      dx: sp.x - curveImg[k].x,
      dy: sp.y - curveImg[k].y
    }));

    return { curve: solvedCurve, vel: nextVel };
  }

  function updateStrainLabels(viewKey) {
    const v = strainStore[viewKey];
    const lblEl = document.getElementById(`lblStrain${viewKey}`);
    if (!lblEl) return;
    if (v.glsPeak !== null) {
      const color = v.glsPeak <= -18 ? '#4ade80' : (v.glsPeak <= -15 ? '#fbbf24' : '#fb7185');
      lblEl.innerHTML = `${v.title} GLS: <strong style="color:${color};">${v.glsPeak.toFixed(1)}%</strong>`;
    } else if (v.edPtsScreen && v.esPtsScreen) {
      lblEl.innerHTML = `${v.title} <span style="color:#38bdf8;">[ED+ES ✓]</span>`;
    } else if (v.edPtsScreen) {
      lblEl.innerHTML = `${v.title} <span style="color:#7dd3fc;">[ED ✓]</span>`;
    } else if (v.esPtsScreen) {
      lblEl.innerHTML = `${v.title} <span style="color:#86efac;">[ES ✓]</span>`;
    } else {
      lblEl.textContent = `${v.title} GLS`;
    }
  }

  function syncStrainViewToSimpsonEF(viewKey) {
    if (viewKey !== '4c' && viewKey !== '2c') return;
    const v = strainStore[viewKey];

    if (v.edPtsScreen && v.edPtsScreen.length >= 5) {
      const edScale = v.edScaleCmPerPx || v.esScaleCmPerPx || getActiveDistScale();
      const edTag = viewKey === '4c' ? 'edv4' : 'edv2';
      const pFirst = v.edPtsScreen[0];
      const pLast = v.edPtsScreen[v.edPtsScreen.length - 1];
      const midBase = { x: (pFirst.x + pLast.x) / 2, y: (pFirst.y + pLast.y) / 2 };
      const apexPt = v.edPtsScreen[Math.floor(v.edPtsScreen.length / 2)];

      drawnShapes = drawnShapes.filter(s => s.tag !== edTag);
      drawnShapes.push({
        type: 'simpson', subType: 'area', tag: edTag, itemId: `vol_${edTag}`,
        cmPerPixel: edScale, visible: false, pts: v.edPtsScreen.map(p => ({ ...p })),
        color: '#38bdf8', fillColor: 'rgba(56,189,248,0.18)'
      });
      drawnShapes.push({
        type: 'line', subType: 'length', tag: edTag, itemId: `vol_${edTag}`,
        cmPerPixel: edScale, visible: false, pts: [midBase, { ...apexPt }],
        color: '#f59e0b'
      });
      tryComputeVolume(edTag);
    }

    if (v.esPtsScreen && v.esPtsScreen.length >= 5) {
      const esScale = v.esScaleCmPerPx || v.edScaleCmPerPx || getActiveDistScale();
      const esTag = viewKey === '4c' ? 'esv4' : 'esv2';
      const pFirst = v.esPtsScreen[0];
      const pLast = v.esPtsScreen[v.esPtsScreen.length - 1];
      const midBase = { x: (pFirst.x + pLast.x) / 2, y: (pFirst.y + pLast.y) / 2 };
      const apexPt = v.esPtsScreen[Math.floor(v.esPtsScreen.length / 2)];

      drawnShapes = drawnShapes.filter(s => s.tag !== esTag);
      drawnShapes.push({
        type: 'simpson', subType: 'area', tag: esTag, itemId: `vol_${esTag}`,
        cmPerPixel: esScale, visible: false, pts: v.esPtsScreen.map(p => ({ ...p })),
        color: '#4ade80', fillColor: 'rgba(74,222,128,0.18)'
      });
      drawnShapes.push({
        type: 'line', subType: 'length', tag: esTag, itemId: `vol_${esTag}`,
        cmPerPixel: esScale, visible: false, pts: [midBase, { ...apexPt }],
        color: '#f59e0b'
      });
      tryComputeVolume(esTag);
    }
  }

  function clearStrainView(viewKey) {
    if (activeLoopState && activeLoopState.viewKey === viewKey) stopStrainLoop();
    const v = strainStore[viewKey];
    const thick = v.thickMm;
    strainStore[viewKey] = createEmptyStrainView(viewKey, v.title, v.segNames);
    strainStore[viewKey].thickMm = thick;
    drawnShapes = drawnShapes.filter(s => s.tag !== `strain${viewKey}_ed` && s.tag !== `strain${viewKey}_es` && s.tag !== `strain${viewKey}_tracked`);
    measItems = measItems.filter(m => m.id !== `strain_${viewKey}`);
    if (selectedItemId === `strain_${viewKey}`) {
      selectedItemId = measItems.length > 0 ? measItems[measItems.length - 1].id : null;
    }
    updateStrainLabels(viewKey);
    renderMeasItemsBar();
    if (mode === 'adjust') renderFocusSelector();
    redrawCanvas();
    st(`🗑️ Cleared ${v.title} strain contours & tracking.`);
  }

  async function runStrainTrackingForView(viewKey) {
    stopStrainLoop();
    const v = strainStore[viewKey];
    if (!v.edPtsScreen || !v.esPtsScreen) {
      st(`⚠️ Trace both <strong>${v.title} ED</strong> and <strong>${v.title} ES</strong> contours first, then click <strong>⚡ Track</strong>.`);
      return;
    }

    const ctxObj = getActiveCornerstoneContext();
    if (!ctxObj) {
      st("⚠️ Active PACS cine viewport not found.");
      return;
    }

    const { cs, vp, cols, rows, imgPxPerCssPxY, imgToScreen, screenToImg } = ctxObj;
    const imgIds = typeof vp.getImageIds === 'function' ? vp.getImageIds() : [];
    if (imgIds.length < 2) {
      st("⚠️ Multi-frame cine clip required for speckle tracking (only 1 frame found).");
      return;
    }

    let scale = v.edScaleCmPerPx || v.esScaleCmPerPx || getActiveDistScale();
    if (!v.edScaleCmPerPx) v.edScaleCmPerPx = scale;
    if (!v.esScaleCmPerPx) v.esScaleCmPerPx = scale;

    const thickMm = parseFloat(strainThickSelect.value) || 3.0;
    v.thickMm = thickMm;

    const thickScreenPx = scale ? ((thickMm / 10) / scale) : 10;
    const pxPerMm = scale ? ((0.1 / scale) * imgPxPerCssPxY) : (3.3 * imgPxPerCssPxY);

    const edF = v.edFrame != null ? v.edFrame : 0;
    const esF = v.esFrame != null ? v.esFrame : Math.min(imgIds.length - 1, edF + 15);
    if (edF === esF) {
      st("⚠️ ED and ES were locked on the exact same frame. Scroll to the ES frame before locking ES.");
      return;
    }

    st(`⏳ Running TomTec-Style Endocardial 2D Speckle Tracking on <strong>${v.title}</strong> across Frames ${edF + 1} → ${esF + 1}...`);

    const step = esF > edF ? 1 : -1;
    const frameList = [];
    for (let f = edF; step > 0 ? f <= esF : f >= esF; f += step) frameList.push(f);
    const N = frameList.length;

    const grays = [];
    for (const f of frameList) {
      const img = await cs.imageLoader.loadAndCacheImage(imgIds[f]);
      const rgb = img.getPixelData();
      const strideBytes = Math.max(1, Math.round(rgb.length / (cols * rows)));
      const gray = new Float32Array(cols * rows);
      if (strideBytes >= 3) {
        for (let i = 0, j = 0; i < gray.length; i++, j += strideBytes) {
          gray[i] = 0.299 * rgb[j] + 0.587 * rgb[j + 1] + 0.114 * rgb[j + 2];
        }
      } else {
        for (let i = 0; i < gray.length; i++) gray[i] = rgb[i];
      }
      grays.push(gray);
    }

    const edCurveImg = v.edPtsScreen.map(p => screenToImg(p.x, p.y));
    const esCurveImg = v.esPtsScreen.map(p => screenToImg(p.x, p.y));

    // Cosine-eased physiologic systolic timing profile (0 at ED -> 1 at ES)
    function getTimedAnchorCurve(tNorm) {
      const ease = 0.5 * (1 - Math.cos(Math.PI * tNorm));
      return edCurveImg.map((ep, k) => ({
        x: ep.x + (esCurveImg[k].x - ep.x) * ease,
        y: ep.y + (esCurveImg[k].y - ep.y) * ease
      }));
    }

    // Forward pass (ED -> ES)
    const fwd = [edCurveImg.map(p => ({ ...p }))];
    let curVelFwd = edCurveImg.map((ep, k) => ({
      dx: (esCurveImg[k].x - ep.x) / Math.max(1, N - 1),
      dy: (esCurveImg[k].y - ep.y) / Math.max(1, N - 1)
    }));

    for (let i = 0; i < N - 1; i++) {
      const prevAnchor = getTimedAnchorCurve(i / Math.max(1, N - 1));
      const nextAnchor = getTimedAnchorCurve((i + 1) / Math.max(1, N - 1));
      const priorStep = nextAnchor.map((np, k) => ({
        dx: np.x - prevAnchor[k].x,
        dy: np.y - prevAnchor[k].y
      }));
      const res = trackMaterialFrameImg(grays[i], grays[i + 1], cols, rows, fwd[i], curVelFwd, priorStep, nextAnchor, pxPerMm);
      fwd.push(res.curve);
      curVelFwd = res.vel;
    }

    // Backward pass (ES -> ED) anchored directly to user-traced ES endocardium
    const bwd = new Array(N);
    bwd[N - 1] = esCurveImg.map(p => ({ ...p }));
    let curVelBwd = esCurveImg.map((sp, k) => ({
      dx: (edCurveImg[k].x - sp.x) / Math.max(1, N - 1),
      dy: (edCurveImg[k].y - sp.y) / Math.max(1, N - 1)
    }));

    for (let i = N - 1; i > 0; i--) {
      const prevAnchor = getTimedAnchorCurve(i / Math.max(1, N - 1));
      const nextAnchor = getTimedAnchorCurve((i - 1) / Math.max(1, N - 1));
      const priorStep = nextAnchor.map((np, k) => ({
        dx: np.x - prevAnchor[k].x,
        dy: np.y - prevAnchor[k].y
      }));
      const res = trackMaterialFrameImg(grays[i], grays[i - 1], cols, rows, bwd[i], curVelBwd, priorStep, nextAnchor, pxPerMm);
      bwd[i - 1] = res.curve;
      curVelBwd = res.vel;
    }

    // Cosine-eased bidirectional fusion (exact closure on ED and ES)
    const trackedImg = [];
    for (let i = 0; i < N; i++) {
      const t = i / Math.max(1, N - 1);
      const alpha = 0.5 * (1 - Math.cos(Math.PI * t));
      trackedImg.push(fwd[i].map((fp, k) => ({
        x: (1 - alpha) * fp.x + alpha * bwd[i][k].x,
        y: (1 - alpha) * fp.y + alpha * bwd[i][k].y
      })));
    }

    // Two-pass zero-phase temporal smoothing across interior frames
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < N - 1; i++) {
        trackedImg[i] = trackedImg[i].map((p, k) => ({
          x: 0.25 * trackedImg[i - 1][k].x + 0.5 * p.x + 0.25 * trackedImg[i + 1][k].x,
          y: 0.25 * trackedImg[i - 1][k].y + 0.5 * p.y + 0.25 * trackedImg[i + 1][k].y
        }));
      }
    }

    v.trackedFramesScreen = trackedImg.map(curve => curve.map(p => imgToScreen(p.x, p.y)));

    // Compute Lagrangian Longitudinal Strain strictly along the inner endocardial border (TomTec Endo mode)
    const segLenEd = new Array(6).fill(0);
    for (let s = 0; s < 6; s++) {
      for (let k = s * 6; k < (s + 1) * 6; k++) {
        segLenEd[s] += Math.hypot(edCurveImg[k + 1].x - edCurveImg[k].x, edCurveImg[k + 1].y - edCurveImg[k].y);
      }
    }
    const totalEd = segLenEd.reduce((a, b) => a + b, 0);

    const segCurves = Array.from({ length: 6 }, () => [0]);
    const glsCurve = [0];

    for (let i = 1; i < N; i++) {
      let totLen = 0;
      for (let s = 0; s < 6; s++) {
        let len = 0;
        for (let k = s * 6; k < (s + 1) * 6; k++) {
          len += Math.hypot(trackedImg[i][k + 1].x - trackedImg[i][k].x, trackedImg[i][k + 1].y - trackedImg[i][k].y);
        }
        totLen += len;
        const stVal = ((len - segLenEd[s]) / segLenEd[s]) * 100;
        segCurves[s].push(stVal);
      }
      const glsVal = ((totLen - totalEd) / totalEd) * 100;
      glsCurve.push(glsVal);
    }

    // End-Systolic Strain (ES frame, matching TomTec End-Systolic Longitudinal Strain)
    const segEs = segCurves.map(arr => arr[arr.length - 1]);
    const esGls = glsCurve[glsCurve.length - 1];

    v.segPeakStrains = segEs;
    v.segCurves = segCurves;
    v.glsPeak = esGls;
    v.glsCurve = glsCurve;

    drawnShapes = drawnShapes.filter(s => s.tag !== `strain${viewKey}_tracked`);
    drawnShapes.push({
      type: 'strain_band',
      subType: 'strain_tracked',
      tag: `strain${viewKey}_tracked`,
      itemId: `strain_${viewKey}`,
      thickMm,
      cmPerPixel: scale,
      visible: true,
      pts: v.trackedFramesScreen[N - 1].map(p => ({ ...p })),
      segStrains: segEs,
      progress: 1.0,
      color: '#22c55e',
      fillColor: 'rgba(220, 38, 38, 0.30)'
    });

    updateStrainLabels(viewKey);
    syncStrainViewToSimpsonEF(viewKey);

    const segSummaryHtml = v.segNames.map((nm, idx) => `• ${nm}: <strong>${segEs[idx].toFixed(1)}%</strong>`).join('<br>');
    const globalSummary = computeGlobalStrainSummary();
    const efMetrics = computeEFMetrics();
    let efLine = '';
    if (efMetrics.efBiDisk !== null) {
      efLine = `<br>🫀 <strong>Biplane Simpson EF: ${efMetrics.efBiDisk.toFixed(1)}%</strong> (EDV ${efMetrics.edvBiDisk.toFixed(0)} mL / ESV ${efMetrics.esvBiDisk.toFixed(0)} mL)`;
    } else if (viewKey === '4c' && efMetrics.ef4Disk !== null) {
      efLine = `<br>🫀 <strong>4C Simpson EF: ${efMetrics.ef4Disk.toFixed(1)}%</strong> (EDV ${volStore.edv4.volDisk.toFixed(0)} mL / ESV ${volStore.esv4.volDisk.toFixed(0)} mL)`;
    } else if (viewKey === '2c' && efMetrics.ef2Disk !== null) {
      efLine = `<br>🫀 <strong>2C Simpson EF: ${efMetrics.ef2Disk.toFixed(1)}%</strong> (EDV ${volStore.edv2.volDisk.toFixed(0)} mL / ESV ${volStore.esv2.volDisk.toFixed(0)} mL)`;
    }

    const html = `🍩 <strong style="color:#fb7185;">${v.title} GLS: ${esGls.toFixed(1)}%</strong> (${thickMm}mm band — looping non-stop)<br>${segSummaryHtml}${globalSummary.htmlLine}${efLine}`;
    upsertMeasItem({
      id: `strain_${viewKey}`,
      kind: 'strain',
      tag: viewKey,
      label: `${v.title} GLS (${esGls.toFixed(1)}%)`,
      color: '#fb7185',
      summaryHtml: html,
      plainText: `${v.title} GLS: ${esGls.toFixed(1)}% (${v.segNames.map((nm, i) => `${nm}: ${segEs[i].toFixed(1)}%`).join(', ')})`
    });
    st(html);

    startStrainLoop(viewKey, frameList, v.trackedFramesScreen, thickScreenPx, vp);
  }

  function computeGlobalStrainSummary() {
    const trackedViews = ['4c', '3c', '2c']
      .map(vk => strainStore[vk])
      .filter(v => v.glsPeak !== null && Array.isArray(v.segPeakStrains));
    if (trackedViews.length === 0) {
      return { avgGls: null, htmlLine: '' };
    }

    const avgGls = trackedViews.reduce((acc, v) => acc + v.glsPeak, 0) / trackedViews.length;

    return {
      avgGls,
      htmlLine: `<br>🎯 <strong>Global Longitudinal Strain (GLS): ${avgGls.toFixed(1)}%</strong>`
    };
  }

  // TomTec Clinical Bullseye Color Ramp:
  // Deep Red = Very high negative strain (<= -20%), Red/Pink = Moderate/Reduced (-10% to -18%),
  // Pale/Light Blue = Akinetic (~0% to -5%), Deep Blue = Dyskinetic (> 0%)
  function getStrainRgb(val) {
    if (val === null || val === undefined || isNaN(val)) return [30, 41, 59];
    const stops = [
      { v: -22, r: 153, g: 27,  b: 27  }, // Deep Crimson Red
      { v: -18, r: 220, g: 38,  b: 38  }, // Bright Red
      { v: -14, r: 239, g: 68,  b: 68  }, // Medium Red
      { v: -10, r: 248, g: 113, b: 113 }, // Light Red / Coral
      { v: -6,  r: 252, g: 165, b: 165 }, // Pale Pink
      { v: -2,  r: 186, g: 230, b: 253 }, // Very Light Blue
      { v: 0,   r: 56,  g: 189, b: 248 }, // Sky Blue (Akinetic)
      { v: 5,   r: 29,  g: 78,  b: 216 }  // Deep Blue (Dyskinetic)
    ];
    if (val <= stops[0].v) return [stops[0].r, stops[0].g, stops[0].b];
    const last = stops[stops.length - 1];
    if (val >= last.v) return [last.r, last.g, last.b];
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i], b = stops[i + 1];
      if (val >= a.v && val <= b.v) {
        const t = (val - a.v) / (b.v - a.v);
        return [
          Math.round(a.r + (b.r - a.r) * t),
          Math.round(a.g + (b.g - a.g) * t),
          Math.round(a.b + (b.b - a.b) * t)
        ];
      }
    }
    return [220, 38, 38];
  }

  function getStrainColor(val, alpha = 1.0) {
    const [r, g, b] = getStrainRgb(val);
    return alpha < 1.0 ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
  }

  function getStrainTextColor(val) {
    if (val === null || val === undefined || isNaN(val)) return '#94a3b8';
    if (val <= -13 || val > 0.5) return '#ffffff';
    return '#0f172a';
  }

  // Render TomTec-Style Smoothly Interpolated 18-Segment Bull's-Eye Heatmap
  function renderTomTecBullseyeHeatmap(bCanvas, walls, avgGls) {
    const bCtx = bCanvas.getContext('2d');
    const w = bCanvas.width;
    const h = bCanvas.height;
    bCtx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2 + 4;
    const rMax = 152;
    const rMidBoundary = 102;
    const rApicalBoundary = 52;

    // Pixel-level radial + angular bilinear interpolation across the closed 18-segment circle
    const imgData = bCtx.createImageData(w, h);
    const data = imgData.data;

    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const dx = px - cx;
        const dy = py - cy;
        const r = Math.hypot(dx, dy);
        if (r > rMax) continue;

        // Angle normalized so 12 o'clock (Anterior) center is sector 0
        let ang = Math.atan2(dy, dx) - (-Math.PI / 2 - Math.PI / 6);
        while (ang < 0) ang += Math.PI * 2;
        while (ang >= Math.PI * 2) ang -= Math.PI * 2;

        const sectorFloat = (ang / (Math.PI * 2)) * 6;
        const s0 = Math.floor(sectorFloat) % 6;
        const s1 = (s0 + 1) % 6;
        const sFrac = sectorFloat - Math.floor(sectorFloat);
        // Smooth cosine blend across angular boundaries
        const angBlend = 0.5 * (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, (sFrac - 0.15) / 0.70))));

        // Radial coordinate u in [0, 3]: 0..1 = Apical, 1..2 = Mid, 2..3 = Basal
        let u;
        if (r <= rApicalBoundary) u = 0.5 * (r / rApicalBoundary);
        else if (r <= rMidBoundary) u = 0.5 + ((r - rApicalBoundary) / (rMidBoundary - rApicalBoundary));
        else u = 1.5 + ((r - rMidBoundary) / (rMax - rMidBoundary));
        u = Math.max(0, Math.min(2, u));

        const r0 = Math.floor(u);
        const r1 = Math.min(2, r0 + 1);
        const rFrac = u - r0;

        const getWallRingVal = (wIdx, ringIdx) => {
          const wallObj = walls[wIdx];
          if (ringIdx === 0) return wallObj.apical;
          if (ringIdx === 1) return wallObj.mid;
          return wallObj.basal;
        };

        const v00 = getWallRingVal(s0, r0);
        const v10 = getWallRingVal(s1, r0);
        const v01 = getWallRingVal(s0, r1);
        const v11 = getWallRingVal(s1, r1);

        const validVals = [v00, v10, v01, v11].filter(v => v !== null && !isNaN(v));
        let rgb;
        if (validVals.length === 0) {
          rgb = [30, 41, 59];
        } else {
          const fallback = validVals.reduce((a, b) => a + b, 0) / validVals.length;
          const a00 = v00 ?? fallback;
          const a10 = v10 ?? fallback;
          const a01 = v01 ?? fallback;
          const a11 = v11 ?? fallback;

          const topVal = a00 * (1 - angBlend) + a10 * angBlend;
          const botVal = a01 * (1 - angBlend) + a11 * angBlend;
          const interpVal = topVal * (1 - rFrac) + botVal * rFrac;
          rgb = getStrainRgb(interpVal);
        }

        const idx = (py * w + px) * 4;
        data[idx] = rgb[0];
        data[idx + 1] = rgb[1];
        data[idx + 2] = rgb[2];
        data[idx + 3] = 255;
      }
    }
    bCtx.putImageData(imgData, 0, 0);

    // Crisp TomTec-style segment grid lines & outer border
    bCtx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
    bCtx.lineWidth = 1.6;
    [rApicalBoundary, rMidBoundary, rMax].forEach(rad => {
      bCtx.beginPath();
      bCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      bCtx.stroke();
    });

    for (let idx = 0; idx < 6; idx++) {
      const ang = -Math.PI / 2 - Math.PI / 6 + idx * (Math.PI / 3);
      bCtx.beginPath();
      bCtx.moveTo(cx, cy);
      bCtx.lineTo(cx + rMax * Math.cos(ang), cy + rMax * Math.sin(ang));
      bCtx.stroke();
    }

    // Segment strain values & anatomical wall labels
    walls.forEach((wallObj, idx) => {
      const startAng = -Math.PI / 2 - Math.PI / 6 + idx * (Math.PI / 3);
      const midAng = startAng + Math.PI / 6;

      const ringPositions = [
        { rMid: rApicalBoundary * 0.62, val: wallObj.apical },
        { rMid: (rApicalBoundary + rMidBoundary) / 2, val: wallObj.mid },
        { rMid: (rMidBoundary + rMax) / 2, val: wallObj.basal }
      ];

      ringPositions.forEach(rp => {
        const tx = cx + rp.rMid * Math.cos(midAng);
        const ty = cy + rp.rMid * Math.sin(midAng);
        bCtx.fillStyle = getStrainTextColor(rp.val);
        bCtx.font = 'bold 11px sans-serif';
        bCtx.textAlign = 'center';
        bCtx.textBaseline = 'middle';
        bCtx.fillText(rp.val !== null ? `${rp.val.toFixed(1)}` : '—', tx, ty);
      });

      const lx = cx + (rMax + 20) * Math.cos(midAng);
      const ly = cy + (rMax + 20) * Math.sin(midAng);
      bCtx.fillStyle = '#cbd5e1';
      bCtx.font = 'bold 10px sans-serif';
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillText(wallObj.name, lx, ly);
    });
  }

  function showStrainBullseyeModal() {
    stopStrainLoop();
    const existing = document.getElementById('echoBullseyeModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'echoBullseyeModal';
    modal.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:570px;max-width:95vw;max-height:90vh;background:#0f172a;border:1px solid #fb7185;border-radius:12px;padding:18px;color:#f8fafc;z-index:2000002;box-shadow:0 20px 50px rgba(0,0,0,0.85);font-family:sans-serif;overflow-y:auto;user-select:text;';

    const summary = computeGlobalStrainSummary();
    const ef = computeEFMetrics();

    const s4 = strainStore['4c'].segPeakStrains;
    const s2 = strainStore['2c'].segPeakStrains;
    const s3 = strainStore['3c'].segPeakStrains;

    const walls = [
      { name: 'Anterior', basal: s2 ? s2[5] : null, mid: s2 ? s2[4] : null, apical: s2 ? s2[3] : null },
      { name: 'AntLat',   basal: s4 ? s4[5] : null, mid: s4 ? s4[4] : null, apical: s4 ? s4[3] : null },
      { name: 'InfLat',   basal: s3 ? s3[0] : null, mid: s3 ? s3[1] : null, apical: s3 ? s3[2] : null },
      { name: 'Inferior', basal: s2 ? s2[0] : null, mid: s2 ? s2[1] : null, apical: s2 ? s2[2] : null },
      { name: 'InfSept',  basal: s4 ? s4[0] : null, mid: s4 ? s4[1] : null, apical: s4 ? s4[2] : null },
      { name: 'AntSept',  basal: s3 ? s3[5] : null, mid: s3 ? s3[4] : null, apical: s3 ? s3[3] : null }
    ];

    const glsText = summary.avgGls !== null ? `${summary.avgGls.toFixed(1)}%` : 'Not Tracked Yet';
    const perViewGlsHtml = ['4c', '3c', '2c']
      .map(vk => strainStore[vk])
      .filter(v => v.glsPeak !== null)
      .map(v => `${v.title}: <b>${v.glsPeak.toFixed(1)}%</b>`)
      .join(' | ');

    let efHtmlLines = [];
    if (ef.efBiDisk !== null) {
      efHtmlLines.push(`<strong style="color:#4ade80;font-size:14px;">Biplane EF: ${ef.efBiDisk.toFixed(1)}%</strong> <span style="font-size:11px;color:#cbd5e1;">(EDV ${ef.edvBiDisk.toFixed(0)} mL | ESV ${ef.esvBiDisk.toFixed(0)} mL)</span>`);
    }
    if (ef.ef4Disk !== null) {
      efHtmlLines.push(`<span style="font-size:11px;color:#38bdf8;">4C EF: <b>${ef.ef4Disk.toFixed(1)}%</b> (EDV ${volStore.edv4.volDisk.toFixed(0)} / ESV ${volStore.esv4.volDisk.toFixed(0)} mL)</span>`);
    }
    if (ef.ef2Disk !== null) {
      efHtmlLines.push(`<span style="font-size:11px;color:#38bdf8;">2C EF: <b>${ef.ef2Disk.toFixed(1)}%</b> (EDV ${volStore.edv2.volDisk.toFixed(0)} / ESV ${volStore.esv2.volDisk.toFixed(0)} mL)</span>`);
    }
    const efDisplayHtml = efHtmlLines.length > 0 ? efHtmlLines.join('<br>') : '<strong style="color:#94a3b8;">Trace A4C / A2C ED & ES</strong>';

    modal.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:10px;">
        <strong style="color:#fb7185;font-size:15px;">🍩 18-Segment LV Longitudinal Strain Bullseye</strong>
        <button id="closeBullseyeModal" style="background:#ef4444;border:none;color:white;padding:3px 9px;border-radius:4px;cursor:pointer;font-size:11px;font-weight:bold;">✕</button>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;background:#1e293b;padding:10px;border-radius:6px;font-size:12px;">
        <div>
          <span style="color:#94a3b8;">Global Longitudinal Strain (GLS):</span><br>
          <strong style="font-size:16px;color:#4ade80;">${glsText}</strong>
          ${perViewGlsHtml ? `<div style="font-size:11px;color:#e2e8f0;margin-top:3px;">${perViewGlsHtml}</div>` : ''}
        </div>
        <div>
          <span style="color:#94a3b8;">Simpson's Method of Disks EF:</span><br>
          ${efDisplayHtml}
        </div>
      </div>

      <div style="display:flex;flex-direction:column;align-items:center;margin-bottom:10px;">
        <canvas id="bullseyeCanvas" width="380" height="360" style="max-width:100%;"></canvas>
        <div style="display:flex;align-items:center;gap:6px;font-size:10px;color:#cbd5e1;margin-top:4px;">
          <span>-22% (High Strain)</span>
          <div style="width:160px;height:10px;border-radius:3px;background:linear-gradient(90deg, #991b1b 0%, #dc2626 28%, #f87171 52%, #fca5a5 68%, #bae6fd 82%, #38bdf8 92%, #1d4ed8 100%);border:1px solid #475569;"></div>
          <span>+5% (Low / Dyskinetic)</span>
        </div>
      </div>

      <div style="background:#020617;border:1px solid #334155;border-radius:6px;padding:8px;margin-bottom:10px;">
        <div style="font-size:11px;color:#38bdf8;font-weight:bold;margin-bottom:4px;">📈 Segmental Strain-Time Curves (Systolic Shortening %):</div>
        <canvas id="strainCurvesCanvas" width="500" height="150" style="width:100%;height:150px;"></canvas>
      </div>

      <div style="display:flex;gap:8px;">
        <button id="copyStrainBtn" style="flex:1;background:#be123c;border:none;color:white;padding:8px;border-radius:5px;cursor:pointer;font-size:12px;font-weight:bold;">📋 Copy Strain & EF Summary</button>
        <button id="closeBullseyeBtn" style="flex:1;background:#334155;border:none;color:white;padding:8px;border-radius:5px;cursor:pointer;font-size:12px;">Close</button>
      </div>
    `;

    document.body.appendChild(modal);

    const bCanvas = document.getElementById('bullseyeCanvas');
    renderTomTecBullseyeHeatmap(bCanvas, walls, summary.avgGls);

    const cCanvas = document.getElementById('strainCurvesCanvas');
    const cCtx = cCanvas.getContext('2d');
    const padL = 34, padR = 12, padT = 12, padB = 20;
    const plotW = cCanvas.width - padL - padR;
    const plotH = cCanvas.height - padT - padB;

    const yMax = 5, yMin = -28;
    function mapY(val) {
      const clamped = Math.max(yMin, Math.min(yMax, val));
      return padT + ((yMax - clamped) / (yMax - yMin)) * plotH;
    }

    cCtx.strokeStyle = '#334155';
    cCtx.lineWidth = 1;
    [0, -10, -20].forEach(tick => {
      const y = mapY(tick);
      cCtx.beginPath();
      cCtx.moveTo(padL, y);
      cCtx.lineTo(padL + plotW, y);
      cCtx.stroke();
      cCtx.fillStyle = '#94a3b8';
      cCtx.font = '9px monospace';
      cCtx.textAlign = 'right';
      cCtx.fillText(`${tick}%`, padL - 4, y + 3);
    });

    const curveColors = ['#38bdf8', '#22c55e', '#f59e0b', '#e879f9', '#fb7185', '#2dd4bf'];
    const trackedViews = Object.values(strainStore).filter(v => Array.isArray(v.segCurves));
    if (trackedViews.length === 0) {
      cCtx.fillStyle = '#64748b';
      cCtx.font = '11px sans-serif';
      cCtx.textAlign = 'center';
      cCtx.fillText('Trace ED & ES and click ⚡ Track on A4C, A2C, or A3C to populate curves', cCanvas.width / 2, cCanvas.height / 2);
    } else {
      trackedViews.forEach(v => {
        v.segCurves.forEach((arr, sIdx) => {
          if (!arr || arr.length < 2) return;
          cCtx.beginPath();
          arr.forEach((val, fIdx) => {
            const x = padL + (fIdx / (arr.length - 1)) * plotW;
            const y = mapY(val);
            if (fIdx === 0) cCtx.moveTo(x, y);
            else cCtx.lineTo(x, y);
          });
          cCtx.strokeStyle = curveColors[sIdx % curveColors.length];
          cCtx.lineWidth = 1.6;
          cCtx.stroke();
        });
      });
    }

    document.getElementById('copyStrainBtn').onclick = async () => {
      const lines = [
        'LV Longitudinal Strain & Simpson EF Summary',
        '==========================================='
      ];
      ['4c', '3c', '2c'].forEach(vk => {
        const v = strainStore[vk];
        if (v.glsPeak !== null) {
          lines.push(`${v.title} GLS: ${v.glsPeak.toFixed(1)}%`);
        }
      });
      lines.push(`Global Longitudinal Strain (GLS): ${glsText}`);
      if (ef.efBiDisk !== null) {
        lines.push(`Biplane Simpson EF: ${ef.efBiDisk.toFixed(1)}% (EDV ${ef.edvBiDisk.toFixed(1)} mL | ESV ${ef.esvBiDisk.toFixed(1)} mL)`);
      }
      if (ef.ef4Disk !== null) {
        lines.push(`4C Simpson EF: ${ef.ef4Disk.toFixed(1)}% (EDV ${volStore.edv4.volDisk.toFixed(1)} mL | ESV ${volStore.esv4.volDisk.toFixed(1)} mL)`);
      }
      if (ef.ef2Disk !== null) {
        lines.push(`2C Simpson EF: ${ef.ef2Disk.toFixed(1)}% (EDV ${volStore.edv2.volDisk.toFixed(1)} mL | ESV ${volStore.esv2.volDisk.toFixed(1)} mL)`);
      }
      lines.push('');
      ['4c', '3c', '2c'].forEach(vk => {
        const v = strainStore[vk];
        if (v.glsPeak !== null) {
          lines.push(`${v.title} Segments:`);
          v.segNames.forEach((nm, i) => lines.push(`  - ${nm}: ${v.segPeakStrains[i].toFixed(1)}%`));
        }
      });
      const txt = lines.join('\n');
      try { await navigator.clipboard.writeText(txt); } catch (_) {}
      const btn = document.getElementById('copyStrainBtn');
      btn.textContent = '✅ Copied!';
      setTimeout(() => { if (btn) btn.textContent = '📋 Copy Strain & EF Summary'; }, 1500);
    };

    document.getElementById('closeBullseyeModal').onclick = () => modal.remove();
    document.getElementById('closeBullseyeBtn').onclick = () => modal.remove();
  }

  document.getElementById('btnOpenBullseye').onclick = (e) => {
    e.stopPropagation();
    showStrainBullseyeModal();
  };

  ['4c', '2c', '3c'].forEach(vk => {
    document.getElementById(`lblStrain${vk}`).onclick = (e) => {
      e.stopPropagation();
      const v = strainStore[vk];
      if (v.glsPeak !== null) {
        const segHtml = v.segNames.map((nm, i) => `• ${nm}: <strong>${v.segPeakStrains[i].toFixed(1)}%</strong>`).join('<br>');
        st(`🍩 <strong style="color:#fb7185;">${v.title} GLS: ${v.glsPeak.toFixed(1)}%</strong><br>${segHtml}`);
      } else {
        st(`🍩 <strong>${v.title} Strain</strong>: Click <strong>ED</strong> on end-diastolic frame, trace annulus → apex → annulus, then repeat for <strong>ES</strong> and click <strong>⚡ Track</strong>.`);
      }
    };

    document.getElementById(`btnStrain${vk}Ed`).onclick = (e) => {
      e.stopPropagation();
      clickOsimisPause();
      stopStrainLoop();
      mode = `strain_${vk}_ed`;
      drawnShapes.forEach(s => { if (s.tag === `strain${vk}_es`) s.visible = false; });
      setActiveButton(`btnStrain${vk}Ed`, `${strainStore[vk].title} ED Trace: Click points along endocardium (annulus → apex → annulus), then tap ✅ Finish Trace or double-click.`);
    };

    document.getElementById(`btnStrain${vk}Es`).onclick = (e) => {
      e.stopPropagation();
      clickOsimisPause();
      stopStrainLoop();
      mode = `strain_${vk}_es`;
      drawnShapes.forEach(s => { if (s.tag === `strain${vk}_ed`) s.visible = false; });
      setActiveButton(`btnStrain${vk}Es`, `${strainStore[vk].title} ES Trace: Scroll to ES frame, trace endocardium, then tap ✅ Finish Trace or double-click.`);
    };

    document.getElementById(`btnStrain${vk}Track`).onclick = (e) => {
      e.stopPropagation();
      runStrainTrackingForView(vk);
    };

    document.getElementById(`btnClearStrain${vk}`).onclick = (e) => {
      e.stopPropagation();
      clearStrainView(vk);
    };
  });

  // TomTec-Style Dynamic Myocardial Band Renderer:
  // - Inner green endocardial contour
  // - Dynamic systolic wall thickening (outer ROI widens ~35% from ED to ES)
  // - Per-segment live color tinting (green at ED -> red as each segment shortens) + crisp segmental divider ticks
  function drawTomTecStrainBandOnCtx(targetCtx, innerScreenPts, baseThickPx, progress = 0, segStrains = null, showHandles = false, overrideStroke = null, overrideFill = null) {
    if (!innerScreenPts || innerScreenPts.length < 2) return;
    const normals = getOutwardNormals(innerScreenPts);

    // Dynamic systolic myocardial thickening (incompressibility: radial thickness increases ~35% toward ES)
    const dynamicThickPx = baseThickPx * (1.0 + 0.35 * Math.max(0, Math.min(1, progress)));

    const outerScreenPts = innerScreenPts.map((p, i) => ({
      x: p.x + normals[i].nx * dynamicThickPx,
      y: p.y + normals[i].ny * dynamicThickPx
    }));

    if (innerScreenPts.length === 37 && Array.isArray(segStrains) && segStrains.length === 6) {
      for (let s = 0; s < 6; s++) {
        const iStart = s * 6;
        const iEnd = (s + 1) * 6;
        const stVal = segStrains[s];
        // Smooth transition from green (0%) to TomTec strain color as shortening develops
        const blendFactor = Math.min(1, Math.abs(stVal) / 14);
        const [rS, gS, bS] = getStrainRgb(stVal);
        const r = Math.round(34 * (1 - blendFactor) + rS * blendFactor);
        const g = Math.round(197 * (1 - blendFactor) + gS * blendFactor);
        const b = Math.round(94 * (1 - blendFactor) + bS * blendFactor);

        targetCtx.beginPath();
        for (let k = iStart; k <= iEnd; k++) {
          if (k === iStart) targetCtx.moveTo(innerScreenPts[k].x, innerScreenPts[k].y);
          else targetCtx.lineTo(innerScreenPts[k].x, innerScreenPts[k].y);
        }
        for (let k = iEnd; k >= iStart; k--) {
          targetCtx.lineTo(outerScreenPts[k].x, outerScreenPts[k].y);
        }
        targetCtx.closePath();
        targetCtx.fillStyle = `rgba(${r},${g},${b},0.34)`;
        targetCtx.fill();
      }
    } else {
      targetCtx.beginPath();
      innerScreenPts.forEach((p, i) => i === 0 ? targetCtx.moveTo(p.x, p.y) : targetCtx.lineTo(p.x, p.y));
      for (let i = outerScreenPts.length - 1; i >= 0; i--) {
        targetCtx.lineTo(outerScreenPts[i].x, outerScreenPts[i].y);
      }
      targetCtx.closePath();
      targetCtx.fillStyle = overrideFill || 'rgba(56,189,248,0.22)';
      targetCtx.fill();
    }

    // Outer epicardial ROI border
    targetCtx.beginPath();
    outerScreenPts.forEach((p, i) => i === 0 ? targetCtx.moveTo(p.x, p.y) : targetCtx.lineTo(p.x, p.y));
    targetCtx.strokeStyle = overrideStroke || 'rgba(248, 113, 113, 0.85)';
    targetCtx.lineWidth = 1.5;
    targetCtx.stroke();

    // Inner bright green endocardial contour (TomTec Endo line)
    targetCtx.beginPath();
    innerScreenPts.forEach((p, i) => i === 0 ? targetCtx.moveTo(p.x, p.y) : targetCtx.lineTo(p.x, p.y));
    targetCtx.strokeStyle = overrideStroke || '#22c55e';
    targetCtx.lineWidth = 2.4;
    targetCtx.stroke();

    // Crisp segmental divider ticks & annular/apical anchor markers
    if (innerScreenPts.length === 37) {
      [0, 6, 12, 18, 24, 30, 36].forEach(idx => {
        targetCtx.beginPath();
        targetCtx.moveTo(innerScreenPts[idx].x, innerScreenPts[idx].y);
        targetCtx.lineTo(outerScreenPts[idx].x, outerScreenPts[idx].y);
        targetCtx.strokeStyle = (idx === 0 || idx === 36) ? '#fbbf24' : 'rgba(255,255,255,0.9)';
        targetCtx.lineWidth = (idx === 0 || idx === 36) ? 2.0 : 1.4;
        targetCtx.stroke();
      });
    }

    if (showHandles) {
      for (let i = 0; i < innerScreenPts.length; i += 3) {
        targetCtx.beginPath();
        targetCtx.arc(innerScreenPts[i].x, innerScreenPts[i].y, 4.5, 0, Math.PI * 2);
        targetCtx.fillStyle = '#f59e0b';
        targetCtx.fill();
        targetCtx.strokeStyle = '#0f172a';
        targetCtx.lineWidth = 1.5;
        targetCtx.stroke();
      }
    }
  }

  function computePolygonAreaPx(points) {
    if (!points || points.length < 3) return 0;
    let areaPx = 0;
    for (let i = 0; i < points.length; i++) {
      let j = (i + 1) % points.length;
      areaPx += points[i].x * points[j].y;
      areaPx -= points[j].x * points[i].y;
    }
    return Math.abs(areaPx) / 2;
  }

  function getChordDiameterPxAtStation(polyPts, pStart, pEnd, t) {
    if (!polyPts || polyPts.length < 3 || !pStart || !pEnd) return 0;
    const dx = pEnd.x - pStart.x;
    const dy = pEnd.y - pStart.y;
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) return 0;

    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;

    const sx = pStart.x + dx * t;
    const sy = pStart.y + dy * t;

    const coordsAlongN = [];
    const nPoly = polyPts.length;

    for (let i = 0; i < nPoly; i++) {
      const a = polyPts[i];
      const b = polyPts[(i + 1) % nPoly];
      const da = (a.x - sx) * ux + (a.y - sy) * uy;
      const db = (b.x - sx) * ux + (b.y - sy) * uy;

      if ((da <= 0 && db >= 0) || (db <= 0 && da >= 0)) {
        const denom = da - db;
        const alpha = Math.abs(denom) > 1e-6 ? Math.min(1, Math.max(0, da / denom)) : 0;
        const ix = a.x + (b.x - a.x) * alpha;
        const iy = a.y + (b.y - a.y) * alpha;
        const sCoord = (ix - sx) * nx + (iy - sy) * ny;

        if (!coordsAlongN.some(existing => Math.abs(existing - sCoord) < 1.5)) {
          coordsAlongN.push(sCoord);
        }
      }
    }

    if (coordsAlongN.length < 2) return 0;
    coordsAlongN.sort((a, b) => a - b);
    return Math.abs(coordsAlongN[coordsAlongN.length - 1] - coordsAlongN[0]);
  }

  function computeDisksVolumeCm3(polyPts, lenPts, pxToCm, numDisks = 20) {
    if (!polyPts || polyPts.length < 3 || !lenPts || lenPts.length < 2 || !pxToCm) return null;
    const pxLen = Math.hypot(lenPts[1].x - lenPts[0].x, lenPts[1].y - lenPts[0].y);
    const lengthCm = pxLen * pxToCm;
    if (lengthCm <= 0) return null;

    const hCm = lengthCm / numDisks;
    let sumDiamSqCm2 = 0;
    const diamsCm = [];

    for (let k = 0; k < numDisks; k++) {
      const t = (k + 0.5) / numDisks;
      const dPx = getChordDiameterPxAtStation(polyPts, lenPts[0], lenPts[1], t);
      const dCm = dPx * pxToCm;
      diamsCm.push(dCm);
      sumDiamSqCm2 += dCm * dCm;
    }

    const volMl = (Math.PI / 4) * hCm * sumDiamSqCm2;
    return { volMl, lengthCm, diamsCm, hCm };
  }

  function computeBiplaneDisksVolumeCm3(disk4c, disk2c, numDisks = 20) {
    if (!disk4c || !disk2c || !disk4c.diamsCm || !disk2c.diamsCm) return null;
    const meanLengthCm = (disk4c.lengthCm + disk2c.lengthCm) / 2;
    const hCm = meanLengthCm / numDisks;
    let sumAbCm2 = 0;

    for (let k = 0; k < numDisks; k++) {
      const aCm = disk4c.diamsCm[k] || 0;
      const bCm = disk2c.diamsCm[k] || 0;
      sumAbCm2 += aCm * bCm;
    }

    return (Math.PI / 4) * hCm * sumAbCm2;
  }

  function computeSingleAreaLengthCm3(tag, areaCm2, lengthCm) {
    if (areaCm2 === null || lengthCm === null || lengthCm <= 0) return null;
    if (tag === 'atrial') {
      return (8 * Math.pow(areaCm2, 2)) / (3 * Math.PI * lengthCm);
    }
    return (0.85 * Math.pow(areaCm2, 2)) / lengthCm;
  }

  function computeVtiHemodynamics(points, vScaleOverride, tScaleOverride, bYOverride) {
    if (!points || points.length < 3) return null;

    let vScale = vScaleOverride != null ? vScaleOverride : 1.0;
    let tScale = tScaleOverride != null ? tScaleOverride : 0.01;

    const minY = Math.min(...points.map(p => p.y));
    const maxY = Math.max(...points.map(p => p.y));
    let bY = (bYOverride != null && bYOverride >= minY - 15 && bYOverride <= maxY + 15)
      ? bYOverride
      : ((Math.abs(points[0].y - minY) < Math.abs(points[0].y - maxY)) ? minY : maxY);

    let areaPx = computePolygonAreaPx(points);
    let vtiCm = areaPx * vScale * tScale;

    let maxVel = 0;
    let minX = Infinity;
    let maxX = -Infinity;

    for (let i = 0; i < points.length; i++) {
      let v = Math.abs(points[i].y - bY) * vScale;
      if (v > maxVel) maxVel = v;
      if (points[i].x < minX) minX = points[i].x;
      if (points[i].x > maxX) maxX = points[i].x;
    }

    let totalTimeSec = Math.abs(maxX - minX) * tScale;
    let vMean = totalTimeSec > 0 ? vtiCm / totalTimeSec : 0;
    let peakGradient = 4 * Math.pow(maxVel / 100, 2);
    let meanGradient = 4 * Math.pow(vMean / 100, 2);

    return {
      vtiCm: vtiCm,
      vMax: maxVel,
      vMean: vMean,
      peakPg: peakGradient,
      meanPg: meanGradient
    };
  }

  function computeTwoLinePht(peakLinePts, slopeLinePts, vScaleOverride, tScaleOverride) {
    let tScale = tScaleOverride != null ? tScaleOverride : 0.01;
    let vScale = vScaleOverride != null ? vScaleOverride : 1.0;

    let vMaxPx = Math.abs(peakLinePts[1].y - peakLinePts[0].y);
    let vMax = vMaxPx * vScale;
    let peakPg = 4 * Math.pow(vMax / 100, 2);

    let dtSlopeMs = Math.abs(slopeLinePts[1].x - slopeLinePts[0].x) * tScale * 1000;
    let dvSlope = Math.abs(slopeLinePts[1].y - slopeLinePts[0].y) * vScale;

    let vHalfPressure = vMax * (1 - Math.SQRT1_2);
    let effectiveDv = Math.max(dvSlope, 0.25);
    let msPerCmSec = dtSlopeMs / effectiveDv;

    let phtMs = msPerCmSec * Math.max(vHalfPressure, 5);
    let dtFullMs = msPerCmSec * Math.max(vMax, 10);
    let mva = phtMs > 0 ? (220 / phtMs).toFixed(2) : "N/A";

    return { phtMs, dtMs: dtFullMs, mva, vMax, peakPg };
  }

  function formatPhtReadout(m) {
    return `📊 PHT: <strong>${m.phtMs.toFixed(0)} ms</strong> | DT: ${m.dtMs.toFixed(0)} ms | MVA: <strong>${m.mva} cm²</strong><br>• Vmax: <strong>${m.vMax.toFixed(0)} cm/s</strong> | Peak PG: <strong>${m.peakPg.toFixed(0)} mmHg</strong>`;
  }

  function formatSimpsonCopyBlock(edvVal, esvVal, efVal, labelPrefix = '') {
    const edvTxt = edvVal !== null ? `${edvVal.toFixed(1)} mL` : '---';
    const esvTxt = esvVal !== null ? `${esvVal.toFixed(1)} mL` : '---';
    const efTxt = efVal !== null ? `${efVal.toFixed(1)}%` : '---';
    const head = labelPrefix ? `EF using Simpson's method (method of disks) [${labelPrefix}]` : `EF using Simpson's method (method of disks)`;
    return `${head}<br>EDV: ${edvTxt}  |  ESV: ${esvTxt}  |  EF: ${efTxt}`;
  }

  function computeEFMetrics() {
    let res = {
      ef4Disk: null, sv4Disk: null,
      ef4Al: null, sv4Al: null,
      ef2Disk: null, sv2Disk: null,
      ef2Al: null, sv2Al: null,
      edvBiDisk: null, esvBiDisk: null, svBiDisk: null, efBiDisk: null,
      edvBiAl: null, esvBiAl: null, svBiAl: null, efBiAl: null
    };

    if (volStore.edv4.volDisk !== null && volStore.esv4.volDisk !== null && volStore.edv4.volDisk > 0.5 && volStore.esv4.volDisk > 0.5) {
      res.sv4Disk = volStore.edv4.volDisk - volStore.esv4.volDisk;
      res.ef4Disk = (res.sv4Disk / volStore.edv4.volDisk) * 100;
    }
    if (volStore.edv4.volAreaLen !== null && volStore.esv4.volAreaLen !== null && volStore.edv4.volAreaLen > 0.5 && volStore.esv4.volAreaLen > 0.5) {
      res.sv4Al = volStore.edv4.volAreaLen - volStore.esv4.volAreaLen;
      res.ef4Al = (res.sv4Al / volStore.edv4.volAreaLen) * 100;
    }

    if (volStore.edv2.volDisk !== null && volStore.esv2.volDisk !== null && volStore.edv2.volDisk > 0.5 && volStore.esv2.volDisk > 0.5) {
      res.sv2Disk = volStore.edv2.volDisk - volStore.esv2.volDisk;
      res.ef2Disk = (res.sv2Disk / volStore.edv2.volDisk) * 100;
    }
    if (volStore.edv2.volAreaLen !== null && volStore.esv2.volAreaLen !== null && volStore.edv2.volAreaLen > 0.5 && volStore.esv2.volAreaLen > 0.5) {
      res.sv2Al = volStore.edv2.volAreaLen - volStore.esv2.volAreaLen;
      res.ef2Al = (res.sv2Al / volStore.edv2.volAreaLen) * 100;
    }

    if (
      res.ef4Disk !== null && res.ef2Disk !== null &&
      volStore.edv4.disk && volStore.edv2.disk &&
      volStore.esv4.disk && volStore.esv2.disk
    ) {
      res.edvBiDisk = computeBiplaneDisksVolumeCm3(volStore.edv4.disk, volStore.edv2.disk, 20);
      res.esvBiDisk = computeBiplaneDisksVolumeCm3(volStore.esv4.disk, volStore.esv2.disk, 20);
      res.svBiDisk = res.edvBiDisk - res.esvBiDisk;
      res.efBiDisk = res.edvBiDisk > 0.5 ? (res.svBiDisk / res.edvBiDisk) * 100 : null;
    }

    if (
      res.ef4Al !== null && res.ef2Al !== null &&
      volStore.edv4.area !== null && volStore.edv2.area !== null &&
      volStore.esv4.area !== null && volStore.esv2.area !== null &&
      volStore.edv4.length !== null && volStore.edv2.length !== null &&
      volStore.esv4.length !== null && volStore.esv2.length !== null
    ) {
      const meanLenEdv = (volStore.edv4.length + volStore.edv2.length) / 2;
      const meanLenEsv = (volStore.esv4.length + volStore.esv2.length) / 2;
      res.edvBiAl = meanLenEdv > 0 ? (0.85 * volStore.edv4.area * volStore.edv2.area) / meanLenEdv : null;
      res.esvBiAl = meanLenEsv > 0 ? (0.85 * volStore.esv4.area * volStore.esv2.area) / meanLenEsv : null;
      if (res.edvBiAl !== null && res.esvBiAl !== null) {
        res.svBiAl = res.edvBiAl - res.esvBiAl;
        res.efBiAl = res.edvBiAl > 0.5 ? (res.svBiAl / res.edvBiAl) * 100 : null;
      }
    }

    return res;
  }

  function recordVolumeHistory(tag, entry) {
    if (!entry || entry.volDisk === null || entry.volAreaLen === null || entry.area === null || entry.length === null) return;
    const labelMap = {
      edv4: 'EDV 4C',
      edv2: 'EDV 2C',
      esv4: 'ESV 4C',
      esv2: 'ESV 2C',
      atrial: 'Atrial Volume'
    };
    const existingIdx = volHistory.findIndex(item => item.tag === tag);
    const record = {
      tag,
      name: labelMap[tag] || tag.toUpperCase(),
      volDisk: entry.volDisk,
      volAreaLen: entry.volAreaLen,
      area: entry.area,
      length: entry.length,
      color: entry.color || '#38bdf8'
    };
    if (existingIdx >= 0) {
      volHistory[existingIdx] = record;
    } else {
      volHistory.push(record);
    }
  }

  function showParameterInfo(tag) {
    const entry = volStore[tag];
    const titleMap = {
      edv4: 'EDV 4C',
      edv2: 'EDV 2C',
      esv4: 'ESV 4C',
      esv2: 'ESV 2C',
      atrial: 'Atrial Volume'
    };
    const title = titleMap[tag] || tag.toUpperCase();

    if (!entry) return;
    if (entry.volDisk !== null && entry.volAreaLen !== null) {
      let info = `📌 <strong style="color:${entry.color};">${title}</strong><br>• 20-Disk: <strong>${entry.volDisk.toFixed(1)} mL</strong> | Area-Length: <strong>${entry.volAreaLen.toFixed(1)} mL</strong><br>• Area: <strong>${entry.area.toFixed(2)} cm²</strong> | Length: <strong>${entry.length.toFixed(2)} cm</strong>`;
      const ef = computeEFMetrics();
      if ((tag === 'edv4' || tag === 'esv4') && ef.ef4Disk !== null) {
        info += `<br><br>${formatSimpsonCopyBlock(volStore.edv4.volDisk, volStore.esv4.volDisk, ef.ef4Disk, '4C')}`;
      }
      if ((tag === 'edv2' || tag === 'esv2') && ef.ef2Disk !== null) {
        info += `<br><br>${formatSimpsonCopyBlock(volStore.edv2.volDisk, volStore.esv2.volDisk, ef.ef2Disk, '2C')}`;
      }
      if (ef.efBiDisk !== null) {
        info += `<br><br>${formatSimpsonCopyBlock(ef.edvBiDisk, ef.esvBiDisk, ef.efBiDisk, 'Biplane')}`;
      }
      st(info);
    } else if (entry.hasAreaShape || entry.hasLenShape) {
      const areaTxt = entry.area !== null
        ? `${entry.area.toFixed(2)} cm²`
        : (entry.hasAreaShape ? 'Traced (Waiting for scale)' : 'Pending');
      const lenTxt = entry.length !== null
        ? `${entry.length.toFixed(2)} cm`
        : (entry.hasLenShape ? 'Drawn (Waiting for scale)' : 'Pending');
      st(`📌 <strong>${title}</strong><br>• Area: ${areaTxt} | Length: ${lenTxt}`);
    } else {
      st(`📌 <strong>${title}</strong>: No measurement recorded yet. Click <strong>Area</strong> or <strong>Length</strong>.`);
    }
  }

  function updateVolumeLabel(tag) {
    const lblMap = {
      edv4: { id: 'lblEdv4', title: 'EDV 4C' },
      edv2: { id: 'lblEdv2', title: 'EDV 2C' },
      esv4: { id: 'lblEsv4', title: 'ESV 4C' },
      esv2: { id: 'lblEsv2', title: 'ESV 2C' },
      atrial: { id: 'lblAtrial', title: 'Atrial Volume' }
    };
    const info = lblMap[tag];
    if (!info) return;
    const el = document.getElementById(info.id);
    if (!el) return;
    const entry = volStore[tag];
    const col = entry && entry.color ? entry.color : '#4ade80';
    if (entry && entry.volDisk !== null && entry.volAreaLen !== null) {
      el.innerHTML = `${info.title}: <strong style="color:${col};">${entry.volDisk.toFixed(1)}</strong> / <strong style="color:#38bdf8;">${entry.volAreaLen.toFixed(1)} mL</strong>`;
    } else if (entry && entry.hasAreaShape && entry.hasLenShape) {
      el.innerHTML = `${info.title} <span style="color:${col};">[Ready]</span>`;
    } else if (entry && entry.hasAreaShape) {
      el.innerHTML = `${info.title} <span style="color:${col};">[A✓]</span>`;
    } else if (entry && entry.hasLenShape) {
      el.innerHTML = `${info.title} <span style="color:${col};">[L✓]</span>`;
    } else {
      el.textContent = info.title;
    }
  }

  function tryComputeVolume(tag) {
    const entry = volStore[tag];
    if (!entry) return;

    const areaShape = drawnShapes.find(s => s.tag === tag && s.subType === 'area');
    const lenShape = drawnShapes.find(s => s.tag === tag && s.subType === 'length');

    entry.hasAreaShape = Boolean(areaShape);
    entry.hasLenShape = Boolean(lenShape);
    entry.area = null;
    entry.length = null;

    const areaScale = areaShape && areaShape.cmPerPixel ? areaShape.cmPerPixel : null;
    const lenScale = lenShape && lenShape.cmPerPixel ? lenShape.cmPerPixel : null;
    const effectiveScale = lenScale || areaScale || getActiveDistScale();
    entry.color = (lenShape && lenShape.color) || (areaShape && areaShape.color) || entry.color || '#38bdf8';

    if (areaShape && effectiveScale) {
      const areaPx = computePolygonAreaPx(areaShape.pts);
      entry.area = areaPx * effectiveScale * effectiveScale;
    }
    if (lenShape && effectiveScale) {
      const pxLen = Math.hypot(lenShape.pts[1].x - lenShape.pts[0].x, lenShape.pts[1].y - lenShape.pts[0].y);
      entry.length = pxLen * effectiveScale;
    }

    if (areaShape && lenShape && effectiveScale) {
      const diskResult = computeDisksVolumeCm3(areaShape.pts, lenShape.pts, effectiveScale, 20);
      const areaLenVol = computeSingleAreaLengthCm3(tag, entry.area, entry.length);
      if (diskResult && areaLenVol !== null) {
        entry.disk = diskResult;
        entry.volDisk = diskResult.volMl;
        entry.volAreaLen = areaLenVol;
        entry.length = diskResult.lengthCm;
        recordVolumeHistory(tag, entry);
        updateVolumeLabel(tag);

        const shortMap = { edv4: 'EDV4', edv2: 'EDV2', esv4: 'ESV4', esv2: 'ESV2', atrial: 'ATR' };
        if (tag === 'atrial') {
          const html = `🫀 <strong style="color:${entry.color};">Atrial Volume</strong><br>• 20-Disk: <strong>${entry.volDisk.toFixed(1)} mL</strong> | Area-Length: <strong>${entry.volAreaLen.toFixed(1)} mL</strong><br>• Area: ${entry.area.toFixed(2)} cm² | Length: ${entry.length.toFixed(2)} cm`;
          upsertMeasItem({
            id: 'vol_atrial',
            kind: 'volume',
            tag: 'atrial',
            label: `ATR (${entry.volDisk.toFixed(0)} mL)`,
            color: entry.color,
            summaryHtml: html,
            plainText: `Atrial Volume: 20-Disk ${entry.volDisk.toFixed(1)} mL | Area-Len ${entry.volAreaLen.toFixed(1)} mL (Area: ${entry.area.toFixed(2)} cm2, Length: ${entry.length.toFixed(2)} cm)`
          });
          st(html);
        } else {
          const m = computeEFMetrics();
          let copyBlocks = '';
          if ((tag === 'edv4' || tag === 'esv4') && m.ef4Disk !== null) {
            copyBlocks += `<br><br>${formatSimpsonCopyBlock(volStore.edv4.volDisk, volStore.esv4.volDisk, m.ef4Disk, '4C')}`;
          }
          if ((tag === 'edv2' || tag === 'esv2') && m.ef2Disk !== null) {
            copyBlocks += `<br><br>${formatSimpsonCopyBlock(volStore.edv2.volDisk, volStore.esv2.volDisk, m.ef2Disk, '2C')}`;
          }
          if (m.efBiDisk !== null) {
            copyBlocks += `<br><br>${formatSimpsonCopyBlock(m.edvBiDisk, m.esvBiDisk, m.efBiDisk, 'Biplane')}`;
          }
          const html = `✅ <strong style="color:${entry.color};">${tag.toUpperCase()}</strong>: 20-Disk <strong>${entry.volDisk.toFixed(1)} mL</strong> | Area-Len <strong>${entry.volAreaLen.toFixed(1)} mL</strong> (A: ${entry.area.toFixed(2)} cm², L: ${entry.length.toFixed(2)} cm)${copyBlocks}`;
          upsertMeasItem({
            id: `vol_${tag}`,
            kind: 'volume',
            tag,
            label: `${shortMap[tag] || tag.toUpperCase()} (${entry.volDisk.toFixed(0)} mL)`,
            color: entry.color,
            summaryHtml: html,
            plainText: `${tag.toUpperCase()}: 20-Disk ${entry.volDisk.toFixed(1)} mL | Area-Len ${entry.volAreaLen.toFixed(1)} mL`
          });
          displayLVSummary(tag, entry);
        }
        return;
      }
    }

    entry.disk = null;
    entry.volDisk = null;
    entry.volAreaLen = null;
    updateVolumeLabel(tag);

    if (entry.hasAreaShape && entry.hasLenShape && !effectiveScale) {
      st(`⚠️ ${tag.toUpperCase()} Area & Length drawn. Add manual calibration (no DICOM scale on this image).`);
    } else if (entry.area !== null) {
      st(`✅ ${tag.toUpperCase()} Area: <strong>${entry.area.toFixed(2)} cm²</strong> (Auto-calibrated). Click <strong>Length</strong> button when ready.`);
    } else if (entry.hasAreaShape) {
      st(`✅ ${tag.toUpperCase()} Area traced. Click <strong>Length</strong> to compute volumes.`);
    } else if (entry.length !== null) {
      st(`✅ ${tag.toUpperCase()} Length: <strong>${entry.length.toFixed(2)} cm</strong> (Auto-calibrated). Click <strong>Area</strong> button when ready.`);
    } else if (entry.hasLenShape) {
      st(`✅ ${tag.toUpperCase()} Length drawn. Click <strong>Area</strong> to compute volumes.`);
    }
  }

  function displayLVSummary(latestKey, entry) {
    const m = computeEFMetrics();
    let summary = `✅ <strong style="color:${entry.color};">${latestKey.toUpperCase()}</strong>: 20-Disk <strong>${entry.volDisk.toFixed(1)} mL</strong> | Area-Len <strong>${entry.volAreaLen.toFixed(1)} mL</strong> (A: ${entry.area.toFixed(2)} cm², L: ${entry.length.toFixed(2)} cm)<br><br>`;

    summary += `<strong>4-Chamber:</strong> EDV ${volStore.edv4.volDisk !== null ? `${volStore.edv4.volDisk.toFixed(1)}/${volStore.edv4.volAreaLen.toFixed(1)} mL` : '---'} | ESV ${volStore.esv4.volDisk !== null ? `${volStore.esv4.volDisk.toFixed(1)}/${volStore.esv4.volAreaLen.toFixed(1)} mL` : '---'}`;
    if (m.ef4Disk !== null && m.ef4Al !== null) {
      summary += ` ➔ <strong style="color:#4ade80;">4C EF: ${m.ef4Disk.toFixed(1)}% (Disk) / ${m.ef4Al.toFixed(1)}% (A-L)</strong>`;
      summary += `<br>${formatSimpsonCopyBlock(volStore.edv4.volDisk, volStore.esv4.volDisk, m.ef4Disk, '4C')}`;
    }
    summary += `<br>`;

    summary += `<strong>2-Chamber:</strong> EDV ${volStore.edv2.volDisk !== null ? `${volStore.edv2.volDisk.toFixed(1)}/${volStore.edv2.volAreaLen.toFixed(1)} mL` : '---'} | ESV ${volStore.esv2.volDisk !== null ? `${volStore.esv2.volDisk.toFixed(1)}/${volStore.esv2.volAreaLen.toFixed(1)} mL` : '---'}`;
    if (m.ef2Disk !== null && m.ef2Al !== null) {
      summary += ` ➔ <strong style="color:#4ade80;">2C EF: ${m.ef2Disk.toFixed(1)}% (Disk) / ${m.ef2Al.toFixed(1)}% (A-L)</strong>`;
      summary += `<br>${formatSimpsonCopyBlock(volStore.edv2.volDisk, volStore.esv2.volDisk, m.ef2Disk, '2C')}`;
    }

    if (m.efBiDisk !== null && m.efBiAl !== null) {
      summary += `<br><br>🎯 <strong>BIPLANE RESULTS:</strong><br>• 20-Disk: EDV ${m.edvBiDisk.toFixed(1)} mL | ESV ${m.esvBiDisk.toFixed(1)} mL | SV ${m.svBiDisk.toFixed(1)} mL | <strong style="color:#4ade80;">EF ${m.efBiDisk.toFixed(1)}%</strong><br>• Area-Len: EDV ${m.edvBiAl.toFixed(1)} mL | ESV ${m.esvBiAl.toFixed(1)} mL | SV ${m.svBiAl.toFixed(1)} mL | <strong style="color:#38bdf8;">EF ${m.efBiAl.toFixed(1)}%</strong>`;
      summary += `<br><br>${formatSimpsonCopyBlock(m.edvBiDisk, m.esvBiDisk, m.efBiDisk, 'Biplane')}`;
    }

    st(summary);
  }

  function buildPlainTextReport() {
    const lines = ['EchoMeasure Clinical Summary Report', '===================================='];

    const stSummary = computeGlobalStrainSummary();
    if (stSummary.avgGls !== null) {
      lines.push(`LV Longitudinal Strain (2D STE): Global Longitudinal Strain (GLS) ${stSummary.avgGls.toFixed(1)}%`);
      ['4c', '3c', '2c'].forEach(vk => {
        const v = strainStore[vk];
        if (v.glsPeak !== null) {
          lines.push(`  ${v.title} GLS: ${v.glsPeak.toFixed(1)}% (${v.segNames.map((nm, i) => `${nm}: ${v.segPeakStrains[i].toFixed(1)}%`).join(', ')})`);
        }
      });
      lines.push('');
    }

    const m = computeEFMetrics();
    if (m.ef4Disk !== null) {
      lines.push("EF using Simpson's method (method of disks) [4C]");
      lines.push(`EDV: ${volStore.edv4.volDisk.toFixed(1)} mL  |  ESV: ${volStore.esv4.volDisk.toFixed(1)} mL  |  EF: ${m.ef4Disk.toFixed(1)}%`);
      lines.push('');
    }
    if (m.ef2Disk !== null) {
      lines.push("EF using Simpson's method (method of disks) [2C]");
      lines.push(`EDV: ${volStore.edv2.volDisk.toFixed(1)} mL  |  ESV: ${volStore.esv2.volDisk.toFixed(1)} mL  |  EF: ${m.ef2Disk.toFixed(1)}%`);
      lines.push('');
    }
    if (m.efBiDisk !== null) {
      lines.push("EF using Simpson's method (method of disks) [Biplane]");
      lines.push(`EDV: ${m.edvBiDisk.toFixed(1)} mL  |  ESV: ${m.esvBiDisk.toFixed(1)} mL  |  EF: ${m.efBiDisk.toFixed(1)}%`);
      lines.push('');
    }

    if (m.efBiAl !== null) {
      lines.push(`Biplane Area-Len: EDV ${m.edvBiAl.toFixed(1)} mL | ESV ${m.esvBiAl.toFixed(1)} mL | SV ${m.svBiAl.toFixed(1)} mL | EF ${m.efBiAl.toFixed(1)}%`);
    }

    lines.push('Recorded Volumes Log:');
    if (volHistory.length > 0) {
      volHistory.forEach((item, idx) => {
        lines.push(`Volume ${idx + 1} (${item.name}): 20-Disk ${item.volDisk.toFixed(1)} mL | Area-Len ${item.volAreaLen.toFixed(1)} mL (Area: ${item.area.toFixed(2)} cm2, Length: ${item.length.toFixed(2)} cm)`);
      });
    } else {
      lines.push('No volumes recorded yet.');
    }

    const lineItems = measItems.filter(i => i.kind === 'line');
    if (lineItems.length > 0) {
      lines.push('');
      lines.push('Line Measurements:');
      lineItems.forEach(li => lines.push(li.plainText));
    }

    lines.push('');
    lines.push(phtData
      ? `PHT: ${phtData.phtMs.toFixed(0)} ms | DT: ${phtData.dtMs.toFixed(0)} ms | MVA: ${phtData.mva} cm2 | Vmax: ${phtData.vMax.toFixed(0)} cm/s | Peak PG: ${phtData.peakPg.toFixed(0)} mmHg`
      : 'PHT: Not Measured');
    lines.push(vtiData
      ? `VTI: ${vtiData.vtiCm.toFixed(1)} cm | Vmax: ${vtiData.vMax.toFixed(0)} cm/s | Vmean: ${vtiData.vMean.toFixed(0)} cm/s | Peak PG: ${vtiData.peakPg.toFixed(0)} mmHg | Mean PG: ${vtiData.meanPg.toFixed(0)} mmHg`
      : 'VTI: Not Measured');
    lines.push(vmaxData
      ? `Vmax: ${vmaxData.vmax.toFixed(0)} cm/s | Max PG: ${vmaxData.maxPg.toFixed(0)} mmHg`
      : 'Vmax: Not Measured');

    return lines.join('\n');
  }

  document.getElementById('btnSummaryReport').onclick = (e) => {
    e.stopPropagation();
    showSummaryReportModal();
  };

  function showSummaryReportModal() {
    let existingModal = document.getElementById('echoSummaryModal');
    if (existingModal) existingModal.remove();

    let modal = document.createElement('div');
    modal.id = 'echoSummaryModal';
    modal.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:495px;max-width:92vw;max-height:85vh;background:#0f172a;border:1px solid #38bdf8;border-radius:10px;padding:20px;color:#f8fafc;z-index:2000000;box-shadow:0 15px 40px rgba(0,0,0,0.8);font-family:sans-serif;overflow-y:auto;user-select:text;-webkit-user-select:text;';

    let html = `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:10px;margin-bottom:12px;">
      <strong style="color:#38bdf8;font-size:15px;">📋 EchoMeasure Clinical Summary Report</strong>
      <button id="closeModal" style="background:#ef4444;border:none;color:white;padding:3px 8px;border-radius:4px;cursor:pointer;font-size:11px;">X</button>
    </div>`;

    html += `<div id="summaryReportContent" style="font-size:12px;line-height:1.6;color:#e2e8f0;user-select:text;-webkit-user-select:text;">`;

    const stSummary = computeGlobalStrainSummary();
    if (stSummary.avgGls !== null) {
      const viewLines = ['4c', '3c', '2c']
        .map(vk => strainStore[vk])
        .filter(v => v.glsPeak !== null)
        .map(v => `• <b>${v.title} GLS:</b> ${v.glsPeak.toFixed(1)}%`)
        .join('<br>');
      html += `<div style="margin-bottom:10px;padding:8px;background:#1e293b;border:1px solid #fb7185;border-radius:6px;">
        <strong style="color:#fb7185;">🍩 LV Longitudinal Strain (2D STE):</strong><br>
        Global Longitudinal Strain (GLS): <b>${stSummary.avgGls.toFixed(1)}%</b><br>${viewLines}
      </div>`;
    }

    const m = computeEFMetrics();
    let simpsonBlocks = '';
    if (m.ef4Disk !== null) {
      simpsonBlocks += `<div style="margin-bottom:8px;padding:8px;background:#0f172a;border:1px solid #38bdf8;border-radius:6px;user-select:text;">${formatSimpsonCopyBlock(volStore.edv4.volDisk, volStore.esv4.volDisk, m.ef4Disk, '4C')}</div>`;
    }
    if (m.ef2Disk !== null) {
      simpsonBlocks += `<div style="margin-bottom:8px;padding:8px;background:#0f172a;border:1px solid #38bdf8;border-radius:6px;user-select:text;">${formatSimpsonCopyBlock(volStore.edv2.volDisk, volStore.esv2.volDisk, m.ef2Disk, '2C')}</div>`;
    }
    if (m.efBiDisk !== null) {
      simpsonBlocks += `<div style="margin-bottom:8px;padding:8px;background:#0f172a;border:1px solid #4ade80;border-radius:6px;user-select:text;">${formatSimpsonCopyBlock(m.edvBiDisk, m.esvBiDisk, m.efBiDisk, 'Biplane')}</div>`;
    }

    if (simpsonBlocks) {
      html += `<div style="margin-bottom:10px;padding:8px;background:#1e293b;border-radius:6px;">
        <strong style="color:#4ade80;">🫀 Simpson EF Report Block (Copy & Paste):</strong><br>${simpsonBlocks}
      </div>`;
    }

    let historyHtml = 'No volumes recorded yet.';
    if (volHistory.length > 0) {
      historyHtml = volHistory.map((item, idx) =>
        `• <span style="color:${item.color};">■</span> <b>Volume ${idx + 1} (${item.name}):</b> 20-Disk <b>${item.volDisk.toFixed(1)} mL</b> | Area-Len <b>${item.volAreaLen.toFixed(1)} mL</b> (Area: ${item.area.toFixed(2)} cm², Length: ${item.length.toFixed(2)} cm)`
      ).join('<br>');
    }

    html += `<div style="margin-bottom:10px;padding:8px;background:#1e293b;border-radius:6px;">
      <strong style="color:#38bdf8;">📚 Recorded Volumes Log:</strong><br>${historyHtml}
    </div>`;

    const lineItems = measItems.filter(i => i.kind === 'line');
    if (lineItems.length > 0) {
      html += `<div style="margin-bottom:10px;padding:8px;background:#1e293b;border-radius:6px;">
        <strong style="color:#38bdf8;">📏 Line Measurements:</strong><br>${lineItems.map(li => `• <span style="color:${li.color};">■</span> ${li.plainText}`).join('<br>')}
      </div>`;
    }

    let phtStr = phtData ? `PHT: <b>${phtData.phtMs.toFixed(0)} ms</b> | DT: ${phtData.dtMs.toFixed(0)} ms | MVA: <b>${phtData.mva} cm²</b><br>• Vmax: <b>${phtData.vMax.toFixed(0)} cm/s</b> | Peak PG: <b>${phtData.peakPg.toFixed(0)} mmHg</b>` : 'Not Measured';
    html += `<div style="margin-bottom:10px;padding:8px;background:#1e293b;border-radius:6px;">
      <strong style="color:#38bdf8;">📊 Pressure Half-Time (PHT):</strong><br>${phtStr}
    </div>`;

    let vtiStr = vtiData ? `VTI: <b>${vtiData.vtiCm.toFixed(1)} cm</b><br>• Vmax: ${vtiData.vMax.toFixed(0)} cm/s | Vmean: ${vtiData.vMean.toFixed(0)} cm/s<br>• Peak PG: ${vtiData.peakPg.toFixed(0)} mmHg | Mean PG: ${vtiData.meanPg.toFixed(0)} mmHg` : 'Not Measured';
    html += `<div style="margin-bottom:10px;padding:8px;background:#1e293b;border-radius:6px;">
      <strong style="color:#38bdf8;">🌊 Doppler VTI & Hemodynamics:</strong><br>${vtiStr}
    </div>`;

    let vmaxStr = vmaxData ? `Vmax: <b>${vmaxData.vmax.toFixed(0)} cm/s</b> | Max PG: <b>${vmaxData.maxPg.toFixed(0)} mmHg</b>` : 'Not Measured';
    html += `<div style="margin-bottom:10px;padding:8px;background:#1e293b;border-radius:6px;">
      <strong style="color:#38bdf8;">⚡ Vmax & Peak Gradient:</strong><br>${vmaxStr}
    </div>`;

    html += `</div>`;
    html += `<div style="display:flex;gap:8px;margin-top:10px;">
      <button id="copyReportBtn" style="flex:1;background:#0284c7;border:none;color:white;padding:8px;border-radius:5px;cursor:pointer;font-size:12px;font-weight:bold;">📋 Copy Report</button>
      <button id="closeModalBtn" style="flex:1;background:#334155;border:none;color:white;padding:8px;border-radius:5px;cursor:pointer;font-size:12px;">Close Report</button>
    </div>`;

    modal.innerHTML = html;
    document.body.appendChild(modal);

    document.getElementById('copyReportBtn').onclick = async () => {
      const text = buildPlainTextReport();
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      const copyBtn = document.getElementById('copyReportBtn');
      if (copyBtn) {
        copyBtn.textContent = '✅ Copied!';
        setTimeout(() => { if (copyBtn) copyBtn.textContent = '📋 Copy Report'; }, 1500);
      }
    };

    document.getElementById('closeModal').onclick = () => modal.remove();
    document.getElementById('closeModalBtn').onclick = () => modal.remove();
  }

  const buttons = hudPanel.querySelectorAll('.tool-btn');
  function setActiveButton(activeId, text) {
    buttons.forEach(b => {
      if (b.id === 'btnAdjustDots') {
        b.style.background = '#1e293b';
        b.style.borderColor = '#f59e0b';
        b.style.color = '#fde68a';
        b.style.fontWeight = 'bold';
      } else if (b.id.endsWith('Area') || b.id.endsWith('Len') || b.id.endsWith('Ed') || b.id.endsWith('Es')) {
        b.style.background = '#0f172a';
        b.style.borderColor = '#475569';
        b.style.color = '#e2e8f0';
        b.style.fontWeight = 'normal';
      } else {
        b.style.background = '#1e293b';
        b.style.borderColor = '#475569';
        b.style.fontWeight = 'normal';
      }
    });
    const activeBtn = hudPanel.querySelector('#' + activeId);
    if (activeBtn) {
      if (activeId === 'btnOff') {
        activeBtn.style.background = '#7f1d1d';
        activeBtn.style.borderColor = '#fca5a5';
        activeBtn.style.fontWeight = 'bold';
      } else if (activeId === 'btnAdjustDots') {
        activeBtn.style.background = '#b45309';
        activeBtn.style.borderColor = '#fbbf24';
        activeBtn.style.color = '#ffffff';
        activeBtn.style.fontWeight = 'bold';
      } else {
        activeBtn.style.background = '#0284c7';
        activeBtn.style.borderColor = '#38bdf8';
        activeBtn.style.color = '#ffffff';
        activeBtn.style.fontWeight = 'bold';
      }
    }

    adjustFocusBar.style.display = (activeId === 'btnAdjustDots') ? 'flex' : 'none';

    if (activeId === 'btnOff') {
      canvas.style.pointerEvents = 'none';
      drawnShapes.forEach(s => s.visible = false);
      redrawCanvas();
    } else if (activeId === 'btnAdjustDots') {
      canvas.style.pointerEvents = 'auto';
      canvas.style.cursor = 'grab';
      if (!activeFocusTag || !drawnShapes.some(s => s.tag === activeFocusTag)) {
        const firstWithShape = focusableTags.find(f => drawnShapes.some(s => s.tag === f.tag));
        activeFocusTag = firstWithShape ? firstWithShape.tag : 'strain4c_ed';
      }
      const stShape = drawnShapes.find(s => s.tag === activeFocusTag && s.frameIndex != null);
      if (stShape) {
        const ctxObj = getActiveCornerstoneContext();
        if (ctxObj && typeof ctxObj.vp.setImageIdIndex === 'function') {
          ctxObj.vp.setImageIdIndex(stShape.frameIndex);
        }
      }
      renderFocusSelector();
      applyFocusVisibility();
    } else {
      canvas.style.pointerEvents = 'auto';
      canvas.style.cursor = 'crosshair';

      let activeTagMap = {
        btnStrain4cEd: 'strain4c_ed', btnStrain4cEs: 'strain4c_es',
        btnStrain2cEd: 'strain2c_ed', btnStrain2cEs: 'strain2c_es',
        btnStrain3cEd: 'strain3c_ed', btnStrain3cEs: 'strain3c_es',
        btnEdv4Area: 'edv4', btnEdv4Len: 'edv4',
        btnEdv2Area: 'edv2', btnEdv2Len: 'edv2',
        btnEsv4Area: 'esv4', btnEsv4Len: 'esv4',
        btnEsv2Area: 'esv2', btnEsv2Len: 'esv2',
        btnAtrialArea: 'atrial', btnAtrialLen: 'atrial',
        btnPht: 'pht', btnVti: 'vti', btnVmax: 'vmax', btnLine: 'line'
      };
      let currentTag = activeTagMap[activeId];
      if (currentTag) activeFocusTag = currentTag;

      if (activeId === 'btnVtiCalib' || activeId === 'btnTimeCalib' || activeId === 'btnCalib') {
        drawnShapes.forEach(s => {
          s.visible = (s.tag === 'calib' || s.tag === 'vcalib' || s.tag === 'tcalib');
        });
      } else {
        drawnShapes.forEach(s => {
          if (s.tag === 'calib' || s.tag === 'vcalib' || s.tag === 'tcalib') {
            s.visible = true;
          } else if (currentTag && s.tag === currentTag) {
            s.visible = true;
          } else {
            s.visible = false;
          }
        });
      }
      redrawCanvas();
    }

    pts = [];
    updateFinishTraceVisibility();
    if (text) st(text);
  }

  function clearParameter(tag) {
    drawnShapes = drawnShapes.filter(s => s.tag !== tag);
    volHistory = volHistory.filter(item => item.tag !== tag);
    measItems = measItems.filter(item => item.tag !== tag);
    if (selectedItemId && !measItems.some(m => m.id === selectedItemId)) {
      selectedItemId = measItems.length > 0 ? measItems[measItems.length - 1].id : null;
    }
    if (volStore[tag]) {
      volStore[tag] = createEmptyVolEntry();
      updateVolumeLabel(tag);
    }
    if (tag === 'pht') phtData = null;
    if (tag === 'vti') { vtiData = null; document.getElementById('btnVti').innerText = 'Doppler VTI Trace'; }
    if (tag === 'vmax') vmaxData = null;

    if (mode === 'adjust') renderFocusSelector();
    renderMeasItemsBar();
    redrawCanvas();
    st(`🗑️ Cleared [${tag.toUpperCase()}]. Ready to re-measure.`);
  }

  document.getElementById('lblEdv4').onclick = (e) => { e.stopPropagation(); showParameterInfo('edv4'); };
  document.getElementById('lblEsv4').onclick = (e) => { e.stopPropagation(); showParameterInfo('esv4'); };
  document.getElementById('lblEdv2').onclick = (e) => { e.stopPropagation(); showParameterInfo('edv2'); };
  document.getElementById('lblEsv2').onclick = (e) => { e.stopPropagation(); showParameterInfo('esv2'); };
  document.getElementById('lblAtrial').onclick = (e) => { e.stopPropagation(); showParameterInfo('atrial'); };

  document.getElementById('btnClearLine').onclick = (e) => { e.stopPropagation(); clearParameter('line'); };
  document.getElementById('btnClearEdv4').onclick = (e) => { e.stopPropagation(); clearParameter('edv4'); };
  document.getElementById('btnClearEdv2').onclick = (e) => { e.stopPropagation(); clearParameter('edv2'); };
  document.getElementById('btnClearEsv4').onclick = (e) => { e.stopPropagation(); clearParameter('esv4'); };
  document.getElementById('btnClearEsv2').onclick = (e) => { e.stopPropagation(); clearParameter('esv2'); };
  document.getElementById('btnClearAtrial').onclick = (e) => { e.stopPropagation(); clearParameter('atrial'); };
  document.getElementById('btnClearPht').onclick = (e) => { e.stopPropagation(); clearParameter('pht'); };
  document.getElementById('btnClearVti').onclick = (e) => { e.stopPropagation(); clearParameter('vti'); };
  document.getElementById('btnClearVmax').onclick = (e) => { e.stopPropagation(); clearParameter('vmax'); };

  document.getElementById('btnClearCalib').onclick = (e) => {
    e.stopPropagation();
    calibs.dist = [];
    activeCalibIds.dist = null;
    drawnShapes = drawnShapes.filter(s => s.subType !== 'calibration');
    renderCalibChips();
    redrawCanvas();
    st("🗑️ Manual distance overrides cleared (Auto DICOM calibration remains active).");
  };
  document.getElementById('btnClearVcalib').onclick = (e) => {
    e.stopPropagation();
    calibs.vel = [];
    activeCalibIds.vel = null;
    drawnShapes = drawnShapes.filter(s => s.subType !== 'vti_calib');
    renderCalibChips();
    redrawCanvas();
    st("🗑️ Manual velocity overrides cleared (Auto DICOM calibration remains active).");
  };
  document.getElementById('btnClearTcalib').onclick = (e) => {
    e.stopPropagation();
    calibs.time = [];
    activeCalibIds.time = null;
    drawnShapes = drawnShapes.filter(s => s.subType !== 'time_calib');
    renderCalibChips();
    redrawCanvas();
    st("🗑️ Manual time overrides cleared (Auto DICOM calibration remains active).");
  };

  document.getElementById('btnClearMeas').onclick = (e) => {
    e.stopPropagation();
    stopStrainLoop();
    drawnShapes = drawnShapes.filter(s => s.tag === 'calib' || s.tag === 'vcalib' || s.tag === 'tcalib');
    pts = [];
    updateFinishTraceVisibility();
    volHistory = [];
    measItems = [];
    selectedItemId = null;
    volStore = {
      edv4: createEmptyVolEntry(),
      edv2: createEmptyVolEntry(),
      esv4: createEmptyVolEntry(),
      esv2: createEmptyVolEntry(),
      atrial: createEmptyVolEntry()
    };
    ['edv4', 'edv2', 'esv4', 'esv2', 'atrial'].forEach(updateVolumeLabel);
    ['4c', '2c', '3c'].forEach(vk => {
      const thick = strainStore[vk].thickMm;
      strainStore[vk] = createEmptyStrainView(vk, strainStore[vk].title, strainStore[vk].segNames);
      strainStore[vk].thickMm = thick;
      updateStrainLabels(vk);
    });
    phtData = null;
    vtiData = null;
    vmaxData = null;
    document.getElementById('btnVti').innerText = 'Doppler VTI Trace';
    if (mode === 'adjust') renderFocusSelector();
    renderMeasItemsBar();
    redrawCanvas();
    st("🧹 Cleared image measurements & strain contours. Auto-calibration active.");
  };

  function bindVolumePair(tag, labelName) {
    document.getElementById(`btn${labelName}Area`).onclick = async (e) => {
      e.stopPropagation();
      clickOsimisPause();
      stopStrainLoop();
      await syncLiveCalibrationForCurrentFrame(false);
      mode = `${tag}_area`;
      setActiveButton(`btn${labelName}Area`, `${tag.toUpperCase()} Area (Auto-Calibrated): Tap/click border points, then tap ✅ Finish Trace or double-click.`);
    };
    document.getElementById(`btn${labelName}Len`).onclick = async (e) => {
      e.stopPropagation();
      clickOsimisPause();
      stopStrainLoop();
      await syncLiveCalibrationForCurrentFrame(false);
      mode = `${tag}_length`;
      setActiveButton(`btn${labelName}Len`, `${tag.toUpperCase()} Length (Auto-Calibrated): Click 2 points (annulus to apex/wall).`);
    };
  }

  bindVolumePair('edv4', 'Edv4');
  bindVolumePair('edv2', 'Edv2');
  bindVolumePair('esv4', 'Esv4');
  bindVolumePair('esv2', 'Esv2');
  bindVolumePair('atrial', 'Atrial');

  document.getElementById('btnOff').onclick = (e) => {
    e.stopPropagation();
    disableMeasurements();
  };

  document.getElementById('btnAdjustDots').onclick = (e) => {
    e.stopPropagation();
    clickOsimisPause();
    stopStrainLoop();
    mode = 'adjust';
    setActiveButton('btnAdjustDots', "🎯 Move Mode: Pick a parameter above and drag its dots live.");
  };

  document.getElementById('btnCalib').onclick = (e) => {
    e.stopPropagation();
    clickOsimisPause();
    stopStrainLoop();
    mode = 'calibration';
    setActiveButton('btnCalib', "Manual Distance Override: Click 2 ends of scale bar (default 3.0 cm).");
  };
  document.getElementById('btnVtiCalib').onclick = (e) => {
    e.stopPropagation();
    clickOsimisPause();
    stopStrainLoop();
    mode = 'vti_calibration';
    setActiveButton('btnVtiCalib', "Manual Velocity Override: Click Baseline, then known velocity mark.");
  };
  document.getElementById('btnTimeCalib').onclick = (e) => {
    e.stopPropagation();
    clickOsimisPause();
    stopStrainLoop();
    mode = 'time_calibration';
    setActiveButton('btnTimeCalib', "Manual Time Override: Click 2 points across known time span.");
  };
  document.getElementById('btnLine').onclick = async (e) => {
    e.stopPropagation();
    clickOsimisPause();
    stopStrainLoop();
    await syncLiveCalibrationForCurrentFrame(false);
    mode = 'line';
    setActiveButton('btnLine', "Line Measurement (Auto-Calibrated): Click 2 points (multiple lines supported).");
  };
  document.getElementById('btnVmax').onclick = async (e) => {
    e.stopPropagation();
    clickOsimisPause();
    stopStrainLoop();
    await syncLiveCalibrationForCurrentFrame(false);
    mode = 'vmax';
    setActiveButton('btnVmax', "Vmax & Peak PG (Auto-Calibrated): Click Baseline ➔ Peak.");
  };
  document.getElementById('btnPht').onclick = async (e) => {
    e.stopPropagation();
    clickOsimisPause();
    stopStrainLoop();
    await syncLiveCalibrationForCurrentFrame(false);
    drawnShapes = drawnShapes.filter(s => s.tag !== 'pht');
    measItems = measItems.filter(m => m.kind !== 'pht');
    phtData = null;
    mode = 'pht_peak';
    renderMeasItemsBar();
    setActiveButton('btnPht', "PHT Step 1/2 (Auto-Calibrated): Draw Line 1 from Vmax peak to X-axis baseline (2 clicks).");
  };
  document.getElementById('btnVti').onclick = async (e) => {
    e.stopPropagation();
    clickOsimisPause();
    stopStrainLoop();
    await syncLiveCalibrationForCurrentFrame(false);
    mode = 'vti';
    setActiveButton('btnVti', "Doppler VTI (Auto-Calibrated): Tap/click around signal, then tap ✅ Finish Trace or double-click.");
  };

  document.getElementById('btnUndo').onclick = (e) => {
    e.stopPropagation();
    if (pts.length > 0) {
      pts.pop();
      updateFinishTraceVisibility();
      redrawCanvas();
      st("Undid last point.");
    } else if (drawnShapes.length > 0) {
      const removed = drawnShapes.pop();
      if (removed && removed.itemId) {
        measItems = measItems.filter(m => m.id !== removed.itemId);
        if (selectedItemId === removed.itemId) {
          selectedItemId = measItems.length > 0 ? measItems[measItems.length - 1].id : null;
        }
      }
      if (removed && volStore[removed.tag]) {
        volHistory = volHistory.filter(item => item.tag !== removed.tag);
        measItems = measItems.filter(m => m.tag !== removed.tag);
        tryComputeVolume(removed.tag);
      }
      if (removed && removed.tag === 'pht') {
        drawnShapes = drawnShapes.filter(s => s.tag !== 'pht');
        measItems = measItems.filter(m => m.kind !== 'pht');
        phtData = null;
      }
      if (mode === 'adjust') renderFocusSelector();
      renderMeasItemsBar();
      redrawCanvas();
      st("Removed last measurement.");
    }
  };

  document.getElementById('btnClear').onclick = (e) => {
    e.stopPropagation();
    stopStrainLoop();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pts = [];
    updateFinishTraceVisibility();
    drawnShapes = [];
    volHistory = [];
    measItems = [];
    selectedItemId = null;
    calibs = { dist: [], vel: [], time: [] };
    activeCalibIds = { dist: null, vel: null, time: null };
    volStore = {
      edv4: createEmptyVolEntry(),
      edv2: createEmptyVolEntry(),
      esv4: createEmptyVolEntry(),
      esv2: createEmptyVolEntry(),
      atrial: createEmptyVolEntry()
    };
    ['edv4', 'edv2', 'esv4', 'esv2', 'atrial'].forEach(updateVolumeLabel);
    ['4c', '2c', '3c'].forEach(vk => {
      const thick = strainStore[vk].thickMm;
      strainStore[vk] = createEmptyStrainView(vk, strainStore[vk].title, strainStore[vk].segNames);
      strainStore[vk].thickMm = thick;
      updateStrainLabels(vk);
    });
    phtData = null;
    vtiData = null;
    vmaxData = null;
    document.getElementById('btnVti').innerText = 'Doppler VTI Trace';
    if (mode === 'adjust') renderFocusSelector();
    renderCalibChips();
    renderMeasItemsBar();
    syncLiveCalibrationForCurrentFrame(false);
    st("Cleared all overlays. Auto-calibration re-synced to current image.");
  };

  document.getElementById('closeHud').onclick = (e) => {
    e.stopPropagation();
    stopStrainLoop();
    clearTimeout(autoPlayCheckTimer);
    clearTimeout(silentSyncTimer);
    document.removeEventListener('keydown', onOsimisKeyNav, true);
    document.removeEventListener('click', onOsimisThumbClick, true);
    document.removeEventListener('cornerstoneimagerendered', onCornerstoneImageRendered, true);
    container.remove();
  };

  function st(txt) {
    document.getElementById('hudOutput').innerHTML = txt;
  }

  function getClientCoords(e) {
    if (e.touches && e.touches.length > 0) {
      return { clientX: e.touches[0].clientX, clientY: e.touches[0].clientY };
    }
    if (e.changedTouches && e.changedTouches.length > 0) {
      return { clientX: e.changedTouches[0].clientX, clientY: e.changedTouches[0].clientY };
    }
    return { clientX: e.clientX, clientY: e.clientY };
  }

  function getCanvasCoords(e) {
    const { clientX, clientY } = getClientCoords(e);
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  function redrawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawnShapes.forEach((shape) => {
      if (shape.visible === false) return;

      if (shape.type === 'strain_band') {
        const thickMm = parseFloat(strainThickSelect.value) || shape.thickMm || 3.0;
        const scale = shape.cmPerPixel || getActiveDistScale();
        const thickPx = scale ? ((thickMm / 10) / scale) : 10;
        const prog = shape.progress != null ? shape.progress : (shape.phase === 'es' ? 1.0 : 0.0);
        drawTomTecStrainBandOnCtx(
          ctx,
          shape.pts,
          thickPx,
          prog,
          shape.segStrains || null,
          mode === 'adjust' && shape.tag === activeFocusTag,
          shape.subType === 'strain_tracked' ? null : (shape.color || '#38bdf8'),
          shape.subType === 'strain_tracked' ? null : (shape.fillColor || 'rgba(56,189,248,0.22)')
        );
        return;
      }

      const isSelected = shape.itemId && shape.itemId === selectedItemId;

      ctx.beginPath();
      if (shape.pts.length > 0) {
        ctx.moveTo(shape.pts[0].x, shape.pts[0].y);
        shape.pts.forEach(p => ctx.lineTo(p.x, p.y));
      }
      if (shape.fillColor) {
        ctx.closePath();
        ctx.fillStyle = shape.fillColor;
        ctx.fill();
      }
      ctx.strokeStyle = shape.color || '#38bdf8';
      ctx.lineWidth = isSelected ? 3.5 : 2;
      ctx.stroke();

      shape.pts.forEach((p) => {
        ctx.fillStyle = isSelected ? '#ffffff' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(p.x, p.y, isSelected ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = shape.color || '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    });

    if (pts.length > 0) {
      if (isOpenStrainMode(mode)) {
        if (pts.length >= 2) {
          const previewCurve = regularizeNormalsOnly(resampleOpenCurve(pts, 37), 2);
          const thickMm = parseFloat(strainThickSelect.value) || 3.0;
          const scale = getActiveDistScale();
          const thickPx = scale ? ((thickMm / 10) / scale) : 10;
          const col = mode.endsWith('_ed') ? '#38bdf8' : '#4ade80';
          const fill = mode.endsWith('_ed') ? 'rgba(56,189,248,0.22)' : 'rgba(74,222,128,0.22)';
          drawTomTecStrainBandOnCtx(ctx, previewCurve, thickPx, mode.endsWith('_es') ? 1.0 : 0.0, null, false, col, fill);
        }
        pts.forEach((p, idx) => {
          ctx.fillStyle = (idx === pts.length - 1) ? '#22c55e' : '#f59e0b';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fill();
        });
        return;
      }

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      pts.forEach(p => ctx.lineTo(p.x, p.y));
      if (pts.length >= 2 && (mode.endsWith('_area') || mode === 'vti')) {
        ctx.closePath();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.fill();
      }
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();
      pts.forEach((p, idx) => {
        ctx.fillStyle = (idx === pts.length - 1) ? '#22c55e' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(p.x, p.y, idx === pts.length - 1 ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  function recalculateShape(shape) {
    if (shape.type === 'strain_band' && shape.viewKey && shape.phase) {
      const v = strainStore[shape.viewKey];
      if (v) {
        if (shape.phase === 'ed') v.edPtsScreen = shape.pts;
        else if (shape.phase === 'es') v.esPtsScreen = shape.pts;
        syncStrainViewToSimpsonEF(shape.viewKey);
      }
      return;
    }

    if (shape.subType === 'area' || shape.subType === 'length') {
      tryComputeVolume(shape.tag);
    } else if (shape.subType === 'line') {
      let pixelDist = Math.hypot(shape.pts[1].x - shape.pts[0].x, shape.pts[1].y - shape.pts[0].y);
      const scale = shape.cmPerPixel;
      const col = shape.color || '#22c55e';
      if (scale) {
        const cmVal = pixelDist * scale;
        const html = `📏 <strong style="color:${col};">${shape.label || 'Line'}: ${cmVal.toFixed(2)} cm</strong>`;
        upsertMeasItem({
          id: shape.itemId,
          kind: 'line',
          tag: 'line',
          label: `${shape.label || 'Line'} (${cmVal.toFixed(1)} cm)`,
          color: col,
          summaryHtml: html,
          plainText: `${shape.label || 'Line'}: ${cmVal.toFixed(2)} cm`
        });
        st(html);
      } else {
        const html = `⚠️ ${shape.label || 'Line'} (${pixelDist.toFixed(1)} px, uncalibrated).`;
        upsertMeasItem({
          id: shape.itemId,
          kind: 'line',
          tag: 'line',
          label: `${shape.label || 'Line'} (${pixelDist.toFixed(0)}px)`,
          color: col,
          summaryHtml: html,
          plainText: `${shape.label || 'Line'}: ${pixelDist.toFixed(1)} px (uncalibrated)`
        });
        st(html);
      }
    } else if (shape.subType === 'vmax') {
      let vScale = shape.velocityPerPixelY != null ? shape.velocityPerPixelY : 1.0;
      let vmax = Math.abs(shape.pts[0].y - shape.pts[1].y) * vScale;
      let maxPg = 4 * Math.pow(vmax / 100, 2);
      vmaxData = { vmax, maxPg };
      const html = `⚡ Vmax: <strong>${vmax.toFixed(0)} cm/s</strong> | Max PG: <strong>${maxPg.toFixed(0)} mmHg</strong>`;
      upsertMeasItem({
        id: shape.itemId || 'vmax_main',
        kind: 'vmax',
        tag: 'vmax',
        label: `VMAX (${vmax.toFixed(0)} cm/s)`,
        color: shape.color || '#a855f7',
        summaryHtml: html,
        plainText: `Vmax: ${vmax.toFixed(0)} cm/s | Max PG: ${maxPg.toFixed(0)} mmHg`
      });
      st(html);
    } else if (shape.subType === 'pht_peak' || shape.subType === 'pht_slope') {
      const peakShape = drawnShapes.find(s => s.tag === 'pht' && s.subType === 'pht_peak');
      const slopeShape = drawnShapes.find(s => s.tag === 'pht' && s.subType === 'pht_slope');
      if (peakShape && slopeShape) {
        let m = computeTwoLinePht(peakShape.pts, slopeShape.pts, slopeShape.velocityPerPixelY, slopeShape.timePerPixelX);
        phtData = m;
        const html = formatPhtReadout(m);
        upsertMeasItem({
          id: 'pht_main',
          kind: 'pht',
          tag: 'pht',
          label: `PHT (${m.phtMs.toFixed(0)} ms)`,
          color: shape.color || '#38bdf8',
          summaryHtml: html,
          plainText: `PHT: ${m.phtMs.toFixed(0)} ms | MVA: ${m.mva} cm2 | Vmax: ${m.vMax.toFixed(0)} cm/s | Peak PG: ${m.peakPg.toFixed(0)} mmHg`
        });
        st(html);
      }
    } else if (shape.subType === 'vti') {
      let hemodynamics = computeVtiHemodynamics(shape.pts, shape.velocityPerPixelY, shape.timePerPixelX, shape.baselineY);
      vtiData = hemodynamics;
      document.getElementById('btnVti').innerText = `✅ VTI: ${hemodynamics.vtiCm.toFixed(1)} cm`;
      const html = `🌊 Doppler VTI: <strong>${hemodynamics.vtiCm.toFixed(1)} cm</strong><br>• Vmax: ${hemodynamics.vMax.toFixed(0)} cm/s | Vmean: ${hemodynamics.vMean.toFixed(0)} cm/s<br>• Peak PG: ${hemodynamics.peakPg.toFixed(0)} mmHg | Mean PG: ${hemodynamics.meanPg.toFixed(0)} mmHg`;
      upsertMeasItem({
        id: shape.itemId || 'vti_main',
        kind: 'vti',
        tag: 'vti',
        label: `VTI (${hemodynamics.vtiCm.toFixed(1)} cm)`,
        color: shape.color || '#a855f7',
        summaryHtml: html,
        plainText: `VTI: ${hemodynamics.vtiCm.toFixed(1)} cm | Vmax: ${hemodynamics.vMax.toFixed(0)} cm/s | Vmean: ${hemodynamics.vMean.toFixed(0)} cm/s | Peak PG: ${hemodynamics.peakPg.toFixed(0)} mmHg | Mean PG: ${hemodynamics.meanPg.toFixed(0)} mmHg`
      });
      st(html);
    }
  }

  async function finishActiveTrace() {
    await syncLiveCalibrationForCurrentFrame(false);

    if (isOpenStrainMode(mode) && pts.length > 2) {
      const match = mode.match(/^strain_(4c|2c|3c)_(ed|es)$/);
      const vk = match[1];
      const phase = match[2];
      const v = strainStore[vk];

      const ctxObj = getActiveCornerstoneContext();
      const frameIndex = ctxObj && typeof ctxObj.vp.getCurrentImageIdIndex === 'function' ? ctxObj.vp.getCurrentImageIdIndex() : 0;

      const scale = getActiveDistScale();
      const thickMm = parseFloat(strainThickSelect.value) || 3.0;
      v.thickMm = thickMm;

      const smoothCurve = regularizeNormalsOnly(resampleOpenCurve(pts, 37), 2);
      const shapeTag = `strain${vk}_${phase}`;
      drawnShapes = drawnShapes.filter(s => s.tag !== shapeTag);
      drawnShapes.push({
        type: 'strain_band',
        subType: `strain_${phase}`,
        tag: shapeTag,
        viewKey: vk,
        phase,
        frameIndex,
        thickMm,
        cmPerPixel: scale,
        visible: true,
        pts: smoothCurve,
        color: phase === 'ed' ? '#38bdf8' : '#4ade80',
        fillColor: phase === 'ed' ? 'rgba(56,189,248,0.22)' : 'rgba(74,222,128,0.22)'
      });

      if (phase === 'ed') {
        v.edFrame = frameIndex;
        v.edPtsScreen = smoothCurve;
        v.edScaleCmPerPx = scale;
      } else {
        v.esFrame = frameIndex;
        v.esPtsScreen = smoothCurve;
        v.esScaleCmPerPx = scale;
      }

      pts = [];
      updateFinishTraceVisibility();
      updateStrainLabels(vk);
      syncStrainViewToSimpsonEF(vk);
      redrawCanvas();

      if (phase === 'ed' && !v.esPtsScreen) {
        disableMeasurements();
        drawnShapes.forEach(s => { if (s.tag === shapeTag) s.visible = false; });
        redrawCanvas();
        st(`✅ <strong>${v.title} ED</strong> locked on Frame ${frameIndex + 1} (hidden so ES view stays clear). Scroll clip to <strong>ES</strong> frame and click <strong>ES</strong>.`);
      } else if (v.edPtsScreen && v.esPtsScreen) {
        st(`✅ <strong>${v.title} ED & ES</strong> ready! Click <strong>Move</strong> to drag/fine-tune dots, or click <strong>⚡ Track</strong>.`);
      }
      return;
    }

    if (mode.endsWith('_area') && pts.length > 2) {
      const targetTag = mode.replace('_area', '');
      const manualDist = getActiveCalib('dist');
      const scale = manualDist ? manualDist.valuePerPx : getActiveDistScale();
      const col = manualDist ? manualDist.color : '#38bdf8';

      let tracePts = [...pts];
      drawnShapes = drawnShapes.filter(s => !(s.tag === targetTag && s.subType === 'area'));
      drawnShapes.push({
        type: targetTag === 'atrial' ? 'atrial_trace' : 'simpson',
        subType: 'area',
        tag: targetTag,
        itemId: `vol_${targetTag}`,
        cmPerPixel: scale,
        visible: true,
        pts: tracePts,
        color: col,
        fillColor: 'rgba(56, 189, 248, 0.22)'
      });
      pts = [];
      updateFinishTraceVisibility();
      redrawCanvas();
      tryComputeVolume(targetTag);
    } else if (mode === 'vti' && pts.length > 2) {
      const activeVelCalib = getActiveVelCalib();
      const activeTimeCalib = getActiveTimeCalib();
      const vScale = activeVelCalib ? activeVelCalib.valuePerPx : 1.0;
      const tScale = activeTimeCalib ? activeTimeCalib.valuePerPx : 0.01;
      const bY = activeVelCalib ? activeVelCalib.baselineY : null;
      const col = activeVelCalib ? activeVelCalib.color : '#a855f7';
      const vtiCount = measItems.filter(m => m.kind === 'vti').length + 1;
      const itemId = 'vti_' + Date.now() + '_' + vtiCount;

      let vtiPts = [...pts];
      drawnShapes.push({
        type: 'vti_trace',
        subType: 'vti',
        tag: 'vti',
        itemId,
        velocityPerPixelY: vScale,
        timePerPixelX: tScale,
        baselineY: bY,
        visible: true,
        pts: vtiPts,
        color: col,
        fillColor: 'rgba(168, 85, 247, 0.2)'
      });
      pts = [];
      updateFinishTraceVisibility();
      redrawCanvas();

      let hemodynamics = computeVtiHemodynamics(vtiPts, vScale, tScale, bY);
      vtiData = hemodynamics;
      document.getElementById('btnVti').innerText = `✅ VTI: ${hemodynamics.vtiCm.toFixed(1)} cm`;
      const html = `🌊 Doppler VTI: <strong>${hemodynamics.vtiCm.toFixed(1)} cm</strong><br>• Vmax: ${hemodynamics.vMax.toFixed(0)} cm/s | Vmean: ${hemodynamics.vMean.toFixed(0)} cm/s<br>• Peak PG: ${hemodynamics.peakPg.toFixed(0)} mmHg | Mean PG: ${hemodynamics.meanPg.toFixed(0)} mmHg`;
      upsertMeasItem({
        id: itemId,
        kind: 'vti',
        tag: 'vti',
        label: `VTI${vtiCount} (${hemodynamics.vtiCm.toFixed(1)}cm)`,
        color: col,
        summaryHtml: html,
        plainText: `VTI ${vtiCount}: ${hemodynamics.vtiCm.toFixed(1)} cm | Vmax: ${hemodynamics.vMax.toFixed(0)} cm/s | Vmean: ${hemodynamics.vMean.toFixed(0)} cm/s | Peak PG: ${hemodynamics.peakPg.toFixed(0)} mmHg | Mean PG: ${hemodynamics.meanPg.toFixed(0)} mmHg`
      });
      st(html);
    }
  }

  finishTraceBtn.onclick = (e) => {
    e.stopPropagation();
    finishActiveTrace();
  };

  canvas.oncontextmenu = (e) => {
    e.preventDefault();
    const coords = getCanvasCoords(e);
    let deletedShape = null;

    drawnShapes = drawnShapes.filter((shape) => {
      if (shape.visible === false || deletedShape) return true;
      let hit = shape.pts.some(p => Math.hypot(p.x - coords.x, p.y - coords.y) < 15);
      if (hit) {
        deletedShape = shape;
        return false;
      }
      return true;
    });

    if (deletedShape) {
      if (deletedShape.itemId) {
        measItems = measItems.filter(m => m.id !== deletedShape.itemId);
        if (selectedItemId === deletedShape.itemId) {
          selectedItemId = measItems.length > 0 ? measItems[measItems.length - 1].id : null;
        }
      }
      if (volStore[deletedShape.tag]) {
        volHistory = volHistory.filter(item => item.tag !== deletedShape.tag);
        measItems = measItems.filter(m => m.tag !== deletedShape.tag);
        tryComputeVolume(deletedShape.tag);
      }
      if (deletedShape.tag === 'pht') {
        drawnShapes = drawnShapes.filter(s => s.tag !== 'pht');
        measItems = measItems.filter(m => m.kind !== 'pht');
        phtData = null;
      }
      if (deletedShape.subType === 'vti' && !measItems.some(m => m.kind === 'vti')) {
        vtiData = null;
        document.getElementById('btnVti').innerText = 'Doppler VTI Trace';
      }
      if (deletedShape.subType === 'vmax' && !measItems.some(m => m.kind === 'vmax')) {
        vmaxData = null;
      }

      if (mode === 'adjust') renderFocusSelector();
      renderMeasItemsBar();
      redrawCanvas();
      st(`🗑️ Deleted ${deletedShape.tag.toUpperCase()} (${deletedShape.subType}).`);
    }
  };

  async function handleCanvasPointerDown(e, isTouch = false) {
    const { clientX, clientY } = getClientCoords(e);
    const panelRect = hudPanel.getBoundingClientRect();
    if (clientX >= panelRect.left && clientX <= panelRect.right &&
        clientY >= panelRect.top && clientY <= panelRect.bottom) {
      return;
    }

    const coords = getCanvasCoords(e);

    if (mode === 'adjust') {
      const hitRadius = isTouch ? 24 : 14;
      let found = null;
      let minDist = Infinity;
      drawnShapes.forEach((shape, sIdx) => {
        if (shape.visible === false) return;
        const step = shape.type === 'strain_band' ? 3 : 1;
        for (let pIdx = 0; pIdx < shape.pts.length; pIdx += step) {
          const p = shape.pts[pIdx];
          let dist = Math.hypot(p.x - coords.x, p.y - coords.y);
          if (dist < hitRadius && dist < minDist) {
            minDist = dist;
            found = { shapeIndex: sIdx, pointIndex: pIdx };
          }
        }
      });

      if (found) {
        draggedPointInfo = found;
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    if (mode === 'off') return;

    if (pts.length === 0) {
      await syncLiveCalibrationForCurrentFrame(false);
    }

    pts.push(coords);
    updateFinishTraceVisibility();
    redrawCanvas();

    if (mode === 'calibration' && pts.length === 2) {
      const pixelDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const userCm = prompt("Manual Distance Override: Enter physical distance in cm:", "3.0");
      if (userCm && !isNaN(userCm) && parseFloat(userCm) > 0 && pixelDist > 0) {
        const scale = parseFloat(userCm) / pixelDist;
        const col = nextColor();
        const id = 'dcalib_' + Date.now();
        const label = `D${calibs.dist.length + 1} (${parseFloat(userCm).toFixed(1)}cm)`;
        calibs.dist.push({ id, label, valuePerPx: scale, color: col });
        activeCalibIds.dist = id;
        drawnShapes.push({ type: 'line', subType: 'calibration', tag: 'calib', calibId: id, visible: true, pts: [...pts], color: col });
        renderCalibChips();
        st(`✅ Added Manual Override <strong style="color:${col};">${label}</strong> (${(scale * 10).toFixed(4)} mm/px).`);
      }
      pts = [];
      redrawCanvas();
    } else if (mode === 'vti_calibration' && pts.length === 2) {
      const bY = pts[0].y;
      const pixelDistY = Math.abs(pts[1].y - pts[0].y);
      const userVel = prompt("Manual Velocity Override: Enter velocity in cm/s for Point 2:", "200");
      if (userVel && !isNaN(userVel) && pixelDistY > 0) {
        const scale = parseFloat(userVel) / pixelDistY;
        const col = nextColor();
        const id = 'vcalib_' + Date.now();
        const label = `V${calibs.vel.length + 1} (${parseFloat(userVel).toFixed(0)}cm/s)`;
        calibs.vel.push({ id, label, valuePerPx: scale, baselineY: bY, color: col });
        activeCalibIds.vel = id;
        drawnShapes.push({ type: 'line', subType: 'vti_calib', tag: 'vcalib', calibId: id, visible: true, pts: [...pts], color: col });
        renderCalibChips();
        st(`✅ Added Manual Override <strong style="color:${col};">${label}</strong> (${scale.toFixed(2)} (cm/s)/px).`);
      }
      pts = [];
      redrawCanvas();
    } else if (mode === 'time_calibration' && pts.length === 2) {
      const pixelDistX = Math.abs(pts[1].x - pts[0].x);
      const userSec = prompt("Manual Time Override: Enter exact time span in seconds:", "1.0");
      if (userSec && !isNaN(userSec) && pixelDistX > 0) {
        const scale = parseFloat(userSec) / pixelDistX;
        const col = nextColor();
        const id = 'tcalib_' + Date.now();
        const label = `T${calibs.time.length + 1} (${parseFloat(userSec).toFixed(2)}s)`;
        calibs.time.push({ id, label, valuePerPx: scale, color: col });
        activeCalibIds.time = id;
        drawnShapes.push({ type: 'line', subType: 'time_calib', tag: 'tcalib', calibId: id, visible: true, pts: [...pts], color: col });
        renderCalibChips();
        st(`✅ Added Manual Override <strong style="color:${col};">${label}</strong> (${(scale * 1000).toFixed(2)} ms/px).`);
      }
      pts = [];
      redrawCanvas();
    } else if (mode === 'line' && pts.length === 2) {
      const pixelDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const manualDist = getActiveCalib('dist');
      const scale = manualDist ? manualDist.valuePerPx : getActiveDistScale();
      const col = manualDist ? manualDist.color : nextColor();
      const lineCount = measItems.filter(m => m.kind === 'line').length + 1;
      const itemId = 'line_' + Date.now() + '_' + lineCount;
      const lineLabel = `Line ${lineCount}`;

      drawnShapes.push({
        type: 'line',
        subType: 'line',
        tag: 'line',
        itemId,
        label: lineLabel,
        cmPerPixel: scale,
        visible: true,
        pts: [...pts],
        color: col
      });
      redrawCanvas();

      if (scale) {
        const cmVal = pixelDist * scale;
        const html = `📏 <strong style="color:${col};">${lineLabel}: ${cmVal.toFixed(2)} cm</strong>`;
        upsertMeasItem({
          id: itemId,
          kind: 'line',
          tag: 'line',
          label: `L${lineCount} (${cmVal.toFixed(1)} cm)`,
          color: col,
          summaryHtml: html,
          plainText: `${lineLabel}: ${cmVal.toFixed(2)} cm`
        });
        st(html);
      } else {
        const html = `⚠️ ${lineLabel} recorded (${pixelDist.toFixed(1)} px, no DICOM scale).`;
        upsertMeasItem({
          id: itemId,
          kind: 'line',
          tag: 'line',
          label: `L${lineCount} (${pixelDist.toFixed(0)}px)`,
          color: col,
          summaryHtml: html,
          plainText: `${lineLabel}: ${pixelDist.toFixed(1)} px (uncalibrated)`
        });
        st(html);
      }
      pts = [];
    } else if (mode === 'vmax' && pts.length === 2) {
      const activeVelCalib = getActiveVelCalib();
      const vScale = activeVelCalib ? activeVelCalib.valuePerPx : 1.0;
      const col = activeVelCalib ? activeVelCalib.color : '#a855f7';
      const itemId = 'vmax_' + Date.now();
      drawnShapes.push({
        type: 'line',
        subType: 'vmax',
        tag: 'vmax',
        itemId,
        velocityPerPixelY: vScale,
        visible: true,
        pts: [...pts],
        color: col
      });
      redrawCanvas();
      let vmax = Math.abs(pts[0].y - pts[1].y) * vScale;
      let maxPg = 4 * Math.pow(vmax / 100, 2);
      vmaxData = { vmax, maxPg };
      const html = `⚡ Vmax: <strong>${vmax.toFixed(0)} cm/s</strong> | Max PG: <strong>${maxPg.toFixed(0)} mmHg</strong>`;
      upsertMeasItem({
        id: itemId,
        kind: 'vmax',
        tag: 'vmax',
        label: `VMAX (${vmax.toFixed(0)})`,
        color: col,
        summaryHtml: html,
        plainText: `Vmax: ${vmax.toFixed(0)} cm/s | Max PG: ${maxPg.toFixed(0)} mmHg`
      });
      st(html);
      pts = [];
    } else if (mode === 'pht_peak' && pts.length === 2) {
      const activeVelCalib = getActiveVelCalib();
      const col = activeVelCalib ? activeVelCalib.color : '#a855f7';
      drawnShapes.push({
        type: 'line',
        subType: 'pht_peak',
        tag: 'pht',
        itemId: 'pht_main',
        velocityPerPixelY: activeVelCalib ? activeVelCalib.valuePerPx : 1.0,
        visible: true,
        pts: [...pts],
        color: col
      });
      pts = [];
      mode = 'pht_slope';
      redrawCanvas();
      st("PHT Step 2/2: Now draw Line 2 along the velocity slope (2 clicks).");
    } else if (mode === 'pht_slope' && pts.length === 2) {
      const activeVelCalib = getActiveVelCalib();
      const activeTimeCalib = getActiveTimeCalib();
      const vScale = activeVelCalib ? activeVelCalib.valuePerPx : 1.0;
      const tScale = activeTimeCalib ? activeTimeCalib.valuePerPx : 0.01;
      const col = activeVelCalib ? activeVelCalib.color : '#38bdf8';

      drawnShapes.push({
        type: 'line',
        subType: 'pht_slope',
        tag: 'pht',
        itemId: 'pht_main',
        velocityPerPixelY: vScale,
        timePerPixelX: tScale,
        visible: true,
        pts: [...pts],
        color: col
      });
      const peakShape = drawnShapes.find(s => s.tag === 'pht' && s.subType === 'pht_peak');
      if (peakShape) {
        let m = computeTwoLinePht(peakShape.pts, pts, vScale, tScale);
        phtData = m;
        const html = formatPhtReadout(m);
        upsertMeasItem({
          id: 'pht_main',
          kind: 'pht',
          tag: 'pht',
          label: `PHT (${m.phtMs.toFixed(0)}ms)`,
          color: col,
          summaryHtml: html,
          plainText: `PHT: ${m.phtMs.toFixed(0)} ms | MVA: ${m.mva} cm2 | Vmax: ${m.vMax.toFixed(0)} cm/s | Peak PG: ${m.peakPg.toFixed(0)} mmHg`
        });
        st(html);
      }
      pts = [];
      mode = 'pht';
      redrawCanvas();
    } else if (mode.endsWith('_length') && pts.length === 2) {
      const targetTag = mode.replace('_length', '');
      const manualDist = getActiveCalib('dist');
      const scale = manualDist ? manualDist.valuePerPx : getActiveDistScale();
      const col = manualDist ? manualDist.color : '#f59e0b';

      drawnShapes = drawnShapes.filter(s => !(s.tag === targetTag && s.subType === 'length'));
      drawnShapes.push({
        type: 'line',
        subType: 'length',
        tag: targetTag,
        itemId: `vol_${targetTag}`,
        cmPerPixel: scale,
        visible: true,
        pts: [...pts],
        color: col
      });
      redrawCanvas();
      pts = [];
      tryComputeVolume(targetTag);
    }
  }

  function handleCanvasPointerMove(e) {
    if (!draggedPointInfo || mode !== 'adjust') return;
    const coords = getCanvasCoords(e);
    let shape = drawnShapes[draggedPointInfo.shapeIndex];
    if (!shape) return;
    if (shape.type === 'strain_band') {
      applySmoothStrainDrag(shape.pts, draggedPointInfo.pointIndex, coords);
    } else {
      shape.pts[draggedPointInfo.pointIndex] = coords;
    }
    recalculateShape(shape);
    redrawCanvas();
  }

  function handleCanvasPointerUp() {
    if (draggedPointInfo) {
      draggedPointInfo = null;
      if (mode === 'adjust') canvas.style.cursor = 'grab';
    }
  }

  canvas.onmousedown = (e) => {
    if (e.button !== 0) return;
    handleCanvasPointerDown(e, false);
  };

  canvas.onmousemove = (e) => {
    handleCanvasPointerMove(e);
  };

  canvas.onmouseup = () => {
    handleCanvasPointerUp();
  };

  canvas.addEventListener('touchstart', (e) => {
    if (mode === 'off') return;
    e.preventDefault();
    handleCanvasPointerDown(e, true);
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    if (mode === 'off') return;
    e.preventDefault();
    handleCanvasPointerMove(e);
  }, { passive: false });

  canvas.addEventListener('touchend', (e) => {
    if (mode === 'off') return;
    e.preventDefault();
    handleCanvasPointerUp();
  }, { passive: false });

  canvas.ondblclick = (e) => {
    if (mode === 'off' || mode === 'adjust') return;

    const panelRect = hudPanel.getBoundingClientRect();
    if (e.clientX >= panelRect.left && e.clientX <= panelRect.right &&
        e.clientY >= panelRect.top && e.clientY <= panelRect.bottom) {
      return;
    }

    finishActiveTrace();
  };
})();
