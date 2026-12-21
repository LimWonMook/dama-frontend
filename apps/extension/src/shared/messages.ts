import type { Platform, SaveVideoRequest, Video } from '@dama/shared';

export const WEB_APP_BASE_URL = 'http://localhost:5173';

export type ToolbarIconState = 'default' | 'dot' | 'check';

export type ExtensionMessage =
  | { type: 'DAMA_GET_AUTH' }
  | { type: 'DAMA_CHECK_SAVED'; url: string }
  | { type: 'DAMA_SAVE_VIDEO'; payload: SaveVideoRequest }
  | { type: 'DAMA_SYNC_BADGE'; state: ToolbarIconState }
  | { type: 'DAMA_OPEN_LOGIN'; reason?: 'need-login' | 'expired' }
  | { type: 'DAMA_OPEN_LIST' }
  | { type: 'DAMA_GET_ACTIVE_VIDEO' };

export interface ActiveVideoInfo {
  supported: boolean;
  url: string;
  platform?: Platform;
  platform_video_id?: string;
  title?: string;
  channel_name?: string;
  current_sec?: number;
  saved: boolean;
}

export type ExtensionResponse =
  | { ok: true; loggedIn?: boolean; saved?: boolean; video?: Video; info?: ActiveVideoInfo }
  | { ok: false; error: string; needLogin?: boolean };

export function isChromeExtensionRuntime(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.runtime?.id);
}

export async function sendExtensionMessage(
  message: ExtensionMessage,
): Promise<ExtensionResponse> {
  if (!isChromeExtensionRuntime()) {
    return { ok: false, error: '브라우저 프리뷰 환경입니다.' };
  }
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(message, (res: ExtensionResponse | undefined) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, error: chrome.runtime.lastError.message ?? '통신 오류' });
        return;
      }
      resolve(res ?? { ok: false, error: '응답 없음' });
    });
  });
}
