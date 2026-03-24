import { loadHandoff, applyPayload } from '$lib/share.js';
import { modeStates } from '$lib/state.svelte.js';
import type { PageLoad } from './$types.js';

export const prerender = true;

export const load: PageLoad = () => {
  // Hash is not available during SSR/prerender — run only in browser
  if (typeof window === 'undefined') return {};

  const hash = window.location.hash;
  if (!hash.startsWith('#handoff=')) return {};

  const result = loadHandoff(hash.slice(9));
  if (result.ok && result.payload) {
    applyPayload(result.payload, modeStates);
    return { fromHandoff: true, editable: result.editable };
  }
  return {};
};
