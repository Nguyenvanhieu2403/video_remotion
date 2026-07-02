import React from 'react';
import { SceneFrame } from './SceneFrame';
import { Storyboard, StoryboardScene } from '../types/storyboard';

export const IntroScene: React.FC<{ scene: StoryboardScene; storyboard: Storyboard }> = (props) => (
  <SceneFrame {...props} variant="intro" />
);
