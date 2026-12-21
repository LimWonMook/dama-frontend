import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildTimestampUrl,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronUpIcon,
  ExternalLinkIcon,
  formatSavedDate,
  formatSeconds,
  HighlightText,
  normalizeForSearch,
  PLATFORM_LABEL,
  PlayIcon,
  Thumbnail,
  type Video,
} from '@dama/shared';
import styles from './SearchDetailView.module.css';

export interface SearchDetailViewProps {
  video: Video;
  query: string;
  resultCount: number;
  onBack: () => void;
}

/**
 * SCR-08 검색 결과 상세
 * - 첫 일치 문장으로 자동 스크롤, 이전/다음 일치 이동(1/N), 우측 위치 미니맵, 장면부터 보기(유튜브/인스타·틱톡 분기)
 */
export function SearchDetailView({
  video,
  query,
  resultCount,
  onBack,
}: SearchDetailViewProps) {
  const trimmedQ = query.trim();
  const normQ = normalizeForSearch(trimmedQ);

  const matchedIndices = useMemo(() => {
    if (!normQ) return [];
    const indices: number[] = [];
    video.transcript_lines.forEach((line, idx) => {
      if (normalizeForSearch(line.text).includes(normQ)) {
        indices.push(idx);
      }
    });
    return indices;
  }, [video.transcript_lines, normQ]);

  const [matchCursor, setMatchCursor] = useState(0);
  const lineRefs = useRef<Array<HTMLParagraphElement | null>>([]);

  useEffect(() => {
    setMatchCursor(0);
  }, [video.video_id, trimmedQ]);

  const activeLineIdx = matchedIndices[matchCursor] ?? 0;
  const activeLine = video.transcript_lines[activeLineIdx];

  useEffect(() => {
    const el = lineRefs.current[activeLineIdx];
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeLineIdx]);

  const activeSec = activeLine?.start_sec ?? 0;
  const timestampUrl = buildTimestampUrl(video.platform, video.platform_video_id, activeSec);

  const handlePrev = () => {
    if (matchedIndices.length <= 1) return;
    setMatchCursor((prev) => (prev - 1 + matchedIndices.length) % matchedIndices.length);
  };

  const handleNext = () => {
    if (matchedIndices.length <= 1) return;
    setMatchCursor((prev) => (prev + 1) % matchedIndices.length);
  };

  return (
    <div className={styles.sd}>
      <div className={styles.top}>
        <button type="button" className={styles.backBtn} onClick={onBack}>
          <ChevronLeftIcon size={16} />
          &quot;{trimmedQ}&quot; 검색 결과 {resultCount}개로 돌아가기
        </button>

        {matchedIndices.length > 0 && (
          <div className={styles.matchNav} role="group" aria-label="일치 이동">
            <b>&quot;{trimmedQ}&quot; 일치</b>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="이전 일치"
              disabled={matchedIndices.length <= 1}
              onClick={handlePrev}
            >
              <ChevronUpIcon size={16} />
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="다음 일치"
              disabled={matchedIndices.length <= 1}
              onClick={handleNext}
            >
              <ChevronDownIcon size={16} />
            </button>
            <span aria-live="polite">
              {matchCursor + 1} / {matchedIndices.length}
            </span>
          </div>
        )}
      </div>

      <header className={styles.dh}>
        <Thumbnail src={video.thumbnail_url} alt={video.title} size="lg" />
        <div className={styles.dhMain}>
          <h1 className={styles.dhTitle}>{video.title}</h1>
          <p className={styles.dhMeta}>
            {video.channel_name} · {PLATFORM_LABEL[video.platform]} ·{' '}
            {formatSavedDate(video.saved_at, { includeTodayPrefix: true })} 저장
          </p>
          <div className={styles.dhActions}>
            <a
              className={`${styles.linkBtn} ${timestampUrl ? styles.linkOutline : styles.linkPrimary}`}
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLinkIcon size={14} />
              원본 영상 열기
            </a>

            {timestampUrl ? (
              <a
                className={`${styles.linkBtn} ${styles.linkPrimary}`}
                href={timestampUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <PlayIcon size={14} />
                {formatSeconds(activeSec)} 장면부터 보기
              </a>
            ) : (
              <span className={styles.sceneFallback}>{formatSeconds(activeSec)} 장면</span>
            )}
          </div>
        </div>
      </header>

      <section className={styles.linesWrap} aria-label="문장별 받아쓴 내용">
        {video.transcript_lines.map((line, idx) => {
          const isCurrent = idx === activeLineIdx && matchedIndices.length > 0;
          const matchPos = matchedIndices.indexOf(idx);
          return (
            <p
              key={line.seq}
              ref={(el) => {
                lineRefs.current[idx] = el;
              }}
              className={styles.line}
              aria-current={isCurrent ? 'true' : undefined}
              onClick={() => {
                if (matchPos !== -1) setMatchCursor(matchPos);
              }}
            >
              <time className={styles.time}>{formatSeconds(line.start_sec)}</time>
              <span>
                <HighlightText text={line.text} query={trimmedQ} active={isCurrent} />
              </span>
            </p>
          );
        })}

        {matchedIndices.length > 0 && video.transcript_lines.length > 0 && (
          <div className={styles.minimap} aria-hidden="true">
            {matchedIndices.map((lineIdx, mIdx) => {
              const ratio =
                video.transcript_lines.length === 1
                  ? 50
                  : Math.round((lineIdx / (video.transcript_lines.length - 1)) * 84 + 8);
              return (
                <button
                  key={lineIdx}
                  type="button"
                  tabIndex={-1}
                  className={`${styles.minimapDot} ${
                    mIdx === matchCursor ? styles.minimapDotActive : ''
                  }`}
                  style={{ top: `${ratio}%` }}
                  onClick={() => setMatchCursor(mIdx)}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
