import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AssetService } from '../services/asset.service';
import { VideoProjectService } from '../services/video-project.service';
import { VideoAssetType, VideoProjectResponse } from '../models/video.models';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <header class="page-head">
      <div>
        <p class="eyebrow">Step 2</p>
        <h1>Upload assets</h1>
      </div>
      <a [routerLink]="['/projects', projectId, 'storyboard']" class="button">Next</a>
    </header>

    <section class="panel">
      <form [formGroup]="form" class="upload-row">
        <select formControlName="assetType">
          <option>ProductImage</option>
          <option>ReferenceImage</option>
          <option>Logo</option>
          <option>Audio</option>
        </select>
        <input type="file" (change)="choose($event)">
        <button type="button" class="button primary" (click)="upload()" [disabled]="!selectedFile || uploading">Upload</button>
      </form>
      <div class="progress" *ngIf="uploading"><span [style.width.%]="uploadProgress"></span></div>
    </section>

    <section class="asset-list" *ngIf="project">
      <article class="asset-card" *ngFor="let asset of project.assets">
        <strong>{{ asset.assetType }}</strong>
        <small>{{ asset.assetRef }}</small>
        <span>{{ asset.fileName }}</span>
      </article>
    </section>
  `,
})
export class UploadAssetsComponent implements OnInit {
  projectId = this.route.snapshot.paramMap.get('id')!;
  project?: VideoProjectResponse;
  selectedFile?: File;
  uploading = false;
  uploadProgress = 0;
  form = this.fb.nonNullable.group({ assetType: ['ProductImage' as VideoAssetType] });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly fb: FormBuilder,
    private readonly assets: AssetService,
    private readonly projects: VideoProjectService,
  ) {}

  ngOnInit(): void {
    this.refresh();
  }

  choose(event: Event): void {
    this.selectedFile = (event.target as HTMLInputElement).files?.[0];
  }

  upload(): void {
    if (!this.selectedFile) return;
    this.uploading = true;
    this.uploadProgress = 30;
    const reader = new FileReader();
    reader.onload = () => {
      const base64Content = String(reader.result).split(',')[1];
      this.uploadProgress = 65;
      this.assets.upload(this.projectId, {
        assetType: this.form.controls.assetType.value,
        fileName: this.selectedFile!.name,
        mimeType: this.selectedFile!.type || 'application/octet-stream',
        base64Content,
      }).subscribe({
        next: (project) => {
          this.project = project;
          this.uploadProgress = 100;
          this.uploading = false;
        },
        error: () => (this.uploading = false),
      });
    };
    reader.readAsDataURL(this.selectedFile);
  }

  private refresh(): void {
    this.projects.get(this.projectId).subscribe((project) => (this.project = project));
  }
}
