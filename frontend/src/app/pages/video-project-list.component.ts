import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { VideoProjectService } from '../services/video-project.service';
import { VideoProjectResponse } from '../models/video.models';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="page-head">
      <div>
        <p class="eyebrow">Studio queue</p>
        <h1>Video projects</h1>
      </div>
      <a routerLink="/create" class="button primary">New video</a>
    </header>

    <section class="project-grid" *ngIf="projects.length; else empty">
      <article class="project-card" *ngFor="let project of projects">
        <div>
          <p class="status">{{ project.status }}</p>
          <h2>{{ project.title || project.productName }}</h2>
          <p>{{ project.productDescription }}</p>
        </div>
        <div class="meta">
          <span>{{ project.aspectRatio }}</span>
          <span>{{ project.durationSeconds }}s</span>
          <span>{{ project.assets.length }} assets</span>
        </div>
        <a [routerLink]="nextRoute(project)" class="button">Continue</a>
      </article>
    </section>

    <ng-template #empty>
      <section class="empty">
        <h2>No project yet</h2>
        <p>Create the first product video and the workflow will guide you through assets, storyboard, render, and preview.</p>
        <a routerLink="/create" class="button primary">Create project</a>
      </section>
    </ng-template>
  `,
})
export class VideoProjectListComponent implements OnInit {
  projects: VideoProjectResponse[] = [];

  constructor(private readonly service: VideoProjectService) {}

  ngOnInit(): void {
    this.service.list().subscribe((projects) => (this.projects = projects));
  }

  nextRoute(project: VideoProjectResponse): string {
    if (project.status === 'Draft') return `/projects/${project.id}/assets`;
    if (project.status === 'AssetsUploaded') return `/projects/${project.id}/storyboard`;
    if (project.status === 'Completed') return `/projects/${project.id}/preview`;
    return `/projects/${project.id}/render`;
  }
}
