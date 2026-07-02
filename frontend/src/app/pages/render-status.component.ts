import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { interval, Subscription, switchMap } from 'rxjs';
import { RenderService } from '../services/render.service';
import { VideoProjectService } from '../services/video-project.service';
import { RenderStatusResponse } from '../models/video.models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <header class="page-head">
      <div>
        <p class="eyebrow">Step 5</p>
        <h1>Render video</h1>
      </div>
      <a [routerLink]="['/projects', projectId, 'preview']" class="button">Preview</a>
    </header>

    <section class="panel">
      <textarea class="json-editor compact" [(ngModel)]="storyboardJson" spellcheck="false"></textarea>
      <button class="button primary" (click)="startRender()" [disabled]="rendering">Start render</button>
      <div class="progress"><span [style.width.%]="status?.progress || 0"></span></div>
      <p class="status-line">{{ status?.status || 'Idle' }} · {{ status?.progress || 0 }}%</p>
      <p class="error" *ngIf="status?.errorMessage">{{ status?.errorMessage }}</p>
    </section>
  `,
})
export class RenderStatusComponent implements OnInit, OnDestroy {
  projectId = this.route.snapshot.paramMap.get('id')!;
  storyboardJson = '';
  status?: RenderStatusResponse;
  rendering = false;
  private poll?: Subscription;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly projects: VideoProjectService,
    private readonly render: RenderService,
  ) {}

  ngOnInit(): void {
    this.projects.get(this.projectId).subscribe((project) => (this.storyboardJson = project.storyboardJson ?? ''));
    this.render.status(this.projectId).subscribe((status) => (this.status = status));
  }

  ngOnDestroy(): void {
    this.poll?.unsubscribe();
  }

  startRender(): void {
    this.rendering = true;
    this.render.render(this.projectId, this.storyboardJson).subscribe((status) => {
      this.status = status;
      this.poll = interval(1500).pipe(switchMap(() => this.render.status(this.projectId))).subscribe((next) => {
        this.status = next;
        if (next.status === 'Completed') {
          this.poll?.unsubscribe();
          this.router.navigateByUrl(`/projects/${this.projectId}/preview`);
        }
        if (next.status === 'Failed') {
          this.poll?.unsubscribe();
          this.rendering = false;
        }
      });
    });
  }
}
