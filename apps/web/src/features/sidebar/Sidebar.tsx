import { useEffect, useRef, useState } from 'react';
import {
  BrandLogo,
  ChevronDownIcon,
  CloseIcon,
  ConfirmDialog,
  EditIcon,
  PlusIcon,
  SparkleIcon,
  TrashIcon,
  type Platform,
  type PlatformFilter,
  type User,
  type Video,
} from '@dama/shared';
import iconAll from '../../assets/icons/all.svg';
import iconInstagram from '../../assets/icons/instagram.svg';
import iconOther from '../../assets/icons/other.svg';
import iconTiktok from '../../assets/icons/tiktok.svg';
import iconYoutube from '../../assets/icons/youtube.svg';
import type { LibraryFolder } from '../../stores/useDamaStore';
import { SidebarItemModal, type SidebarModalMode } from './SidebarItemModal';
import styles from './Sidebar.module.css';

export interface SidebarProps {
  user: User;
  videos: Video[];
  platform: PlatformFilter;
  query: string;
  folders: LibraryFolder[];
  selectedFolderId: string | null;
  sidebarTags: string[];
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onSelectDashboard: () => void;
  onSelectPlatform: (p: PlatformFilter) => void;
  onSelectFolder: (folder: LibraryFolder) => void;
  onAddFolder: (platform: Platform, name: string) => void;
  onUpdateFolder: (id: string, name: string) => void;
  onDeleteFolder: (id: string) => void;
  onSelectStatusVideo: (status: 'processing' | 'failed') => void;
  onSelectTagSearch: (tag: string) => void;
  onAddSidebarTag: (tag: string) => void;
  onUpdateSidebarTag: (oldTag: string, nextTag: string) => void;
  onDeleteSidebarTag: (tag: string) => void;
  onOpenNotice: (title: string, desc: string) => void;
  onLogout: () => void;
}

const PLATFORM_ITEMS: Array<{
  key: PlatformFilter;
  label: string;
  icon: string;
  canHaveSubfolders: boolean;
}> = [
  { key: 'all', label: '전체 영상', icon: iconAll, canHaveSubfolders: false },
  { key: 'youtube', label: '유튜브 쇼츠', icon: iconYoutube, canHaveSubfolders: true },
  { key: 'instagram', label: '인스타 릴스', icon: iconInstagram, canHaveSubfolders: true },
  { key: 'tiktok', label: '틱톡', icon: iconTiktok, canHaveSubfolders: true },
  { key: 'other', label: '기타', icon: iconOther, canHaveSubfolders: true },
];

const UPCOMING_ITEMS = [
  {
    title: "3차 웹앱 '정보 다듬기'",
    desc: '저장한 쇼츠의 핵심 내용을 노트처럼 한 번에 정리·요약해요.',
  },
  {
    title: '임베딩 벡터 검색 고도화',
    desc: 'AI 임베딩 모델로 의미 기반 영상 추천 정확도를 높일 예정이에요.',
  },
  {
    title: '팀 공유 워크스페이스',
    desc: '팀원들과 저장한 레퍼런스 쇼츠를 함께 모아볼 수 있어요.',
  },
  {
    title: '모바일 앱 & 타 브라우저 지원',
    desc: 'iOS/Android 공유 시트와 Edge·Whale 확장을 지원할 예정이에요.',
  },
];

