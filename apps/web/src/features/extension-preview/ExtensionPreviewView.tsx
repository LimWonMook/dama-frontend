import { useEffect, useRef, useState } from 'react';
import {
  BookmarkIcon,
  BrandLogo,
  Button,
  CheckIcon,
  Chip,
  damaApi,
  formatSeconds,
  PLATFORM_LABEL,
  PuzzleIcon,
  RefreshIcon,
  StatusBadge,
  type Platform,
} from '@dama/shared';
import styles from './ExtensionPreviewView.module.css';

export type ExtensionPreviewTab = 'overlay' | 'popup' | 'pin-guide';
type SaveBtnState = 'idle' | 'saved' | 'failed';
type PopupState = 'ok' | 'saved' | 'unsupported' | 'failed';

const SHADOW_CSS = `
:host{all:initial;--da-primary:#2563EB;--da-primary-weak:#EFF4FF;--da-surface:#FFFFFF;--da-danger:#DC2626;--da-danger-weak:#FEF2F2;--da-font:"Noto Sans KR",-apple-system,BlinkMacSystemFont,sans-serif}
.da-save{position:absolute;right:24px;bottom:24px;z-index:20;display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 20px;border-radius:999px;border:1.5px solid var(--da-primary);background:var(--da-surface);color:var(--da-primary);font-family:var(--da-font);font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 8px 24px rgba(17,24,39,.18);transition:all .14s ease}
.da-save:hover{background:var(--da-primary-weak)}
.da-save[data-state="saved"]{background:var(--da-primary);border-color:var(--da-primary);color:#fff;cursor:default}
.da-save[data-state="failed"]{border-color:var(--da-danger);color:var(--da-danger);background:var(--da-surface)}
.da-save[data-state="failed"]:hover{background:var(--da-danger-weak)}
`;

