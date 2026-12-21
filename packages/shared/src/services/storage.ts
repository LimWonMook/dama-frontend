/**
 * Chrome Extension(chrome.storage.local)과 웹 프리뷰(localStorage) 모두 동작하는 스토리지 어댑터
 */

interface ChromeStorageLike {
  storage?: {
    local?: {
      get: (keys: string | string[]) => Promise<Record<string, unknown>>;
      set: (items: Record<string, unknown>) => Promise<void>;
      remove: (keys: string | string[]) => Promise<void>;
    };
  };
}

function getChromeStorage() {
  const g = globalThis as unknown as { chrome?: ChromeStorageLike };
  return g.chrome?.storage?.local ?? null;
}

export async function storageGet<T>(key: string, fallback: T): Promise<T> {
  const cs = getChromeStorage();
  if (cs) {
    const res = await cs.get(key);
    return (res[key] as T | undefined) ?? fallback;
  }
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function storageSet<T>(key: string, value: T): Promise<void> {
  const cs = getChromeStorage();
  if (cs) {
    await cs.set({ [key]: value });
    return;
  }
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota/private mode errors
  }
}

export async function storageRemove(key: string): Promise<void> {
  const cs = getChromeStorage();
  if (cs) {
    await cs.remove(key);
    return;
  }
  try {
    globalThis.localStorage?.removeItem(key);
  } catch {
    // ignore
  }
}

export const STORAGE_KEYS = {
  AUTH_USER: 'dama:auth_user',
  FIRST_LOGIN_DONE: 'dama:first_login_done',
  RECENT_SEARCHES: 'dama:recent_searches',
  MOCK_VIDEOS: 'dama:mock_videos',
} as const;
