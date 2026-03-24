<script lang="ts">
  import { toastState } from '$lib/state.svelte.js';
</script>

<div class="toast" class:show={toastState.visible} class:error={toastState.error}>
  {toastState.message}
</div>

<style>
  .toast {
    position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%) translateY(12px);
    background: #272320; color: #F4EDE4;
    font-family: 'Syne', sans-serif; font-size: .76rem; font-weight: 600;
    padding: 10px 20px; border-radius: 10px;
    border: 1px solid #2E2924;
    box-shadow: 0 8px 32px rgba(0,0,0,.5);
    pointer-events: none; opacity: 0;
    transition: opacity .2s, transform .2s;
    white-space: nowrap; z-index: 999;
  }
  .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  .toast.error { background: rgba(255,59,48,.15); border-color: rgba(255,59,48,.3); color: #FF3B30; }
</style>
