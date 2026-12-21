import { BrandLogo } from '@dama/shared';
import styles from './AppHeader.module.css';

export interface AppHeaderProps {
  totalCount: number;
  onOpenMobileMenu?: () => void;
}

/**
 * 대시보드 상단 헤더
 * - 데스크톱: 사이드바에 로고·계정이 있으므로 '저장한 영상 N개'만 깔끔하게 표시
 * - 모바일(<=1024px): 사이드바 열기 버튼 + 로고 표시
 */
export function AppHeader({ totalCount, onOpenMobileMenu }: AppHeaderProps) {
  return (
    <header className={styles.top}>
      <div className={styles.leftGroup}>
        {onOpenMobileMenu && (
          <button
            type="button"
            className={styles.mobileMenuBtn}
            aria-label="사이드바 열기"
            onClick={onOpenMobileMenu}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        )}
        <div className={styles.mobileBrand}>
          <BrandLogo size={22} />
          <b>담아</b>
        </div>
        <span className={styles.count}>저장한 영상 {totalCount}개</span>
      </div>
    </header>
  );
}
