import { Button, PLATFORM_LABEL, SearchIcon, type PlatformFilter } from '@dama/shared';
import styles from './NoResultsView.module.css';

export interface NoResultsViewProps {
  query: string;
  platform: PlatformFilter;
  onSearchAllPlatforms: () => void;
}

/**
 * SCR-13 검색 결과 없음 (filtered / all 상태 분기)
 */
export function NoResultsView({
  query,
  platform,
  onSearchAllPlatforms,
}: NoResultsViewProps) {
  const isFiltered = platform !== 'all';

  return (
    <section className={styles.panel} role="status" aria-label="검색 결과 없음">
      <span className={styles.icon}>
        <SearchIcon size={32} />
      </span>
      <h2 className={styles.title}>&quot;{query}&quot;로 찾은 영상이 없어요</h2>
      <p className={styles.desc}>다른 단어로 찾아보세요. 제목, 받아쓴 내용, 태그에서 찾아요.</p>

      {isFiltered && (
        <>
          <Button variant="outline" onClick={onSearchAllPlatforms}>
            전체에서 다시 찾기
          </Button>
          <span className={styles.note}>&apos;{PLATFORM_LABEL[platform]}&apos;만 보고 있어요</span>
        </>
      )}
    </section>
  );
}
