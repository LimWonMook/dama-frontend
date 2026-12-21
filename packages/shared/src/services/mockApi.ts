import { INITIAL_MOCK_VIDEOS, MOCK_USER } from '../mocks/fixtures';
import type {
  AuthResponse,
  CheckVideoResponse,
  DamaApiClient,
  ListVideosParams,
  ListVideosResponse,
  SaveVideoRequest,
  SearchResultItem,
  SearchVideosParams,
  SearchVideosResponse,
  UpdateVideoRequest,
  User,
  Video,
} from '../types';
import { normalizeForSearch } from '../utils/format';
import { computeVideoSemanticSimilarity } from './semanticSearch';
import { STORAGE_KEYS, storageGet, storageRemove, storageSet } from './storage';

export interface MockApiOptions {
  /** 네트워크 지연 시뮬레이션 (ms) */
  delayMs?: number;
  /** 에러 시뮬레이션 플래그 */
  forceError?: boolean;
}

function wait(ms: number) {
  return ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();
}

export class MockApiClient implements DamaApiClient {
  private options: MockApiOptions;

  constructor(options: MockApiOptions = {}) {
    this.options = options;
  }

  setOptions(next: Partial<MockApiOptions>) {
    this.options = { ...this.options, ...next };
  }

  private async loadVideos(): Promise<Video[]> {
    const stored = await storageGet<Video[] | null>(STORAGE_KEYS.MOCK_VIDEOS, null);
    if (stored) return stored;
    await storageSet(STORAGE_KEYS.MOCK_VIDEOS, INITIAL_MOCK_VIDEOS);
    return [...INITIAL_MOCK_VIDEOS];
  }

  private async saveVideos(videos: Video[]): Promise<void> {
    await storageSet(STORAGE_KEYS.MOCK_VIDEOS, videos);
  }

  async resetMockData(videos: Video[] = INITIAL_MOCK_VIDEOS): Promise<void> {
    await this.saveVideos(videos);
  }

  async loginWithGoogle(): Promise<AuthResponse> {
    await wait(this.options.delayMs ?? 180);
    if (this.options.forceError) {
      throw new Error('로그인을 끝내지 못했어요. 다시 눌러 주세요');
    }
    const firstDone = await storageGet<boolean>(STORAGE_KEYS.FIRST_LOGIN_DONE, false);
    const user: User = { ...MOCK_USER, last_login_at: new Date().toISOString() };
    await storageSet(STORAGE_KEYS.AUTH_USER, user);
    return {
      user,
      access_token: 'mock_token_dama_v1',
      is_first_login: !firstDone,
    };
  }

  async markPinGuideSeen(): Promise<void> {
    await storageSet(STORAGE_KEYS.FIRST_LOGIN_DONE, true);
  }

  async logout(): Promise<void> {
    await storageRemove(STORAGE_KEYS.AUTH_USER);
  }

  async getCurrentUser(): Promise<User | null> {
    return storageGet<User | null>(STORAGE_KEYS.AUTH_USER, null);
  }

  async checkVideoSaved(url: string): Promise<CheckVideoResponse> {
    const videos = await this.loadVideos();
    const found = videos.find((v) => v.url === url);
    if (!found) return { saved: false };
    return { saved: true, video_id: found.video_id, status: found.status };
  }

  async saveVideo(payload: SaveVideoRequest): Promise<Video> {
    await wait(this.options.delayMs ?? 150);
    if (this.options.forceError) {
      throw new Error('연결이 불안정해요. 잠시 뒤 다시 시도해 주세요');
    }
    const videos = await this.loadVideos();
    const duplicate = videos.find(
      (v) => v.platform === payload.platform && v.platform_video_id === payload.platform_video_id,
    );
    if (duplicate) return duplicate;

    const created: Video = {
      video_id: `v_${Date.now()}`,
      platform: payload.platform,
      platform_video_id: payload.platform_video_id,
      url: payload.url,
      title: payload.title || '저장한 쇼츠 영상',
      channel_name: payload.channel_name || '알 수 없는 채널',
      thumbnail_url: payload.thumbnail_url,
      saved_at: new Date().toISOString(),
      status: 'processing',
      edited_at: null,
      watch_segment: payload.watch_segment,
      tags: [],
      key_info: [],
      transcript_lines: [],
    };
    await this.saveVideos([created, ...videos]);
    return created;
  }

  async listVideos(params: ListVideosParams = {}): Promise<ListVideosResponse> {
    await wait(this.options.delayMs ?? 120);
    if (this.options.forceError) {
      throw new Error('목록을 불러오지 못했어요');
    }
    const { platform = 'all', cursor = null, limit = 20 } = params;
    const all = await this.loadVideos();
    const sorted = [...all].sort(
      (a, b) => new Date(b.saved_at).getTime() - new Date(a.saved_at).getTime(),
    );
    const filtered =
      platform === 'all' ? sorted : sorted.filter((v) => v.platform === platform);

    const startIdx = cursor ? Math.max(0, Number(cursor) || 0) : 0;
    const page = filtered.slice(startIdx, startIdx + limit);
    const nextCursor = startIdx + limit < filtered.length ? String(startIdx + limit) : null;

    return {
      items: page,
      total_count: filtered.length,
      next_cursor: nextCursor,
    };
  }

