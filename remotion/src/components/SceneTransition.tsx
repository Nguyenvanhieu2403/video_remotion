import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

export const SceneTransition: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const intro = interpolate(frame, [0, 10], [1, 0], { extrapolateRight: 'clamp' });
  const outro = interpolate(frame, [Math.max(0, durationInFrames - 11), durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
  });
  const opacity = Math.max(intro, outro);

  return <div className="scene-transition" style={{ opacity, transform: `translateX(${(1 - opacity) * 1200}px)` }} />;
};
