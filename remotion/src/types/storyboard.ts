export type AspectRatio = '9:16' | '1:1' | '16:9';
export type SceneType = 'intro' | 'product' | 'feature' | 'price' | 'cta';
export type AnimationType = 'zoom-in' | 'fade-in' | 'slide-up' | 'slide-left' | 'rotate-slow' | 'bounce';

export interface StoryboardAsset {
  id: string;
  assetRef?: string;
  type: string;
  fileUrl?: string;
  url: string;
  fileName: string;
  mimeType: string;
}

export interface StoryboardScene {
  index: number;
  start: number;
  end: number;
  type: SceneType;
  headline: string;
  description: string;
  assetRefs: string[];
  animation: AnimationType;
  caption: string;
}

export interface Storyboard {
  title: string;
  durationSeconds: number;
  aspectRatio: AspectRatio;
  style: string;
  scenes: StoryboardScene[];
  assets?: StoryboardAsset[];
  cta: {
    text: string;
    position: 'top' | 'center' | 'bottom';
  };
}
