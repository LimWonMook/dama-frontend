import { damaApi, parseSupportedVideoUrl } from '@dama/shared';
import {
  WEB_APP_BASE_URL,
  type ExtensionMessage,
  type ExtensionResponse,
  type ToolbarIconState,
} from '../shared/messages';
import { setToolbarIconForTab } from '../shared/toolbarIcon';

async function syncTabIcon(tabId: number, url?: string): Promise<void> {
  if (!url) {
    await setToolbarIconForTab(tabId, 'default');
    return;
  }
  const parsed = parseSupportedVideoUrl(url);
  if (!parsed) {
    await setToolbarIconForTab(tabId, 'default');
    return;
  }
  const check = await damaApi.checkVideoSaved(url);
  const nextState: ToolbarIconState = check.saved ? 'check' : 'dot';
  await setToolbarIconForTab(tabId, nextState);
}

async function openOrFocusListTab(): Promise<void> {
  const tabs = await chrome.tabs.query({});
  const existing = tabs.find((t) => t.url?.startsWith(WEB_APP_BASE_URL));
  if (existing?.id) {
    await chrome.tabs.update(existing.id, { active: true });
    if (existing.windowId) {
      await chrome.windows.update(existing.windowId, { focused: true });
    }
    return;
  }
  await chrome.tabs.create({ url: `${WEB_APP_BASE_URL}/?screen=list` });
}

async function openLoginTab(reason?: 'need-login' | 'expired'): Promise<void> {
  const qs = reason ? `&reason=${encodeURIComponent(reason)}` : '';
  await chrome.tabs.create({ url: `${WEB_APP_BASE_URL}/?screen=login${qs}` });
}

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    void openLoginTab();
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url || changeInfo.status === 'complete') {
    void syncTabIcon(tabId, changeInfo.url ?? tab.url);
  }
});

chrome.tabs.onActivated.addListener(({ tabId }) => {
  chrome.tabs.get(tabId, (tab) => {
    if (chrome.runtime.lastError || !tab) return;
    void syncTabIcon(tabId, tab.url);
  });
});

chrome.runtime.onMessage.addListener(
  (
    message: ExtensionMessage,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: ExtensionResponse) => void,
  ) => {
    void (async () => {
      try {
        switch (message.type) {
          case 'DAMA_GET_AUTH': {
            const user = await damaApi.getCurrentUser();
            sendResponse({ ok: true, loggedIn: Boolean(user) });
            return;
          }

          case 'DAMA_CHECK_SAVED': {
            const res = await damaApi.checkVideoSaved(message.url);
            if (sender.tab?.id) {
              const parsed = parseSupportedVideoUrl(message.url);
              await setToolbarIconForTab(
                sender.tab.id,
                parsed ? (res.saved ? 'check' : 'dot') : 'default',
              );
            }
            sendResponse({ ok: true, saved: res.saved });
            return;
          }

          case 'DAMA_SAVE_VIDEO': {
            const user = await damaApi.getCurrentUser();
            if (!user) {
              await openLoginTab('need-login');
              sendResponse({ ok: false, error: '로그인이 필요해요', needLogin: true });
              return;
            }
            const video = await damaApi.saveVideo(message.payload);
            if (sender.tab?.id) {
              await setToolbarIconForTab(sender.tab.id, 'check');
            }
            sendResponse({ ok: true, saved: true, video });
            return;
          }

          case 'DAMA_SYNC_BADGE': {
            if (sender.tab?.id) {
              await setToolbarIconForTab(sender.tab.id, message.state);
            }
            sendResponse({ ok: true });
            return;
          }

          case 'DAMA_OPEN_LOGIN': {
            await openLoginTab(message.reason);
            sendResponse({ ok: true });
            return;
          }

          case 'DAMA_OPEN_LIST': {
            await openOrFocusListTab();
            sendResponse({ ok: true });
            return;
          }

          default:
            sendResponse({ ok: false, error: '알 수 없는 메시지입니다.' });
        }
      } catch (err) {
        sendResponse({
          ok: false,
          error: err instanceof Error ? err.message : '요청 처리 중 문제가 생겼어요',
        });
      }
    })();
    return true;
  },
);
