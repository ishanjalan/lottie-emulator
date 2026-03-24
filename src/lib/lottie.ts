// dotLottie (.lottie) format is a ZIP containing manifest.json + animations/{id}.json
// We parse it with fflate and feed the inner JSON to lottie-web (SVG renderer)

export async function parseDotLottie(file: File): Promise<{ raw: string; name: string }> {
  const { unzipSync, strFromU8 } = await import('fflate');
  const buf = await file.arrayBuffer();
  const files = unzipSync(new Uint8Array(buf));

  const manifestBytes = files['manifest.json'];
  if (!manifestBytes) throw new Error('No manifest.json in .lottie file');

  const manifest = JSON.parse(strFromU8(manifestBytes)) as {
    animations: Array<{ id: string }>;
  };

  const animId = manifest.animations[0]?.id;
  if (!animId) throw new Error('No animations in .lottie manifest');

  const animBytes = files[`animations/${animId}.json`];
  if (!animBytes) throw new Error(`Animation file not found: animations/${animId}.json`);

  const raw = strFromU8(animBytes);
  return { raw, name: animId + '.json' };
}
