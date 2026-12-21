import { parseSupportedVideoUrl } from '@dama/shared';
import { sendExtensionMessage } from '../shared/messages';
import { mountShadowSaveButton, type OverlayHandle } from './overlayController';

const HOST_ID = 'dama-shorts-save-host';

let currentUrl = '';
let overlayHandle: OverlayHandle | null = null;

/** 현재 쇼츠/릴스/틱톡 페이지에서 제목·채널·시청 구간(초) 추출 */
function extractPageMetadata(): {
  title: string;
  channel_name: string;
  current_sec: number;
} {
  const rawTitle =
    document.querySelector('h2.ytd-reel-player-header-renderer')?.textContent?.trim() ||
    document.querySelector('meta[property="og:title"]')?.getAttribute('content')?.trim() ||
    document.title.replace(/\s*-\s*YouTube$/i, '').trim() ||
    '저장한 쇼츠 영상';

  const channel =
    document.querySelector('#channel-name a, ytd-channel-name a')?.textContent?.trim() ||
    document.querySelector('meta[name="author"]')?.getAttribute('content')?.trim() ||
    '크리에이터';

  const videoEl = document.querySelector<HTMLVideoElement>('video');
  const currentSec =
    videoEl && Number.isFinite(videoEl.currentTime) ? Math.floor(videoEl.currentTime) : 0;

  return { title: rawTitle, channel_name: channel, current_sec: currentSec };
}

function unmountOverlay() {
  overlayHandle?.destroy();
  overlayHandle = null;
  document.getElementById(HOST_ID)?.remove();
}

async function syncOverlayForUrl(url: string) {
  const parsed = parseSupportedVideoUrl(url);
  if (!parsed) {
    unmountOverlay();
    return;
  }

  let host = document.getElementById(HOST_ID);
  if (!host) {
    host = document.createElement('div');
    host.id = HOST_ID;
    document.documentElement.appendChild(host);
  }

  overlayHandle = mountShadowSaveButton(host, {
    initialState: 'idle',
    onClick: async () => {
      const meta = extractPageMetadata();
      const res = await sendExtensionMessage({
        type: 'DAMA_SAVE_VIDEO',
        payload: {
          url: window.location.href,
          platform: parsed.platform,
          platform_video_id: parsed.platform_video_id,
          title: meta.title,
          channel_name: meta.channel_name,
          watch_segment: meta.current_sec > 0 ? { start_sec: meta.current_sec } : undefined,
        },
      });

      if (res.ok && res.saved) {
        return 'saved';
      }
      if (!res.ok && res.needLogin) {
        // 로그인 창이 새 탭으로 열렸으므로 버튼은 저장 전 상태 유지
        return 'idle';
      }
      return 'failed';
    },
  });

  // 이미 저장된 영상인지 확인해 초기 상태 반영 (SAV-07)
  const check = await sendExtensionMessage({ type: 'DAMA_CHECK_SAVED', url });
  if (window.location.href === url && check.ok && check.saved) {
    overlayHandle?.setState('saved');
  }
}

function handleRouteCheck() {
  if (window.location.href === currentUrl) return;
  currentUrl = window.location.href;
  void syncOverlayForUrl(currentUrl);
}

// 초기 마운트 및 SPA 내비게이션(쇼츠 넘기기) 감지
handleRouteCheck();
window.addEventListener('popstate', handleRouteCheck);
window.addEventListener('yt-navigate-finish', handleRouteCheck);

const observer = new MutationObserver(() => {
  handleRouteCheck();
});
observer.observe(document.documentElement, { childList: true, subtree: true });

// 팝업에서 현재 탭 영상 정보 요청 시 응답
if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === 'DAMA_GET_ACTIVE_VIDEO') {
      const parsed = parseSupportedVideoUrl(window.location.href);
      const meta = extractPageMetadata();
      sendResponse({
        supported: Boolean(parsed),
        url: window.location.href,
        platform: parsed?.platform,
        platform_video_id: parsed?.platform_video_id,
        title: meta.title,
        channel_name: meta.channel_name,
        current_sec: meta.current_sec,
        saved: overlayHandle?.getState() === 'saved',
      });
    }
  });
}
