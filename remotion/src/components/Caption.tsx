import React from 'react';
import { AnimatedText } from './AnimatedText';
import { AnimationType } from '../types/storyboard';

export const Caption: React.FC<{ text: string; animation?: AnimationType }> = ({ text, animation }) => (
  <AnimatedText animation={animation} className="caption">
    {text}
  </AnimatedText>
);
