import React from 'react';
import { Img, staticFile } from 'remotion';
import { StoryboardAsset } from '../types/storyboard';

export const ProductImage: React.FC<{ asset?: StoryboardAsset; assetRef?: string; className?: string }> = ({
  asset,
  assetRef,
  className = 'product-image',
}) => {
  const source = asset?.fileUrl || asset?.url;
  if (!source) {
    return (
      <div className="asset-error">
        Missing image asset
        <span>{assetRef || 'No assetRef provided'}</span>
      </div>
    );
  }

  const src = source.startsWith('http') ? source : staticFile(source);
  return <Img className={className} src={src} />;
};
