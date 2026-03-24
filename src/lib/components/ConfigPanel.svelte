<script lang="ts">
  import type { ModeKey, ZoneKey } from '$lib/constants.js';
  import { ZONES, ZONE_META } from '$lib/constants.js';
  import { modeStates } from '$lib/state.svelte.js';
  import ColorPicker from './ColorPicker.svelte';
  import ZoneUploader from './ZoneUploader.svelte';
  import type { LottieMeta } from '$lib/validate.js';

  interface Props {
    modeKey: ModeKey;
  }
  let { modeKey }: Props = $props();

  const s = $derived(modeStates[modeKey]);

  const zoneMeta = $state<Record<ZoneKey, LottieMeta | null>>({
    top: null, center: null, bottom: null
  });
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
      <div class="cfg-color-single">
        <ColorPicker
          value={s.topColor}
          onchange={(hex) => { modeStates[modeKey].topColor = hex; }}
        />
      </div>
    </div>
  </div>

  <!-- Zones with gradient between top and center -->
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
          <div class="cfg-color-pair">
            <ColorPicker
              value={s.gradient1.start}
              onchange={(hex) => { modeStates[modeKey].gradient1.start = hex; }}
            />
            <span class="cfg-arrow">→</span>
            <ColorPicker
              value={s.gradient1.end}
              onchange={(hex) => { modeStates[modeKey].gradient1.end = hex; }}
            />
          </div>
          <div
            class="grad-preview"
            style="background: linear-gradient(to right, {s.gradient1.start}, {s.gradient1.end})"
          ></div>
        </div>
      </div>
    {/if}

    <ZoneUploader
      {zone}
      color={ZONE_META[zone].color}
      label={ZONE_META[zone].label}
      desc={ZONE_META[zone].desc}
      fileName={s[zone].fileName}
      link={s[zone].link}
      hasJson={s[zone].json !== null}
      meta={zoneMeta[zone]}
      onfile={({ json, jsonRaw, fileName, meta }) => {
        modeStates[modeKey][zone].json = json;
        modeStates[modeKey][zone].jsonRaw = jsonRaw;
        modeStates[modeKey][zone].fileName = fileName;
        zoneMeta[zone] = meta;
      }}
      onlink={(link) => { modeStates[modeKey][zone].link = link; }}
      onclear={() => {
        modeStates[modeKey][zone].json = null;
        modeStates[modeKey][zone].jsonRaw = '';
        modeStates[modeKey][zone].fileName = '';
        zoneMeta[zone] = null;
      }}
    />
  {/each}
</div>

<style>
  .grad-preview {
    height: 22px; border-radius: 8px; border: 1px solid var(--bdr); margin-top: 8px;
  }
</style>
