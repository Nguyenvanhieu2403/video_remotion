import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { RenderStatusResponse } from '../models/video.models';

@Injectable({ providedIn: 'root' })
export class RenderService {
  constructor(private readonly http: HttpClient) {}

  render(projectId: string, storyboardJson?: string): Observable<RenderStatusResponse> {
    return this.http.post<RenderStatusResponse>(`${API_BASE_URL}/videos/${projectId}/render`, { storyboardJson });
  }

  status(projectId: string): Observable<RenderStatusResponse> {
    return this.http.get<RenderStatusResponse>(`${API_BASE_URL}/videos/${projectId}/status`);
  }

  download(projectId: string): Observable<{ url: string }> {
    return this.http.get<{ url: string }>(`${API_BASE_URL}/videos/${projectId}/download`);
  }
}
