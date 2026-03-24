import { MODES, ZONES, type ModeKey } from './constants.js';
import type { ModeState } from './types.js';

function makeZone() {
  return { json: null as Record<string, unknown> | null, jsonRaw: '', fileName: '', link: '' };
}

function makeModeState(): ModeState {
  return {
    top: makeZone(),
    center: makeZone(),
    bottom: makeZone(),
    topColor: '#FFFFFF',
    gradient1: { start: '#FFFFFF', end: '#FFFFFF' },
  };
}

export const modeStates = $state<Record<ModeKey, ModeState>>({
  'android-light': makeModeState(),
  'android-dark':  makeModeState(),
  'ios-light':     makeModeState(),
  'ios-dark':      makeModeState(),
});

// Wrap mutable primitives in an object so they can be mutated from any file
export const ui = $state({
  role: 'edit' as 'edit' | 'view',
  modalOpen: false,
});

export const toastState = $state({ message: '', error: false, visible: false });

let _toastTimer: ReturnType<typeof setTimeout>;
export function showToast(message: string, error = false) {
  toastState.message = message;
  toastState.error = error;
  toastState.visible = true;
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => { toastState.visible = false; }, 2200);
}

export function getConsistencyWarnings(): string[] {
  const warnings: string[] = [];
  ZONES.forEach(z => {
    const modesWithAnim = MODES.filter(m => modeStates[m.key][z].json !== null);
    if (modesWithAnim.length > 0 && modesWithAnim.length < MODES.length) {
      const missing = MODES
        .filter(m => modeStates[m.key][z].json === null)
        .map(m => m.label);
      warnings.push(`${z.charAt(0).toUpperCase() + z.slice(1)} zone missing in: ${missing.join(', ')}`);
    }
  });
  return warnings;
}
