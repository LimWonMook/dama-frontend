import { useEffect, useRef, useState } from 'react';
import {
  BrandLogo,
  Button,
  CheckIcon,
  Chip,
  damaApi,
  formatSeconds,
  PLATFORM_LABEL,
  StatusBadge,
  type Platform,
} from '@dama/shared';
import { mountShadowSaveButton, type OverlayHandle, type SaveButtonState } from '../content/overlayController';
import { PinGuideView } from '../pin-guide/PinGuideView';
import { PopupView, type PopupState } from '../popup/PopupView';
import { WEB_APP_BASE_URL, type ToolbarIconState } from '../shared/messages';
import styles from './ExtensionPreview.module.css';

type PreviewTab = 'overlay' | 'popup' | 'pin-guide';

interface MockShort {
  platform: Platform;
  platform_video_id: string;
  url: string;
  channel: string;
  title: string;
}

const DEMO_SHORTS: MockShort[] = [
  {
    platform: 'youtube',
    platform_video_id: 'demoYt001',
    url: 'https://www.youtube.com/shorts/demoYt001',
    channel: '@일잘러 김대리',
    title: '회의록 3분 만에 끝내는 AI 요약 툴 3가지',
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

export function ExtensionPreview() {
  const [tab, setTab] = useState<PreviewTab>('overlay');
  const [shortIdx, setShortIdx] = useState(0);
  const [watchSec, setWatchSec] = useState(42);
  const [loggedIn, setLoggedIn] = useState(true);
  const [simulateFail, setSimulateFail] = useState(false);
  const [overlayState, setOverlayState] = useState<SaveButtonState>('idle');
  const [popupState, setPopupState] = useState<PopupState>('ok');
  const [log, setLog] = useState('Shadow DOM 저장 버튼과 툴바 팝업, 툴바 고정 안내를 테스트해 보세요.');

  const shadowHostRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<OverlayHandle | null>(null);

  const currentShort = DEMO_SHORTS[shortIdx];

  // SCR-03·04 Shadow DOM 저장 버튼 마운트 및 상태 동기화
  useEffect(() => {
    if (tab !== 'overlay' || !shadowHostRef.current) return;
    const handle = mountShadowSaveButton(shadowHostRef.current, {
      initialState: overlayState,
      inline: true,
      onClick: async () => {
        if (!loggedIn) {
          setLog('[ACC-02] 미로그인 상태 → SCR-01 로그인 탭을 새 탭으로 열어요.');
          return 'idle';
        }
        if (simulateFail) {
          setLog('[저장 실패] 네트워크 오류 시뮬레이션 → 버튼이 "다시 저장하기"로 바뀌어요.');
          setOverlayState('failed');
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
          `[저장 완료] "${currentShort.title}" (${formatSeconds(watchSec)} 구간) 저장됨 → 툴바 아이콘이 체크로 바뀌어요.`,
        );
        return 'saved';
      },
    });
    handleRef.current = handle;
    return () => {
      handle.destroy();
      handleRef.current = null;
    };
  }, [tab, shortIdx, loggedIn, simulateFail, watchSec, currentShort]);

  // 외부 상태 토글 버튼 클릭 시 Shadow DOM 버튼에 반영
  useEffect(() => {
    handleRef.current?.setState(overlayState);
  }, [overlayState]);

  const toolbarIconState: ToolbarIconState =
    overlayState === 'saved' ? 'check' : 'dot';

  const handleNextShort = () => {
    const nextIdx = (shortIdx + 1) % DEMO_SHORTS.length;
    setShortIdx(nextIdx);
    setOverlayState('idle');
    setPopupState('ok');
    setWatchSec(18);
    setLog(`[영상 이동] ${PLATFORM_LABEL[DEMO_SHORTS[nextIdx].platform]} 영상으로 이동해 버튼 상태를 초기화했어요.`);
  };

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <BrandLogo size={24} />
          <span>담아 확장 프로그램 프리뷰</span>
          <StatusBadge tone="ing">Step 2 · MV3</StatusBadge>
        </div>

        <nav className={styles.tabs} aria-label="확장 화면 전환">
          <Chip active={tab === 'overlay'} onClick={() => setTab('overlay')}>
            SCR-03·04 쇼츠 저장 버튼
          </Chip>
          <Chip active={tab === 'popup'} onClick={() => setTab('popup')}>
            SCR-05 툴바 팝업
          </Chip>
          <Chip active={tab === 'pin-guide'} onClick={() => setTab('pin-guide')}>
            SCR-02 툴바 고정 안내
          </Chip>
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
                  시청 구간: {formatSeconds(watchSec)}{' '}
                  <input
                    type="range"
                    min={0}
                    max={90}
                    value={watchSec}
                    onChange={(e) => setWatchSec(Number(e.target.value))}
                  />
                </label>
                <Button variant="outline" size="sm" onClick={handleNextShort}>
                  다음 쇼츠로 넘기기 →
                </Button>
              </div>
            </div>

            <div className={styles.stage}>
              <div className={styles.mockChromeBar}>
                <div className={styles.urlBox}>{currentShort.url}</div>
                <div className={styles.toolbarIconWrap} title={`툴바 아이콘 상태: ${toolbarIconState}`}>
                  <BrandLogo size={20} />
                  {toolbarIconState === 'dot' && <span className={styles.badgeDot} />}
                  {toolbarIconState === 'check' && (
                    <span className={styles.badgeCheck}>
                      <CheckIcon size={9} />
                    </span>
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

                {/* 실제 MV3와 동일하게 Shadow DOM으로 격리 마운트 */}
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
                  쇼츠 페이지 (ok)
                </Chip>
                <Chip active={popupState === 'saved'} onClick={() => setPopupState('saved')}>
                  저장함 (saved)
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
              <div className={styles.popupFrame}>
                <PopupView
                  state={popupState}
                  videoTitle={currentShort.title}
                  currentSec={watchSec}
                  onSave={() => {
                    if (simulateFail) {
                      setPopupState('failed');
                      setLog('[팝업] 저장 실패 상태 표시');
                      return;
                    }
                    setPopupState('saved');
                    setOverlayState('saved');
                    setLog(`[팝업] "${currentShort.title}" 저장 완료`);
                  }}
                  onOpenList={() => {
                    setLog(`[팝업] 전체 목록 보기 → ${WEB_APP_BASE_URL}/?screen=list 열기`);
                    window.open(`${WEB_APP_BASE_URL}/?screen=list`, '_blank', 'noopener');
                  }}
                />
              </div>
            </div>
          </>
        )}

        {tab === 'pin-guide' && (
          <div className={styles.pinStage}>
            <PinGuideView
              embedded
              onGoShorts={() => {
                setTab('overlay');
                setLog('[SCR-02] "쇼츠 보러 가기" 클릭 → 유튜브 쇼츠 화면으로 이동');
              }}
              onLater={() => {
                setLog('[SCR-02] "나중에 할게요" 클릭 → 안내 탭 닫기 (다시 표시하지 않음)');
              }}
            />
          </div>
        )}

        <div className={styles.logBar} role="status">
          <strong>동작 로그:</strong> {log}
        </div>
      </div>
    </div>
  );
}
