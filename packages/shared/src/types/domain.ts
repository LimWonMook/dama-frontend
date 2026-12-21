/**
 * 담아 공통 도메인 타입 정의
 * - 화면설계서 7장(데이터와 상태) + 추후 Fastify + PostgreSQL 백엔드 스키마 대비
 */

export type Platform = 'youtube' | 'instagram' | 'tiktok' | 'other';

export type PlatformFilter = 'all' | Platform;

export type VideoStatus =
  | 'processing'
  | 'done'
  | 'no_speech'
  | 'unavailable'
  | 'retry_needed';

export type ContentSource = 'ai' | 'user';

/** 사용자 (user) */
export interface User {
  user_id: string;
  google_sub: string;
  email: string;
  name: string;
  created_at: string;
  last_login_at: string;
}

/** 시청 구간 (YouTube/TikTok 구간 저장 확장 대비) */
export interface WatchSegment {
  start_sec: number;
  end_sec?: number;
  label?: string;
}

/** 받아쓴 문장 단위 (transcript_line) */
export interface TranscriptLine {
  video_id: string;
  seq: number;
  start_sec: number;
  end_sec?: number;
  text: string;
  original_text: string;
}

/** 태그 (tag) */
export interface TagItem {
  id?: string;
  name: string;
  source: ContentSource;
}

/** AI/사용자 주요 정보 (key_info) */
export interface KeyInfoItem {
  id?: string;
  label: string;
  value: string;
  source: ContentSource;
}

/** 저장 영상 (video) */
export interface Video {
  video_id: string;
  platform: Platform;
  platform_video_id: string;
  url: string;
  title: string;
  channel_name: string;
  thumbnail_url?: string;
  saved_at: string;
  status: VideoStatus;
  edited_at?: string | null;
  /** AI 요약 (추후 백엔드 확장 필드) */
  ai_summary?: string;
  /** 사용자 메모 (추후 백엔드 확장 필드) */
  memo?: string;
  /** 저장 시점 시청 구간 (확장 프로그램 연동용) */
  watch_segment?: WatchSegment;
  tags: TagItem[];
  key_info: KeyInfoItem[];
  transcript_lines: TranscriptLine[];
}

/** 최근 검색어 (브라우저 로컬 저장, 최대 5개) */
export interface RecentSearch {
  keyword: string;
  searched_at: string;
}

/** 날짜 그룹 키 (SCR-06) */
export type DateGroupKey = 'today' | 'this_week' | 'older';

/** 검색 결과 항목 (SCR-07, SCR-08) */
export interface SearchResultItem {
  video: Video;
  /** 일치 문장 1줄 스니펫 (받아쓴 내용 일치 시) */
  matched_snippet?: string;
  /** 태그만 일치했을 때의 태그명 */
  matched_tag?: string;
  /** 전체 일치 횟수 */
  match_count: number;
  /** 일치하는 transcript_line의 seq 목록 */
  matched_line_seqs: number[];
  /** 의미/단어 유사도 매칭 여부 및 점수 (0~1, 임베딩 모델 연동 대비) */
  is_semantic_match?: boolean;
  similarity_score?: number;
  related_terms?: string[];
}

/** 플랫폼 라벨 매핑 */
export const PLATFORM_LABEL: Record<Platform, string> = {
  youtube: '유튜브',
  instagram: '인스타',
  tiktok: '틱톡',
  other: '기타',
};

/** 상태 배지 라벨 및 톤 매핑 */
export const VIDEO_STATUS_META: Record<
  Exclude<VideoStatus, 'done'>,
  { label: string; tone: 'ing' | 'gray' | 'fail' }
> = {
  processing: { label: '텍스트 정리 중', tone: 'ing' },
  no_speech: { label: '받아쓸 말 없음', tone: 'gray' },
  unavailable: { label: '볼 수 없는 영상', tone: 'gray' },
  retry_needed: { label: '다시 시도 필요', tone: 'fail' },
};
