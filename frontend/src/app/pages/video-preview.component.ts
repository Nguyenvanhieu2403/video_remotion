import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { VideoProjectService } from '../services/video-project.service';
import { RenderService } from '../services/render.service';
import { VideoProjectResponse } from '../models/video.models';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="page-head">
      <div>
        <p class="eyebrow">Step 6</p>
        <h1>Preview and download</h1>
      </div>
      <a routerLink="/" class="button">All projects</a>
    </header>

    <section class="video-stage" *ngIf="project">
      <video *ngIf="downloadUrl; else waiting" [src]="downloadUrl" controls playsinline></video>
      <ng-template #waiting>
        <div class="empty">
          <h2>Video is not ready</h2>
          <p>Render the project first, then return here for preview and download.</p>
          <a [routerLink]="['/projects', projectId, 'render']" class="button primary">Go to render</a>
        </div>
      </ng-template>
      <a *ngIf="downloadUrl" class="button primary" [href]="downloadUrl" download>Download MP4</a>
    </section>
  `,
})
export class VideoPreviewComponent implements OnInit {
  projectId = this.route.snapshot.paramMap.get('id')!;
  project?: VideoProjectResponse;
  downloadUrl = '';

  constructor(private readonly route: ActivatedRoute, private readonly projects: VideoProjectService, private readonly render: RenderService) {}

  ngOnInit(): void {
    this.projects.get(this.projectId).subscribe((project) => {
      this.project = project;
      if (project.outputVideoUrl) {
        this.render.download(this.projectId).subscribe((result) => (this.downloadUrl = result.url));
      }
    });
  }
}
