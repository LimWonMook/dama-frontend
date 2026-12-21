import type { Video } from '../types';
import { normalizeForSearch } from '../utils/format';

/**
 * 단어 유사도 기반 의미 검색 엔진 (추후 백엔드 임베딩 모델 + pgvector 코사인 유사도로 교체 예정)
 * - 현재는 한국어 도메인 의미 클러스터 + 2-gram 유사도를 결합해 관련 단어를 점수화합니다.
 */
export interface SemanticMatchResult {
  score: number;
  relatedTerms: string[];
}

/** 개념 클러스터: 같은 배열 안의 단어들은 높은 의미 유사도를 가짐 */
const CONCEPT_CLUSTERS: string[][] = [
  [
    '회의',
    '회의록',
    '미팅',
    '녹음',
    '요약',
    '정리',
    '보고서',
    '문서',
    '프롬프트',
    'ai',
    'ai툴',
    '인공지능',
    '챗봇',
    'gpt',
    '업무',
    '업무팁',
    '생산성',
    '자동화',
    '할일',
  ],
  [
    '엑셀',
    'excel',
    '스프레드시트',
    '함수',
    'vlookup',
    'xlookup',
    '피벗',
    '피벗테이블',
    '표',
    '매출',
    '집계',
    '수식',
    '데이터',
    '업무자동화',
  ],
  [
    '연말정산',
    '세금',
    '세액공제',
    '공제',
    '환급',
    '절세',
    '월세',
    '안경',
    '렌즈',
    '영수증',
    '세무',
    '직장인',
    '급여',
    '간소화',
  ],
  [
    '이사',
    '견적',
    '자취',
    '자취방',
    '원룸',
    '수납',
    '정리',
    '청소',
    '살림',
    '생활',
    '생활정보',
    '체크리스트',
    '사다리차',
    '도시가스',
    '인터넷',
  ],
  [
    '여행',
    '휴가',
    '여름휴가',
    '짐',
    '짐싸기',
    '패킹',
    '캐리어',
    '준비물',
    '일정',
  ],
  [
    '음악',
    '재즈',
    '카페',
    '카페음악',
    'bgm',
    '플레이리스트',
    '공부',
    '공부할때',
    '집중',
    '새벽',
    '잔잔한',
  ],
];

function getBigrams(str: string): Set<string> {
  const s = normalizeForSearch(str);
  const set = new Set<string>();
  if (s.length < 2) {
    if (s) set.add(s);
    return set;
  }
  for (let i = 0; i < s.length - 1; i++) {
    set.add(s.slice(i, i + 2));
  }
  return set;
}

function bigramSimilarity(a: string, b: string): number {
  const setA = getBigrams(a);
  const setB = getBigrams(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const item of setA) {
    if (setB.has(item)) inter += 1;
  }
  return (2 * inter) / (setA.size + setB.size);
}

/** 검색어와 연관된 개념 단어 집합 추출 */
export function expandRelatedTerms(query: string): string[] {
  const tokens = query
    .trim()
    .split(/\s+/)
    .map(normalizeForSearch)
    .filter(Boolean);

  const related = new Set<string>();
  for (const token of tokens) {
    for (const cluster of CONCEPT_CLUSTERS) {
      const hit = cluster.some(
        (word) =>
          word.includes(token) || token.includes(word) || bigramSimilarity(token, word) >= 0.5,
      );
      if (hit) {
        for (const word of cluster) {
          if (word !== token) related.add(word);
        }
      }
    }
  }
  return Array.from(related);
}

/**
 * 비디오와 검색어 간의 의미 유사도 계산 (0 ~ 1)
 * - 추후 임베딩 벡터 기반 cosineSimilarity(queryVec, videoVec)로 1:1 대체 가능
 */
export function computeVideoSemanticSimilarity(
  video: Video,
  query: string,
): SemanticMatchResult {
  const corpus = [
    video.title,
    video.ai_summary ?? '',
    ...video.tags.map((t) => t.name),
    ...video.key_info.map((k) => `${k.label} ${k.value}`),
    ...video.transcript_lines.map((l) => l.text),
  ].join(' ');
  const normCorpus = normalizeForSearch(corpus);

  const relatedCandidates = expandRelatedTerms(query);
  const matchedRelated: string[] = [];

  for (const term of relatedCandidates) {
    if (normCorpus.includes(term)) {
      matchedRelated.push(term);
    }
  }

  if (matchedRelated.length > 0) {
    // 관련어 일치 수에 따라 0.68 ~ 0.94 사이 유사도 산출
    const score = Math.min(0.94, 0.64 + matchedRelated.length * 0.08);
    return { score, relatedTerms: matchedRelated.slice(0, 3) };
  }

  // 클러스터에 없는 단어라도 제목/태그와 2-gram 유사도가 높으면 관련 결과로 추천
  const titleSim = bigramSimilarity(query, video.title);
  const bestTagSim = video.tags.reduce(
    (max, t) => Math.max(max, bigramSimilarity(query, t.name)),
    0,
  );
  const best = Math.max(titleSim, bestTagSim);
  if (best >= 0.34) {
    return { score: Math.min(0.82, 0.5 + best * 0.5), relatedTerms: [] };
  }

  return { score: 0, relatedTerms: [] };
}
