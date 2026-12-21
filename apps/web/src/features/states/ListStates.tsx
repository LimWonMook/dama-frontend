import { Button } from '@dama/shared';
import styles from './ListStates.module.css';

/**
 * SCR-06 상황 A: 목록 불러오는 중 스켈레톤 (빙글 도는 스피너 금지, 회색 3줄)
 */
export function ListSkeleton() {
  return (
    <section className={styles.panel} aria-label="목록 불러오는 중" aria-busy="true">
      {[0, 1, 2].map((idx) => (
        <div key={idx} className={styles.row}>
          <span className={styles.thumb} />
          <div className={styles.lines}>
            <span className={styles.bar} style={{ width: '78%' }} />
            <span className={styles.bar} style={{ width: '48%' }} />
          </div>
        </div>
      ))}
    </section>
  );
}

/**
 * SCR-06 상세 스켈레톤
 */
export function DetailSkeleton() {
  return (
    <section className={styles.panel} aria-hidden="true" style={{ padding: 28 }}>
      <div className={styles.row}>
        <span className={styles.thumb} style={{ width: 72, height: 96 }} />
        <div className={styles.lines}>
          <span className={styles.barLg} style={{ width: '64%' }} />
          <span className={styles.bar} style={{ width: '40%' }} />
        </div>
      </div>
      <span className={styles.bar} style={{ width: '100%', height: 90, borderRadius: 12 }} />
      <span className={styles.bar} style={{ width: '92%' }} />
      <span className={styles.bar} style={{ width: '84%' }} />
      <span className={styles.bar} style={{ width: '70%' }} />
    </section>
  );
}

/**
 * SCR-06 상황 B: 목록을 불러오지 못했을 때
 */
export function ListErrorView({
  message = '목록을 불러오지 못했어요',
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <section className={styles.errorPanel} role="alert">
      <h2>{message}</h2>
      <p>연결이 불안정해요. 잠시 뒤 다시 시도해 주세요</p>
      <Button variant="outline" onClick={onRetry}>
        다시 불러오기
      </Button>
    </section>
  );
}
