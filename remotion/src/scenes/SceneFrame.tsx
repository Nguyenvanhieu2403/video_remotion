import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CtaButton } from '../components/CtaButton';
import { FeatureBadge } from '../components/FeatureBadge';
import { ProductHero, ProductMotion } from '../components/ProductHero';
import { SceneTransition } from '../components/SceneTransition';
import { StudioBackground } from '../components/StudioBackground';
import { TikTokCaption } from '../components/TikTokCaption';
import { Logo } from '../components/Logo';
import { Storyboard, StoryboardAsset, StoryboardScene } from '../types/storyboard';

export const findAssetByRef = (storyboard: Storyboard, assetRef?: string): StoryboardAsset | undefined => {
  if (!assetRef) return undefined;
  return storyboard.assets?.find((asset) => asset.assetRef === assetRef || asset.id === assetRef);
};

const imageAssets = (storyboard: Storyboard): StoryboardAsset[] =>
  storyboard.assets?.filter((asset) => asset.mimeType?.startsWith('image/')) ?? [];

const productAssets = (storyboard: Storyboard): StoryboardAsset[] =>
  imageAssets(storyboard).filter((asset) => {
    const ref = asset.assetRef || asset.id || '';
    return ref.startsWith('product-image-') || asset.type?.toLowerCase().includes('product');
  });

const referenceAssets = (storyboard: Storyboard): StoryboardAsset[] =>
  imageAssets(storyboard).filter((asset) => {
    const ref = asset.assetRef || asset.id || '';
    return ref.startsWith('reference-image-') || asset.type?.toLowerCase().includes('reference');
  });

const bestAssetForScene = (storyboard: Storyboard, scene: StoryboardScene, variant: string): StoryboardAsset | undefined => {
  const direct = scene.assetRefs?.map((ref) => findAssetByRef(storyboard, ref)).find(Boolean);
  if (direct) return direct;

  const references = referenceAssets(storyboard);
  if ((variant === 'feature' || variant === 'product') && references.length > 0) {
    return references[(scene.index - 1) % references.length];
  }

  const products = productAssets(storyboard);
  if (products.length > 0) {
    return products[(scene.index - 1) % products.length];
  }

  return imageAssets(storyboard)[0];
};

const logoAsset = (storyboard: Storyboard): StoryboardAsset | undefined =>
  imageAssets(storyboard).find((asset) => (asset.assetRef || asset.id || '').startsWith('logo-'));

const sceneConfig = (variant: 'intro' | 'product' | 'feature' | 'price' | 'cta'): {
  layout: 'center' | 'left' | 'right' | 'close';
  motion: ProductMotion;
  badge: string;
  badgeTone: 'yellow' | 'cyan' | 'pink' | 'white';
} => {
  if (variant === 'intro') return { layout: 'center', motion: 'intro-zoom', badge: 'NEW', badgeTone: 'cyan' };
  if (variant === 'product') return { layout: 'close', motion: 'close-up', badge: 'HOT', badgeTone: 'pink' };
  if (variant === 'feature') return { layout: 'right', motion: 'slide-in', badge: '24H COLD', badgeTone: 'yellow' };
  if (variant === 'price') return { layout: 'left', motion: 'float', badge: 'HOT', badgeTone: 'pink' };
  return { layout: 'center', motion: 'cta-bounce', badge: 'MUA NGAY', badgeTone: 'white' };
};

export const SceneFrame: React.FC<{
  scene: StoryboardScene;
  storyboard: Storyboard;
  variant: 'intro' | 'product' | 'feature' | 'price' | 'cta';
}> = ({ scene, storyboard, variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneDurationFrames = Math.max(1, Math.round((scene.end - scene.start) * fps));
  const entrance = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const textY = interpolate(entrance, [0, 1], [70, 0]);
  const textOpacity = interpolate(entrance, [0, 0.8], [0, 1], { extrapolateRight: 'clamp' });
  const config = sceneConfig(variant);
  const selectedAsset = bestAssetForScene(storyboard, scene, variant);
  const selectedRef = selectedAsset?.assetRef || selectedAsset?.id || scene.assetRefs?.[0];
  const isCta = variant === 'cta';

  return (
    <AbsoluteFill className={`cinematic-scene scene-${variant} layout-${config.layout}`}>
      <StudioBackground variant={variant} />
      <Logo asset={logoAsset(storyboard)} />
      <ProductHero asset={selectedAsset} assetRef={selectedRef} motion={config.motion} layout={config.layout} />

      <div className="headline-panel" style={{ opacity: textOpacity, transform: `translateY(${textY}px)` }}>
        <span className="micro-label">{variant === 'cta' ? 'limited offer' : scene.type}</span>
        <h1>{scene.headline}</h1>
        <p>{scene.description}</p>
      </div>

      <div className="badge-orbit">
        <FeatureBadge label={config.badge} tone={config.badgeTone} />
        <FeatureBadge label={variant === 'feature' ? 'NEW' : 'HOT'} tone="cyan" delay={8} />
      </div>

      {isCta ? <CtaButton text={storyboard.cta?.text || 'MUA NGAY'} /> : null}
      <TikTokCaption text={scene.caption || storyboard.cta?.text || 'Mua ngay'} />
      <SceneTransition durationInFrames={sceneDurationFrames} />
    </AbsoluteFill>
  );
};
