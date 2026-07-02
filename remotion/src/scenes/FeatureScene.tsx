import React from 'react';
import { SceneFrame } from './SceneFrame';
import { Storyboard, StoryboardScene } from '../types/storyboard';

export const FeatureScene: React.FC<{ scene: StoryboardScene; storyboard: Storyboard }> = (props) => (
  <SceneFrame {...props} variant="feature" />
);
