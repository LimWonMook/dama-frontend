import { BrandLogo, Button, PuzzleIcon } from '@dama/shared';
import styles from './PinGuideView.module.css';

export interface PinGuideViewProps {
  embedded?: boolean;
  onGoShorts: () => void;
  onLater: () => void;
}

/**
 * SCR-02 툴바 고정 안내 (pin-guide.html / 첫 로그인 직후 1회)
 */
export function PinGuideView({ embedded = false, onGoShorts, onLater }: PinGuideViewProps) {
  return (
    <main className={`${styles.guide} ${embedded ? styles.embedded : ''}`}>
      <div className={styles.inner}>
        <h1 className={styles.title}>로그인 끝! 툴바에 고정해 두면 더 편해요</h1>
        <p className={styles.lead}>
          쇼츠를 보다가 바로 저장하고, 저장한 목록을 한 번에 열 수 있게 아이콘을 툴바에 꺼내 두세요.
        </p>

        <ol className={styles.steps}>
          <li className={styles.step}>
            <div className={styles.stepHead}>
              <span className={styles.stepNum}>1</span>
              <span>퍼즐 아이콘 누르기</span>
            </div>
            <div className={styles.pic} aria-hidden="true">
              <span className={styles.hi}>
                <PuzzleIcon size={20} />
              </span>
            </div>
            <p className={styles.stepDesc}>주소창 오른쪽 퍼즐 아이콘</p>
          </li>

          <li className={styles.step}>
            <div className={styles.stepHead}>
              <span className={styles.stepNum}>2</span>
              <span>핀 누르기</span>
            </div>
            <div className={`${styles.pic} ${styles.picMenu}`} aria-hidden="true">
              <span className={styles.menuPill}>
                <BrandLogo size={18} />
                <span>담아</span>
                <span className={`${styles.pinDot} ${styles.hi}`} />
              </span>
            </div>
            <p className={styles.stepDesc}>목록에서 담아 옆 핀</p>
          </li>

          <li className={styles.step}>
            <div className={styles.stepHead}>
              <span className={styles.stepNum}>3</span>
              <span>툴바에서 확인</span>
            </div>
            <div className={styles.pic} aria-hidden="true">
              <PuzzleIcon size={20} />
              <span className={styles.hi}>
                <BrandLogo size={20} />
              </span>
            </div>
            <p className={styles.stepDesc}>파란 아이콘이 보이면 끝</p>
          </li>
        </ol>

        <div className={styles.btns}>
          <Button variant="primary" onClick={onGoShorts}>
            쇼츠 보러 가기
          </Button>
          <Button variant="ghost" onClick={onLater}>
            나중에 할게요
          </Button>
        </div>
      </div>
    </main>
  );
}
