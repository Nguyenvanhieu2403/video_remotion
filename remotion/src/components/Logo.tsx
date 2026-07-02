import React from 'react';
import { Img, staticFile } from 'remotion';
import { StoryboardAsset } from '../types/storyboard';

export const Logo: React.FC<{ asset?: StoryboardAsset }> = ({ asset }) => {
  const source = asset?.fileUrl || asset?.url;
  if (!source) return null;
  const src = source.startsWith('http') ? source : staticFile(source);
  return <Img className="logo" src={src} />;
};
