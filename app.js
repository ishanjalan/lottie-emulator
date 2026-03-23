(function () {
  'use strict';

  const MODES = [
    { key: 'android-light', platform: 'android', theme: 'light', label: 'Pixel 10 \u00B7 Light' },
    { key: 'android-dark',  platform: 'android', theme: 'dark',  label: 'Pixel 10 \u00B7 Dark' },
    { key: 'ios-light',     platform: 'ios',     theme: 'light', label: 'iPhone 17 \u00B7 Light' },
    { key: 'ios-dark',      platform: 'ios',     theme: 'dark',  label: 'iPhone 17 \u00B7 Dark' },
  ];
  const ZONES = ['top', 'center', 'bottom'];
  const ZONE_COLORS = { top: 'red', center: 'grn', bottom: 'blu' };
  const ZONE_LABELS = { top: 'Top Lottie', center: 'Center Lottie', bottom: 'Bottom Lottie' };
  const ZONE_DESCS = { top: 'Animated layer over the top color area', center: 'Middle animated layer', bottom: 'Lower animated layer' };

  let currentRole = 'edit';

  const state = {};
  MODES.forEach(m => {
    state[m.key] = {
      top: { json: null, jsonRaw: '', fileName: '', link: '' },
      center: { json: null, jsonRaw: '', fileName: '', link: '' },
      bottom: { json: null, jsonRaw: '', fileName: '', link: '' },
      topColor: '#FFFFFF',
      gradient1: { start: '#FFFFFF', end: '#FFFFFF' },
    };
  });
  const anims = {};
  MODES.forEach(m => { anims[m.key] = { top: null, center: null, bottom: null }; });

  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const esc = s => { const d = document.createElement('span'); d.textContent = s; return d.innerHTML; };
  function dlBlob(blob, name) {
    const u = URL.createObjectURL(blob), a = Object.assign(document.createElement('a'), { href: u, download: name });
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(u);
  }
  let _tt;
  function toast(msg, err) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.toggle('error', !!err); el.classList.add('show');
    clearTimeout(_tt); _tt = setTimeout(() => el.classList.remove('show'), 2200);
  }
  function card(k) { return document.querySelector(`.emu-card[data-mode="${k}"]`); }

  /* ═══ SVG snippets ═══ */
  const svgSignal = `<svg viewBox="0 0 14 14" fill="currentColor"><rect x="0" y="10" width="2.5" height="4" rx=".5"/><rect x="3.5" y="7" width="2.5" height="7" rx=".5"/><rect x="7" y="4" width="2.5" height="10" rx=".5"/><rect x="10.5" y="0" width="2.5" height="14" rx=".5"/></svg>`;
  const svgWifi = `<svg viewBox="0 0 17 14" fill="currentColor"><circle cx="8.5" cy="12.5" r="1.5"/><path d="M4.54 9.46a5.5 5.5 0 017.92 0l-1.1 1.08a3.8 3.8 0 00-5.72 0L4.54 9.46z"/><path d="M1.88 6.8a9.2 9.2 0 0113.24 0l-1.1 1.08a7.5 7.5 0 00-11.04 0L1.88 6.8z"/></svg>`;
  const svgBat = `<svg viewBox="0 0 8 15" fill="currentColor"><rect x="2" y="0" width="4" height="1.5" rx=".5"/><rect x=".5" y="1.5" width="7" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width=".8"/><rect x="1.5" y="3" width="5" height="10" rx=".8"/></svg>`;
  const svgUpload = `<svg width="11" height="11" viewBox="0 0 16 16" fill="none"><path d="M4 7l4-4 4 4M8 3v9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const svgCopy = `<svg width="10" height="10" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M3 11H2.5A1.5 1.5 0 011 9.5v-7A1.5 1.5 0 012.5 1h7A1.5 1.5 0 0111 2.5V3" stroke="currentColor" stroke-width="1.3"/></svg>`;
  const svgDl = `<svg width="10" height="10" viewBox="0 0 16 16" fill="none"><path d="M8 2v9M4 8l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 13h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

  /* ═══ Compressed URL Config (includes Lottie JSON data) ═══ */
  function encodeConfig(editable) {
    const cfg = { _e: editable ? 1 : 0 };
    let hasData = false;
    MODES.forEach(m => {
      const s = state[m.key];
      const has = ZONES.some(z => s[z].json || s[z].link) || s.topColor !== '#FFFFFF' ||
        s.gradient1.start !== '#FFFFFF' || s.gradient1.end !== '#FFFFFF';
      if (!has) return;
      hasData = true;
      cfg[m.key] = {
        tc: s.topColor,
        g1s: s.gradient1.start, g1e: s.gradient1.end,
        z: {}
      };
      ZONES.forEach(z => {
        if (s[z].json || s[z].fileName || s[z].link) {
          cfg[m.key].z[z] = {
            f: s[z].fileName || '',
            l: s[z].link || '',
            j: s[z].json || null
          };
        }
      });
    });
    if (!hasData) return '';
    try {
      const jsonStr = JSON.stringify(cfg);
      const compressed = pako.deflate(jsonStr);
      const binStr = Array.from(compressed, b => String.fromCharCode(b)).join('');
      return btoa(binStr);
    } catch (e) {
      console.error('Encode error:', e);
      return '';
    }
  }

  function decodeConfig(hash) {
    try {
      const binStr = atob(hash);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      const jsonStr = pako.inflate(bytes, { to: 'string' });
      const cfg = JSON.parse(jsonStr);
      const editable = cfg._e === 1;
      Object.entries(cfg).forEach(([mk, c]) => {
        if (mk === '_e') return;
        if (!state[mk]) return;
        const s = state[mk];
        if (c.tc) s.topColor = c.tc;
        if (c.g1s) s.gradient1.start = c.g1s;
        if (c.g1e) s.gradient1.end = c.g1e;
        if (c.z) {
          Object.entries(c.z).forEach(([z, d]) => {
            if (!s[z]) return;
            if (d.f) s[z].fileName = d.f;
            if (d.l) s[z].link = d.l;
            if (d.j) { s[z].json = d.j; s[z].jsonRaw = JSON.stringify(d.j); }
          });
        }
      });
      return { ok: true, editable };
    } catch (e) {
      console.error('Decode error:', e);
      return { ok: false, editable: false };
    }
  }

  function applyStateToUI() {
    MODES.forEach(m => {
      const s = state[m.key], el = card(m.key);
      if (!el) return;
      if (s.topColor !== '#FFFFFF') {
        el.querySelector('.ph-top-bg').style.backgroundColor = s.topColor;
      }
      if (s.gradient1.start !== '#FFFFFF' || s.gradient1.end !== '#FFFFFF') {
        updGrad(m.key, 1);
      }
      ZONES.forEach(z => {
        if (s[z].json) renderLottie(m.key, z);
      });
      if (currentRole === 'edit') {
        const tcSw = el.querySelector('.color-swatch[data-f="topColor"]');
        const tcHx = el.querySelector('.hex-input[data-f="topColor"]');
        if (tcSw) tcSw.value = s.topColor.toLowerCase();
        if (tcHx) tcHx.value = s.topColor;
        ['g1start', 'g1end'].forEach(f => {
          const val = f === 'g1start' ? s.gradient1.start : s.gradient1.end;
          const sw = el.querySelector(`.color-swatch[data-f="${f}"]`);
          const hx = el.querySelector(`.hex-input[data-f="${f}"]`);
          if (sw) sw.value = val.toLowerCase();
          if (hx) hx.value = val;
        });
        ZONES.forEach(z => {
          const fl = el.querySelector(`.file-label[data-z="${z}"]`);
          const li = el.querySelector(`.lottie-link[data-z="${z}"]`);
          if (fl && s[z].fileName) { fl.textContent = s[z].fileName; fl.classList.add('has-file'); }
          if (li && s[z].link) li.value = s[z].link;
        });
      }
    });
  }

  /* ═══ Mode Toggle ═══ */
  function setRole(role) {
    currentRole = role;
    document.body.classList.toggle('view-mode', role === 'view');
    document.getElementById('modeView').classList.toggle('active', role === 'view');
    document.getElementById('modeEdit').classList.toggle('active', role === 'edit');

    MODES.forEach(m => {
      const el = card(m.key);
      if (!el) return;
      const cfg = el.querySelector('.emu-config');
      if (!cfg) return;
      if (role === 'view') {
        cfg.innerHTML = buildViewPanel(m.key);
        bindViewPanel(m.key);
      } else {
        cfg.innerHTML =
          cfgTopColor() +
          cfgLottie('top', 'red', 'Top Lottie', 'Animated layer over the top color area') +
          cfgGradient('1', 'Top \u2192 Center Gradient', 'Color fade between top and center zones') +
          cfgLottie('center', 'grn', 'Center Lottie', 'Middle animated layer') +
          cfgLottie('bottom', 'blu', 'Bottom Lottie', 'Lower animated layer');
        bindCard(m);
        applyStateToUI();
      }
    });
  }

  /* ═══ View-Mode Panel ═══ */
  function buildViewPanel(mk) {
    const s = state[mk];
    let html = '';
    html += viewColorSection('Top Color', 'Background behind status bar & tab header', s.topColor);
    html += viewLottieSection('top', mk);
    html += viewGradientSection(s.gradient1);
    html += viewLottieSection('center', mk);
    html += viewLottieSection('bottom', mk);
    return html;
  }

  function viewColorSection(label, desc, hex) {
    return `<div class="cfg-section">
      <div class="cfg-section-head"><div><div class="cfg-label">${label}</div><div class="cfg-desc">${desc}</div></div></div>
      <div class="cfg-fields">
        <div class="cfg-view-row">
          <div class="cfg-view-swatch" style="background:${hex}"></div>
          <span class="cfg-view-hex">${hex}</span>
          <button class="cfg-copy-btn" data-copy="${hex}">${svgCopy} Copy</button>
        </div>
      </div>
    </div>`;
  }

  function viewLottieSection(z, mk) {
    const d = state[mk][z];
    const color = ZONE_COLORS[z];
    const label = ZONE_LABELS[z];
    const desc = ZONE_DESCS[z];
    let fieldsHtml = '';

    if (d.fileName) {
      fieldsHtml += `<div class="cfg-view-row">
        <span class="cfg-view-file">${esc(d.fileName)}</span>
        <button class="cfg-dl-btn" data-dl-mode="${mk}" data-dl-zone="${z}">${svgDl} Download</button>
      </div>`;
    } else {
      fieldsHtml += `<div class="cfg-view-row"><span class="cfg-view-none">No file uploaded</span></div>`;
    }

    if (d.link) {
      fieldsHtml += `<div class="cfg-view-row" style="gap:6px">
        <a class="cfg-view-link" href="${esc(d.link)}" target="_blank" rel="noopener">${esc(d.link)}</a>
        <button class="cfg-copy-btn" data-copy="${esc(d.link)}">${svgCopy} Copy</button>
      </div>`;
    }

    return `<div class="cfg-section">
      <div class="cfg-section-head">
        <span class="cfg-dot ${color}"></span>
        <div><div class="cfg-label">${label}</div><div class="cfg-desc">${desc}</div></div>
      </div>
      <div class="cfg-fields">${fieldsHtml}</div>
    </div>`;
  }

  function viewGradientSection(gr) {
    return `<div class="cfg-section">
      <div class="cfg-section-head"><div><div class="cfg-label">Top \u2192 Center Gradient</div><div class="cfg-desc">Color fade between top and center zones</div></div></div>
      <div class="cfg-fields">
        <div class="cfg-view-row">
          <div class="cfg-view-grad" style="background:linear-gradient(to right,${gr.start},${gr.end})"></div>
        </div>
        <div class="cfg-view-row">
          <span class="cfg-view-grad-codes">${gr.start} &rarr; ${gr.end}</span>
          <button class="cfg-copy-btn" data-copy="${gr.start} \u2192 ${gr.end}">${svgCopy} Copy</button>
        </div>
      </div>
    </div>`;
  }

  function bindViewPanel(mk) {
    const el = card(mk);
    el.querySelectorAll('.cfg-copy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        navigator.clipboard.writeText(btn.dataset.copy).then(() => toast('Copied'));
      });
    });
    el.querySelectorAll('.cfg-dl-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.dlMode;
        const z = btn.dataset.dlZone;
        const d = state[mode]?.[z];
        if (!d?.json) { toast('JSON not available', true); return; }
        dlBlob(new Blob([d.jsonRaw], { type: 'application/json' }), d.fileName || `${mode}-${z}-lottie.json`);
        toast('Downloaded ' + ZONE_LABELS[z]);
      });
    });
  }

  /* ═══ Build Cards ═══ */
  function init() {
    const hash = window.location.hash;
    let fromLink = false;
    let canEdit = false;

    if (hash.startsWith('#handoff=')) {
      const result = decodeConfig(hash.slice(9));
      fromLink = result.ok;
      canEdit = result.editable;
    }

    document.getElementById('grid').innerHTML = MODES.map(buildCard).join('');
    MODES.forEach(bindCard);
    bindModal();
    bindModeToggle();

    if (fromLink) {
      const toggle = document.getElementById('modeToggle');
      if (canEdit) toggle.style.display = 'flex';
      setRole('view');
      applyStateToUI();
    } else {
      setRole('edit');
    }
  }

  function buildCard(m) {
    const { key, platform, label } = m;
    const ios = platform === 'ios';

    const womenLabel = ios ? 'Booking for women' : 'Women mode on';
    const dateLabel = ios ? 'Date of journey' : 'Date of Journey';
    const dateValue = ios ? 'Wed <b>26-Sep</b>' : '<span style="font-weight:400">Sun</span> 10-Mar';
    const upcomingTitle = ios ? 'Upcoming Trips' : 'Upcoming trips';

    const navItems = ios
      ? [
          ['Home', 'home.svg', true],
          ['Bookings', 'list.svg', false],
          ['Offers', 'help_outline.svg', false],
          ['Help', 'help_outline.svg', false],
          ['Account', 'account_circle.svg', false]
        ]
      : [
          ['Home', 'home.svg', true],
          ['Bookings', 'list.svg', false],
          ['Help', 'help_outline.svg', false],
          ['Account', 'account_circle.svg', false]
        ];

    return `
    <article class="emu-card" data-mode="${key}">
      <h2 class="emu-mode-title">${label}</h2>
      <div class="emu-body">
        <div class="emu-phone">
          <div class="phone-frame ${platform}">
            <div class="phone-screen">
              <div class="ph-top-bg"></div>
              ${ios ? '<div class="phone-notch"></div>' : ''}
              <div class="ph-status">
                <span class="ph-status-time">${ios ? '9:41' : '9:30'}</span>
                ${ios ? '' : '<div class="ph-status-camera"></div>'}
                <span class="ph-status-r">${svgSignal}${svgWifi}${svgBat}</span>
              </div>
              <div class="ph-tabs">
                <div class="ph-tab"><div class="ph-tab-icon"><img src="Logo=redBus.svg" alt="redBus"></div><span class="ph-tab-lbl">Bus Tickets</span></div>
                <div class="ph-tab"><div class="ph-tab-icon"><img src="Logo=rail.svg" alt="redRail"></div><span class="ph-tab-lbl">Train Tickets</span></div>
                <div class="ph-tab"><div class="ph-tab-icon"><img src="Hotel%20LOB%20Icon%20(4)%201.svg" alt="Hotels"></div><span class="ph-tab-lbl">Hotels</span></div>
                <div class="ph-tab"><div class="ph-tab-icon"><img src="Logo%20Master.svg" alt="Metro"></div><span class="ph-tab-lbl">Metro Tickets</span></div>
                ${ios ? '<div class="ph-tab"><div class="ph-tab-icon"><img src="Logo%20Master.svg" alt="Auto"></div><span class="ph-tab-lbl">Auto / Cab</span></div>' : ''}
              </div>
              <div class="ph-content">
                <div class="ph-layers">
                  <div class="zone zone-top"><div class="lottie-bg" data-z="top"></div></div>
                  <div class="grad-strip" data-g="1"></div>
                  <div class="zone zone-center"><div class="lottie-bg" data-z="center"></div></div>
                  <div class="zone zone-bottom"><div class="lottie-bg" data-z="bottom"></div></div>
                  <div class="ph-ui">
                    <div class="ph-title">Bus Tickets</div>
                    <div class="ph-search-card">
                      <div class="ph-field">
                        <div class="ph-field-icon"><img src="directions_bus.svg" alt=""></div>
                        <div class="ph-field-text">
                          <div class="ph-field-label">From</div>
                          <div class="ph-field-value">Bangalore</div>
                        </div>
                      </div>
                      <div class="ph-divider"></div>
                      <div class="ph-field">
                        <div class="ph-field-icon"><img src="directions_bus.svg" alt=""></div>
                        <div class="ph-field-text">
                          <div class="ph-field-label">To</div>
                          <div class="ph-field-value">Chennai</div>
                        </div>
                      </div>
                      <div class="ph-swap">
                        <div class="ph-swap-inner"><img src="swap_vert.svg" alt="swap"></div>
                      </div>
                      <div class="ph-divider"></div>
                      <div class="ph-date-row">
                        <div class="ph-date-left">
                          <div class="ph-field-icon"><img src="calendar_month.svg" alt=""></div>
                          <div class="ph-field-text">
                            <div class="ph-field-label">${dateLabel}</div>
                            <div class="ph-field-value">${dateValue}</div>
                          </div>
                        </div>
                        <div class="ph-chips">
                          <span class="ph-chip">Today</span>
                          <span class="ph-chip">Tomorrow</span>
                        </div>
                      </div>
                    </div>
                    <div class="ph-women">
                      <div class="ph-women-avatar"><img src="beauty%201.png" alt=""></div>
                      <div class="ph-women-text">
                        <div class="ph-women-title">${womenLabel}</div>
                        <div class="ph-women-link">Know more</div>
                      </div>
                      <div class="ph-toggle"></div>
                    </div>
                    <div class="ph-search-btn"><span class="ph-search-icon"></span>Search buses</div>
                  </div>
                </div>
                <div class="ph-content-fill">
                  <div class="ph-upcoming">
                    <div class="ph-upcoming-title">${upcomingTitle}</div>
                    <div class="ph-upcoming-cards">
                      <div class="ph-upcoming-card">
                        <div class="uc-header">
                          <img class="uc-logo-img" src="Logo=redBus.svg" alt="redBus">
                          <div class="uc-right">
                            <div class="uc-passengers"><span class="uc-ppl">\uD83D\uDC65</span> 3</div>
                            <span class="uc-badge">Partial CNF</span>
                          </div>
                        </div>
                        <div class="uc-route">
                          <span class="uc-city">Kottayam</span>
                          <span class="uc-arrow">\u2192</span>
                          <span class="uc-city">Coimbatore Junc\u2026</span>
                        </div>
                        <div class="uc-details">
                          <span>8:00 PM</span>
                          <span class="uc-dot"></span>
                          <span>Mon 16 Jan</span>
                          <span class="uc-dot"></span>
                          <span>12378 Bhag\u2026</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="ph-nav">
                ${navItems.map(([lbl, icon, active]) =>
                  `<div class="ph-nav-item${active ? ' active' : ''}${lbl === 'Account' ? ' account' : ''}"><div class="ph-nav-icon"><img src="${icon}" alt="${lbl}"></div><span>${lbl}</span></div>`
                ).join('')}
              </div>
              <div class="ph-home-bar"><div class="ph-pill"></div></div>
            </div>
          </div>
        </div>
        <div class="emu-config"></div>
      </div>
    </article>`;
  }

  /* Config section templates (edit mode) */
  function cfgLottie(z, color, label, desc) {
    return `<div class="cfg-section">
      <div class="cfg-section-head">
        <span class="cfg-dot ${color}"></span>
        <div><div class="cfg-label">${label}</div><div class="cfg-desc">${desc}</div></div>
      </div>
      <div class="cfg-fields">
        <div class="cfg-upload">
          <label class="upload-btn">${svgUpload} Upload JSON<input type="file" accept=".json" data-z="${z}" hidden></label>
          <span class="file-label" data-z="${z}">No file</span>
        </div>
        <input type="url" class="cfg-input lottie-link" data-z="${z}" placeholder="Lottie preview link">
      </div>
    </div>`;
  }
  function cfgTopColor() {
    return `<div class="cfg-section">
      <div class="cfg-section-head">
        <div><div class="cfg-label">Top Color</div><div class="cfg-desc">Background behind status bar &amp; tab header</div></div>
      </div>
      <div class="cfg-fields">
        <div class="cfg-color-single">
          <input type="color" class="color-swatch" data-f="topColor" value="#ffffff">
          <input type="text" class="hex-input" data-f="topColor" value="#FFFFFF" maxlength="7" spellcheck="false">
        </div>
      </div>
    </div>`;
  }
  function cfgGradient(n, label, desc) {
    return `<div class="cfg-section">
      <div class="cfg-section-head">
        <div><div class="cfg-label">${label}</div><div class="cfg-desc">${desc}</div></div>
      </div>
      <div class="cfg-fields">
        <div class="cfg-color-pair">
          <input type="color" class="color-swatch" data-f="g${n}start" value="#ffffff">
          <input type="text" class="hex-input" data-f="g${n}start" value="#FFFFFF" maxlength="7" spellcheck="false">
          <span class="cfg-arrow">&rarr;</span>
          <input type="color" class="color-swatch" data-f="g${n}end" value="#ffffff">
          <input type="text" class="hex-input" data-f="g${n}end" value="#FFFFFF" maxlength="7" spellcheck="false">
        </div>
        <div class="grad-preview" data-gp="${n}"></div>
      </div>
    </div>`;
  }

  /* ═══ Bind Events ═══ */
  function bindCard(m) {
    const el = card(m.key), s = state[m.key];

    el.querySelectorAll('input[type="file"]').forEach(inp => {
      inp.addEventListener('change', e => {
        const z = e.target.dataset.z, file = e.target.files[0];
        if (!file) return;
        const r = new FileReader();
        r.onload = ev => {
          try {
            s[z].json = JSON.parse(ev.target.result);
            s[z].jsonRaw = ev.target.result;
            s[z].fileName = file.name;
            el.querySelector(`.file-label[data-z="${z}"]`).textContent = file.name;
            el.querySelector(`.file-label[data-z="${z}"]`).classList.add('has-file');
            renderLottie(m.key, z);
            toast('Loaded: ' + file.name);
          } catch { toast('Invalid JSON file', true); }
        };
        r.readAsText(file);
        e.target.value = '';
      });
    });

    el.querySelectorAll('.lottie-link').forEach(inp => {
      inp.addEventListener('input', e => { s[e.target.dataset.z].link = e.target.value; });
    });

    el.querySelectorAll('.color-swatch').forEach(sw => {
      sw.addEventListener('input', e => {
        const f = e.target.dataset.f, hex = e.target.value.toUpperCase();
        el.querySelector(`.hex-input[data-f="${f}"]`).value = hex;
        applyColor(m.key, f, hex);
      });
    });

    el.querySelectorAll('.hex-input').forEach(inp => {
      inp.addEventListener('input', e => {
        let v = e.target.value.trim();
        if (!v.startsWith('#')) v = '#' + v;
        if (/^#[0-9a-fA-F]{6}$/.test(v)) {
          const f = e.target.dataset.f;
          el.querySelector(`.color-swatch[data-f="${f}"]`).value = v;
          applyColor(m.key, f, v.toUpperCase());
        }
      });
      inp.addEventListener('blur', e => { e.target.value = readColor(m.key, e.target.dataset.f); });
    });
  }

  function bindModeToggle() {
    document.getElementById('modeView').addEventListener('click', () => setRole('view'));
    document.getElementById('modeEdit').addEventListener('click', () => setRole('edit'));
  }

  /* ═══ Color Logic ═══ */
  function applyColor(mk, f, hex) {
    const s = state[mk], el = card(mk);
    if (f === 'topColor') {
      s.topColor = hex;
      el.querySelector('.ph-top-bg').style.backgroundColor = hex;
    } else if (f === 'g1start') { s.gradient1.start = hex; updGrad(mk, 1); }
      else if (f === 'g1end')   { s.gradient1.end = hex;   updGrad(mk, 1); }
  }
  function readColor(mk, f) {
    const s = state[mk];
    return ({ topColor: s.topColor, g1start: s.gradient1.start, g1end: s.gradient1.end })[f] || '#FFFFFF';
  }
  function updGrad(mk, g) {
    const s = state[mk], el = card(mk), gr = s[`gradient${g}`];
    const strip = el.querySelector(`.grad-strip[data-g="${g}"]`);
    if (strip) strip.style.background = `linear-gradient(to bottom,${gr.start},${gr.end})`;
    const p = el.querySelector(`.grad-preview[data-gp="${g}"]`);
    if (p) p.style.background = `linear-gradient(to right,${gr.start},${gr.end})`;
  }

  /* ═══ Lottie ═══ */
  function renderLottie(mk, z) {
    destroyLottie(mk, z);
    const s = state[mk], el = card(mk);
    const container = el.querySelector(`.lottie-bg[data-z="${z}"]`);
    if (!s[z].json) {
      container.classList.remove('active'); container.innerHTML = '';
      return;
    }
    container.innerHTML = '';
    container.classList.add('active');
    anims[mk][z] = lottie.loadAnimation({
      container, renderer: 'svg', loop: true, autoplay: true,
      animationData: s[z].json,
      rendererSettings: { preserveAspectRatio: 'xMidYMid slice' }
    });
  }
  function destroyLottie(mk, z) { if (anims[mk][z]) { anims[mk][z].destroy(); anims[mk][z] = null; } }

  /* ═══ Share Modal ═══ */
  function bindModal() {
    document.getElementById('shareBtn').addEventListener('click', openModal);
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('overlay').addEventListener('click', e => { if (e.target.id === 'overlay') closeModal(); });
    document.getElementById('downloadZipBtn').addEventListener('click', downloadZip);
    document.getElementById('copyConfigBtn').addEventListener('click', copyConfig);
    document.getElementById('copyLinkBtn').addEventListener('click', () => {
      const inp = document.getElementById('handoffLinkInput');
      navigator.clipboard.writeText(inp.value).then(() => toast('Handoff link copied'));
    });
    document.getElementById('allowEditCheck').addEventListener('change', e => {
      updateHandoffLink();
    });
  }

  function updateHandoffLink() {
    const editable = document.getElementById('allowEditCheck').checked;
    const encoded = encodeConfig(editable);
    if (!encoded) return;
    const url = window.location.origin + window.location.pathname + '#handoff=' + encoded;
    document.getElementById('handoffLinkInput').value = url;

    const urlLen = url.length;
    const warn = document.getElementById('linkSizeWarn');
    if (urlLen > 100000) {
      if (!warn) {
        const w = document.createElement('div');
        w.id = 'linkSizeWarn';
        w.className = 'modal-link-warn';
        w.textContent = 'Link is very large (' + Math.round(urlLen / 1024) + 'KB). Some platforms may truncate it. Consider also sharing the ZIP.';
        document.getElementById('handoffLinkBar').appendChild(w);
      }
    } else if (warn) {
      warn.remove();
    }
  }

  function openModal() {
    const linkBar = document.getElementById('handoffLinkBar');
    const editCheck = document.getElementById('allowEditCheck');
    editCheck.checked = false;

    const existing = document.getElementById('linkSizeWarn');
    if (existing) existing.remove();

    const encoded = encodeConfig(false);
    if (encoded) {
      const url = window.location.origin + window.location.pathname + '#handoff=' + encoded;
      document.getElementById('handoffLinkInput').value = url;
      linkBar.style.display = 'block';
    } else {
      linkBar.style.display = 'none';
    }

    let html = '', any = false;
    MODES.forEach(m => {
      const s = state[m.key];
      const has = ZONES.some(z => s[z].json || s[z].link) || s.topColor !== '#FFFFFF' ||
        s.gradient1.start !== '#FFFFFF' || s.gradient1.end !== '#FFFFFF';
      if (!has) return;
      any = true;
      html += `<div class="ho-group"><div class="ho-title">${m.label}</div>`;
      ZONES.forEach(z => {
        const clr = z === 'top' ? '#FF3B30' : z === 'center' ? '#34C759' : '#007AFF';
        if (!s[z].json && !s[z].link) return;
        html += `<div class="ho-item"><span class="ho-dot" style="background:${clr}"></span><div class="ho-info">${cap(z)} Lottie<br><span class="ho-sub">${s[z].fileName || 'No JSON'}</span></div>${s[z].json ? `<button class="ho-btn dl" onclick="window.__dl('${m.key}','${z}')">Download</button>` : ''}</div>`;
        if (s[z].link) html += `<a class="ho-link" href="${esc(s[z].link)}" target="_blank" rel="noopener"><svg viewBox="0 0 16 16" fill="none"><path d="M6 3H3v10h10v-3M9 2h5v5M14 2L7 9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>Preview Link</a>`;
      });
      if (s.topColor !== '#FFFFFF') html += `<div class="ho-color"><div class="ho-swatch" style="background:${s.topColor}"></div><span class="ho-hex">Top: ${s.topColor}</span><button class="ho-copy" onclick="window.__cp('${s.topColor}')">Copy</button></div>`;
      if (s.gradient1.start !== '#FFFFFF' || s.gradient1.end !== '#FFFFFF') {
        html += `<div class="ho-color"><div class="ho-swatch" style="background:linear-gradient(to right,${s.gradient1.start},${s.gradient1.end})"></div><span class="ho-hex">Gradient: ${s.gradient1.start} \u2192 ${s.gradient1.end}</span><button class="ho-copy" onclick="window.__cp('${s.gradient1.start} \u2192 ${s.gradient1.end}')">Copy</button></div>`;
      }
      html += '</div>';
    });
    document.getElementById('modalBody').innerHTML = any ? html : '<div class="ho-empty">No configuration set yet.</div>';
    document.getElementById('overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() { document.getElementById('overlay').classList.remove('open'); document.body.style.overflow = ''; }

  window.__dl = (mk, z) => {
    const d = state[mk]?.[z]; if (!d?.json) return;
    const name = d.fileName || `${mk}-${z}-lottie.json`;
    dlBlob(new Blob([d.jsonRaw], { type: 'application/json' }), name);
    toast('Downloaded ' + ZONE_LABELS[z]);
  };
  window.__cp = t => { navigator.clipboard.writeText(t).then(() => toast('Copied')); };

  async function downloadZip() {
    if (typeof JSZip === 'undefined') { toast('JSZip not loaded', true); return; }
    const zip = new JSZip(); let has = false;
    MODES.forEach(m => {
      const s = state[m.key]; if (!ZONES.some(z => s[z].json)) return;
      const f = zip.folder(m.key);
      ZONES.forEach(z => { if (s[z].json) { f.file(s[z].fileName || `${z}-lottie.json`, s[z].jsonRaw); has = true; } });
    });
    const cfg = buildCfg();
    zip.file('handoff-config.json', JSON.stringify(cfg, null, 2));
    if (!has && !Object.keys(cfg).length) { toast('Nothing to download', true); return; }
    dlBlob(await zip.generateAsync({ type: 'blob' }), 'lottie-handoff.zip');
    toast('ZIP downloaded');
  }
  function copyConfig() { navigator.clipboard.writeText(JSON.stringify(buildCfg(), null, 2)).then(() => toast('Config copied')); }
  function buildCfg() {
    const o = {};
    MODES.forEach(m => {
      const s = state[m.key];
      const has = ZONES.some(z => s[z].json || s[z].link) || s.topColor !== '#FFFFFF' ||
        s.gradient1.start !== '#FFFFFF' || s.gradient1.end !== '#FFFFFF';
      if (!has) return;
      o[m.key] = { topColor: s.topColor, gradient: { from: s.gradient1.start, to: s.gradient1.end }, lotties: {} };
      ZONES.forEach(z => { if (s[z].fileName || s[z].link) o[m.key].lotties[z] = { fileName: s[z].fileName || null, previewLink: s[z].link || null }; });
    });
    return o;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
