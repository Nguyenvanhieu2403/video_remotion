import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { VideoProjectService } from '../services/video-project.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <header class="page-head">
      <div>
        <p class="eyebrow">Step 1</p>
        <h1>Product brief</h1>
      </div>
    </header>

    <form class="panel form-grid" [formGroup]="form" (ngSubmit)="submit()">
      <label>
        Title
        <input formControlName="title" placeholder="Summer launch reel">
      </label>
      <label>
        Product name
        <input formControlName="productName" placeholder="GlowBottle">
      </label>
      <label class="wide">
        Product description
        <textarea formControlName="productDescription" rows="5" placeholder="What should the video make people remember?"></textarea>
      </label>
      <label>
        Tone
        <select formControlName="tone">
          <option>modern</option>
          <option>clean</option>
          <option>energetic</option>
          <option>luxury</option>
          <option>friendly</option>
        </select>
      </label>
      <label>
        Duration
        <input type="number" formControlName="durationSeconds" min="5" max="120">
      </label>
      <label>
        Aspect ratio
        <select formControlName="aspectRatio">
          <option>9:16</option>
          <option>1:1</option>
          <option>16:9</option>
        </select>
      </label>
      <footer class="form-actions wide">
        <button class="button primary" type="submit" [disabled]="form.invalid || loading">
          {{ loading ? 'Creating...' : 'Create and upload assets' }}
        </button>
      </footer>
    </form>
  `,
})
export class CreateVideoProjectComponent {
  loading = false;
  form = this.fb.nonNullable.group({
    title: ['Product campaign', Validators.required],
    productName: ['', Validators.required],
    productDescription: ['', Validators.required],
    tone: ['modern', Validators.required],
    durationSeconds: [15, [Validators.required, Validators.min(5), Validators.max(120)]],
    aspectRatio: ['9:16', Validators.required],
  });

  constructor(private readonly fb: FormBuilder, private readonly service: VideoProjectService, private readonly router: Router) {}

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.service.create(this.form.getRawValue()).subscribe({
      next: (project) => this.router.navigateByUrl(`/projects/${project.id}/assets`),
      error: () => (this.loading = false),
    });
  }
}
