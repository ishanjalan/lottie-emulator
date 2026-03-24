import { zipSync, strToU8 } from 'fflate';
import type { ModeState } from './types.js';
import { MODES, ZONES } from './constants.js';

function dlBlob(blob: Blob, name: string) {
  const u = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: u, download: name });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(u);
}

export function downloadZip(modeStates: Record<string, ModeState>): void {
  const files: Record<string, Uint8Array> = {};
  let has = false;

  MODES.forEach(m => {
    const s = modeStates[m.key];
    ZONES.forEach(z => {
      const zone = s[z];
      if (zone.json && zone.jsonRaw) {
        const path = `${m.key}/${zone.fileName || z + '-lottie.json'}`;
        files[path] = strToU8(zone.jsonRaw);
        has = true;
      }
    });
  });

  const cfg = buildCfg(modeStates);
  files['handoff-config.json'] = strToU8(JSON.stringify(cfg, null, 2));

  if (!has && Object.keys(cfg).length === 0) return;

  const zipped = zipSync(files, { level: 6 });
  dlBlob(new Blob([zipped], { type: 'application/zip' }), 'lottie-handoff.zip');
}

function buildCfg(modeStates: Record<string, ModeState>): Record<string, unknown> {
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
  return o;
}
