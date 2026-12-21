import type { RecentSearch, User, Video } from '../types';

export const MOCK_USER: User = {
  user_id: 'u_0001',
  google_sub: '109384756201928374655',
  email: 'jiwon@gmail.com',
  name: '이지은',
  created_at: '2026-12-01T09:00:00+09:00',
  last_login_at: new Date().toISOString(),
};

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

function daysAgo(days: number, hour = 14, minute = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const INITIAL_RECENT_SEARCHES: RecentSearch[] = [
  { keyword: '요약', searched_at: hoursAgo(1) },
  { keyword: '연말정산', searched_at: daysAgo(2) },
  { keyword: '청소기', searched_at: daysAgo(5) },
];

export const INITIAL_MOCK_VIDEOS: Video[] = [
  {
    video_id: 'v_0101',
    platform: 'youtube',
    platform_video_id: 'aB3xYz901',
    url: 'https://www.youtube.com/shorts/aB3xYz901',
    title: '회의록 3분 만에 끝내는 AI 요약 툴 3가지',
    channel_name: '일잘러 김대리',
    saved_at: hoursAgo(1.2),
    status: 'done',
    edited_at: null,
    ai_summary: '녹음 받아쓰기 앱, 문서 도구 AI, 챗봇 프롬프트를 조합해 회의록 정리를 3분으로 줄이는 방법',
    tags: [
      { id: 't_1', name: '회의록', source: 'ai' },
      { id: 't_2', name: 'AI툴', source: 'ai' },
      { id: 't_3', name: '업무팁', source: 'ai' },
    ],
    key_info: [
      { id: 'k_1', label: '주제', value: '회의록 정리 시간 줄이기', source: 'ai' },
      {
        id: 'k_2',
        label: '언급된 도구',
        value: '녹음 받아쓰기 앱, 문서 도구 AI 기능, 챗봇 프롬프트',
        source: 'ai',
      },
    ],
    transcript_lines: [
      {
        video_id: 'v_0101',
        seq: 1,
        start_sec: 0,
        end_sec: 18,
        text: '회의 끝나고 회의록 정리하느라 30분씩 쓰고 계신가요?',
        original_text: '회의 끝나고 회의록 정리하느라 30분씩 쓰고 계신가요?',
      },
      {
        video_id: 'v_0101',
        seq: 2,
        start_sec: 18,
        end_sec: 42,
        text: '첫 번째는 녹음 받아쓰기 앱이에요. 말한 사람별로 나눠서 글로 적어 줘요.',
        original_text: '첫 번째는 녹음 받아쓰기 앱이에요. 말한 사람별로 나눠서 글로 적어 줘요.',
      },
      {
        video_id: 'v_0101',
        seq: 3,
        start_sec: 42,
        end_sec: 65,
        text: '두 번째는 문서 도구의 AI 기능이에요. 버튼 하나만 누르면 할 일만 뽑아서 요약해 줘요.',
        original_text:
          '두 번째는 문서 도구의 AI 기능이에요. 버튼 하나만 누르면 할 일만 뽑아서 요약해 줘요.',
      },
      {
        video_id: 'v_0101',
        seq: 4,
        start_sec: 65,
        end_sec: 90,
        text: '세 번째는 챗봇 프롬프트예요. "세 줄로 요약하고 할 일을 표로 정리해 줘"라고 쓰면 돼요.',
        original_text:
          '세 번째는 챗봇 프롬프트예요. "세 줄로 요약하고 할 일을 표로 정리해 줘"라고 쓰면 돼요.',
      },
      {
        video_id: 'v_0101',
        seq: 5,
        start_sec: 90,
        end_sec: 105,
        text: '세 가지를 같이 쓰면 녹음부터 요약 공유까지 3분이면 끝나요.',
        original_text: '세 가지를 같이 쓰면 녹음부터 요약 공유까지 3분이면 끝나요.',
      },
    ],
  },
  {
    video_id: 'v_0102',
    platform: 'instagram',
    platform_video_id: 'C8xReel002',
    url: 'https://www.instagram.com/reel/C8xReel002/',
    title: '엑셀 VLOOKUP 말고 XLOOKUP 쓰는 법',
    channel_name: '엑셀하는 남자',
    saved_at: hoursAgo(3.5),
    status: 'done',
    edited_at: null,
    ai_summary: '열 위치가 바뀌어도 깨지지 않는 XLOOKUP 기본 문법과 오류 대체값 설정법',
    tags: [
      { id: 't_4', name: '엑셀', source: 'ai' },
      { id: 't_5', name: 'XLOOKUP', source: 'ai' },
      { id: 't_6', name: '업무자동화', source: 'ai' },
    ],
    key_info: [
      { id: 'k_3', label: '주제', value: 'VLOOKUP 대체 함수 XLOOKUP 활용', source: 'ai' },
      { id: 'k_4', label: '언급된 도구', value: 'Microsoft Excel, Google Sheets', source: 'ai' },
    ],
    transcript_lines: [
      {
        video_id: 'v_0102',
        seq: 1,
        start_sec: 0,
        end_sec: 14,
        text: '아직도 VLOOKUP 쓰다가 열 번호 세고 계신가요?',
        original_text: '아직도 VLOOKUP 쓰다가 열 번호 세고 계신가요?',
      },
      {
        video_id: 'v_0102',
        seq: 2,
        start_sec: 14,
        end_sec: 36,
        text: 'XLOOKUP은 찾을 값, 찾을 범위, 가져올 범위 세 칸만 넣으면 끝나요.',
        original_text: 'XLOOKUP은 찾을 값, 찾을 범위, 가져올 범위 세 칸만 넣으면 끝나요.',
      },
      {
        video_id: 'v_0102',
        seq: 3,
        start_sec: 36,
        end_sec: 55,
        text: '네 번째 칸에 "없음"이라고 넣어 두면 IFERROR도 따로 감쌀 필요가 없어요.',
        original_text: '네 번째 칸에 "없음"이라고 넣어 두면 IFERROR도 따로 감쌀 필요가 없어요.',
      },
    ],
  },
  {
    video_id: 'v_0103',
    platform: 'youtube',
    platform_video_id: 'tax2026Tip',
    url: 'https://www.youtube.com/shorts/tax2026Tip',
    title: '연말정산 놓치기 쉬운 공제 5가지',
    channel_name: '세무사 박쌤',
    saved_at: daysAgo(3, 16, 20),
    status: 'done',
    edited_at: null,
    tags: [
      { id: 't_7', name: '연말정산', source: 'ai' },
      { id: 't_8', name: '세액공제', source: 'ai' },
      { id: 't_9', name: '직장인', source: 'ai' },
    ],
    key_info: [
      { id: 'k_5', label: '주제', value: '직장인 연말정산 누락 공제 항목 체크', source: 'ai' },
      { id: 'k_6', label: '핵심 항목', value: '월세 세액공제, 안경·렌즈 구입비, 고향사랑기부제', source: 'ai' },
    ],
    transcript_lines: [
      {
        video_id: 'v_0103',
        seq: 1,
        start_sec: 0,
        end_sec: 16,
        text: '연말정산 간소화 서비스에 자동으로 안 잡히는 항목이 꽤 많아요.',
        original_text: '연말정산 간소화 서비스에 자동으로 안 잡히는 항목이 꽤 많아요.',
      },
      {
        video_id: 'v_0103',
        seq: 2,
        start_sec: 16,
        end_sec: 40,
        text: '안경이나 콘택트렌즈 구입비는 안경점에서 영수증을 따로 챙겨야 50만 원까지 공제돼요.',
        original_text:
          '안경이나 콘택트렌즈 구입비는 안경점에서 영수증을 따로 챙겨야 50만 원까지 공제돼요.',
      },
    ],
  },
  {
    video_id: 'v_0104',
    platform: 'tiktok',
    platform_video_id: '7319283746551',
    url: 'https://www.tiktok.com/@living_unni/video/7319283746551',
    title: '이사 2주 전에 꼭 할 일 체크리스트',
    channel_name: '살림하는 언니',
    saved_at: daysAgo(5, 11, 30),
    status: 'done',
    edited_at: null,
    tags: [
      { id: 't_10', name: '이사', source: 'ai' },
      { id: 't_11', name: '체크리스트', source: 'ai' },
      { id: 't_12', name: '생활정보', source: 'ai' },
    ],
    key_info: [
      { id: 'k_7', label: '주제', value: '이사 2주 전 사전 예약 및 정산 체크', source: 'ai' },
      { id: 'k_8', label: '핵심 항목', value: '사다리차 예약, 인터넷 이전, 도시가스 차단 예약', source: 'ai' },
    ],
    transcript_lines: [
      {
        video_id: 'v_0104',
        seq: 1,
        start_sec: 0,
        end_sec: 20,
        text: '이사 당일에 허둥대지 않으려면 딱 2주 전에 세 가지만 예약하세요.',
        original_text: '이사 당일에 허둥대지 않으려면 딱 2주 전에 세 가지만 예약하세요.',
      },
      {
        video_id: 'v_0104',
        seq: 2,
        start_sec: 20,
        end_sec: 48,
        text: '관리사무소에 엘리베이터 사용 예약하고, 도시가스 차단과 인터넷 이전 신청을 끝내 두세요.',
        original_text:
          '관리사무소에 엘리베이터 사용 예약하고, 도시가스 차단과 인터넷 이전 신청을 끝내 두세요.',
      },
    ],
  },
  {
    video_id: 'v_0105',
    platform: 'tiktok',
    platform_video_id: '7301122334455',
    url: 'https://www.tiktok.com/@ai_lab/video/7301122334455',
    title: '보고서 한 장으로 줄이는 프롬프트',
    channel_name: 'AI 활용연구소',
    saved_at: daysAgo(12, 18, 5),
    status: 'done',
    edited_at: null,
    tags: [
      { id: 't_13', name: '요약', source: 'ai' },
      { id: 't_14', name: '프롬프트', source: 'ai' },
      { id: 't_15', name: '보고서', source: 'ai' },
    ],
    key_info: [
      { id: 'k_9', label: '주제', value: '긴 문서를 1페이지 보고서로 압축하는 프롬프트', source: 'ai' },
    ],
    transcript_lines: [
      {
        video_id: 'v_0105',
        seq: 1,
        start_sec: 0,
        end_sec: 22,
        text: '긴 자료를 팀장님께 보고할 때는 결론, 근거 세 가지, 다음 액션 순서로 묶어 달라고 시키세요.',
        original_text:
          '긴 자료를 팀장님께 보고할 때는 결론, 근거 세 가지, 다음 액션 순서로 묶어 달라고 시키세요.',
      },
    ],
  },
  {
    video_id: 'v_0106',
    platform: 'instagram',
    platform_video_id: 'C7xPivot006',
    url: 'https://www.instagram.com/reel/C7xPivot006/',
    title: '엑셀 피벗으로 월별 표 만들기',
    channel_name: '엑셀하는 남자',
    saved_at: daysAgo(19, 10, 15),
    status: 'done',
    edited_at: null,
    tags: [
      { id: 't_16', name: '엑셀', source: 'ai' },
      { id: 't_17', name: '피벗테이블', source: 'ai' },
    ],
    key_info: [
      { id: 'k_10', label: '주제', value: '피벗 테이블로 월별 매출 자동 집계', source: 'ai' },
    ],
    transcript_lines: [
      {
        video_id: 'v_0106',
        seq: 1,
        start_sec: 0,
        end_sec: 25,
        text: '피벗으로 월별 요약 표를 한 번에 만들면 매달 수식 복사할 필요가 없어요.',
        original_text: '피벗으로 월별 요약 표를 한 번에 만들면 매달 수식 복사할 필요가 없어요.',
      },
    ],
  },
  {
    video_id: 'v_0107',
    platform: 'instagram',
    platform_video_id: 'C9xMoving07',
    url: 'https://www.instagram.com/reel/C9xMoving07/',
    title: '이사 업체 견적 비교할 때 꼭 물어볼 것',
    channel_name: '살림하는 언니',
    saved_at: new Date().toISOString(),
    status: 'processing',
    edited_at: null,
    tags: [],
    key_info: [],
    transcript_lines: [],
  },
  {
    video_id: 'v_0108',
    platform: 'tiktok',
    platform_video_id: '7399887766554',
    url: 'https://www.tiktok.com/@jazz_spoon/video/7399887766554',
    title: '잔잔한 새벽 카페 재즈 모음',
    channel_name: '재즈 한 스푼',
    saved_at: hoursAgo(2.1),
    status: 'no_speech',
    edited_at: null,
    tags: [
      { id: 't_18', name: '재즈', source: 'ai' },
      { id: 't_19', name: '카페음악', source: 'ai' },
      { id: 't_20', name: '공부할때', source: 'ai' },
    ],
    key_info: [],
    transcript_lines: [],
  },
  {
    video_id: 'v_0109',
    platform: 'instagram',
    platform_video_id: 'C9xPrivate09',
    url: 'https://www.instagram.com/reel/C9xPrivate09/',
    title: '자취방 수납 꿀팁 5가지',
    channel_name: '정리하는 자취생',
    saved_at: hoursAgo(4.0),
    status: 'unavailable',
    edited_at: null,
    tags: [
      { id: 't_21', name: '자취방', source: 'ai' },
      { id: 't_22', name: '수납꿀팁', source: 'ai' },
    ],
    key_info: [],
    transcript_lines: [],
  },
  {
    video_id: 'v_0110',
    platform: 'youtube',
    platform_video_id: 'packTrip10m',
    url: 'https://www.youtube.com/shorts/packTrip10m',
    title: '여름휴가 짐 10분 만에 싸는 법',
    channel_name: '여행 가는 날',
    saved_at: hoursAgo(5.2),
    status: 'retry_needed',
    edited_at: null,
    tags: [
      { id: 't_23', name: '여름휴가', source: 'ai' },
      { id: 't_24', name: '짐싸기', source: 'ai' },
    ],
    key_info: [],
    transcript_lines: [],
  },
];
