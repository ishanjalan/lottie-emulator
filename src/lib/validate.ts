import { z } from 'zod';

const LottieSchema = z.object({
  v:      z.string(),
  fr:     z.number(),
  ip:     z.number(),
  op:     z.number(),
  w:      z.number(),
  h:      z.number(),
  layers: z.array(z.record(z.unknown())),
}).passthrough();

export type LottieJSON = z.infer<typeof LottieSchema>;

export interface LottieMeta {
  width: number;
  height: number;
  fps: number;
  duration: string;
  layers: number;
  size: string;
}

export function validateLottie(raw: string): { ok: true; data: LottieJSON; meta: LottieMeta } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw);
    const result = LottieSchema.safeParse(parsed);
    if (!result.success) {
      return { ok: false, error: 'Missing required Lottie fields: ' + result.error.issues.map(i => i.path.join('.')).join(', ') };
    }
    const d = result.data;
    const durationSec = (d.op - d.ip) / d.fr;
    const meta: LottieMeta = {
      width: d.w,
      height: d.h,
      fps: d.fr,
      duration: durationSec.toFixed(2) + 's',
      layers: d.layers.length,
      size: formatBytes(new TextEncoder().encode(raw).length),
    };
    return { ok: true, data: d as LottieJSON, meta };
  } catch {
    return { ok: false, error: 'Invalid JSON' };
  }
}

function formatBytes(n: number): string {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}