const SVG_BOOKMARK = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3.5L6 20V5a1 1 0 0 1 1-1z"/><path d="M9.5 9h5M9.5 12h5"/></svg>`;
const SVG_CHECK = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const SVG_REFRESH = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>`;

const DEMO_SHORTS: Array<{
  platform: Platform;
  platform_video_id: string;
  url: string;
  channel: string;
  title: string;
}> = [
  {
    platform: 'youtube',
    platform_video_id: 'demoYt999',
    url: 'https://www.youtube.com/shorts/demoYt999',
    channel: '@일잘러 김대리',
    title: '회의록 3분 만에 끝내는 AI 요약 툴 3가지 (새 쇼츠)',
  },
  {
    platform: 'tiktok',
    platform_video_id: '7399001122334',
    url: 'https://www.tiktok.com/@living_unni/video/7399001122334',
    channel: '@살림하는 언니',
    title: '이사 업체 견적 비교할 때 꼭 물어볼 것 4가지',
  },
  {
    platform: 'instagram',
    platform_video_id: 'C9xExcel003',
    url: 'https://www.instagram.com/reel/C9xExcel003/',
    channel: '@엑셀하는 남자',
    title: '엑셀 VLOOKUP 말고 XLOOKUP 쓰는 법',
  },
];

export interface ExtensionPreviewViewProps {
  tab: ExtensionPreviewTab;
  onChangeTab: (tab: ExtensionPreviewTab) => void;
  onOpenWebList: () => Promise<void>;
  onRequireLogin: () => void;
}

export function ExtensionPreviewView({
  tab,
  onChangeTab,
  onOpenWebList,
  onRequireLogin,
}: ExtensionPreviewViewProps) {
  const [shortIdx, setShortIdx] = useState(0);
  const [watchSec, setWatchSec] = useState(42);
  const [loggedIn, setLoggedIn] = useState(true);
  const [simulateFail, setSimulateFail] = useState(false);
  const [overlayState, setOverlayState] = useState<SaveBtnState>('idle');
  const [popupState, setPopupState] = useState<PopupState>('ok');
  const [log, setLog] = useState(
    '저장 버튼을 누르면 실제로 목록(SCR-06)에 추가됩니다. "전체 목록 보기"로 바로 확인해 보세요!',
  );

  const shadowHostRef = useRef<HTMLDivElement | null>(null);
  const currentShort = DEMO_SHORTS[shortIdx];

  const handleSaveCurrent = async (): Promise<SaveBtnState> => {
    if (!loggedIn) {
      setLog('[ACC-02] 미로그인 상태 → SCR-01 로그인 화면으로 이동합니다.');
      onRequireLogin();
      return 'idle';
    }
    if (simulateFail) {
      setOverlayState('failed');
      setPopupState('failed');
      setLog('[저장 실패] 네트워크 오류 시뮬레이션 → "다시 저장하기" 상태로 전환');
      return 'failed';
    }
    await damaApi.saveVideo({
      url: currentShort.url,
      platform: currentShort.platform,
      platform_video_id: currentShort.platform_video_id,
      title: currentShort.title,
      channel_name: currentShort.channel.replace(/^@/, ''),
      watch_segment: watchSec > 0 ? { start_sec: watchSec } : undefined,
    });
    setOverlayState('saved');
    setPopupState('saved');
    setLog(
      `[저장 완료] "${currentShort.title}" (${formatSeconds(watchSec)} 구간)이 목록에 추가되었어요!`,
    );
    return 'saved';
  };

  useEffect(() => {
    if (tab !== 'overlay' || !shadowHostRef.current) return;
    const host = shadowHostRef.current;
    const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
    shadow.innerHTML = '';

    const styleEl = document.createElement('style');
    styleEl.textContent = SHADOW_CSS;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'da-save';
    btn.setAttribute('data-state', overlayState);
    if (overlayState === 'saved') {
      btn.innerHTML = `${SVG_CHECK}<span>저장했어요</span>`;
    } else if (overlayState === 'failed') {
      btn.innerHTML = `${SVG_REFRESH}<span>다시 저장하기</span>`;
    } else {
      btn.innerHTML = `${SVG_BOOKMARK}<span>이 쇼츠 저장</span>`;
    }

    btn.addEventListener('click', () => {
      if (overlayState === 'saved') return;
      void handleSaveCurrent();
    });

    shadow.appendChild(styleEl);
    shadow.appendChild(btn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, overlayState, shortIdx, loggedIn, simulateFail, watchSec]);

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <BrandLogo size={24} />
          <span>담아 확장 프로그램 프리뷰</span>
          <StatusBadge tone="ing">Chrome MV3</StatusBadge>
        </div>

        <nav className={styles.tabs} aria-label="확장 화면 전환">
          <Chip active={tab === 'overlay'} onClick={() => onChangeTab('overlay')}>
            SCR-03·04 쇼츠 저장 버튼
          </Chip>
          <Chip active={tab === 'popup'} onClick={() => onChangeTab('popup')}>
            SCR-05 툴바 팝업
          </Chip>
          <Chip active={tab === 'pin-guide'} onClick={() => onChangeTab('pin-guide')}>
            SCR-02 툴바 고정 안내
          </Chip>
          <Button variant="outline" size="sm" onClick={() => void onOpenWebList()}>
            웹 목록(SCR-06)으로 →
          </Button>
        </nav>
      </header>

      <div className={styles.body}>
        {tab === 'overlay' && (
          <>
            <div className={styles.controlPanel}>
              <div className={styles.controlGroup}>
                <strong>상태:</strong>
                <Chip active={overlayState === 'idle'} onClick={() => setOverlayState('idle')}>
                  저장 전 (SCR-03)
                </Chip>
                <Chip active={overlayState === 'saved'} onClick={() => setOverlayState('saved')}>
                  저장 직후 (SCR-04)
                </Chip>
                <Chip active={overlayState === 'failed'} onClick={() => setOverlayState('failed')}>
                  저장 실패
                </Chip>
              </div>
              <div className={styles.controlGroup}>
                <label>
                  <input
                    type="checkbox"
                    checked={loggedIn}
                    onChange={(e) => setLoggedIn(e.target.checked)}
                  />{' '}
                  로그인됨
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={simulateFail}
                    onChange={(e) => setSimulateFail(e.target.checked)}
                  />{' '}
                  저장 실패 유도
                </label>
                <label>
                  구간: {formatSeconds(watchSec)}{' '}
                  <input
                    type="range"
                    min={0}
                    max={90}
                    value={watchSec}
                    onChange={(e) => setWatchSec(Number(e.target.value))}
                  />
                </label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const next = (shortIdx + 1) % DEMO_SHORTS.length;
                    setShortIdx(next);
                    setOverlayState('idle');
                    setPopupState('ok');
                    setLog(`[영상 이동] ${PLATFORM_LABEL[DEMO_SHORTS[next].platform]} 영상으로 이동`);
                  }}
                >
                  다음 쇼츠 →
                </Button>
              </div>
            </div>

            <div className={styles.stage}>
              <div className={styles.mockChromeBar}>
                <div className={styles.urlBox}>{currentShort.url}</div>
                <div className={styles.toolbarIconWrap} title="툴바 아이콘 배지">
                  <BrandLogo size={20} />
                  {overlayState === 'saved' ? (
                    <span className={styles.badgeCheck}>
                      <CheckIcon size={9} />
                    </span>
                  ) : (
                    <span className={styles.badgeDot} />
                  )}
                </div>
              </div>

              <div className={styles.videoArea}>
                <div className={styles.shortsCard}>
                  <span className={styles.shortsPlatform}>
                    {PLATFORM_LABEL[currentShort.platform]} · {formatSeconds(watchSec)}
                  </span>
                  <span className={styles.shortsChannel}>{currentShort.channel}</span>
                  <span className={styles.shortsTitle}>{currentShort.title}</span>
                </div>
                <div ref={shadowHostRef} />
              </div>
            </div>
          </>
        )}

        {tab === 'popup' && (
          <>
            <div className={styles.controlPanel}>
              <div className={styles.controlGroup}>
                <strong>팝업 상태:</strong>
                <Chip active={popupState === 'ok'} onClick={() => setPopupState('ok')}>
                  쇼츠 페이지
                </Chip>
                <Chip active={popupState === 'saved'} onClick={() => setPopupState('saved')}>
                  저장함
                </Chip>
                <Chip
                  active={popupState === 'unsupported'}
                  onClick={() => setPopupState('unsupported')}
                >
                  저장할 수 없는 페이지
                </Chip>
                <Chip active={popupState === 'failed'} onClick={() => setPopupState('failed')}>
                  저장 실패
                </Chip>
              </div>
            </div>

            <div className={styles.popupStage}>
              <main className={styles.popup}>
                <header className={styles.popupHead}>
                  <div className={styles.popupBrand}>
                    <BrandLogo size={22} />
                    <span>담아</span>
                  </div>
                  {popupState !== 'unsupported' && watchSec > 0 && (
                    <span className={styles.segBadge}>{formatSeconds(watchSec)} 구간</span>
                  )}
                </header>

                {popupState === 'unsupported' ? (
                  <div className={styles.popupNow}>
                    <span className={styles.popupMuted}>
                      유튜브·인스타·틱톡 쇼츠 화면에서 저장할 수 있어요.
                    </span>
                  </div>
                ) : (
                  <div className={styles.popupNow}>
                    <span className={styles.popupLabel}>지금 보는 영상</span>
                    <span className={styles.popupTitle} title={currentShort.title}>
                      {currentShort.title}
                    </span>
                  </div>
                )}

                {popupState === 'ok' && (
                  <Button variant="primary" block onClick={() => void handleSaveCurrent()}>
                    <BookmarkIcon size={16} />이 쇼츠 저장
                  </Button>
                )}
                {popupState === 'saved' && (
                  <Button variant="primary" block className={styles.popupSavedBtn}>
                    <CheckIcon size={16} />
                    저장했어요
                  </Button>
                )}
                {popupState === 'failed' && (
                  <Button
                    variant="outline"
                    block
                    className={styles.popupFailedBtn}
                    onClick={() => void handleSaveCurrent()}
                  >
                    <RefreshIcon size={15} />
                    다시 저장하기
                  </Button>
                )}
                {popupState === 'unsupported' && (
                  <Button variant="primary" block disabled>
                    <BookmarkIcon size={16} />이 쇼츠 저장
                  </Button>
                )}

                <Button variant="secondary" block onClick={() => void onOpenWebList()}>
                  전체 목록 보기
                </Button>
              </main>
            </div>
          </>
        )}

        {tab === 'pin-guide' && (
          <div className={styles.pinStage}>
            <h1 className={styles.pinTitle}>로그인 끝! 툴바에 고정해 두면 더 편해요</h1>
            <p className={styles.pinLead}>
              쇼츠를 보다가 바로 저장하고, 저장한 목록을 한 번에 열 수 있게 아이콘을 툴바에 꺼내
              두세요.
            </p>
            <ol className={styles.pinSteps}>
              <li className={styles.pinStep}>
                <div className={styles.pinStepHead}>
                  <span className={styles.pinNum}>1</span>퍼즐 아이콘 누르기
                </div>
                <div className={styles.pinPic} aria-hidden="true">
                  <span className={styles.pinHi}>
                    <PuzzleIcon size={20} />
                  </span>
                </div>
                <p className={styles.pinDesc}>주소창 오른쪽 퍼즐 아이콘</p>
              </li>
              <li className={styles.pinStep}>
                <div className={styles.pinStepHead}>
                  <span className={styles.pinNum}>2</span>핀 누르기
                </div>
                <div className={`${styles.pinPic} ${styles.pinPicCenter}`} aria-hidden="true">
                  <span className={styles.pinMenuPill}>
                    <BrandLogo size={18} />
                    담아
                    <span className={`${styles.pinDot} ${styles.pinHi}`} />
                  </span>
                </div>
                <p className={styles.pinDesc}>목록에서 담아 옆 핀</p>
              </li>
              <li className={styles.pinStep}>
                <div className={styles.pinStepHead}>
                  <span className={styles.pinNum}>3</span>툴바에서 확인
                </div>
                <div className={styles.pinPic} aria-hidden="true">
                  <PuzzleIcon size={20} />
                  <span className={styles.pinHi}>
                    <BrandLogo size={20} />
                  </span>
                </div>
                <p className={styles.pinDesc}>파란 아이콘이 보이면 끝</p>
              </li>
            </ol>
            <div className={styles.pinBtns}>
              <Button variant="primary" onClick={() => onChangeTab('overlay')}>
                쇼츠 보러 가기
              </Button>
              <Button variant="ghost" onClick={() => void onOpenWebList()}>
                나중에 할게요
              </Button>
            </div>
          </div>
        )}

        <div className={styles.logBar} role="status">
          <strong>동작 로그:</strong> {log}
        </div>
      </div>
    </div>
  );
}
