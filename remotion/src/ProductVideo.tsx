import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Storyboard, StoryboardScene } from './types/storyboard';
import { IntroScene } from './scenes/IntroScene';
import { ProductScene } from './scenes/ProductScene';
import { FeatureScene } from './scenes/FeatureScene';
import { PriceScene } from './scenes/PriceScene';
import { CtaScene } from './scenes/CtaScene';
import './style.css';

const fps = 30;

const componentMap: Record<string, React.FC<{ scene: StoryboardScene; storyboard: Storyboard }>> = {
  intro: IntroScene,
  product: ProductScene,
  feature: FeatureScene,
  price: PriceScene,
  cta: CtaScene,
};

const ProgressBar: React.FC<{ durationSeconds: number }> = ({ durationSeconds }) => {
  const frame = useCurrentFrame();
  const { fps: videoFps } = useVideoConfig();
  const width = interpolate(frame, [0, Math.max(1, durationSeconds * videoFps)], [0, 100], {
    extrapolateRight: 'clamp',
  });
  return (
    <div className="top-progress">
      <span style={{ width: `${width}%` }} />
    </div>
  );
};

export const ProductVideo: React.FC<{ storyboard: Storyboard }> = ({ storyboard }) => (
  <AbsoluteFill className="video-root">
    <ProgressBar durationSeconds={storyboard.durationSeconds} />
    {storyboard.scenes.map((scene) => {
      const SceneComponent = componentMap[scene.type] ?? ProductScene;
      return (
        <Sequence
          key={`${scene.index}-${scene.type}`}
          from={Math.round(scene.start * fps)}
          durationInFrames={Math.max(1, Math.round((scene.end - scene.start) * fps))}
        >
          <SceneComponent scene={scene} storyboard={storyboard} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);
