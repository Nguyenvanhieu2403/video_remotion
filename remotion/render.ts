import fs from 'node:fs/promises';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';

type RenderAsset = {
  assetRef?: string;
  id?: string;
  type?: string;
  fileUrl?: string;
  url?: string;
  fileName?: string;
  mimeType?: string;
};

type RenderScene = {
  index?: number;
  type?: string;
  assetRefs?: string[];
};

type RenderStoryboard = {
  title?: string;
  durationSeconds: number;
  aspectRatio?: string;
  scenes?: RenderScene[];
  assets?: RenderAsset[];
};

function readArg(name: string, fallback: string): string {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

function dimensions(aspectRatio?: string): { width: number; height: number } {
  if (aspectRatio === '16:9') return { width: 1920, height: 1080 };
  if (aspectRatio === '1:1') return { width: 1080, height: 1080 };
  return { width: 1080, height: 1920 };
}

function debugStoryboard(storyboard: RenderStoryboard): void {
  const assets = Array.isArray(storyboard.assets) ? storyboard.assets : [];
  const scenes = Array.isArray(storyboard.scenes) ? storyboard.scenes : [];
  const assetRefs = scenes
    .flatMap((scene) => Array.isArray(scene.assetRefs) ? scene.assetRefs : [])
    .filter(Boolean);
  const availableRefs = new Set(assets.map((asset) => asset.assetRef || asset.id).filter(Boolean));
  const missingRefs = [...new Set(assetRefs.filter((assetRef) => !availableRefs.has(assetRef)))];
  const imageAssets = assets.filter((asset) => String(asset.mimeType || '').startsWith('image/'));
  const productAssets = imageAssets.filter((asset) => String(asset.assetRef || asset.id || '').startsWith('product-image-') || String(asset.type || '').toLowerCase().includes('product'));
  const referenceAssets = imageAssets.filter((asset) => String(asset.assetRef || asset.id || '').startsWith('reference-image-') || String(asset.type || '').toLowerCase().includes('reference'));
  const selectAsset = (scene: RenderScene): RenderAsset | undefined => {
    const direct = (scene.assetRefs || [])
      .map((ref) => assets.find((asset) => asset.assetRef === ref || asset.id === ref))
      .find(Boolean);
    if (direct) return direct;
    if (scene.type === 'feature' || scene.type === 'product') {
      const index = (scene.index || 1) - 1;
      if (referenceAssets.length > 0) return referenceAssets[index % referenceAssets.length];
    }
    if (productAssets.length > 0) {
      const index = (scene.index || 1) - 1;
      return productAssets[index % productAssets.length];
    }
    return imageAssets[0];
  };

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
  console.log('[remotion] selected asset per scene:', JSON.stringify(scenes.map((scene) => {
    const selected = selectAsset(scene);
    return {
      sceneIndex: scene.index,
      sceneType: scene.type,
      selectedAssetRef: selected ? selected.assetRef || selected.id : null,
      selectedFileUrl: selected ? selected.fileUrl || selected.url : null,
    };
  })));
}

async function main(): Promise<void> {
  const input = readArg('--input', './input/storyboard.json');
  const output = readArg('--output', './output/video.mp4');
  const storyboard = JSON.parse(await fs.readFile(input, 'utf-8')) as RenderStoryboard;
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
    imageFormat: 'jpeg',
    outputLocation: output,
    inputProps: { storyboard },
  });

  console.log(`Rendered ${output}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
