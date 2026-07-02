import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { UploadVideoAssetRequest, VideoProjectResponse } from '../models/video.models';

@Injectable({ providedIn: 'root' })
export class AssetService {
  constructor(private readonly http: HttpClient) {}

  upload(projectId: string, request: UploadVideoAssetRequest): Observable<VideoProjectResponse> {
    return this.http.post<VideoProjectResponse>(`${API_BASE_URL}/videos/${projectId}/upload-assets`, request);
  }
}
