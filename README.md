# 담아 (Dama) — 프론트엔드 & 크롬 확장 프로그램

유튜브 쇼츠·인스타 릴스·틱톡 영상을 원클릭으로 받아써 저장하고, 기억나는 단어나 비슷한 표현으로 다시 찾는 서비스 **담아**의 웹앱 및 Chrome Extension(Manifest V3) 워크스페이스입니다.

---

## 1. 프로젝트 구조

```text
담아/
├── packages/shared/            # 공통 --da-* 디자인 토큰, 도메인·API 타입, Mock API, 단어 유사도 검색, 공통 UI 컴포넌트
├── apps/web/                   # React + TypeScript + Vite 대시보드 웹앱 (SCR-01, 06~14 + 확장 통합 프리뷰)
├── apps/extension/             # TypeScript Chrome Extension MV3 (SCR-02, 03·04 Shadow DOM, 05 팝업, Background)
├── 담아_화면설계서_HTML/         # [읽기 전용] 원본 화면설계서 HTML 및 code/ 마크업 참고
└── 담아_화면설계서_피그잼용_이미지/ # [읽기 전용] 원본 화면설계서 PNG 참고
```

- **기술 스택**: React 19, TypeScript, Vite 6, CSS Modules (`--da-*` 디자인 토큰), Zustand, Chrome Extension Manifest V3
- **백엔드 연동 대비**: `packages/shared/src/services/`에 `MockApiClient`와 Fastify용 `HttpApiClient` 인터페이스가 분리되어 있어, 추후 Node.js + Fastify + PostgreSQL 백엔드 및 임베딩 모델 연동 시 쉽게 교체할 수 있습니다.

---

## 2. 프리뷰 실행 방법

### 2-1. 최초 1회 설치
```powershell
npm install
```

### 2-2. 로컬 실행 (웹앱 + 확장 통합 프리뷰)
```powershell
# 웹앱 실행 (http://localhost:5173)
# 하단 프리뷰 바에서 SCR-01~14 및 확장 화면(SCR-02, 03·04, 05) 전체 확인 가능
npm run dev
```

```powershell
# 확장 프로그램 단독 브라우저 프리뷰 (http://localhost:5174)
npm run dev:ext
```

### 2-3. 프로덕션 빌드 및 크롬 확장 실제 설치 테스트
```powershell
# 전체 타입 체크
npm run typecheck

# 웹앱(apps/web/dist) + 크롬 확장 MV3(apps/extension/dist) 동시 빌드
npm run build
```
- **크롬 확장 로드 방법**:
  1. 크롬 주소창에 `chrome://extensions` 입력
  2. 우측 상단 **개발자 모드** 활성화
  3. **압축해제된 확장 프로그램을 로드합니다** 클릭 → `apps/extension/dist` 폴더 선택

---

## 3. 팀원에게 프리뷰 링크로 공유하는 방법 (임시 HTTPS 터널)

백엔드 없이 브라우저 `localStorage` 기반 Mock API로 동작하므로, `cloudflared`로 임시 HTTPS 링크를 열어 팀원에게 공유할 수 있습니다.

1. **터미널 1**: 웹앱 개발 서버 실행
   ```powershell
   npm run dev
   ```
2. **터미널 2 (새 PowerShell 창)**: Cloudflare Tunnel 실행
   *(최초 1회 설치: `winget install Cloudflare.cloudflared`)*
   ```powershell
   cloudflared tunnel --protocol http2 --url http://localhost:5173
   ```
   - 만약 `cloudflared` 명령이 인식되지 않으면 아래 두 줄로 PATH를 새로고침한 뒤 실행하세요:
     ```powershell
     $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
     cloudflared tunnel --protocol http2 --url http://localhost:5173
     ```
3. 터미널 2에 출력되는 `https://xxxx-xxxx.trycloudflare.com` 주소를 팀원에게 공유합니다.
   - `npm run dev` 창과 `cloudflared` 창이 켜져 있는 동안만 접속 가능하며, 코드를 수정하면 팀원 화면에도 즉시 반영됩니다.
   - 각 팀원의 영상 저장·수정·삭제 데이터는 각자의 브라우저(`localStorage`)에 독립적으로 저장됩니다.

---

## 4. 변경 이력 (Changelog)

> 새로운 기능 추가나 수정 시 아래에 날짜/항목 순으로 이어서 기록합니다.

