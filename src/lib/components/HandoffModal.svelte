<script lang="ts">
  import { ui, modeStates, showToast } from '$lib/state.svelte.js';
  import { MODES, ZONES } from '$lib/constants.js';
  import { downloadZip } from '$lib/zip.js';
  import { saveHandoff } from '$lib/share.js';

  let allowEdit = $state(false);
  let handoffUrl = $state('');
  let urlTooLarge = $state(false);

  const hasAnyContent = $derived(
    MODES.some(m => {
      const s = modeStates[m.key];
      return ZONES.some(z => s[z].json || s[z].link) ||
        s.topColor !== '#FFFFFF' || s.gradient1.start !== '#FFFFFF' || s.gradient1.end !== '#FFFFFF';
    })
  );

  function generateLink() {
    try {
      const encoded = saveHandoff(modeStates, allowEdit);
      const url = window.location.origin + window.location.pathname + '#handoff=' + encoded;
      handoffUrl = url;
      urlTooLarge = url.length > 8000;
    } catch {
      showToast('Failed to generate link', true);
    }
  }

  $effect(() => {
    if (ui.modalOpen) {
      allowEdit = false;
      handoffUrl = '';
      urlTooLarge = false;
      if (hasAnyContent) generateLink();
    }
  });

  // Regenerate when allowEdit toggles
  $effect(() => {
    const _ = allowEdit;
    if (ui.modalOpen && hasAnyContent) generateLink();
  });

  function copyLink() {
    if (!handoffUrl) return;
    navigator.clipboard.writeText(handoffUrl).then(() => showToast('Handoff link copied'));
  }

  function handleDownloadZip() {
    downloadZip(modeStates);
    showToast('ZIP downloaded');
  }

  function copyConfig() {
    const o: Record<string, unknown> = {};
    MODES.forEach(m => {
      const s = modeStates[m.key];
      const has = ZONES.some(z => s[z].json || s[z].link) ||
        s.topColor !== '#FFFFFF' || s.gradient1.start !== '#FFFFFF' || s.gradient1.end !== '#FFFFFF';
      if (!has) return;
      o[m.key] = {
        topColor: s.topColor,
        gradient: { from: s.gradient1.start, to: s.gradient1.end },
        lotties: Object.fromEntries(
          ZONES.filter(z => s[z].fileName || s[z].link)
            .map(z => [z, { fileName: s[z].fileName || null, previewLink: s[z].link || null }])
        )
      };
    });
    navigator.clipboard.writeText(JSON.stringify(o, null, 2)).then(() => showToast('Config copied'));
  }

  function downloadZoneFile(modeKey: string, zone: string) {
    const s = modeStates[modeKey as keyof typeof modeStates];
    const z = s[zone as 'top' | 'center' | 'bottom'];
    if (!z.json) return;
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

{#if ui.modalOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div class="overlay open" role="dialog" aria-modal="true" tabindex="-1" onclick={(e) => { if ((e.target as HTMLElement).classList.contains('overlay')) ui.modalOpen = false; }}>
    <div class="modal">
      <div class="modal-head">
        <div><h2>Developer Handoff</h2><p>Download Lottie JSONs and copy hex codes.</p></div>
        <button class="modal-x" onclick={() => { ui.modalOpen = false; }}>&times;</button>
      </div>

      <div class="modal-body">
        {#if hasAnyContent}
          {#each MODES as m}
            {#if ZONES.some(z => modeStates[m.key][z].json || modeStates[m.key][z].link) || modeStates[m.key].topColor !== '#FFFFFF' || modeStates[m.key].gradient1.start !== '#FFFFFF' || modeStates[m.key].gradient1.end !== '#FFFFFF'}
              <div class="ho-group">
                <div class="ho-title">{m.label}</div>
                {#each ZONES as z}
                  {#if modeStates[m.key][z].json || modeStates[m.key][z].link}
                    {@const clr = z === 'top' ? '#FF3B30' : z === 'center' ? '#34C759' : '#007AFF'}
                    <div class="ho-item">
                      <span class="ho-dot" style="background: {clr}"></span>
                      <div class="ho-info">
                        {z.charAt(0).toUpperCase() + z.slice(1)} Lottie<br>
                        <span class="ho-sub">{modeStates[m.key][z].fileName || 'No JSON'}</span>
                      </div>
                      {#if modeStates[m.key][z].json}
                        <button class="ho-btn dl" onclick={() => downloadZoneFile(m.key, z)}>
                          <svg width="10" height="10" viewBox="0 0 16 16" fill="none"><path d="M8 2v9M4 8l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 13h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
                          Download
                        </button>
                      {/if}
                    </div>
                    {#if modeStates[m.key][z].link}
                      <a class="ho-link" href={modeStates[m.key][z].link} target="_blank" rel="noopener">
                        <svg viewBox="0 0 16 16" fill="none"><path d="M6 3H3v10h10v-3M9 2h5v5M14 2L7 9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        Preview Link
                      </a>
                    {/if}
                  {/if}
                {/each}
                {#if modeStates[m.key].topColor !== '#FFFFFF'}
                  <div class="ho-color">
                    <div class="ho-swatch" style="background: {modeStates[m.key].topColor}"></div>
                    <span class="ho-hex">Top: {modeStates[m.key].topColor}</span>
                    <button class="ho-copy" onclick={() => navigator.clipboard.writeText(modeStates[m.key].topColor).then(() => showToast('Copied'))}>Copy</button>
                  </div>
                {/if}
                {#if modeStates[m.key].gradient1.start !== '#FFFFFF' || modeStates[m.key].gradient1.end !== '#FFFFFF'}
                  <div class="ho-color">
                    <div class="ho-swatch" style="background: linear-gradient(to right, {modeStates[m.key].gradient1.start}, {modeStates[m.key].gradient1.end})"></div>
                    <span class="ho-hex">Gradient: {modeStates[m.key].gradient1.start} → {modeStates[m.key].gradient1.end}</span>
                    <button class="ho-copy" onclick={() => navigator.clipboard.writeText(`${modeStates[m.key].gradient1.start} → ${modeStates[m.key].gradient1.end}`).then(() => showToast('Copied'))}>Copy</button>
                  </div>
                {/if}
              </div>
            {/if}
          {/each}
        {:else}
          <div class="ho-empty">No configuration set yet.</div>
        {/if}
      </div>

      {#if hasAnyContent && handoffUrl}
        <div class="modal-link-bar">
          <span class="modal-link-label">Handoff Link</span>
          <div class="modal-link-row">
            <input type="text" class="modal-link-input" readonly value={handoffUrl} />
            <button class="btn btn-primary btn-sm" onclick={copyLink}>Copy Link</button>
          </div>
          {#if urlTooLarge}
            <div class="modal-link-warn">
              Link is large ({Math.round(handoffUrl.length / 1024)}KB). Some platforms truncate URLs over 8KB — consider sharing the ZIP instead.
            </div>
          {/if}
          <label class="modal-editable-toggle">
            <input type="checkbox" bind:checked={allowEdit} />
            <span class="modal-editable-label">
              Allow editing <span class="modal-editable-hint">— for sharing with other designers</span>
            </span>
          </label>
        </div>
      {/if}

      <div class="modal-foot">
        <button class="btn btn-ghost" onclick={copyConfig}>Copy Config JSON</button>
        <button class="btn btn-primary" onclick={handleDownloadZip}>Download All (ZIP)</button>
      </div>
    </div>
  </div>
{/if}
