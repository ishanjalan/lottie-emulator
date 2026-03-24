<script lang="ts">
  interface Props {
    value: string;
    onchange: (hex: string) => void;
    label?: string;
  }
  let { value, onchange, label }: Props = $props();

  // Use a closure to avoid "captures initial value" warning
  let hexInput = $state(() => value);

  $effect(() => { hexInput = value; });

  function handleSwatch(e: Event) {
    const hex = (e.target as HTMLInputElement).value.toUpperCase();
    hexInput = hex;
    onchange(hex);
  }

  function handleHex(e: Event) {
    let v = (e.target as HTMLInputElement).value.trim();
    if (!v.startsWith('#')) v = '#' + v;
    if (/^#[0-9a-fA-F]{6}$/.test(v)) {
      onchange(v.toUpperCase());
    }
  }

  function handleBlur() { hexInput = value; }
</script>

<div class="color-picker-row">
  {#if label}<span class="cp-label">{label}</span>{/if}
  <input type="color" class="color-swatch" value={value.toLowerCase()} oninput={handleSwatch} />
  <input
    type="text"
    class="hex-input"
    bind:value={hexInput}
    oninput={handleHex}
    onblur={handleBlur}
    maxlength={7}
    spellcheck={false}
  />
</div>

<style>
  .color-picker-row { display: flex; align-items: center; gap: 8px; }
  .cp-label { font-size: .7rem; color: var(--t2); font-family: var(--f); min-width: 60px; }
  .color-swatch {
    width: 28px; height: 28px; border-radius: 7px; border: 1px solid var(--bdr);
    padding: 2px; background: var(--inp); cursor: pointer; flex-shrink: 0;
  }
  .hex-input {
    font-family: var(--mono); font-size: .76rem; font-weight: 600;
    background: var(--inp); border: 1px solid var(--bdr); border-radius: 7px;
    color: var(--t1); padding: 5px 9px; width: 90px;
  }
  .hex-input:focus { outline: none; border-color: var(--acc); }
</style>
