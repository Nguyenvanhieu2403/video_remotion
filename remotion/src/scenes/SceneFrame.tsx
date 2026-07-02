import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Caption } from '../components/Caption';
import { Logo } from '../components/Logo';
import { ProductImage } from '../components/ProductImage';
import { Storyboard, StoryboardAsset, StoryboardScene } from '../types/storyboard';

export const findAssetByRef = (storyboard: Storyboard, assetRef?: string): StoryboardAsset | undefined => {
  if (!assetRef) return undefined;
  return storyboard.assets?.find((asset) => asset.assetRef === assetRef || asset.id === assetRef);
};

const fallbackProductAsset = (storyboard: Storyboard): StoryboardAsset | undefined =>
  storyboard.assets?.find((asset) => (asset.assetRef || asset.id || '').startsWith('product-image-')) ??
  storyboard.assets?.find((asset) => asset.type.toLowerCase().includes('product')) ??
  storyboard.assets?.find((asset) => asset.mimeType.startsWith('image/'));

export const SceneFrame: React.FC<{
  scene: StoryboardScene;
  storyboard: Storyboard;
  variant: 'intro' | 'product' | 'feature' | 'price' | 'cta';
}> = ({ scene, storyboard, variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { damping: 15, stiffness: 130 } });
  const exitFade = interpolate(frame, [fps * 2.55, fps * 3], [1, 0.2], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const primaryRef = scene.assetRefs?.[0];
  const product = findAssetByRef(storyboard, primaryRef) ?? fallbackProductAsset(storyboard);
  const logo = storyboard.assets?.find((asset) => (asset.assetRef || asset.id || '').startsWith('logo-'));
  const isCta = variant === 'cta';
  const isFeature = variant === 'feature' || variant === 'price';
  const imageScale = interpolate(entrance, [0, 1], [0.62, isCta ? 1.18 : 1]);
  const imageX = isFeature ? Math.sin(frame / 10) * 34 : interpolate(entrance, [0, 1], [80, 0]);
  const imageY = isCta ? Math.sin(frame / 5) * 12 : interpolate(entrance, [0, 1], [80, 0]);
  const headlineScale = interpolate(entrance, [0, 1], [0.82, 1]);
  const badge = variant === 'intro' ? 'NEW' : variant === 'feature' ? '24H COLD' : variant === 'price' ? 'HOT' : 'MUA NGAY';

  return (
    <AbsoluteFill className={`ad-scene scene-${variant}`} style={{ opacity: exitFade }}>
      <div className="gradient-mesh" />
      <div className="speed-lines" />
      <Logo asset={logo} />
      <div className="badge-stack">
        <span className="sticker sticker-hot">{badge}</span>
        <span className="sticker sticker-sale">HOT</span>
      </div>
      <div
        className="hero-product"
        style={{
          transform: `translate(${imageX}px, ${imageY}px) scale(${imageScale}) rotate(${Math.sin(frame / 18) * 2.2}deg)`,
        }}
      >
        <ProductImage asset={product} assetRef={primaryRef} />
      </div>
      <div className="headline-wrap" style={{ transform: `scale(${headlineScale})`, opacity: entrance }}>
        <p className="scene-kicker">{scene.type}</p>
        <h1>{scene.headline}</h1>
        <p className="subline">{scene.description}</p>
      </div>
      {isCta ? (
        <div className="cta-button" style={{ transform: `translateY(${Math.sin(frame / 4) * 14}px)` }}>
          {storyboard.cta?.text || 'MUA NGAY'}
        </div>
      ) : null}
      <Caption text={scene.caption || storyboard.cta.text} animation={scene.animation} />
    </AbsoluteFill>
  );
};
