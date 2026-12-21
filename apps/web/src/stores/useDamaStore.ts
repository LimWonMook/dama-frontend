import { create } from 'zustand';
import {
  damaApi,
  INITIAL_MOCK_VIDEOS,
  INITIAL_RECENT_SEARCHES,
  MOCK_USER,
  STORAGE_KEYS,
  storageGet,
  storageSet,
  type Platform,
  type PlatformFilter,
  type RecentSearch,
  type SearchResultItem,
  type UpdateVideoRequest,
  type User,
  type Video,
} from '@dama/shared';

import type { ExtensionPreviewTab } from '../features/extension-preview/ExtensionPreviewView';

export type LoginReason = 'default' | 'need-login' | 'expired';

export interface LibraryFolder {
  id: string;
  platform: Platform;
  name: string;
}

const FOLDERS_STORAGE_KEY = 'dama:custom_folders';
const TAGS_STORAGE_KEY = 'dama:sidebar_tags';

const DEFAULT_FOLDERS: LibraryFolder[] = [
  { id: 'f_yt_1', platform: 'youtube', name: '업무 · AI 툴' },
  { id: 'f_ig_1', platform: 'instagram', name: '엑셀 꿀팁' },
  { id: 'f_tt_1', platform: 'tiktok', name: '생활 · 이사' },
];

const DEFAULT_SIDEBAR_TAGS = ['AI툴', '업무팁', '엑셀', '연말정산', '생활정보'];

interface DamaWebState {
  // Extension Preview Mode (웹 링크 1개로 SCR-02~05까지 함께 확인)
  extensionPreviewTab: ExtensionPreviewTab | null;
  setExtensionPreviewTab: (tab: ExtensionPreviewTab | null) => void;

  // Custom Folders & Sidebar Tags
  folders: LibraryFolder[];
  selectedFolderId: string | null;
  sidebarTags: string[];
  addFolder: (platform: Platform, name: string) => Promise<void>;
  updateFolder: (id: string, name: string) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  selectFolder: (folder: LibraryFolder | null) => Promise<void>;
  addSidebarTag: (tag: string) => Promise<void>;
  updateSidebarTag: (oldTag: string, nextTag: string) => Promise<void>;
  deleteSidebarTag: (tag: string) => Promise<void>;

  // Auth
  user: User | null;
  authChecked: boolean;
  loginReason: LoginReason;
  loginError: string | null;
  isLoggingIn: boolean;

  // Videos & List
  videos: Video[];
  totalCount: number;
  nextCursor: string | null;
  platform: PlatformFilter;
  selectedVideoId: string | null;
  isLoadingList: boolean;
  listError: string | null;
  mobileDetailOpen: boolean;

  // Search
  query: string;
  searchTerms: string[];
  searchResults: SearchResultItem[];
  isSearching: boolean;
  recentSearches: RecentSearch[];
  searchDetailVideoId: string | null;
  platformCounts: Record<string, number>;

  // Edit & Delete
  isEditing: boolean;
  deleteTargetId: string | null;

  // Actions
  init: () => Promise<void>;
  login: (opts?: { forceFail?: boolean }) => Promise<void>;
  logout: (reason?: LoginReason) => Promise<void>;
  setLoginReason: (reason: LoginReason) => void;
  setLoginError: (err: string | null) => void;

  fetchVideos: (opts?: { append?: boolean }) => Promise<void>;
  setPlatform: (platform: PlatformFilter) => Promise<void>;
  selectVideo: (videoId: string | null, openMobile?: boolean) => void;
  closeMobileDetail: () => void;

  setQuery: (q: string) => void;
  executeSearch: (q: string, saveRecent?: boolean, overrideTerms?: string[]) => Promise<void>;
  addSearchTerm: (term: string) => Promise<void>;
  removeSearchTerm: (term: string) => Promise<void>;
  clearSearch: () => void;
  removeRecentSearch: (keyword: string) => Promise<void>;
  clearAllRecentSearches: () => Promise<void>;
  openSearchDetail: (videoId: string) => void;
  closeSearchDetail: () => void;

