const fs = require('fs/promises');
const path = require('path');
const { bundle } = require('@remotion/bundler');
const { renderMedia, selectComposition } = require('@remotion/renderer');

function readArg(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

function dimensions(aspectRatio) {
  if (aspectRatio === '16:9') return { width: 1920, height: 1080 };
  if (aspectRatio === '1:1') return { width: 1080, height: 1080 };
  return { width: 1080, height: 1920 };
}

function debugStoryboard(storyboard) {
  const assets = Array.isArray(storyboard.assets) ? storyboard.assets : [];
  const assetRefs = (Array.isArray(storyboard.scenes) ? storyboard.scenes : [])
    .flatMap((scene) => Array.isArray(scene.assetRefs) ? scene.assetRefs : [])
    .filter(Boolean);
  const availableRefs = new Set(assets.map((asset) => asset.assetRef || asset.id).filter(Boolean));
  const missingRefs = [...new Set(assetRefs.filter((assetRef) => !availableRefs.has(assetRef)))];

  console.log('[remotion] storyboard title:', storyboard.title || '(untitled)');
  console.log('[remotion] asset count:', assets.length);
  console.log('[remotion] assetRefs from storyboard:', JSON.stringify([...new Set(assetRefs)]));
  console.log('[remotion] assets passed to Remotion:', JSON.stringify(assets.map((asset) => ({
    assetRef: asset.assetRef || asset.id,
    fileUrl: asset.fileUrl || asset.url,
    fileName: asset.fileName,
    mimeType: asset.mimeType,
  }))));
  console.log('[remotion] missing assetRefs:', JSON.stringify(missingRefs));
}

async function main() {
  const input = readArg('--input', './input/storyboard.json');
  const output = readArg('--output', './output/video.mp4');
  const storyboard = JSON.parse(await fs.readFile(input, 'utf-8'));
  const entryPoint = path.join(process.cwd(), 'src', 'Root.tsx');
  const size = dimensions(storyboard.aspectRatio);
  debugStoryboard(storyboard);

  await fs.mkdir(path.dirname(output), { recursive: true });
  const bundled = await bundle({ entryPoint, webpackOverride: (config) => config });
  const composition = await selectComposition({
    serveUrl: bundled,
    id: 'ProductVideo',
    inputProps: { storyboard },
  });

  await renderMedia({
    composition: {
      ...composition,
      width: size.width,
      height: size.height,
      durationInFrames: Math.max(1, Math.round(storyboard.durationSeconds * 30)),
      fps: 30,
    },
    serveUrl: bundled,
    codec: 'h264',
    outputLocation: output,
    inputProps: { storyboard },
  });

  console.log(`Rendered ${output}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
