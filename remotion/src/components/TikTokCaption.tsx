import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const TikTokCaption: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { damping: 18, stiffness: 170 } });
  const y = interpolate(entrance, [0, 1], [56, 0]);

  return (
    <div className="tiktok-caption" style={{ opacity: entrance, transform: `translateY(${y}px)` }}>
      <span>{text}</span>
    </div>
  );
};
