import {
  BookmarkIcon,
  BrandLogo,
  GoogleIcon,
  HighlightText,
  SearchIcon,
} from '@dama/shared';
import type { LoginReason } from '../../stores/useDamaStore';
import styles from './LoginView.module.css';

export interface LoginViewProps {
  reason: LoginReason;
  error: string | null;
  isLoading: boolean;
  onLogin: () => void;
}

/**
 * SCR-01 시작(로그인)
 * - 기본, 미로그인 진입(need-login), 세션 만료(expired), 로그인 실패(error) 상태 지원
 */
export function LoginView({ reason, error, isLoading, onLogin }: LoginViewProps) {
  const bannerMessage =
    reason === 'need-login'
      ? '저장하려면 먼저 로그인해 주세요'
      : reason === 'expired'
        ? '로그인이 풀렸어요. 다시 로그인해 주세요'
        : null;

  return (
    <main className={styles.welcome}>
      <div className={styles.inner}>
        <div className={styles.main}>
          {bannerMessage && (
            <p className={styles.banner} role="status">
              <BookmarkIcon size={16} />
              {bannerMessage}
            </p>
          )}

          <div className={styles.brandRow}>
            <BrandLogo size={28} />
            <span>담아</span>
          </div>

          <div>
            <h1 className={styles.heading}>
              쇼츠로 본 정보,
              <br />
              글로 남겨 두고 다시 찾아요
            </h1>
            <p className={styles.lead}>
              유튜브·인스타·틱톡 쇼츠를 저장하면 말한 내용을 받아써 두고, 기억나는 단어 하나로 다시
              찾을 수 있어요.
            </p>
          </div>

          <button
            type="button"
            className={styles.googleBtn}
            disabled={isLoading}
            onClick={onLogin}
          >
            <GoogleIcon size={18} />
            <span>{isLoading ? '로그인하는 중…' : 'Google로 시작하기'}</span>
          </button>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <p className={styles.fine}>
            이메일과 이름만 받아요. 시작하면 <a href="#terms">이용약관</a>과{' '}
            <a href="#privacy">개인정보 처리방침</a>에 동의하는 것으로 봐요.
          </p>
        </div>

        <aside className={styles.howto} aria-labelledby="howto-h">
          <h2 id="howto-h" className={styles.howtoTitle}>
            이렇게 써요
          </h2>
          <ol className={styles.howtoList}>
            <li className={styles.howtoItem}>
              <span className={styles.stepNum}>1</span>
              <div>
                <b className={styles.stepTitle}>쇼츠 화면에서 저장 버튼 누르기</b>
                <span className={styles.miniSave} aria-hidden="true">
                  <BookmarkIcon size={12} />이 쇼츠 저장
                </span>
              </div>
            </li>
            <li className={styles.howtoItem}>
              <span className={styles.stepNum}>2</span>
              <div>
                <b className={styles.stepTitle}>말한 내용을 글로 받아써 둬요</b>
                <span className={styles.miniLines} aria-hidden="true">
                  <i />
                  <i />
                  <i style={{ width: '60%' }} />
                </span>
              </div>
            </li>
            <li className={styles.howtoItem}>
              <span className={styles.stepNum}>3</span>
              <div>
                <b className={styles.stepTitle}>기억나는 단어로 다시 찾기</b>
                <span className={styles.miniQuery} aria-hidden="true">
                  <SearchIcon size={12} />
                  요약
                </span>
                <span className={styles.miniHit}>
                  <HighlightText text="…할 일만 뽑아서 요약해 줘요" query="요약" />
                </span>
              </div>
            </li>
          </ol>
          <p className={styles.howtoLim}>
            유튜브 쇼츠·인스타 릴스·틱톡 영상에서만 저장할 수 있어요.
          </p>
        </aside>
      </div>
    </main>
  );
}
