import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

export const LightSweep: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame % 120, [0, 120], [-520, 1320]);
  return <div className="light-sweep" style={{ transform: `translateX(${x}px) rotate(16deg)` }} />;
};