### 2026-12-21
- **Step 1 — 워크스페이스 & 디자인 시스템 구축**
  - npm workspaces(`packages/shared`, `apps/web`, `apps/extension`) 초기 세팅
  - `code/*.html` 기반 `--da-*` 디자인 토큰(`tokens.css`, `base.css`) 및 CSS Modules 공통 컴포넌트(`Button`, `Chip`, `Tag`, `StatusBadge`, `Thumbnail`, `HighlightText`, `ConfirmDialog`, `Icons`) 구현
  - 도메인 타입(`User`, `Video`, `WatchSegment`, `TranscriptLine`, `TagItem`, `KeyInfoItem`, `SearchResultItem`) 및 Mock API / Fastify `HttpApiClient` 레이어 분리
- **Step 2 — 크롬 확장 프로그램 (Manifest V3) 구현**
  - `SCR-03·04` 쇼츠 화면 저장 버튼: Shadow DOM 스타일 격리, SPA 영상 넘김 감지, 시청 구간(`start_sec`) 추출, 연타·중복 저장 방지
  - `SCR-05` 툴바 팝업(`ok`, `saved`, `unsupported`, `failed`), `SCR-02` 툴바 고정 안내 3단계
  - Background Service Worker: 탭 URL 감지, `OffscreenCanvas` 툴바 아이콘 3벌(기본/파란 점/체크) 동적 전환
- **Step 3 — 웹앱 핵심 화면 구현**
  - `SCR-01` 시작(로그인: 기본/미로그인 배너/세션 만료/실패), `SCR-06` 전체 목록·상세(날짜 묶음, 무한 스크롤, 링크 복사 2초 피드백, `1024px` 미만 반응형 전환)
  - `SCR-07` 검색 결과, `SCR-08` 검색 결과 상세(`1/N` 일치 이동, 우측 미니맵, 유튜브 장면부터 보기 및 인스타·틱톡 fallback)
  - `SCR-10` 인라인 수정하기(문장별 수정, `처음 받아쓴 내용으로 되돌리기`, 취소 확인 모달), `SCR-11` 삭제 확인 모달
- **Step 4 — 예외·상태 화면 & 통합 프리뷰 연결**
  - `SCR-09` 정리 중 상태(재시도 시 2.5초 후 무새로고침 자동 완료 시뮬레이션), `SCR-12` 빈 목록, `SCR-13` 검색 결과 없음, `SCR-14` 옮기지 못한 영상 3종(`no_speech`, `unavailable`, `retry_needed`), 목록 로딩 스켈레톤 및 불러오기 실패 화면
  - 웹앱 하단 접이식 프리뷰 바에 확장 프로그램 화면(`SCR-02`, `SCR-03·04`, `SCR-05`) 통합 (단일 링크로 14개 전 화면 시연 가능)
- **UX 고도화 1 — 좌측 슬라이드 사이드바 & 커스텀 보관함/태그 CRUD**
  - 좌측 슬라이드 사이드바 적용 (접기/펼치기 `248px ↔ 68px`, 모바일 슬라이드 드로어)
  - 상단 로고·프로필/워크스페이스 전환, 아코디언 메뉴(보관함·정리 상태·주요 태그), 하단 `이후 업로드 예정` 팝오버, 하단 유틸리티(`프리미엄 · 구독 (준비 중)`, `설정`, `고객센터`, `로그아웃`, `사이드바 접기`)
  - 보관함 플랫폼별 SVG 아이콘(`all.svg`, `youtube.svg`, `instagram.svg`, `tiktok.svg`, `other.svg`) 적용 및 `기타` 플랫폼 추가
  - 플랫폼별 하위 보관함 접기/펼치기, 보관함·주요 태그 `+` 커스텀 모달 추가/수정/삭제 지원
- **UX 고도화 2 — 검색 및 플랫폼 필터 개편 (팀원 시안 반영)**
  - 단어 유사도 기반 관련 영상 검색 엔진(`semanticSearch.ts`) 적용 (추후 임베딩 모델로 1:1 교체 가능, 일반 스니펫 형태로 자연스럽게 노출)
  - 검색창 포커스 시 `최근 검색어` 드롭다운 팝오버 (개별 `×` 삭제 및 `전체 삭제`)
  - 다중 검색어 쌓기(`검색어 [요약 ×] [AI ×] ... 모두 지우기`, placeholder `"결과 안에서 더 찾기"`, AND 조건 결과 내 재검색)
  - 플랫폼 칩 UI 개편(아이콘 + 실시간 개수 + 0개 흐림 처리) + `전체` 고정 가로 스크롤(`<` `>` 화살표, 확장 플랫폼 샘플 포함)
  - 대시보드 상단 헤더 중복 로고·이름 및 우측 상단 이메일 메뉴 제거, CSS Grid 우측 오버플로우 버그 수정
