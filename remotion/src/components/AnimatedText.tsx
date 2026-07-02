import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnimationType } from '../types/storyboard';

export const AnimatedText: React.FC<{ children: React.ReactNode; animation?: AnimationType; className?: string }> = ({
  children,
  animation = 'fade-in',
  className,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const opacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: 'clamp' });

  const transforms: Record<AnimationType, string> = {
    'fade-in': `translateY(${(1 - entrance) * 20}px)`,
    'zoom-in': `scale(${0.9 + entrance * 0.1})`,
    'slide-up': `translateY(${(1 - entrance) * 90}px)`,
    'slide-left': `translateX(${(1 - entrance) * 120}px)`,
    'rotate-slow': `rotate(${interpolate(frame, [0, fps * 4], [-2, 2])}deg)`,
    bounce: `translateY(${Math.sin(frame / 4) * 8}px)`,
  };

  return (
    <div className={className} style={{ opacity, transform: transforms[animation] }}>
      {children}
    </div>
  );
};
