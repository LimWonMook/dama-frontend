import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeftIcon,
  CloseIcon,
  LinkIcon,
  SearchIcon,
  type PlatformFilter,
  type RecentSearch,
} from '@dama/shared';
import styles from './SearchBar.module.css';

export interface SearchBarProps {
  query: string;
  searchTerms: string[];
  resultCount: number;
  platform: PlatformFilter;
  platformCounts: Record<string, number>;
  recentSearches: RecentSearch[];
  disabled?: boolean;
  onQueryChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onAddSearchTerm: (term: string) => void;
  onRemoveSearchTerm: (term: string) => void;
  onClearAll: () => void;
  onPlatformChange: (p: PlatformFilter) => void;
  onRemoveRecent: (keyword: string) => void;
  onClearAllRecent: () => void;
}

interface ExtraPlatformSample {
  id: string;
  label: string;
  sampleCount: number;
}

/** 가로 스크롤(< >) 테스트용 확장 플랫폼 샘플 */
const EXTRA_SAMPLE_PLATFORMS: ExtraPlatformSample[] = [
  { id: 'naver-clip', label: '네이버 클립', sampleCount: 0 },
  { id: 'fb-reels', label: '페이스북 릴스', sampleCount: 0 },
  { id: 'x', label: 'X', sampleCount: 0 },
  { id: 'threads', label: '스레드', sampleCount: 0 },
  { id: 'kakaotv', label: '카카오TV', sampleCount: 0 },
  { id: 'pinterest', label: '핀터레스트', sampleCount: 0 },
  { id: 'twitch', label: '트위치', sampleCount: 0 },
  { id: 'vimeo', label: '비메오', sampleCount: 0 },
  { id: 'bilibili', label: '빌리빌리', sampleCount: 0 },
];

function PlatformChipIcon({ type }: { type: PlatformFilter }) {
  if (type === 'all') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (type === 'youtube') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M10 9l5 3-5 3V9z" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (type === 'instagram') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (type === 'tiktok') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 4v10.5a3.5 3.5 0 1 1-2.5-3.35" />
        <path d="M14 4c.8 2.4 2.6 4 5 4.2" />
      </svg>
    );
  }
  return <LinkIcon size={13} />;
}

