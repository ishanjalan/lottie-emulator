<script lang="ts">
  import type { Mode } from '$lib/constants.js';
  import { ui } from '$lib/state.svelte.js';
  import PhoneFrame from './PhoneFrame.svelte';
  import ConfigPanel from './ConfigPanel.svelte';
  import ConfigPanelView from './ConfigPanelView.svelte';

  interface Props {
    mode: Mode;
  }
  let { mode }: Props = $props();
</script>

<article class="emu-card" data-mode={mode.key}>
  <h2 class="emu-mode-title">{mode.label}</h2>
  <div class="emu-body">
    <div class="emu-phone">
      <PhoneFrame modeKey={mode.key} platform={mode.platform} />
    </div>
    {#if ui.role === 'edit'}
      <ConfigPanel modeKey={mode.key} />
    {:else}
      <ConfigPanelView modeKey={mode.key} />
    {/if}
  </div>
</article>
