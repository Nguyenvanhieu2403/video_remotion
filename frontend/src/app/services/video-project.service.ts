import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { CreateVideoProjectRequest, VideoProjectResponse } from '../models/video.models';

@Injectable({ providedIn: 'root' })
export class VideoProjectService {
  constructor(private readonly http: HttpClient) {}

  list(): Observable<VideoProjectResponse[]> {
    return this.http.get<VideoProjectResponse[]>(`${API_BASE_URL}/videos`);
  }

  create(request: CreateVideoProjectRequest): Observable<VideoProjectResponse> {
    return this.http.post<VideoProjectResponse>(`${API_BASE_URL}/videos/create`, request);
  }

  get(id: string): Observable<VideoProjectResponse> {
    return this.http.get<VideoProjectResponse>(`${API_BASE_URL}/videos/${id}`);
  }

  generateStoryboard(id: string, instructions: string): Observable<VideoProjectResponse> {
    return this.http.post<VideoProjectResponse>(`${API_BASE_URL}/videos/${id}/generate-storyboard`, { instructions });
  }
}