  async searchVideos(params: SearchVideosParams): Promise<SearchVideosResponse> {
    await wait(this.options.delayMs ?? 100);
    if (this.options.forceError) {
      throw new Error('연결이 불안정해요. 잠시 뒤 다시 시도해 주세요');
    }
    const { q, terms, platform = 'all' } = params;
    const activeTerms = (terms && terms.length > 0 ? terms : q.trim() ? [q.trim()] : [])
      .map((t) => t.trim())
      .filter(Boolean);

    if (activeTerms.length === 0) {
      return { query: q, items: [], total_count: 0, platform_counts: { all: 0 } };
    }

    const all = await this.loadVideos();
    const sorted = [...all].sort(
      (a, b) => new Date(b.saved_at).getTime() - new Date(a.saved_at).getTime(),
    );

    const allMatched: SearchResultItem[] = [];

    for (const video of sorted) {
      let allTermsMatched = true;
      let totalMatchCount = 0;
      let anySemantic = false;
      let minScore = 1;
      let firstSnippet: string | undefined;
      let firstTag: string | undefined;
      const lineSeqSet = new Set<number>();
      const relatedTermsSet = new Set<string>();

      for (const term of activeTerms) {
        const normT = normalizeForSearch(term);
        const titleMatch = normalizeForSearch(video.title).includes(normT);
        const matchedLines = video.transcript_lines.filter((line) =>
          normalizeForSearch(line.text).includes(normT),
        );
        const matchedTag = video.tags.find((t) => normalizeForSearch(t.name).includes(normT));

        if (!titleMatch && matchedLines.length === 0 && !matchedTag) {
          const semantic = computeVideoSemanticSimilarity(video, term);
          if (semantic.score >= 0.55) {
            anySemantic = true;
            minScore = Math.min(minScore, semantic.score);
            semantic.relatedTerms.forEach((rt) => relatedTermsSet.add(rt));
            if (!firstSnippet) firstSnippet = video.transcript_lines[0]?.text;
          } else {
            allTermsMatched = false;
            break;
          }
        } else {
          if (!firstSnippet && matchedLines[0]) firstSnippet = matchedLines[0].text;
          if (!firstTag && matchedLines.length === 0 && matchedTag) firstTag = matchedTag.name;
          for (const line of matchedLines) {
            lineSeqSet.add(line.seq);
            const normText = normalizeForSearch(line.text);
            let pos = 0;
            while ((pos = normText.indexOf(normT, pos)) !== -1) {
              totalMatchCount += 1;
              pos += normT.length;
            }
          }
          if (matchedLines.length === 0) totalMatchCount += 1;
        }
      }

      if (!allTermsMatched) continue;

      allMatched.push({
        video,
        matched_snippet: firstSnippet,
        matched_tag: firstSnippet ? undefined : firstTag,
        match_count: Math.max(1, totalMatchCount),
        matched_line_seqs: Array.from(lineSeqSet),
        is_semantic_match: anySemantic,
        similarity_score: anySemantic ? minScore : 1,
        related_terms: Array.from(relatedTermsSet).slice(0, 3),
      });
    }

    // 플랫폼별 개수 집계 (필터 적용 전)
    const platform_counts: Record<string, number> = {
      all: allMatched.length,
      youtube: 0,
      instagram: 0,
      tiktok: 0,
      other: 0,
    };
    for (const item of allMatched) {
      platform_counts[item.video.platform] = (platform_counts[item.video.platform] ?? 0) + 1;
    }

    const scopedResults =
      platform === 'all'
        ? allMatched
        : allMatched.filter((item) => item.video.platform === platform);

    // 직접 일치 우선, 그 다음 유사도 높은 순 정렬
    scopedResults.sort((a, b) => (b.similarity_score ?? 0) - (a.similarity_score ?? 0));

    return {
      query: activeTerms.join(' '),
      items: scopedResults,
      total_count: scopedResults.length,
      platform_counts,
    };
  }

  async getVideo(videoId: string): Promise<Video> {
    const videos = await this.loadVideos();
    const found = videos.find((v) => v.video_id === videoId);
    if (!found) throw new Error('영상을 찾을 수 없어요');
    return found;
  }

  async updateVideo(videoId: string, payload: UpdateVideoRequest): Promise<Video> {
    await wait(this.options.delayMs ?? 120);
    const videos = await this.loadVideos();
    const idx = videos.findIndex((v) => v.video_id === videoId);
    if (idx === -1) throw new Error('영상을 찾을 수 없어요');

    const prev = videos[idx];
    const updatedLines = payload.transcript_lines
      ? prev.transcript_lines
          .map((line) => {
            const next = payload.transcript_lines!.find((x) => x.seq === line.seq);
            return next ? { ...line, text: next.text.trim() } : line;
          })
          .filter((line) => line.text.length > 0)
      : prev.transcript_lines;

    const updated: Video = {
      ...prev,
      title: payload.title.trim(),
      tags: payload.tags,
      key_info: payload.key_info ?? prev.key_info,
      transcript_lines: updatedLines,
      memo: payload.memo ?? prev.memo,
      edited_at: new Date().toISOString(),
    };

    const nextList = [...videos];
    nextList[idx] = updated;
    await this.saveVideos(nextList);
    return updated;
  }

  async deleteVideo(videoId: string): Promise<void> {
    await wait(this.options.delayMs ?? 100);
    const videos = await this.loadVideos();
    await this.saveVideos(videos.filter((v) => v.video_id !== videoId));
  }

  async retryVideo(videoId: string): Promise<Video> {
    await wait(this.options.delayMs ?? 120);
    const videos = await this.loadVideos();
    const idx = videos.findIndex((v) => v.video_id === videoId);
    if (idx === -1) throw new Error('영상을 찾을 수 없어요');

    const updated: Video = { ...videos[idx], status: 'processing' };
    const nextList = [...videos];
    nextList[idx] = updated;
    await this.saveVideos(nextList);
    return updated;
  }
}
