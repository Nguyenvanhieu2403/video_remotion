import React from 'react';
import { useCurrentFrame } from 'remotion';

export const FloatingParticles: React.FC<{ count?: number }> = ({ count = 18 }) => {
  const frame = useCurrentFrame();
  return (
    <div className="particles">
      {Array.from({ length: count }).map((_, index) => {
        const left = 6 + ((index * 37) % 88);
        const top = 10 + ((index * 53) % 80);
        const size = 5 + (index % 5) * 4;
        const y = Math.sin(frame / (18 + (index % 6) * 3) + index) * (10 + (index % 4) * 5);
        const opacity = 0.25 + (index % 4) * 0.12;
        return (
          <span
            key={index}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              opacity,
              transform: `translateY(${y}px)`,
            }}
          />
        );
      })}
    </div>
  );
};
