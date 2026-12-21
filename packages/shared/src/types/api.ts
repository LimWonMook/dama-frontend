import type {
  KeyInfoItem,
  Platform,
  PlatformFilter,
  SearchResultItem,
  TagItem,
  TranscriptLine,
  User,
  Video,
  WatchSegment,
} from './domain';

/** 로그인 응답 (POST /auth/google) */
export interface AuthResponse {
  user: User;
  access_token: string;
  is_first_login: boolean;
}

/** 저장 여부 확인 응답 (GET /videos/check?url=) */
export interface CheckVideoResponse {
  saved: boolean;
  video_id?: string;
  status?: Video['status'];
}

/** 영상 저장 요청 (POST /videos) */
export interface SaveVideoRequest {
  url: string;
  platform: Platform;
  platform_video_id: string;
  title?: string;
  channel_name?: string;
  thumbnail_url?: string;
  watch_segment?: WatchSegment;
}

/** 목록 조회 요청 (GET /videos?platform=&cursor=) */
export interface ListVideosParams {
  platform?: PlatformFilter;
  cursor?: string | null;
  limit?: number;
}

/** 목록 조회 응답 */
export interface ListVideosResponse {
  items: Video[];
  total_count: number;
  next_cursor: string | null;
}

/** 검색 요청 (GET /search?q=&platform=) */
export interface SearchVideosParams {
  q: string;
  /** 다중 검색어 (AND 조건) */
  terms?: string[];
  platform?: PlatformFilter;
}

/** 검색 응답 */
export interface SearchVideosResponse {
  query: string;
  items: SearchResultItem[];
  total_count: number;
  /** 플랫폼 필터 적용 전, 현재 검색어에 일치하는 플랫폼별 영상 수 */
  platform_counts: Record<string, number>;
}

/** 영상 수정 요청 (PATCH /videos/:id) */
export interface UpdateVideoRequest {
  title: string;
  tags: TagItem[];
  key_info?: KeyInfoItem[];
  transcript_lines?: Pick<TranscriptLine, 'seq' | 'text'>[];
  memo?: string;
}

/**
 * 담아 API 클라이언트 인터페이스
 * - Step 1~4에서는 MockApiClient로 동작
 * - 추후 Node.js + Fastify 백엔드 준비 시 HttpApiClient로 교체
 */
export interface DamaApiClient {
  loginWithGoogle(idToken?: string): Promise<AuthResponse>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  checkVideoSaved(url: string): Promise<CheckVideoResponse>;
  saveVideo(payload: SaveVideoRequest): Promise<Video>;
  listVideos(params?: ListVideosParams): Promise<ListVideosResponse>;
  searchVideos(params: SearchVideosParams): Promise<SearchVideosResponse>;
  getVideo(videoId: string): Promise<Video>;
  updateVideo(videoId: string, payload: UpdateVideoRequest): Promise<Video>;
  deleteVideo(videoId: string): Promise<void>;
  retryVideo(videoId: string): Promise<Video>;
}
