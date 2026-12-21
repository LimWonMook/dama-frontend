import { useState } from 'react';
import {
  Button,
  ChevronLeftIcon,
  EditIcon,
  ExternalLinkIcon,
  formatSavedDate,
  HighlightText,
  LinkIcon,
  PLATFORM_LABEL,
  SparkleIcon,
  StatusBadge,
  Tag,
  Thumbnail,
  TrashIcon,
  VIDEO_STATUS_META,
  type SearchResultItem,
  type Video,
} from '@dama/shared';
import { FailedNotice } from '../states/FailedNotice';
import { ProcessingNotice } from '../states/ProcessingNotice';
import styles from './VideoDetailPanel.module.css';

export interface VideoDetailPanelProps {
  video: Video;
  query?: string;
  searchResult?: SearchResultItem;
  onBackMobile?: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpenSearchDetail?: () => void;
  onRetry?: () => void;
}

export function VideoDetailPanel({
  video,
  query = '',
  searchResult,
  onBackMobile,
  onEdit,
  onDelete,
  onOpenSearchDetail,
  onRetry,
}: VideoDetailPanelProps) {
  const [copied, setCopied] = useState(false);

  const trimmedQ = query.trim();
  const isSearchMode = trimmedQ.length > 0;
  const statusBadge = video.status !== 'done' ? VIDEO_STATUS_META[video.status] : null;
  const isProcessing = video.status === 'processing';
  const fullTranscript = video.transcript_lines.map((l) => l.text).join(' ');

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(video.url);
    } catch {
      // 클립보드 권한 없을 때도 UX 피드백 유지
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className={styles.panel} aria-label="영상 상세">
      {onBackMobile && (
        <button type="button" className={styles.mobileBack} onClick={onBackMobile}>
          <ChevronLeftIcon size={16} />
          목록으로
        </button>
      )}

      <header className={styles.dh}>
        <Thumbnail src={video.thumbnail_url} alt={video.title} size="lg" />

        <div className={styles.dhMain}>
          <h1 className={styles.dhTitle}>
            <span>{video.title}</span>
            {statusBadge && <StatusBadge tone={statusBadge.tone}>{statusBadge.label}</StatusBadge>}
            {!statusBadge && video.edited_at && <StatusBadge tone="gray">수정함</StatusBadge>}
          </h1>
          <p className={styles.dhMeta}>
            {video.channel_name} · {PLATFORM_LABEL[video.platform]} ·{' '}
            {formatSavedDate(video.saved_at, { includeTodayPrefix: true })} 저장
          </p>
          <div className={styles.dhActions}>
            <a
              className={styles.linkBtn}
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLinkIcon size={14} />
              원본 영상 열기
            </a>
            <Button variant="outline" size="sm" onClick={handleCopyLink}>
              <LinkIcon size={14} />
              {copied ? '복사했어요' : '링크 복사'}
            </Button>
          </div>
        </div>

        <div className={styles.dhMore}>
          <Button
            variant="outline"
            size="sm"
            disabled={isProcessing}
            title={isProcessing ? '정리가 끝나면 고칠 수 있어요' : undefined}
            onClick={onEdit}
          >
            <EditIcon size={14} />
            수정하기
          </Button>
          <Button variant="outline" size="sm" onClick={onDelete}>
            <TrashIcon size={14} />
            삭제
          </Button>
        </div>
      </header>

      {/* SCR-09 정리 중 / SCR-14 옮기지 못한 영상 */}
      {video.status === 'processing' ? (
        <ProcessingNotice />
      ) : video.status !== 'done' ? (
        <FailedNotice status={video.status} onRetry={onRetry} />
      ) : null}

      {/* 검색 모드가 아니거나 실패 영상일 때 태그·주요 정보 카드 표시 */}
      {!isSearchMode && !isProcessing && (video.tags.length > 0 || video.key_info.length > 0) && (
        <section className={styles.card} aria-labelledby="ai-info-h">
          <div className={styles.cardHead}>
            <h2 id="ai-info-h">{video.status === 'done' ? '태그·주요 정보' : '태그'}</h2>
            <span className={styles.aiBadge}>
              <SparkleIcon size={12} />
              {video.edited_at
                ? '수정함'
                : video.status === 'done'
                  ? 'AI가 채움'
                  : 'AI가 제목으로 채움'}
            </span>
          </div>
          {video.tags.length > 0 && (
            <div className={styles.tags}>
              {video.tags.map((t) => (
                <Tag key={t.id ?? t.name}>#{t.name}</Tag>
              ))}
            </div>
          )}
          {video.key_info.length > 0 && (
            <dl className={styles.kv}>
              {video.key_info.map((k) => (
                <div key={k.id ?? k.label} style={{ display: 'contents' }}>
                  <dt>{k.label}</dt>
                  <dd>{k.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {video.status !== 'done' && (
            <p style={{ fontSize: 12.5, color: 'var(--da-text-3)' }}>
              태그를 달아 두면 나중에 검색으로 찾을 수 있어요.
            </p>
          )}
        </section>
      )}

      {/* 받아쓴 내용 */}
      {video.status === 'done' && fullTranscript && (
        <section>
          <div className={styles.transHead}>
            <h2>
              받아쓴 내용
              {isSearchMode && searchResult && (
                <small>
                  &quot;{trimmedQ}&quot; {searchResult.match_count}곳 강조
                </small>
              )}
            </h2>
            {isSearchMode && onOpenSearchDetail && (
              <Button variant="outline" size="sm" onClick={onOpenSearchDetail}>
                장면별 위치 보기 →
              </Button>
            )}
          </div>
          <p className={styles.transText}>
            {isSearchMode ? (
              <HighlightText text={fullTranscript} query={trimmedQ} />
            ) : (
              fullTranscript
            )}
          </p>
        </section>
      )}
    </section>
  );
}