  startEdit: () => void;
  cancelEdit: () => void;
  saveEdit: (videoId: string, payload: UpdateVideoRequest) => Promise<void>;

  requestDelete: (videoId: string) => void;
  cancelDelete: () => void;
  confirmDelete: () => Promise<void>;

  retryVideo: (videoId: string) => Promise<void>;
  simulateEmptyList: () => Promise<void>;
  simulateListLoading: () => void;
  simulateListError: () => void;
  resetDemoData: () => Promise<void>;
}

export const useDamaStore = create<DamaWebState>((set, get) => ({
  extensionPreviewTab: null,
  setExtensionPreviewTab: (tab) => set({ extensionPreviewTab: tab }),

  folders: DEFAULT_FOLDERS,
  selectedFolderId: null,
  sidebarTags: DEFAULT_SIDEBAR_TAGS,

  addFolder: async (platform, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const next: LibraryFolder[] = [
      ...get().folders,
      { id: `f_${Date.now()}`, platform, name: trimmed },
    ];
    await storageSet(FOLDERS_STORAGE_KEY, next);
    set({ folders: next });
  },

  updateFolder: async (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const next = get().folders.map((f) => (f.id === id ? { ...f, name: trimmed } : f));
    await storageSet(FOLDERS_STORAGE_KEY, next);
    set({ folders: next });
  },

  deleteFolder: async (id) => {
    const next = get().folders.filter((f) => f.id !== id);
    await storageSet(FOLDERS_STORAGE_KEY, next);
    set((state) => ({
      folders: next,
      selectedFolderId: state.selectedFolderId === id ? null : state.selectedFolderId,
    }));
  },

  selectFolder: async (folder) => {
    if (!folder) {
      set({ selectedFolderId: null });
      return;
    }
    set({ selectedFolderId: folder.id, query: '', searchResults: [], searchDetailVideoId: null });
    await get().setPlatform(folder.platform);
  },

  addSidebarTag: async (tag) => {
    const cleaned = tag.replace(/^#/, '').trim();
    if (!cleaned || get().sidebarTags.includes(cleaned)) return;
    const next = [...get().sidebarTags, cleaned];
    await storageSet(TAGS_STORAGE_KEY, next);
    set({ sidebarTags: next });
  },

  updateSidebarTag: async (oldTag, nextTag) => {
    const cleaned = nextTag.replace(/^#/, '').trim();
    if (!cleaned) return;
    const next = get().sidebarTags.map((t) => (t === oldTag ? cleaned : t));
    await storageSet(TAGS_STORAGE_KEY, next);
    set({ sidebarTags: next });
  },

  deleteSidebarTag: async (tag) => {
    const next = get().sidebarTags.filter((t) => t !== tag);
    await storageSet(TAGS_STORAGE_KEY, next);
    set({ sidebarTags: next });
  },

  user: null,
  authChecked: false,
  loginReason: 'default',
  loginError: null,
  isLoggingIn: false,

  videos: [],
  totalCount: 0,
  nextCursor: null,
  platform: 'all',
  selectedVideoId: null,
  isLoadingList: false,
  listError: null,
  mobileDetailOpen: false,

  query: '',
  searchTerms: [],
  searchResults: [],
  isSearching: false,
  recentSearches: [],
  searchDetailVideoId: null,
  platformCounts: { all: 0, youtube: 0, instagram: 0, tiktok: 0, other: 0 },

  isEditing: false,
  deleteTargetId: null,

  init: async () => {
    const params = new URLSearchParams(window.location.search);
    const screenParam = params.get('screen');
    const reasonParam = params.get('reason');

    let user = await damaApi.getCurrentUser();
    // 프리뷰 편의성: 별도 screen=login 지정이 없으면 기본 로그인 상태로 진입
    if (!user && screenParam !== 'login') {
      user = MOCK_USER;
      await storageSet(STORAGE_KEYS.AUTH_USER, user);
    }

    const recent = await storageGet<RecentSearch[]>(
      STORAGE_KEYS.RECENT_SEARCHES,
      INITIAL_RECENT_SEARCHES,
    );
    const savedFolders = await storageGet<LibraryFolder[]>(FOLDERS_STORAGE_KEY, DEFAULT_FOLDERS);
    const savedTags = await storageGet<string[]>(TAGS_STORAGE_KEY, DEFAULT_SIDEBAR_TAGS);

    const loginReason: LoginReason =
      reasonParam === 'need-login' || reasonParam === 'expired' ? reasonParam : 'default';

    set({
      user: screenParam === 'login' ? null : user,
      authChecked: true,
      loginReason,
      recentSearches: recent,
      folders: savedFolders,
      sidebarTags: savedTags,
    });

    if (screenParam !== 'login' && user) {
      await get().fetchVideos();
    }
  },

  login: async (opts) => {
    set({ isLoggingIn: true, loginError: null });
    try {
      if (opts?.forceFail) {
        throw new Error('로그인을 끝내지 못했어요. 다시 눌러 주세요');
      }
      const res = await damaApi.loginWithGoogle();
      set({ user: res.user, isLoggingIn: false, loginReason: 'default', loginError: null });
      await get().fetchVideos();
    } catch (err) {
      set({
        isLoggingIn: false,
        loginError: err instanceof Error ? err.message : '로그인을 끝내지 못했어요. 다시 눌러 주세요',
      });
    }
  },

  logout: async (reason = 'default') => {
    await damaApi.logout();
    set({
      user: null,
      loginReason: reason,
      loginError: null,
      isEditing: false,
      deleteTargetId: null,
      searchDetailVideoId: null,
      query: '',
      searchResults: [],
    });
  },

  setLoginReason: (reason) => set({ loginReason: reason }),
  setLoginError: (err) => set({ loginError: err }),

  fetchVideos: async (opts) => {
    const { platform, nextCursor, videos, selectedVideoId } = get();
    set({ isLoadingList: true, listError: null });
    try {
      const [res, allRes] = await Promise.all([
        damaApi.listVideos({
          platform,
          cursor: opts?.append ? nextCursor : null,
          limit: 20,
        }),
        damaApi.listVideos({ platform: 'all', limit: 200 }),
      ]);
      const counts: Record<string, number> = {
        all: allRes.items.length,
        youtube: 0,
        instagram: 0,
        tiktok: 0,
        other: 0,
      };
      for (const v of allRes.items) {
        counts[v.platform] = (counts[v.platform] ?? 0) + 1;
      }

      const merged = opts?.append ? [...videos, ...res.items] : res.items;
      const stillExists = merged.some((v) => v.video_id === selectedVideoId);
      set({
        videos: merged,
        totalCount: res.total_count,
        nextCursor: res.next_cursor,
        platformCounts: counts,
        selectedVideoId: stillExists ? selectedVideoId : (merged[0]?.video_id ?? null),
        isLoadingList: false,
      });
    } catch (err) {
      set({
        isLoadingList: false,
        listError: err instanceof Error ? err.message : '목록을 불러오지 못했어요',
      });
    }
  },

  setPlatform: async (platform) => {
    set({ platform, isEditing: false });
    const { query, searchTerms } = get();
    if (searchTerms.length > 0 || query.trim()) {
      await get().executeSearch(query, false);
    } else {
      await get().fetchVideos();
    }
  },

  selectVideo: (videoId, openMobile = true) => {
    set({
      selectedVideoId: videoId,
      isEditing: false,
      mobileDetailOpen: openMobile && Boolean(videoId),
    });
  },

  closeMobileDetail: () => set({ mobileDetailOpen: false }),

  setQuery: (q) => set({ query: q }),

  executeSearch: async (q, saveRecent = true, overrideTerms) => {
    const trimmed = q.trim();
    const baseTerms = overrideTerms ?? get().searchTerms;
    const combinedTerms = trimmed
      ? Array.from(new Set([...baseTerms, trimmed]))
      : baseTerms;

    set({ query: q, isEditing: false, searchDetailVideoId: null });
    if (combinedTerms.length === 0) {
      set({ searchResults: [], isSearching: false });
      await get().fetchVideos();
      return;
    }

    set({ isSearching: true });
    try {
      const res = await damaApi.searchVideos({
        q: combinedTerms.join(' '),
        terms: combinedTerms,
        platform: get().platform,
      });
      const firstId = res.items[0]?.video.video_id ?? null;

      let nextRecent = get().recentSearches;
      if (saveRecent && trimmed && res.total_count > 0) {
        const filtered = nextRecent.filter((r) => r.keyword !== trimmed);
        nextRecent = [{ keyword: trimmed, searched_at: new Date().toISOString() }, ...filtered].slice(
          0,
          5,
        );
        await storageSet(STORAGE_KEYS.RECENT_SEARCHES, nextRecent);
      }

      set({
        searchResults: res.items,
        platformCounts: res.platform_counts,
        selectedVideoId: firstId,
        recentSearches: nextRecent,
        isSearching: false,
      });
    } catch {
      set({ isSearching: false });
    }
  },

  addSearchTerm: async (term) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    const prev = get().searchTerms;
    const nextTerms = prev.includes(trimmed) ? prev : [...prev, trimmed];

    const filteredRecent = get().recentSearches.filter((r) => r.keyword !== trimmed);
    const nextRecent = [
      { keyword: trimmed, searched_at: new Date().toISOString() },
      ...filteredRecent,
    ].slice(0, 5);
    await storageSet(STORAGE_KEYS.RECENT_SEARCHES, nextRecent);

    set({ searchTerms: nextTerms, query: '', recentSearches: nextRecent });
    await get().executeSearch('', false, nextTerms);
  },

  removeSearchTerm: async (term) => {
    const nextTerms = get().searchTerms.filter((t) => t !== term);
    set({ searchTerms: nextTerms });
    if (nextTerms.length === 0 && !get().query.trim()) {
      set({ searchResults: [], searchDetailVideoId: null });
      await get().fetchVideos();
    } else {
      await get().executeSearch(get().query, false, nextTerms);
    }
  },

  clearSearch: () => {
    set({
      query: '',
      searchTerms: [],
      searchResults: [],
      searchDetailVideoId: null,
      isEditing: false,
    });
    void get().fetchVideos();
  },

  removeRecentSearch: async (keyword) => {
    const next = get().recentSearches.filter((r) => r.keyword !== keyword);
    await storageSet(STORAGE_KEYS.RECENT_SEARCHES, next);
    set({ recentSearches: next });
  },

  clearAllRecentSearches: async () => {
    await storageSet(STORAGE_KEYS.RECENT_SEARCHES, []);
    set({ recentSearches: [] });
  },

  openSearchDetail: (videoId) => {
    set({ selectedVideoId: videoId, searchDetailVideoId: videoId, isEditing: false });
  },

  closeSearchDetail: () => {
    set({ searchDetailVideoId: null });
  },

  startEdit: () => set({ isEditing: true }),
  cancelEdit: () => set({ isEditing: false }),

  saveEdit: async (videoId, payload) => {
    const updated = await damaApi.updateVideo(videoId, payload);
    set((state) => ({
      videos: state.videos.map((v) => (v.video_id === videoId ? updated : v)),
      searchResults: state.searchResults.map((r) =>
        r.video.video_id === videoId ? { ...r, video: updated } : r,
      ),
      isEditing: false,
    }));
  },

  requestDelete: (videoId) => set({ deleteTargetId: videoId }),
  cancelDelete: () => set({ deleteTargetId: null }),

  confirmDelete: async () => {
    const { deleteTargetId, videos, searchResults, query } = get();
    if (!deleteTargetId) return;

    await damaApi.deleteVideo(deleteTargetId);

    const isSearchMode = Boolean(query.trim());
    if (isSearchMode) {
      const idx = searchResults.findIndex((r) => r.video.video_id === deleteTargetId);
      const nextResults = searchResults.filter((r) => r.video.video_id !== deleteTargetId);
      const nextSelected =
        nextResults[idx]?.video.video_id ?? nextResults[idx - 1]?.video.video_id ?? null;

      set({
        searchResults: nextResults,
        videos: videos.filter((v) => v.video_id !== deleteTargetId),
        totalCount: Math.max(0, get().totalCount - 1),
        selectedVideoId: nextSelected,
        deleteTargetId: null,
        isEditing: false,
        searchDetailVideoId: null,
      });
      return;
    }

    const idx = videos.findIndex((v) => v.video_id === deleteTargetId);
    const nextVideos = videos.filter((v) => v.video_id !== deleteTargetId);
    const nextSelected = nextVideos[idx]?.video_id ?? nextVideos[idx - 1]?.video_id ?? null;

    set({
      videos: nextVideos,
      totalCount: Math.max(0, get().totalCount - 1),
      selectedVideoId: nextSelected,
      deleteTargetId: null,
      isEditing: false,
    });
  },

  retryVideo: async (videoId) => {
    const updated = await damaApi.retryVideo(videoId);
    set((state) => ({
      videos: state.videos.map((v) => (v.video_id === videoId ? updated : v)),
    }));

    // Mock 백그라운드 완료 시뮬레이션 (2.5초 후 새로고침 없이 done으로 자동 전환 · NOT-02)
    window.setTimeout(async () => {
      const current = get().videos.find((v) => v.video_id === videoId);
      if (!current || current.status !== 'processing') return;
      const completed: Video = {
        ...current,
        status: 'done',
        key_info:
          current.key_info.length > 0
            ? current.key_info
            : [{ id: `k_${Date.now()}`, label: '주제', value: current.title, source: 'ai' }],
        transcript_lines:
          current.transcript_lines.length > 0
            ? current.transcript_lines
            : [
                {
                  video_id: current.video_id,
                  seq: 1,
                  start_sec: 0,
                  end_sec: 15,
                  text: '다시 시도한 영상의 받아쓰기가 완료되었어요.',
                  original_text: '다시 시도한 영상의 받아쓰기가 완료되었어요.',
                },
                {
                  video_id: current.video_id,
                  seq: 2,
                  start_sec: 15,
                  end_sec: 35,
                  text: '이제 키워드 검색과 문장 단위 수정, 장면부터 보기를 바로 사용할 수 있어요.',
                  original_text:
                    '이제 키워드 검색과 문장 단위 수정, 장면부터 보기를 바로 사용할 수 있어요.',
                },
              ],
      };
      const nextAll = get().videos.map((v) => (v.video_id === videoId ? completed : v));
      await damaApi.resetMockData(nextAll);
      set({ videos: nextAll });
    }, 2500);
  },

  simulateEmptyList: async () => {
    await damaApi.resetMockData([]);
    set({
      videos: [],
      totalCount: 0,
      nextCursor: null,
      platform: 'all',
      query: '',
      searchResults: [],
      searchDetailVideoId: null,
      selectedVideoId: null,
      isEditing: false,
      listError: null,
      isLoadingList: false,
    });
  },

  simulateListLoading: () => {
    set({
      query: '',
      searchDetailVideoId: null,
      listError: null,
      isLoadingList: true,
    });
  },

  simulateListError: () => {
    set({
      query: '',
      searchDetailVideoId: null,
      isLoadingList: false,
      listError: '목록을 불러오지 못했어요',
    });
  },

  resetDemoData: async () => {
    await damaApi.resetMockData(INITIAL_MOCK_VIDEOS);
    await storageSet(STORAGE_KEYS.RECENT_SEARCHES, INITIAL_RECENT_SEARCHES);
    set({
      platform: 'all',
      query: '',
      searchResults: [],
      searchDetailVideoId: null,
      isEditing: false,
      deleteTargetId: null,
      listError: null,
      isLoadingList: false,
      recentSearches: INITIAL_RECENT_SEARCHES,
    });
    await get().fetchVideos();
  },
}));
