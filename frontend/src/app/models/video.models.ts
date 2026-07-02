export type VideoAssetType = 'ProductImage' | 'ReferenceImage' | 'Logo' | 'Audio';
export type VideoProjectStatus = 'Draft' | 'AssetsUploaded' | 'StoryboardGenerated' | 'Rendering' | 'Completed' | 'Failed';
export type RenderJobStatus = 'Queued' | 'Running' | 'Completed' | 'Failed';

export interface CreateVideoProjectRequest {
  title: string;
  productName: string;
  productDescription: string;
  tone: string;
  durationSeconds: number;
  aspectRatio: string;
}

export interface UploadVideoAssetRequest {
  assetType: VideoAssetType;
  fileName: string;
  mimeType: string;
  base64Content: string;
}

export interface VideoAssetResponse {
  id: string;
  assetType: VideoAssetType;
  assetRef: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  createdAt: string;
}

export interface VideoProjectResponse {
  id: string;
  title: string;
  productName: string;
  productDescription: string;
  tone: string;
  durationSeconds: number;
  aspectRatio: string;
  status: VideoProjectStatus;
  storyboardJson?: string;
  outputVideoUrl?: string;
  createdAt: string;
  updatedAt: string;
  assets: VideoAssetResponse[];
}

export interface RenderStatusResponse {
  renderJobId?: string;
  videoProjectId: string;
  status?: RenderJobStatus;
  progress: number;
  errorMessage?: string;
  outputVideoUrl?: string;
  finishedAt?: string;
}
