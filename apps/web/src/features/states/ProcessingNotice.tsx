import styles from './ProcessingNotice.module.css';

/**
 * SCR-09 정리 중 상태 안내 카드
 * - 끝나면 새로고침 없이 이 자리에 채워지고, 따로 알림은 띄우지 않아요 (NOT-02)
 */
export function ProcessingNotice() {
  return (
    <div className={styles.proc} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <b>받아쓴 내용을 정리하고 있어요</b>
      <p>끝나면 이 자리에 바로 채워져요.</p>
    </div>
  );
}