export function SearchBar({
  query,
  searchTerms,
  resultCount,
  platform,
  platformCounts,
  recentSearches,
  disabled = false,
  onQueryChange,
  onSearchSubmit,
  onAddSearchTerm,
  onRemoveSearchTerm,
  onClearAll,
  onPlatformChange,
  onRemoveRecent,
  onClearAllRecent,
}: SearchBarProps) {
  const timerRef = useRef<number | null>(null);
  const inputWrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [focused, setFocused] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const isTyping = query.trim().length > 0;
  const hasTerms = searchTerms.length > 0;
  const showRecentDropdown = focused && !isTyping && !disabled && recentSearches.length > 0;

  // 입력 멈춘 후 0.3초 뒤 자동 검색
  useEffect(() => {
    if (disabled) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      onSearchSubmit(query);
    }, 300);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // 바깥 클릭 시 최근 검색어 드롭다운 닫기
  useEffect(() => {
    const onDocMouseDown = (e: MouseEvent) => {
      if (inputWrapRef.current && !inputWrapRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, []);

  // 플랫폼 칩 가로 스크롤 화살표 상태 계산
  const updateScrollArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollArrows();
    window.addEventListener('resize', updateScrollArrows);
    return () => window.removeEventListener('resize', updateScrollArrows);
  }, [updateScrollArrows, platformCounts]);

  const scrollTrackBy = (delta: number) => {
    trackRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const mainPlatforms: Array<{ key: PlatformFilter; label: string }> = [
    { key: 'youtube', label: '유튜브' },
    { key: 'instagram', label: '인스타' },
    { key: 'tiktok', label: '틱톡' },
    { key: 'other', label: '기타' },
  ];

  const allCount = platformCounts.all ?? 0;

  return (
    <div className={styles.searchbar}>
      <div className={styles.inputWrap} ref={inputWrapRef}>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (timerRef.current) window.clearTimeout(timerRef.current);
            if (query.trim()) {
              onAddSearchTerm(query.trim());
              setFocused(false);
            }
          }}
        >
          <label
            className={`${styles.searchBox} ${isTyping || hasTerms ? styles.active : ''} ${
              disabled ? styles.disabledBox : ''
            }`}
          >
            <SearchIcon size={18} />
            <span className="da-sr">저장한 영상 검색</span>
            <input
              type="search"
              className={styles.input}
              placeholder={
                hasTerms
                  ? '결과 안에서 더 찾기'
                  : '기억나는 단어로 찾아보세요 (예: 보고서 요약 툴)'
              }
              value={query}
              disabled={disabled}
              autoComplete="off"
              onFocus={() => setFocused(true)}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  if (query) {
                    e.preventDefault();
                    onQueryChange('');
                  } else {
                    setFocused(false);
                  }
                }
              }}
            />
            {isTyping && !disabled && (
              <button
                type="button"
                className={styles.clearBtn}
                aria-label="입력 지우기"
                onClick={() => onQueryChange('')}
              >
                <CloseIcon size={16} />
              </button>
            )}
          </label>
        </form>

        {/* 상황 D: 최근 검색어 드롭다운 */}
        {showRecentDropdown && (
          <div className={styles.recentDropdown} role="region" aria-label="최근 검색어">
            <div className={styles.recentHead}>
              <span className={styles.recentHeadTitle}>최근 검색어</span>
              <button
                type="button"
                className={styles.recentClearAll}
                onClick={onClearAllRecent}
              >
                전체 삭제
              </button>
            </div>
            <ul className={styles.recentList}>
              {recentSearches.map((item) => (
                <li key={item.keyword} className={styles.recentItem}>
                  <button
                    type="button"
                    className={styles.recentSelectBtn}
                    onClick={() => {
                      onAddSearchTerm(item.keyword);
                      setFocused(false);
                    }}
                  >
                    <svg
                      className={styles.recentClock}
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="8.5" />
                      <path d="M12 7.5V12l3 2" />
                    </svg>
                    <span>{item.keyword}</span>
                  </button>
                  <button
                    type="button"
                    className={styles.recentRemoveBtn}
                    aria-label={`${item.keyword} 최근 검색어 삭제`}
                    onClick={() => onRemoveRecent(item.keyword)}
                  >
                    <CloseIcon size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 상황 E: 다중 검색어 쌓기 칩 행 */}
      {hasTerms && (
        <div className={styles.termsRow} role="status">
          <span className={styles.termsLabel}>검색어</span>
          {searchTerms.map((term) => (
            <span key={term} className={styles.termChip}>
              {term}
              <button
                type="button"
                className={styles.termChipRemove}
                aria-label={`${term} 검색어 제거`}
                onClick={() => onRemoveSearchTerm(term)}
              >
                <CloseIcon size={11} strokeWidth={2.5} />
              </button>
            </span>
          ))}
          <span className={styles.termsCount}>
            {searchTerms.length > 1
              ? `모든 단어가 들어간 영상 ${resultCount}개`
              : `"${searchTerms[0]}"이 들어간 영상 ${resultCount}개`}
          </span>
          <button type="button" className={styles.termsClearAll} onClick={onClearAll}>
            모두 지우기
          </button>
        </div>
      )}

      {/* 플랫폼 칩 바: 전체 고정 + 가로 스크롤 + 좌우 화살표 */}
      <div className={styles.platformBar} role="group" aria-label="플랫폼">
        <button
          type="button"
          className={`${styles.platformChip} ${
            platform === 'all' ? styles.platformChipActive : ''
          }`}
          disabled={disabled}
          aria-pressed={platform === 'all'}
          onClick={() => onPlatformChange('all')}
        >
          <PlatformChipIcon type="all" />
          <span>전체</span>
          <span className={styles.chipCount}>{allCount}</span>
        </button>

        <div className={styles.scrollAreaWrap}>
          {canScrollLeft && (
            <button
              type="button"
              className={`${styles.scrollArrow} ${styles.scrollLeft}`}
              aria-label="이전 플랫폼 보기"
              onClick={() => scrollTrackBy(-220)}
            >
              <ChevronLeftIcon size={15} />
            </button>
          )}

          <div
            ref={trackRef}
            className={styles.scrollTrack}
            onScroll={updateScrollArrows}
          >
            {mainPlatforms.map((item) => {
              const count = platformCounts[item.key] ?? 0;
              const isSelected = platform === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`${styles.platformChip} ${
                    isSelected ? styles.platformChipActive : ''
                  }`}
                  disabled={disabled || (count === 0 && !isSelected)}
                  aria-pressed={isSelected}
                  onClick={() => onPlatformChange(item.key)}
                >
                  <PlatformChipIcon type={item.key} />
                  <span>{item.label}</span>
                  <span className={styles.chipCount}>{count}</span>
                </button>
              );
            })}

            {EXTRA_SAMPLE_PLATFORMS.map((extra) => (
              <button
                key={extra.id}
                type="button"
                className={styles.platformChip}
                disabled
                title="확장 플랫폼 (지원 예정)"
              >
                <LinkIcon size={13} />
                <span>{extra.label}</span>
                <span className={styles.chipCount}>{extra.sampleCount}</span>
              </button>
            ))}
          </div>

          {canScrollRight && (
            <button
              type="button"
              className={`${styles.scrollArrow} ${styles.scrollRight}`}
              aria-label="다음 플랫폼 보기"
              onClick={() => scrollTrackBy(220)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
