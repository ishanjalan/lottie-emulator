<script lang="ts">
  import { getConsistencyWarnings } from '$lib/state.svelte.js';

  const warnings = $derived(getConsistencyWarnings());
</script>

{#if warnings.length > 0}
  <div class="consistency-warn">
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M8 2L14.5 13H1.5L8 2z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>
      <line x1="8" y1="6.5" x2="8" y2="9.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="8" cy="11.5" r=".6" fill="currentColor"/>
    </svg>
    <div>
      <strong>Consistency warning</strong>
      {#each warnings as w}
        <div class="warn-item">{w}</div>
      {/each}
    </div>
  </div>
{/if}

<style>
  .consistency-warn {
    display: flex; gap: 10px; align-items: flex-start;
    padding: 10px 14px; border-radius: 10px;
    background: rgba(232,168,54,.08); border: 1px solid rgba(232,168,54,.2);
    color: var(--acc);
    font-family: var(--f); font-size: .72rem;
    margin-right: 8px;
  }
  .consistency-warn svg { flex-shrink: 0; margin-top: 2px; }
  strong { font-weight: 700; display: block; margin-bottom: 4px; }
  .warn-item { color: var(--t2); margin-top: 2px; }
</style>
