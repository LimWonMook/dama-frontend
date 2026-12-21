import { BookmarkIcon } from '@dama/shared';
import styles from './EmptyListView.module.css';

/**
 * SCR-12 빈 목록 (저장한 영상 0개)
 */
export function EmptyListView() {
  return (
    <section className={styles.panel} aria-label="빈 목록 안내">
      <div className={styles.howto} aria-hidden="true">
        <span className={styles.howtoBtn}>
          <BookmarkIcon size={13} />이 쇼츠 저장
        </span>
        <span className={styles.howtoTip}>여기를 누르면 저장돼요</span>
      </div>

      <h2 className={styles.title}>아직 저장한 쇼츠가 없어요</h2>
      <p className={styles.desc}>
        유튜브·인스타·틱톡에서 쇼츠를 보다가 오른쪽 아래 저장 버튼을 눌러 보세요. 받아쓴 내용이
        여기에 쌓이고, 단어 하나로 다시 찾을 수 있어요.
      </p>
      <a
        className={styles.cta}
        href="https://www.youtube.com/shorts"
        target="_blank"
        rel="noopener noreferrer"
      >
        유튜브 쇼츠 열기
      </a>
    </section>
  );
}
