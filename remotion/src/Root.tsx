import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { ProductVideo } from './ProductVideo';
import { Storyboard } from './types/storyboard';

const defaultStoryboard: Storyboard = {
  title: 'GlowBottle Reels Ad',
  durationSeconds: 15,
  aspectRatio: '9:16',
  style: 'cinematic studio, premium, dynamic TikTok ad',
  scenes: [
    { index: 1, start: 0, end: 3, type: 'intro', headline: 'BÌNH GIỮ NHIỆT MỚI', description: 'Studio hero shot với ánh sáng premium.', assetRefs: ['product-image-1'], animation: 'zoom-in', caption: 'Thiết kế nổi bật cho mọi ngày năng động.' },
    { index: 2, start: 3, end: 6, type: 'product', headline: 'CẬN CẢNH CAO CẤP', description: 'Zoom mạnh vào sản phẩm như quảng cáo Reels.', assetRefs: ['product-image-1'], animation: 'fade-in', caption: 'Nhìn rõ chất liệu, form dáng và màu sắc.' },
    { index: 3, start: 6, end: 9, type: 'feature', headline: 'GIỮ LẠNH 24H', description: 'Badge tính năng xuất hiện như motion graphics.', assetRefs: ['product-image-1'], animation: 'slide-up', caption: 'Mang đi làm, đi tập, đi chơi đều tiện.' },
    { index: 4, start: 9, end: 12, type: 'price', headline: 'ƯU ĐÃI HOT', description: 'Sản phẩm float nhẹ trên nền studio.', assetRefs: ['product-image-1'], animation: 'slide-left', caption: 'Số lượng có hạn trong hôm nay.' },
    { index: 5, start: 12, end: 15, type: 'cta', headline: 'MUA NGAY', description: 'Kết thúc bằng nút CTA lớn, dễ bấm.', assetRefs: ['product-image-1'], animation: 'bounce', caption: 'Nhấn để đặt hàng ngay.' }
  ],
  assets: [
    {
      assetRef: 'product-image-1',
      id: 'product-image-1',
      type: 'ProductImage',
      fileUrl: 'sample-product.svg',
      url: 'sample-product.svg',
      fileName: 'sample-product.svg',
      mimeType: 'image/svg+xml',
    },
  ],
  cta: { text: 'Mua ngay', position: 'bottom' },
};

const dimensions = {
  '9:16': { width: 1080, height: 1920 },
  '1:1': { width: 1080, height: 1080 },
  '16:9': { width: 1920, height: 1080 },
};

export const RemotionRoot: React.FC<{ storyboard?: Storyboard }> = ({ storyboard = defaultStoryboard }) => {
  const size = dimensions[storyboard.aspectRatio] ?? dimensions['9:16'];
  return (
    <Composition
      id="ProductVideo"
      component={ProductVideo}
      durationInFrames={storyboard.durationSeconds * 30}
      fps={30}
      width={size.width}
      height={size.height}
      defaultProps={{ storyboard }}
    />
  );
};

registerRoot(RemotionRoot);
