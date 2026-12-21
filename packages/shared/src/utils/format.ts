import type { DateGroupKey, Platform } from '../types';

/** 초를 "0:42" 형식으로 변환 */
export function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** ISO 시간 → 화면설계서 6.2 날짜 표기 규칙 */
export function formatSavedDate(iso: string, opts?: { includeTodayPrefix?: boolean; now?: Date }): string {
  const date = new Date(iso);
  const now = opts?.now ?? new Date();
  const diffMs = now.getTime() - date.getTime();

  if (diffMs >= 0 && diffMs < 60_000) {
    return '방금';
  }

  const isSameYear = date.getFullYear() === now.getFullYear();
  const isSameDay =
    isSameYear && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();

  if (isSameDay) {
    const hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const period = hours < 12 ? '오전' : '오후';
    const hour12 = hours % 12 === 0 ? 12 : hours % 12;
    const timeStr = `${period} ${hour12}:${minutes}`;
    return opts?.includeTodayPrefix ? `오늘 ${timeStr}` : timeStr;
  }

  if (isSameYear) {
    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
  }

  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
}

/** 날짜 묶음 키 계산: 오늘 / 이번 주(오늘 제외 최근 7일) / 지난 저장 */
export function getDateGroupKey(iso: string, now: Date = new Date()): DateGroupKey {
  const date = new Date(iso);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((startOfToday.getTime() - startOfDate.getTime()) / 86_400_000);

  if (diffDays <= 0) return 'today';
  if (diffDays <= 7) return 'this_week';
  return 'older';
}

export const DATE_GROUP_LABEL: Record<DateGroupKey, string> = {
  today: '오늘',
  this_week: '이번 주',
  older: '지난 저장',
};

/**
 * 지원 쇼츠/릴스/틱톡 URL 파싱 (화면설계서 6.4)
 * - youtube.com/shorts/{id}
 * - instagram.com/reel/{id} | instagram.com/reels/{id}
 * - tiktok.com/@{user}/video/{id}
 */
export function parseSupportedVideoUrl(rawUrl: string): {
  platform: Platform;
  platform_video_id: string;
} | null {
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    const path = url.pathname;

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const m = path.match(/^\/shorts\/([A-Za-z0-9_-]+)/);
      if (m) return { platform: 'youtube', platform_video_id: m[1] };
    }

    if (host === 'instagram.com') {
      const m = path.match(/^\/reels?\/([A-Za-z0-9_-]+)/);
      if (m) return { platform: 'instagram', platform_video_id: m[1] };
    }

    if (host === 'tiktok.com' || host === 'm.tiktok.com') {
      const m = path.match(/^\/@[^/]+\/video\/(\d+)/);
      if (m) return { platform: 'tiktok', platform_video_id: m[1] };
    }

    return null;
  } catch {
    return null;
  }
}

/** 장면부터 보기 URL 생성 (유튜브는 watch?v={id}&t={sec}s, 인스타·틱톡은 null 반환해 fallback 유도) */
export function buildTimestampUrl(
  platform: Platform,
  platformVideoId: string,
  startSec: number,
): string | null {
  if (platform === 'youtube') {
    return `https://www.youtube.com/watch?v=${encodeURIComponent(platformVideoId)}&t=${Math.max(0, Math.floor(startSec))}s`;
  }
  return null;
}

/** 검색용 정규화: 띄어쓰기 무시 + 영문 소문자화 (화면설계서 6.4) */
export function normalizeForSearch(text: string): string {
  return text.replace(/\s+/g, '').toLowerCase();
}
