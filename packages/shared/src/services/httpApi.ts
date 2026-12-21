import type {
  AuthResponse,
  CheckVideoResponse,
  DamaApiClient,
  ListVideosParams,
  ListVideosResponse,
  SaveVideoRequest,
  SearchVideosParams,
  SearchVideosResponse,
  UpdateVideoRequest,
  User,
  Video,
} from '../types';

/**
 * 추후 Node.js + TypeScript + Fastify + PostgreSQL 백엔드 연동용 HTTP 클라이언트
 */
export class HttpApiClient implements DamaApiClient {
  private baseUrl: string;
  private getToken: () => Promise<string | null>;

  constructor(baseUrl: string, getToken: () => Promise<string | null>) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.getToken = getToken;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = await this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${this.baseUrl}${path}`, { ...init, headers });
    if (!res.ok) {
      throw new Error(`API 오류 (${res.status})`);
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  loginWithGoogle(idToken?: string): Promise<AuthResponse> {
    return this.request('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ id_token: idToken }),
    });
  }

  async logout(): Promise<void> {
    await this.request('/auth/logout', { method: 'POST' });
  }

  getCurrentUser(): Promise<User | null> {
    return this.request('/auth/me');
  }

  checkVideoSaved(url: string): Promise<CheckVideoResponse> {
    return this.request(`/videos/check?url=${encodeURIComponent(url)}`);
  }

  saveVideo(payload: SaveVideoRequest): Promise<Video> {
    return this.request('/videos', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  listVideos(params: ListVideosParams = {}): Promise<ListVideosResponse> {
    const qs = new URLSearchParams();
    if (params.platform && params.platform !== 'all') qs.set('platform', params.platform);
    if (params.cursor) qs.set('cursor', params.cursor);
    if (params.limit) qs.set('limit', String(params.limit));
    const qStr = qs.toString();
    return this.request(`/videos${qStr ? `?${qStr}` : ''}`);
  }

  searchVideos(params: SearchVideosParams): Promise<SearchVideosResponse> {
    const qs = new URLSearchParams({ q: params.q });
    if (params.platform && params.platform !== 'all') qs.set('platform', params.platform);
    return this.request(`/search?${qs.toString()}`);
  }

  getVideo(videoId: string): Promise<Video> {
    return this.request(`/videos/${encodeURIComponent(videoId)}`);
  }

  updateVideo(videoId: string, payload: UpdateVideoRequest): Promise<Video> {
    return this.request(`/videos/${encodeURIComponent(videoId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  deleteVideo(videoId: string): Promise<void> {
    return this.request(`/videos/${encodeURIComponent(videoId)}`, {
      method: 'DELETE',
    });
  }

  retryVideo(videoId: string): Promise<Video> {
    return this.request(`/videos/${encodeURIComponent(videoId)}/retry`, {
      method: 'POST',
    });
  }
}
