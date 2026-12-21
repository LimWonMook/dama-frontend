import {
  BookmarkIcon,
  BrandLogo,
  Button,
  CheckIcon,
  formatSeconds,
  RefreshIcon,
} from '@dama/shared';
import styles from './PopupView.module.css';

export type PopupState = 'ok' | 'saved' | 'unsupported' | 'failed';

export interface PopupViewProps {
  state: PopupState;
  videoTitle?: string;
  currentSec?: number;
  isSaving?: boolean;
  onSave: () => void;
  onOpenList: () => void;
}

/**
 * SCR-05 툴바 팝업 (popup.html)
 * - 쇼츠 페이지(ok), 저장 완료(saved), 미지원 페이지(unsupported), 저장 실패(failed) 상태 지원
 */
export function PopupView({
  state,
  videoTitle = '회의록 3분 만에 끝내는 AI 요약 툴 3가지',
  currentSec,
  isSaving = false,
  onSave,
  onOpenList,
}: PopupViewProps) {
  return (
    <main className={styles.popup} data-state={state}>
      <header className={styles.head}>
        <div className={styles.brand}>
          <BrandLogo size={22} />
          <span>담아</span>
        </div>
        {state !== 'unsupported' && typeof currentSec === 'number' && currentSec > 0 && (
          <span className={styles.segmentBadge} title="현재 시청 구간과 함께 저장돼요">
            {formatSeconds(currentSec)} 구간
          </span>
        )}
      </header>

      {state === 'unsupported' ? (
        <div className={styles.nowBox}>
          <span className={styles.muted}>유튜브·인스타·틱톡 쇼츠 화면에서 저장할 수 있어요.</span>
        </div>
      ) : (
        <div className={styles.nowBox}>
          <span className={styles.label}>지금 보는 영상</span>
          <span className={styles.title} title={videoTitle}>
            {videoTitle}
          </span>
        </div>
      )}

      {state === 'ok' && (
        <Button variant="primary" block disabled={isSaving} onClick={onSave}>
          <BookmarkIcon size={16} />이 쇼츠 저장
        </Button>
      )}

      {state === 'saved' && (
        <Button
          variant="primary"
          block
          className={styles.savedBtn}
          aria-pressed="true"
          onClick={() => {
            /* 이미 저장된 영상: 중복 저장하지 않음 (SAV-07) */
          }}
        >
          <CheckIcon size={16} />
          저장했어요
        </Button>
      )}

      {state === 'failed' && (
        <Button
          variant="outline"
          block
          className={styles.failedBtn}
          disabled={isSaving}
          onClick={onSave}
        >
          <RefreshIcon size={15} />
          다시 저장하기
        </Button>
      )}

      {state === 'unsupported' && (
        <Button variant="primary" block disabled>
          <BookmarkIcon size={16} />이 쇼츠 저장
        </Button>
      )}

      <Button variant="secondary" block onClick={onOpenList}>
        전체 목록 보기
      </Button>
    </main>
  );
}
