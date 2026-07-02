import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { VideoProjectService } from '../services/video-project.service';
import { VideoProjectResponse } from '../models/video.models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <header class="page-head">
      <div>
        <p class="eyebrow">Steps 3 and 4</p>
        <h1>Storyboard JSON</h1>
      </div>
      <a [routerLink]="['/projects', projectId, 'render']" class="button">Render</a>
    </header>

    <section class="panel">
      <textarea [(ngModel)]="instructions" rows="3" placeholder="Optional creative direction for AI storyboard"></textarea>
      <button class="button primary" (click)="generate()" [disabled]="loading">{{ loading ? 'Generating...' : 'Generate storyboard' }}</button>
    </section>

    <section class="editor-layout" *ngIf="project">
      <textarea class="json-editor" [(ngModel)]="storyboardJson" spellcheck="false"></textarea>
      <div class="preview-strip">
        <h2>{{ project.productName }}</h2>
        <p>{{ project.tone }} · {{ project.durationSeconds }}s · {{ project.aspectRatio }}</p>
        <article *ngFor="let asset of project.assets">
          <strong>{{ asset.assetType }}</strong>
          <span>{{ asset.fileName }}</span>
        </article>
      </div>
    </section>
  `,
})
export class StoryboardPreviewComponent implements OnInit {
  projectId = this.route.snapshot.paramMap.get('id')!;
  project?: VideoProjectResponse;
  storyboardJson = '';
  instructions = '';
  loading = false;

  constructor(private readonly route: ActivatedRoute, private readonly service: VideoProjectService) {}

  ngOnInit(): void {
    this.service.get(this.projectId).subscribe((project) => {
      this.project = project;
      this.storyboardJson = project.storyboardJson ?? '';
    });
  }

  generate(): void {
    this.loading = true;
    this.service.generateStoryboard(this.projectId, this.instructions).subscribe({
      next: (project) => {
        this.project = project;
        this.storyboardJson = project.storyboardJson ?? '';
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }
}
