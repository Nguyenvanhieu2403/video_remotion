import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const CtaButton: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bounce = spring({ frame, fps, config: { damping: 8, stiffness: 180 } });
  const pulse = 1 + Math.sin(frame / 5) * 0.025;

  return (
    <div className="cinematic-cta" style={{ transform: `scale(${bounce * pulse})` }}>
      <span>{text}</span>
    </div>
  );
};
