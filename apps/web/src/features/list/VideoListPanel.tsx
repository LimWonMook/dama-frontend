import { useRef, useState } from 'react';
import {
  ArrowUpIcon,
  DATE_GROUP_LABEL,
  formatSavedDate,
  getDateGroupKey,
  HighlightText,
  PLATFORM_LABEL,
  StatusBadge,
  Tag,
  Thumbnail,
  VIDEO_STATUS_META,
  type DateGroupKey,
  type SearchResultItem,
  type Video,
} from '@dama/shared';
import styles from './VideoListPanel.module.css';

export interface VideoListPanelProps {
  query: string;
  videos: Video[];
  searchResults: SearchResultItem[];
  selectedVideoId: string | null;
  hasMore: boolean;
  onSelectVideo: (videoId: string) => void;
  onOpenSearchDetail: (videoId: string) => void;
  onLoadMore: () => void;
}

const GROUP_ORDER: DateGroupKey[] = ['today', 'this_week', 'older'];

export function VideoListPanel({
  query,
  videos,
  searchResults,
  selectedVideoId,
  hasMore,
  onSelectVideo,
  onOpenSearchDetail,
  onLoadMore,
}: VideoListPanelProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const [showToTop, setShowToTop] = useState(false);

  const trimmedQ = query.trim();
  const isSearchMode = trimmedQ.length > 0;

  const handleScroll = () => {
    const el = panelRef.current;
    if (!el) return;
    setShowToTop(el.scrollTop > 220);
    if (!isSearchMode && hasMore && el.scrollHeight - el.scrollTop - el.clientHeight < 120) {
      onLoadMore();
    }
  };

  // 화살표 키 이동 (화면설계서 6.2 키보드)
  const flatIds = isSearchMode
    ? searchResults.map((r) => r.video.video_id)
    : videos.map((v) => v.video_id);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if (flatIds.length === 0) return;
    e.preventDefault();
    const curIdx = selectedVideoId ? flatIds.indexOf(selectedVideoId) : -1;
    const nextIdx =
      e.key === 'ArrowDown'
        ? Math.min(flatIds.length - 1, curIdx + 1)
        : Math.max(0, curIdx - 1);
    onSelectVideo(flatIds[nextIdx]);
  };

  if (isSearchMode) {
    return (
      <section
        ref={panelRef}
        className={styles.panel}
        aria-label="검색 결과 목록"
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
      >
        <p className={styles.resultCount} role="status">
          &quot;{trimmedQ}&quot;이 들어간 영상 {searchResults.length}개
        </p>
        <ul className={styles.rows}>
          {searchResults.map((item) => {
            const v = item.video;
            const isSelected = v.video_id === selectedVideoId;
            return (
              <li key={v.video_id}>
                <button
                  type="button"
                  className={styles.row}
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => onOpenSearchDetail(v.video_id)}
                >
                  <Thumbnail src={v.thumbnail_url} alt={v.title} size="sm" />
                  <span className={styles.rowBody}>
                    <span className={styles.rowTitle}>
                      <HighlightText text={v.title} query={trimmedQ} />
                    </span>
                    {item.matched_snippet ? (
                      <span className={styles.rowSnippet}>
                        <HighlightText text={item.matched_snippet} query={trimmedQ} />
                      </span>
                    ) : item.matched_tag ? (
                      <span className={styles.rowSnippet}>
                        <Tag>
                          #<HighlightText text={item.matched_tag} query={trimmedQ} />
                        </Tag>
                        <span>태그 일치</span>
                      </span>
                    ) : null}
                    <span className={styles.rowMeta}>
                      {v.channel_name} · {PLATFORM_LABEL[v.platform]} ·{' '}
                      {formatSavedDate(v.saved_at)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  // 날짜 묶음 (오늘 / 이번 주 / 지난 저장)
  const grouped: Record<DateGroupKey, Video[]> = {
    today: [],
    this_week: [],
    older: [],
  };
  for (const v of videos) {
    grouped[getDateGroupKey(v.saved_at)].push(v);
  }

  return (
    <section
      ref={panelRef}
      className={styles.panel}
      aria-label="저장한 영상 목록"
      onScroll={handleScroll}
      onKeyDown={handleKeyDown}
    >
      {GROUP_ORDER.map((groupKey) => {
        const list = grouped[groupKey];
        if (list.length === 0) return null;
        return (
          <div key={groupKey}>
            <h2 className={styles.groupHeader}>{DATE_GROUP_LABEL[groupKey]}</h2>
            <ul className={styles.rows}>
              {list.map((v) => {
                const badge = v.status !== 'done' ? VIDEO_STATUS_META[v.status] : null;
                return (
                  <li key={v.video_id}>
                    <button
                      type="button"
                      className={styles.row}
                      aria-current={v.video_id === selectedVideoId ? 'true' : undefined}
                      onClick={() => onSelectVideo(v.video_id)}
                    >
                      <Thumbnail src={v.thumbnail_url} alt={v.title} size="sm" />
                      <span className={styles.rowBody}>
                        <span className={styles.rowTitle}>{v.title}</span>
                        {badge && (
                          <span>
                            <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
                          </span>
                        )}
                        <span className={styles.rowMeta}>
                          {v.channel_name} · {PLATFORM_LABEL[v.platform]} ·{' '}
                          {formatSavedDate(v.saved_at)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      {showToTop && (
        <button
          type="button"
          className={styles.toTop}
          onClick={() => panelRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUpIcon size={14} />맨 위로
        </button>
      )}
    </section>
  );
}
