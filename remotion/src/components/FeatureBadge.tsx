import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const FeatureBadge: React.FC<{ label: string; tone?: 'yellow' | 'cyan' | 'pink' | 'white'; delay?: number }> = ({
  label,
  tone = 'yellow',
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - delay);
  const pop = spring({ frame: localFrame, fps, config: { damping: 10, stiffness: 220 } });
  const rotate = interpolate(Math.sin((frame + delay) / 16), [-1, 1], [-5, 5]);

  return (
    <div className={`feature-badge feature-badge-${tone}`} style={{ transform: `scale(${pop}) rotate(${rotate}deg)` }}>
      {label}
    </div>
  );
};
