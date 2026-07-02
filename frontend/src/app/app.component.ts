import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <main class="shell">
      <aside class="rail">
        <a routerLink="/" class="brand" aria-label="AI Video Generator">
          <span class="brand-mark">AV</span>
          <span>AI Video Generator</span>
        </a>
        <nav class="steps" aria-label="Video workflow">
          <span>01 Product brief</span>
          <span>02 Assets</span>
          <span>03 Storyboard</span>
          <span>04 JSON edit</span>
          <span>05 Render</span>
          <span>06 Preview</span>
        </nav>
      </aside>
      <section class="workspace">
        <router-outlet />
      </section>
    </main>
  `,
})
export class AppComponent {}
