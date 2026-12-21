import { Button, RefreshIcon, SpeechOffIcon, type VideoStatus } from '@dama/shared';
import styles from './FailedNotice.module.css';

export interface FailedNoticeProps {
  status: Extract<VideoStatus, 'no_speech' | 'unavailable' | 'retry_needed'>;
  onRetry?: () => void;
}

/**
 * SCR-14 옮기지 못한 영상 (3종 이유별 안내)
 * - 오류/실패 표현 없이 이유 한 줄 + 지금 할 수 있는 일 하나만 제시 (화면설계서 6.2)
 */
export function FailedNotice({ status, onRetry }: FailedNoticeProps) {
  if (status === 'no_speech') {
    return (
      <div className={styles.notice} role="status">
        <span className={styles.icon}>
          <SpeechOffIcon size={20} />
        </span>
        <b>이 영상에는 받아쓸 말이 없어요</b>
        <p>음악이나 화면으로만 전하는 영상이에요. 영상은 목록에 그대로 저장해 뒀어요.</p>
      </div>
    );
  }

  if (status === 'unavailable') {
    return (
      <div className={styles.notice} role="status">
        <b>지금은 영상을 볼 수 없어요</b>
        <p>비공개로 바뀌었거나 지워진 영상이에요. 다시 공개되면 옮길 수 있어요.</p>
        {onRetry && (
          <Button variant="primary" size="sm" className={styles.action} onClick={onRetry}>
            다시 확인하기
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className={styles.notice} role="status">
      <b>잠깐 문제가 생겨서 옮기지 못했어요</b>
      <p>다시 시도하면 대부분 바로 돼요.</p>
      {onRetry && (
        <Button variant="primary" size="sm" className={styles.action} onClick={onRetry}>
          <RefreshIcon size={14} />
          다시 시도하기
        </Button>
      )}
    </div>
  );
}
