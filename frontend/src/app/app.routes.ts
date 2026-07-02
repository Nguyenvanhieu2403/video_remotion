import { Routes } from '@angular/router';
import { VideoProjectListComponent } from './pages/video-project-list.component';
import { CreateVideoProjectComponent } from './pages/create-video-project.component';
import { UploadAssetsComponent } from './pages/upload-assets.component';
import { StoryboardPreviewComponent } from './pages/storyboard-preview.component';
import { RenderStatusComponent } from './pages/render-status.component';
import { VideoPreviewComponent } from './pages/video-preview.component';

export const routes: Routes = [
  { path: '', component: VideoProjectListComponent },
  { path: 'create', component: CreateVideoProjectComponent },
  { path: 'projects/:id/assets', component: UploadAssetsComponent },
  { path: 'projects/:id/storyboard', component: StoryboardPreviewComponent },
  { path: 'projects/:id/render', component: RenderStatusComponent },
  { path: 'projects/:id/preview', component: VideoPreviewComponent },
  { path: '**', redirectTo: '' },
];