export function Sidebar({
  user,
  videos,
  platform,
  query,
  folders,
  selectedFolderId,
  sidebarTags,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onSelectDashboard,
  onSelectPlatform,
  onSelectFolder,
  onAddFolder,
  onUpdateFolder,
  onDeleteFolder,
  onSelectStatusVideo,
  onSelectTagSearch,
  onAddSidebarTag,
  onUpdateSidebarTag,
  onDeleteSidebarTag,
  onOpenNotice,
  onLogout,
}: SidebarProps) {
  const [wsOpen, setWsOpen] = useState(false);
  const [upcomingOpen, setUpcomingOpen] = useState(false);
  const [modalMode, setModalMode] = useState<SidebarModalMode | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<
    { kind: 'folder'; id: string; label: string } | { kind: 'tag'; tag: string } | null
  >(null);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    library: true,
    status: false,
    tags: true,
  });

  const [openPlatforms, setOpenPlatforms] = useState<Record<Platform, boolean>>({
    youtube: true,
    instagram: true,
    tiktok: true,
    other: true,
  });

  const togglePlatformFolders = (p: Platform) => {
    setOpenPlatforms((prev) => ({ ...prev, [p]: !prev[p] }));
  };

  const upcomingRef = useRef<HTMLDivElement | null>(null);
  const wsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (upcomingRef.current && !upcomingRef.current.contains(e.target as Node)) {
        setUpcomingOpen(false);
      }
      if (wsRef.current && !wsRef.current.contains(e.target as Node)) {
        setWsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUpcomingOpen(false);
        setWsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const toggleGroup = (key: string) => {
    if (collapsed) {
      onToggleCollapse();
      setOpenGroups((prev) => ({ ...prev, [key]: true }));
      return;
    }
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const processingCount = videos.filter((v) => v.status === 'processing').length;
  const failedCount = videos.filter(
    (v) => v.status === 'no_speech' || v.status === 'unavailable' || v.status === 'retry_needed',
  ).length;

  const isDashboardActive = platform === 'all' && !query.trim() && !selectedFolderId;

  return (
    <>
      {mobileOpen && <div className={styles.backdrop} onClick={onCloseMobile} aria-hidden="true" />}

      <aside
        className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''} ${
          mobileOpen ? styles.mobileOpen : ''
        }`}
        aria-label="사이드바 내비게이션"
      >
        {/* 상단: 로고 + 워크스페이스/프로필 전환 */}
        <div className={styles.top}>
          <div className={styles.brandRow}>
            <button
              type="button"
              className={styles.brandBtn}
              onClick={() => {
                onSelectDashboard();
                onCloseMobile();
              }}
              title="담아 홈"
            >
              <BrandLogo size={24} />
              {!collapsed && <span>담아</span>}
            </button>
          </div>

          <div className={styles.workspaceWrap} ref={wsRef}>
            <button
              type="button"
              className={styles.workspaceBtn}
              aria-haspopup="menu"
              aria-expanded={wsOpen}
              title={collapsed ? `${user.name} · 내 보관함` : undefined}
              onClick={() => setWsOpen((prev) => !prev)}
            >
              <span className={styles.avatar}>{user.name.slice(0, 1)}</span>
              {!collapsed && (
                <>
                  <span className={styles.wsInfo}>
                    <span className={styles.wsName}>{user.name}의 보관함</span>
                    <span className={styles.wsSub}>{user.email}</span>
                  </span>
                  <ChevronDownIcon size={12} />
                </>
              )}
            </button>

            {wsOpen && (
              <div className={styles.wsMenu} role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className={styles.wsMenuItem}
                  onClick={() => setWsOpen(false)}
                >
                  <span>내 보관함 (개인)</span>
                  <span className={styles.wsActiveTag}>사용 중</span>
                </button>
                <button type="button" role="menuitem" className={styles.wsMenuItem} disabled>
                  <span>팀 워크스페이스</span>
                  <span className={styles.soonTag}>예정</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 메인 내비게이션 */}
        <nav className={styles.nav} aria-label="주요 메뉴">
          {/* 대시보드 */}
          <button
            type="button"
            className={`${styles.navBtn} ${isDashboardActive ? styles.navBtnActive : ''}`}
            title="대시보드"
            onClick={() => {
              onSelectDashboard();
              onCloseMobile();
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            {!collapsed && <span className={styles.navLabel}>대시보드</span>}
          </button>

          {/* 아코디언 1: 보관함 (+ 버튼, 플랫폼별 SVG 아이콘 + 하위 보관함 추가/수정/삭제) */}
          <div>
            <div className={styles.navHeaderRow}>
              <button
                type="button"
                className={styles.navBtn}
                aria-expanded={openGroups.library}
                title="보관함"
                onClick={() => toggleGroup('library')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
                </svg>
                {!collapsed && (
                  <>
                    <span className={styles.navLabel}>보관함</span>
                    <ChevronDownIcon
                      size={12}
                      className={`${styles.chevron} ${openGroups.library ? styles.chevronOpen : ''}`}
                    />
                  </>
                )}
              </button>
              {!collapsed && (
                <button
                  type="button"
                  className={styles.headerAddBtn}
                  title="보관함 추가"
                  aria-label="보관함 추가"
                  onClick={() =>
                    setModalMode({ kind: 'add-folder', defaultPlatform: 'youtube', lockPlatform: false })
                  }
                >
                  <PlusIcon size={13} />
                </button>
              )}
            </div>

            {!collapsed && openGroups.library && (
              <ul className={styles.subList}>
                {PLATFORM_ITEMS.map((item) => {
                  const subFolders = item.canHaveSubfolders
                    ? folders.filter((f) => f.platform === item.key)
                    : [];
                  const isPlatformActive =
                    platform === item.key && !query.trim() && !selectedFolderId;

                  return (
                    <li key={item.key}>
                      <div className={styles.subItemRow}>
                        <button
                          type="button"
                          className={`${styles.subBtn} ${
                            isPlatformActive ? styles.subBtnActive : ''
                          }`}
                          onClick={() => {
                            onSelectPlatform(item.key);
                            onCloseMobile();
                          }}
                        >
                          <span className={styles.platformIconBox}>
                            <img src={item.icon} alt="" aria-hidden="true" />
                          </span>
                          <span className={styles.subBtnText}>{item.label}</span>
                        </button>

                        {item.canHaveSubfolders && (
                          <>
                            {subFolders.length > 0 && (
                              <button
                                type="button"
                                className={styles.miniActionBtn}
                                title={
                                  openPlatforms[item.key as Platform]
                                    ? `${item.label} 보관함 접기`
                                    : `${item.label} 보관함 펼치기`
                                }
                                aria-expanded={openPlatforms[item.key as Platform]}
                                onClick={() => togglePlatformFolders(item.key as Platform)}
                              >
                                <ChevronDownIcon
                                  size={11}
                                  className={`${styles.chevron} ${
                                    openPlatforms[item.key as Platform] ? styles.chevronOpen : ''
                                  }`}
                                />
                              </button>
                            )}
                            <button
                              type="button"
                              className={styles.miniActionBtn}
                              title={`${item.label} 보관함 추가`}
                              aria-label={`${item.label} 보관함 추가`}
                              onClick={() =>
                                setModalMode({
                                  kind: 'add-folder',
                                  defaultPlatform: item.key as Platform,
                                  lockPlatform: true,
                                })
                              }
                            >
                              <PlusIcon size={12} />
                            </button>
                          </>
                        )}
                      </div>

                      {subFolders.length > 0 && openPlatforms[item.key as Platform] && (
                        <ul className={styles.nestedList}>
                          {subFolders.map((folder) => (
                            <li key={folder.id} className={styles.nestedRow}>
                              <button
                                type="button"
                                className={`${styles.nestedBtn} ${
                                  selectedFolderId === folder.id ? styles.nestedBtnActive : ''
                                }`}
                                title={folder.name}
                                onClick={() => {
                                  onSelectFolder(folder);
                                  onCloseMobile();
                                }}
                              >
                                {folder.name}
                              </button>
                              <span className={styles.rowActions}>
                                <button
                                  type="button"
                                  className={styles.miniActionBtn}
                                  title="보관함 이름 수정"
                                  aria-label={`${folder.name} 이름 수정`}
                                  onClick={() =>
                                    setModalMode({
                                      kind: 'edit-folder',
                                      folderId: folder.id,
                                      platform: folder.platform,
                                      initialName: folder.name,
                                    })
                                  }
                                >
                                  <EditIcon size={11} />
                                </button>
                                <button
                                  type="button"
                                  className={`${styles.miniActionBtn} ${styles.miniActionDanger}`}
                                  title="보관함 삭제"
                                  aria-label={`${folder.name} 삭제`}
                                  onClick={() =>
                                    setDeleteTarget({
                                      kind: 'folder',
                                      id: folder.id,
                                      label: folder.name,
                                    })
                                  }
                                >
                                  <TrashIcon size={11} />
                                </button>
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* 아코디언 2: 정리 상태 */}
          <div>
            <button
              type="button"
              className={styles.navBtn}
              aria-expanded={openGroups.status}
              title="정리 상태"
              onClick={() => toggleGroup('status')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="8.5" />
                <path d="M12 7.5V12l3 2" />
              </svg>
              {!collapsed && (
                <>
                  <span className={styles.navLabel}>정리 상태</span>
                  <ChevronDownIcon
                    size={12}
                    className={`${styles.chevron} ${openGroups.status ? styles.chevronOpen : ''}`}
                  />
                </>
              )}
            </button>
            {!collapsed && openGroups.status && (
              <ul className={styles.subList}>
                <li>
                  <button
                    type="button"
                    className={styles.subBtn}
                    onClick={() => {
                      onSelectStatusVideo('processing');
                      onCloseMobile();
                    }}
                  >
                    <span className={styles.subBtnText}>텍스트 정리 중</span>
                    <span className={styles.subCount}>{processingCount}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={styles.subBtn}
                    onClick={() => {
                      onSelectStatusVideo('failed');
                      onCloseMobile();
                    }}
                  >
                    <span className={styles.subBtnText}>확인 필요 (실패)</span>
                    <span className={styles.subCount}>{failedCount}</span>
                  </button>
                </li>
              </ul>
            )}
          </div>

          {/* 아코디언 3: 주요 태그 (+ 버튼 및 수정/삭제) */}
          <div>
            <div className={styles.navHeaderRow}>
              <button
                type="button"
                className={styles.navBtn}
                aria-expanded={openGroups.tags}
                title="주요 태그"
                onClick={() => toggleGroup('tags')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 4L7 20M17 4l-2 16M4 9h16M3 15h16" />
                </svg>
                {!collapsed && (
                  <>
                    <span className={styles.navLabel}>주요 태그</span>
                    <ChevronDownIcon
                      size={12}
                      className={`${styles.chevron} ${openGroups.tags ? styles.chevronOpen : ''}`}
                    />
                  </>
                )}
              </button>
              {!collapsed && (
                <button
                  type="button"
                  className={styles.headerAddBtn}
                  title="주요 태그 추가"
                  aria-label="주요 태그 추가"
                  onClick={() => setModalMode({ kind: 'add-tag' })}
                >
                  <PlusIcon size={13} />
                </button>
              )}
            </div>

            {!collapsed && openGroups.tags && (
              <ul className={styles.subList}>
                {sidebarTags.map((tag) => (
                  <li key={tag} className={styles.subItemRow}>
                    <button
                      type="button"
                      className={`${styles.subBtn} ${
                        query.trim() === tag ? styles.subBtnActive : ''
                      }`}
                      onClick={() => {
                        onSelectTagSearch(tag);
                        onCloseMobile();
                      }}
                    >
                      <span className={styles.subBtnText}>#{tag}</span>
                    </button>
                    <span className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.miniActionBtn}
                        title="태그 수정"
                        aria-label={`${tag} 태그 수정`}
                        onClick={() => setModalMode({ kind: 'edit-tag', initialTag: tag })}
                      >
                        <EditIcon size={11} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.miniActionBtn} ${styles.miniActionDanger}`}
                        title="태그 삭제"
                        aria-label={`${tag} 태그 삭제`}
                        onClick={() => setDeleteTarget({ kind: 'tag', tag })}
                      >
                        <TrashIcon size={11} />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </nav>

        {/* 목록 하단: 이후 업로드 예정 목록 아이콘 버튼 */}
        <div className={styles.upcomingWrap} ref={upcomingRef}>
          <button
            type="button"
            className={styles.upcomingBtn}
            aria-expanded={upcomingOpen}
            title="이후 업로드 예정 목록"
            onClick={() => setUpcomingOpen((prev) => !prev)}
          >
            <SparkleIcon size={16} />
            {!collapsed && <span className={styles.navLabel}>이후 업로드 예정</span>}
          </button>

          {upcomingOpen && (
            <div className={styles.upcomingPopover} role="dialog" aria-label="이후 업로드 예정 목록">
              <div className={styles.upcomingHead}>
                <h3>이후 업로드 예정 목록</h3>
                <button
                  type="button"
                  className={styles.upcomingClose}
                  aria-label="닫기"
                  onClick={() => setUpcomingOpen(false)}
                >
                  <CloseIcon size={14} />
                </button>
              </div>
              <ul className={styles.upcomingList}>
                {UPCOMING_ITEMS.map((item) => (
                  <li key={item.title} className={styles.upcomingItem}>
                    <b>{item.title}</b>
                    <span>{item.desc}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* 하단 유틸리티 */}
        <div className={styles.footer}>
          <button
            type="button"
            className={`${styles.utilBtn} ${styles.premiumBtn}`}
            title="프리미엄 · 구독 관리 (준비 중)"
            onClick={() =>
              onOpenNotice(
                '프리미엄 · 구독 관리 페이지는 준비 중이에요',
                '요금제 업그레이드, 결제 수단 관리, 무제한 저장 기능을 준비하고 있어요.',
              )
            }
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 17l2-9 5 4 2-6 2 6 5-4 2 9H3z" />
            </svg>
            {!collapsed && (
              <>
                <span className={styles.navLabel}>프리미엄 · 구독</span>
                <span className={styles.soonTag}>준비 중</span>
              </>
            )}
          </button>

          <button
            type="button"
            className={styles.utilBtn}
            title="설정"
            onClick={() =>
              onOpenNotice('설정은 준비 중이에요', '알림, 언어, 확장 연동 설정을 곧 제공할 예정이에요.')
            }
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
            {!collapsed && <span className={styles.navLabel}>설정</span>}
          </button>

          <button
            type="button"
            className={styles.utilBtn}
            title="고객센터"
            onClick={() =>
              onOpenNotice('고객센터는 준비 중이에요', '자주 묻는 질문과 1:1 문의 채널을 준비하고 있어요.')
            }
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M9.5 9.5a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2.9-1.2 1.8" />
              <circle cx="12" cy="17" r=".6" fill="currentColor" />
            </svg>
            {!collapsed && <span className={styles.navLabel}>고객센터</span>}
          </button>

          <button
            type="button"
            className={styles.utilBtn}
            title="로그아웃"
            onClick={() => {
              onCloseMobile();
              onLogout();
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="M16 17l5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            {!collapsed && <span className={styles.navLabel}>로그아웃</span>}
          </button>

          <button
            type="button"
            className={`${styles.utilBtn} ${styles.toggleBtn}`}
            title={collapsed ? '사이드바 펼치기' : '사이드바 접기'}
            onClick={onToggleCollapse}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {collapsed ? <path d="M9 6l6 6-6 6" /> : <path d="M15 6l-6 6 6 6" />}
            </svg>
            {!collapsed && <span className={styles.navLabel}>사이드바 접기</span>}
          </button>
        </div>
      </aside>

      {/* 보관함 · 주요 태그 추가/수정 커스텀 모달 */}
      <SidebarItemModal
        mode={modalMode}
        onClose={() => setModalMode(null)}
        onSubmitFolderAdd={(p, name) => {
          onAddFolder(p, name);
          setOpenPlatforms((prev) => ({ ...prev, [p]: true }));
        }}
        onSubmitFolderEdit={onUpdateFolder}
        onSubmitTagAdd={onAddSidebarTag}
        onSubmitTagEdit={onUpdateSidebarTag}
      />

      {/* 보관함 · 주요 태그 삭제 확인 모달 */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'folder' ? '보관함을 지울까요?' : '주요 태그를 지울까요?'}
        description={
          deleteTarget?.kind === 'folder'
            ? `"${deleteTarget.label}" 보관함만 삭제되고, 저장된 영상은 그대로 남아요.`
            : deleteTarget
              ? `"#${deleteTarget.tag}" 태그가 사이드바 목록에서 사라져요.`
              : ''
        }
        cancelLabel="취소"
        confirmLabel="지우기"
        confirmTone="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget?.kind === 'folder') {
            onDeleteFolder(deleteTarget.id);
          } else if (deleteTarget?.kind === 'tag') {
            onDeleteSidebarTag(deleteTarget.tag);
          }
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
