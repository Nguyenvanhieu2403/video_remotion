import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StoryboardAsset } from '../types/storyboard';
import { ProductImage } from './ProductImage';

export type ProductMotion = 'intro-zoom' | 'slide-in' | 'rotate' | 'float' | 'cta-bounce' | 'close-up';

const getMotion = (motion: ProductMotion, frame: number, entrance: number) => {
  if (motion === 'intro-zoom') {
    return {
      transform: `translate(-50%, -50%) scale(${interpolate(entrance, [0, 1], [0.72, 1.1])})`,
    };
  }

  if (motion === 'slide-in') {
    return {
      transform: `translate(${interpolate(entrance, [0, 1], [430, 0])}px, -50%) scale(1.02)`,
    };
  }

  if (motion === 'rotate') {
    return {
      transform: `translate(-50%, -50%) rotate(${Math.sin(frame / 22) * 8}deg) scale(1.04)`,
    };
  }

  if (motion === 'float') {
    return {
      transform: `translate(-50%, calc(-50% + ${Math.sin(frame / 12) * 34}px)) scale(1.06)`,
    };
  }

  if (motion === 'cta-bounce') {
    const bounce = 1 + Math.abs(Math.sin(frame / 7)) * 0.08;
    return {
      transform: `translate(-50%, -50%) scale(${interpolate(entrance, [0, 1], [0.74, 1.15]) * bounce})`,
    };
  }

  return {
    transform: `translate(-50%, -50%) scale(${interpolate(entrance, [0, 1], [1.22, 1.48])})`,
  };
};

export const ProductHero: React.FC<{
  asset?: StoryboardAsset;
  assetRef?: string;
  motion: ProductMotion;
  layout: 'center' | 'left' | 'right' | 'close';
}> = ({ asset, assetRef, motion, layout }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const motionStyle = getMotion(motion, frame, entrance);

  return (
    <div className={`product-hero product-hero-${layout}`}>
      <div className="product-glow" />
      <div className="product-platform">
        <div className="product-reflection" />
      </div>
      <div className="product-image-wrap" style={motionStyle}>
        <ProductImage asset={asset} assetRef={assetRef} />
      </div>
    </div>
  );
};
