import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { ProductVideo } from './ProductVideo';
import { Storyboard } from './types/storyboard';

const defaultStoryboard: Storyboard = {
  title: 'Product launch reel',
  durationSeconds: 15,
  aspectRatio: '9:16',
  style: 'modern, clean, energetic',
  scenes: [
    { index: 1, start: 0, end: 3, type: 'intro', headline: 'Meet GlowBottle', description: 'A crisp launch opener.', assetRefs: ['product-image-1'], animation: 'zoom-in', caption: 'Hydration that looks good on camera.' },
    { index: 2, start: 3, end: 6, type: 'product', headline: 'Built for daily motion', description: 'Show product texture and utility.', assetRefs: ['product-image-1'], animation: 'fade-in', caption: 'Keeps drinks cold through every commute.' },
    { index: 3, start: 6, end: 9, type: 'feature', headline: 'No leaks. No fuss.', description: 'Focus on core benefits.', assetRefs: ['product-image-1'], animation: 'slide-up', caption: 'A simple upgrade people feel immediately.' },
    { index: 4, start: 9, end: 12, type: 'price', headline: 'Launch offer', description: 'Price/offer beat.', assetRefs: ['product-image-1'], animation: 'slide-left', caption: 'Available for this week only.' },
    { index: 5, start: 12, end: 15, type: 'cta', headline: 'Order today', description: 'Clear CTA.', assetRefs: ['product-image-1'], animation: 'bounce', caption: 'Tap to shop now.' }
  ],
  cta: { text: 'Mua ngay', position: 'bottom' },
};

const dimensions = {
  '9:16': { width: 1080, height: 1920 },
  '1:1': { width: 1080, height: 1080 },
  '16:9': { width: 1920, height: 1080 },
};

export const RemotionRoot: React.FC<{ storyboard?: Storyboard }> = ({ storyboard = defaultStoryboard }) => {
  const size = dimensions[storyboard.aspectRatio] ?? dimensions['9:16'];
  return (
    <Composition
      id="ProductVideo"
      component={ProductVideo}
      durationInFrames={storyboard.durationSeconds * 30}
      fps={30}
      width={size.width}
      height={size.height}
      defaultProps={{ storyboard }}
    />
  );
};

registerRoot(RemotionRoot);
