// Supabase-ready interface. Today: fflate URL encoding.
// Later: swap implementation (not interface) for Supabase.
import { deflateSync, inflateSync, strToU8, strFromU8 } from 'fflate';
import type { ModeState } from './types.js';
import { MODES, ZONES } from './constants.js';

export interface HandoffPayload {
  editable: boolean;
  modes: Record<string, unknown>;
}

export function saveHandoff(modeStates: Record<string, ModeState>, editable: boolean): string {
  const payload = buildPayload(modeStates, editable);
  const jsonStr = JSON.stringify(payload);
  const compressed = deflateSync(strToU8(jsonStr), { level: 6 });
  const binStr = Array.from(compressed, (b: number) => String.fromCharCode(b)).join('');
  return btoa(binStr);
}

export function loadHandoff(hash: string): { ok: boolean; editable: boolean; payload: HandoffPayload | null } {
  try {
    const binStr = atob(hash);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
    const decompressed = inflateSync(bytes);
    const payload = JSON.parse(strFromU8(decompressed)) as HandoffPayload;
    return { ok: true, editable: payload.editable, payload };
  } catch {
    return { ok: false, editable: false, payload: null };
  }
}

export function handoffSize(modeStates: Record<string, ModeState>, editable: boolean): number {
  return JSON.stringify(buildPayload(modeStates, editable)).length;
}

function buildPayload(modeStates: Record<string, ModeState>, editable: boolean): HandoffPayload {
  const modes: Record<string, unknown> = {};
  MODES.forEach(m => {
    const s = modeStates[m.key];
    const has = ZONES.some(z => s[z].json || s[z].link) ||
      s.topColor !== '#FFFFFF' || s.gradient1.start !== '#FFFFFF' || s.gradient1.end !== '#FFFFFF';
    if (!has) return;
    modes[m.key] = {
      tc: s.topColor,
      g1s: s.gradient1.start,
      g1e: s.gradient1.end,
      z: Object.fromEntries(
        ZONES
          .filter(z => s[z].json || s[z].fileName || s[z].link)
          .map(z => [z, { f: s[z].fileName || '', l: s[z].link || '', j: s[z].json || null }])
      )
    };
  });
  return { editable, modes };
}

export function applyPayload(payload: HandoffPayload, modeStates: Record<string, ModeState>): void {
  Object.entries(payload.modes).forEach(([mk, c]) => {
    const cfg = c as {
      tc?: string;
      g1s?: string;
      g1e?: string;
      z?: Record<string, { f?: string; l?: string; j?: Record<string, unknown> | null }>;
    };
    const s = modeStates[mk];
    if (!s) return;
    if (cfg.tc) s.topColor = cfg.tc;
    if (cfg.g1s) s.gradient1.start = cfg.g1s;
    if (cfg.g1e) s.gradient1.end = cfg.g1e;
    if (cfg.z) {
      Object.entries(cfg.z).forEach(([z, d]) => {
        const zone = s[z as keyof Pick<typeof s, 'top' | 'center' | 'bottom'>];
        if (!zone) return;
        if (d.f) zone.fileName = d.f;
        if (d.l) zone.link = d.l;
        if (d.j) { zone.json = d.j; zone.jsonRaw = JSON.stringify(d.j); }
      });
    }
  });
}
