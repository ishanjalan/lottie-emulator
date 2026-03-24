<script lang="ts">
  import type { ZoneKey } from '$lib/constants.js';
  import type { LottieMeta } from '$lib/validate.js';
  import { validateLottie } from '$lib/validate.js';
  import { parseDotLottie } from '$lib/lottie.js';
  import { showToast } from '$lib/state.svelte.js';

  interface Props {
    zone: ZoneKey;
    color: string;
    label: string;
    desc: string;
    fileName: string;
    link: string;
    hasJson: boolean;
    meta?: LottieMeta | null;
    onfile: (data: { json: Record<string, unknown>; jsonRaw: string; fileName: string; meta: LottieMeta }) => void;
    onlink: (link: string) => void;
    onclear: () => void;
  }

  let { zone, color, label, desc, fileName, link, hasJson, meta = null, onfile, onlink, onclear }: Props = $props();

  let dragging = $state(false);

  async function processFile(file: File) {
    let raw: string;
    let name: string;

    if (file.name.endsWith('.lottie')) {
      try {
        const result = await parseDotLottie(file);
        raw = result.raw;
        name = result.name;
      } catch (e) {
        showToast('Invalid .lottie file: ' + (e as Error).message, true);
        return;
      }
    } else {
      raw = await file.text();
      name = file.name;
    }

    const result = validateLottie(raw);
    if (!result.ok) {
      showToast(result.error, true);
      return;
    }
    onfile({ json: result.data as Record<string, unknown>, jsonRaw: raw, fileName: name, meta: result.meta });
    showToast('Loaded: ' + name);
  }

  function handleFileInput(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) processFile(file);
    (e.target as HTMLInputElement).value = '';
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    dragging = false;
    const file = e.dataTransfer?.files[0];
    if (file) processFile(file);
  }

  function handleDragOver(e: DragEvent) { e.preventDefault(); dragging = true; }
  function handleDragLeave() { dragging = false; }
</script>

<div class="cfg-section">
  <div class="cfg-section-head">
    <span class="cfg-dot {color}"></span>
    <div>
      <div class="cfg-label">{label}</div>
      <div class="cfg-desc">{desc}</div>
    </div>
  </div>
  <div class="cfg-fields">
    <div
      class="cfg-upload"
      class:dragging
      ondrop={handleDrop}
      ondragover={handleDragOver}
      ondragleave={handleDragLeave}
      role="region"
      aria-label="Drop zone for {label}"
    >
      <label class="upload-btn">
        <svg width="11" height="11" viewBox="0 0 16 16" fill="none"><path d="M4 7l4-4 4 4M8 3v9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        Upload JSON
        <input type="file" accept=".json,.lottie" hidden oninput={handleFileInput} />
      </label>
      {#if fileName}
        <span class="file-label has-file">{fileName}</span>
        <button class="clear-btn" onclick={onclear} aria-label="Remove {label}" title="Remove">×</button>
      {:else}
        <span class="file-label">No file · drop here</span>
      {/if}
    </div>

    {#if meta}
      <div class="lottie-meta">
        <span>{meta.width}×{meta.height}</span>
        <span>{meta.fps} fps</span>
        <span>{meta.duration}</span>
        <span>{meta.layers} layers</span>
        <span>{meta.size}</span>
      </div>
    {/if}

    <input
      type="url"
      class="cfg-input lottie-link"
      placeholder="Lottie preview link (optional)"
      value={link}
      oninput={(e) => onlink((e.target as HTMLInputElement).value)}
    />
  </div>
</div>

<style>
  .cfg-upload {
    display: flex; align-items: center; gap: 8px;
    padding: 8px 10px; border-radius: 10px;
    border: 1.5px dashed var(--bdr);
    transition: border-color .15s, background .15s;
  }
  .cfg-upload.dragging {
    border-color: var(--acc);
    background: rgba(232,168,54,.06);
  }
  .clear-btn {
    margin-left: auto; width: 20px; height: 20px;
    display: flex; align-items: center; justify-content: center;
    border-radius: 50%; color: var(--t3); font-size: .85rem;
    transition: all .15s; flex-shrink: 0;
    background: none; border: none; cursor: pointer;
  }
  .clear-btn:hover { background: rgba(255,59,48,.15); color: var(--red); }
  .lottie-meta {
    display: flex; gap: 6px; flex-wrap: wrap;
  }
  .lottie-meta span {
    font-family: var(--mono); font-size: .65rem;
    background: var(--inp); border: 1px solid var(--bdr);
    border-radius: 5px; padding: 2px 7px; color: var(--t2);
  }
</style>
