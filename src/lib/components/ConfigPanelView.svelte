<script lang="ts">
  import type { ModeKey, ZoneKey } from '$lib/constants.js';
  import { ZONES, ZONE_META } from '$lib/constants.js';
  import { modeStates, showToast } from '$lib/state.svelte.js';

  interface Props {
    modeKey: ModeKey;
  }
  let { modeKey }: Props = $props();
  const s = $derived(modeStates[modeKey]);

  function copy(text: string) {
    navigator.clipboard.writeText(text).then(() => showToast('Copied'));
  }

  function downloadZone(zone: ZoneKey) {
    const z = s[zone];
    if (!z.json) { showToast('No JSON available', true); return; }
    const blob = new Blob([z.jsonRaw], { type: 'application/json' });
    const u = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), {
      href: u, download: z.fileName || `${modeKey}-${zone}-lottie.json`
    });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(u);
    showToast('Downloaded');
  }
</script>

<div class="emu-config">
  <!-- Top Color -->
  <div class="cfg-section">
    <div class="cfg-section-head">
      <div>
        <div class="cfg-label">Top Color</div>
        <div class="cfg-desc">Background behind status bar &amp; tab header</div>
      </div>
    </div>
    <div class="cfg-fields">
      <div class="cfg-view-row">
        <div class="cfg-view-swatch" style="background: {s.topColor}"></div>
        <span class="cfg-view-hex">{s.topColor}</span>
        <button class="cfg-copy-btn" onclick={() => copy(s.topColor)}>
          <svg width="10" height="10" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M3 11H2.5A1.5 1.5 0 011 9.5v-7A1.5 1.5 0 012.5 1h7A1.5 1.5 0 0111 2.5V3" stroke="currentColor" stroke-width="1.3"/></svg>
          Copy
        </button>
      </div>
    </div>
  </div>

  <!-- Zones -->
  {#each ZONES as zone}
    {#if zone === 'center'}
      <div class="cfg-section">
        <div class="cfg-section-head">
          <div>
            <div class="cfg-label">Top → Center Gradient</div>
            <div class="cfg-desc">Color fade between top and center zones</div>
          </div>
        </div>
        <div class="cfg-fields">
          <div class="cfg-view-row">
            <div
              class="cfg-view-grad"
              style="background: linear-gradient(to right, {s.gradient1.start}, {s.gradient1.end})"
            ></div>
          </div>
          <div class="cfg-view-row">
            <span class="cfg-view-grad-codes">{s.gradient1.start} → {s.gradient1.end}</span>
            <button class="cfg-copy-btn" onclick={() => copy(`${s.gradient1.start} → ${s.gradient1.end}`)}>
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M3 11H2.5A1.5 1.5 0 011 9.5v-7A1.5 1.5 0 012.5 1h7A1.5 1.5 0 0111 2.5V3" stroke="currentColor" stroke-width="1.3"/></svg>
              Copy
            </button>
          </div>
        </div>
      </div>
    {/if}

    <div class="cfg-section">
      <div class="cfg-section-head">
        <span class="cfg-dot {ZONE_META[zone].color}"></span>
        <div>
          <div class="cfg-label">{ZONE_META[zone].label}</div>
          <div class="cfg-desc">{ZONE_META[zone].desc}</div>
        </div>
      </div>
      <div class="cfg-fields">
        {#if s[zone].fileName}
          <div class="cfg-view-row">
            <span class="cfg-view-file">{s[zone].fileName}</span>
            <button class="cfg-dl-btn" onclick={() => downloadZone(zone)}>
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none"><path d="M8 2v9M4 8l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 13h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
              Download
            </button>
          </div>
        {:else}
          <div class="cfg-view-row">
            <span class="cfg-view-none">No file uploaded</span>
          </div>
        {/if}
        {#if s[zone].link}
          <div class="cfg-view-row" style="gap: 6px">
            <a class="cfg-view-link" href={s[zone].link} target="_blank" rel="noopener">{s[zone].link}</a>
            <button class="cfg-copy-btn" onclick={() => copy(s[zone].link)}>
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M3 11H2.5A1.5 1.5 0 011 9.5v-7A1.5 1.5 0 012.5 1h7A1.5 1.5 0 0111 2.5V3" stroke="currentColor" stroke-width="1.3"/></svg>
              Copy
            </button>
          </div>
        {/if}
      </div>
    </div>
  {/each}
</div>
