<script lang="ts">
  import { MODES } from '$lib/constants.js';
  import { ui } from '$lib/state.svelte.js';
  import EmuCard from '$lib/components/EmuCard.svelte';
  import HandoffModal from '$lib/components/HandoffModal.svelte';
  import ConsistencyWarning from '$lib/components/ConsistencyWarning.svelte';
  import Toast from '$lib/components/Toast.svelte';
  import type { PageData } from './$types.js';

  let { data }: { data: PageData } = $props();

  $effect(() => {
    if (data?.fromHandoff && !data?.editable) {
      ui.role = 'view';
    }
  });
</script>

<svelte:head>
  <title>Lottie Emulator — redBus</title>
</svelte:head>

<div id="app">
  <header class="header">
    <div class="header-left">
      <h1 class="logo">Lottie Emulator</h1>
      <span class="badge">redBus</span>
    </div>
    <div class="header-right">
      <ConsistencyWarning />
      <div class="mode-toggle">
        <button
          class="mode-opt"
          class:active={ui.role === 'view'}
          onclick={() => { ui.role = 'view'; }}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M1 8s3-5.5 7-5.5S15 8 15 8s-3 5.5-7 5.5S1 8 1 8z" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="2.5" stroke="currentColor" stroke-width="1.3"/></svg>
          View
        </button>
        <button
          class="mode-opt"
          class:active={ui.role === 'edit'}
          onclick={() => { ui.role = 'edit'; }}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M11.5 1.5l3 3L5 14H2v-3L11.5 1.5z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>
          Edit
        </button>
      </div>
      <button class="btn btn-primary" onclick={() => { ui.modalOpen = true; }}>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M4 7l4-4 4 4M8 3v9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 11v2.5a1.5 1.5 0 001.5 1.5h9a1.5 1.5 0 001.5-1.5V11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        Share with Devs
      </button>
    </div>
  </header>

  <main class="list">
    {#each MODES as mode (mode.key)}
      <EmuCard {mode} />
    {/each}
  </main>
</div>

<HandoffModal />
<Toast />
