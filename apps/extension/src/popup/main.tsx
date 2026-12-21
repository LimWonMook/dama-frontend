import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@dama/shared/styles/tokens.css';
import '@dama/shared/styles/base.css';
import { damaApi, parseSupportedVideoUrl } from '@dama/shared';
import {
  isChromeExtensionRuntime,
  sendExtensionMessage,
  WEB_APP_BASE_URL,
  type ActiveVideoInfo,
} from '../shared/messages';
import { PopupView, type PopupState } from './PopupView';

function PopupApp() {
  const [state, setState] = useState<PopupState>('ok');
  const [info, setInfo] = useState<ActiveVideoInfo | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    void (async () => {
      if (!isChromeExtensionRuntime()) {
        // 브라우저에서 popup.html 단독 오픈 시 기본 데모 상태
        setInfo({
          supported: true,
          url: 'https://www.youtube.com/shorts/aB3xYz901',
          platform: 'youtube',
          platform_video_id: 'aB3xYz901',
          title: '회의록 3분 만에 끝내는 AI 요약 툴 3가지',
          channel_name: '일잘러 김대리',
          current_sec: 42,
          saved: false,
        });
        return;
      }

      // 1. 미로그인 시 팝업 대신 로그인 탭(SCR-01)을 새 탭으로 열기 (ACC-02)
      const auth = await sendExtensionMessage({ type: 'DAMA_GET_AUTH' });
      if (auth.ok && !auth.loggedIn) {
        await sendExtensionMessage({ type: 'DAMA_OPEN_LOGIN', reason: 'need-login' });
        window.close();
        return;
      }

      // 2. 현재 활성 탭 정보 확인
      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const tabUrl = activeTab?.url ?? '';
      const parsed = parseSupportedVideoUrl(tabUrl);

      if (!parsed) {
        setState('unsupported');
        setInfo({ supported: false, url: tabUrl, saved: false });
        return;
      }

      // 3. Content script로부터 제목/채널/시청 시간 조회 시도
      let meta: Partial<ActiveVideoInfo> = {};
      if (activeTab?.id) {
        try {
          meta = await chrome.tabs.sendMessage(activeTab.id, { type: 'DAMA_GET_ACTIVE_VIDEO' });
        } catch {
          // 콘텐츠 스크립트 미주입 시 탭 제목으로 폴백
        }
      }

      const check = await sendExtensionMessage({ type: 'DAMA_CHECK_SAVED', url: tabUrl });
      const alreadySaved = Boolean(check.ok && check.saved);

      setInfo({
        supported: true,
        url: tabUrl,
        platform: parsed.platform,
        platform_video_id: parsed.platform_video_id,
        title: meta.title || activeTab?.title || '지금 보는 쇼츠 영상',
        channel_name: meta.channel_name || '크리에이터',
        current_sec: meta.current_sec,
        saved: alreadySaved,
      });
      setState(alreadySaved ? 'saved' : 'ok');
    })();
  }, []);

  const handleSave = async () => {
    if (!info?.supported || !info.platform || !info.platform_video_id || isSaving) return;
    setIsSaving(true);
    try {
      const payload = {
        url: info.url,
        platform: info.platform,
        platform_video_id: info.platform_video_id,
        title: info.title,
        channel_name: info.channel_name,
        watch_segment:
          typeof info.current_sec === 'number' && info.current_sec > 0
            ? { start_sec: info.current_sec }
            : undefined,
      };

      if (isChromeExtensionRuntime()) {
        const res = await sendExtensionMessage({ type: 'DAMA_SAVE_VIDEO', payload });
        setState(res.ok && res.saved ? 'saved' : 'failed');
      } else {
        await damaApi.saveVideo(payload);
        setState('saved');
      }
    } catch {
      setState('failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenList = () => {
    if (isChromeExtensionRuntime()) {
      void sendExtensionMessage({ type: 'DAMA_OPEN_LIST' });
      window.close();
      return;
    }
    window.open(`${WEB_APP_BASE_URL}/?screen=list`, '_blank', 'noopener');
  };

  return (
    <PopupView
      state={state}
      videoTitle={info?.title}
      currentSec={info?.current_sec}
      isSaving={isSaving}
      onSave={handleSave}
      onOpenList={handleOpenList}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PopupApp />
  </StrictMode>,
);
