import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { FloatingParticles } from './FloatingParticles';
import { LightSweep } from './LightSweep';

export const StudioBackground: React.FC<{ variant: string }> = ({ variant }) => {
  const frame = useCurrentFrame();
  const drift = interpolate(Math.sin(frame / 55), [-1, 1], [-36, 36]);

  return (
    <div className={`studio-bg studio-bg-${variant}`}>
      <div className="spotlight" style={{ transform: `translateX(${drift}px) scale(${1 + Math.sin(frame / 70) * 0.04})` }} />
      <div className="blur-circle blur-circle-a" />
      <div className="blur-circle blur-circle-b" />
      <div className="motion-streaks" />
      <LightSweep />
      <FloatingParticles count={22} />
    </div>
  );
};
