import { useState } from 'react';
import { useDamaStore } from '../stores/useDamaStore';
import styles from './DevPreviewBar.module.css';

/**
 * 개발·프리뷰 전용 빠른 화면 전환 바 (접기 가능)
 */
export function DevPreviewBar() {
  const [open, setOpen] = useState(true);
  const store = useDamaStore();

  if (!open) {
    return (
      <button type="button" className={styles.toggle} onClick={() => setOpen(true)}>
        프리뷰 바 열기
      </button>
    );
  }

  return (
    <aside className={styles.bar} aria-label="프리뷰 화면 전환">
      <span className={styles.label}>프리뷰</span>
      <button
        type="button"
        className={styles.btn}
        onClick={() => {
          store.setExtensionPreviewTab('pin-guide');
        }}
      >
        확장: SCR-02 고정안내
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={() => {
          store.setExtensionPreviewTab('overlay');
        }}
      >
        확장: SCR-03·04 저장버튼
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={() => {
          store.setExtensionPreviewTab('popup');
        }}
      >
        확장: SCR-05 팝업
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={() => {
          store.setExtensionPreviewTab(null);
          void store.logout('default');
        }}
      >
        SCR-01 로그인
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={() => {
          store.setExtensionPreviewTab(null);
          void store.logout('need-login');
        }}
      >
        SCR-01 미로그인배너
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={() => {
          store.setExtensionPreviewTab(null);
          void store.logout('expired');
        }}
      >
        SCR-01 세션만료
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={async () => {
          store.setExtensionPreviewTab(null);
          if (!store.user) await store.login();
          store.clearSearch();
        }}
      >
        SCR-06 목록
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={async () => {
          store.setExtensionPreviewTab(null);
          if (!store.user) await store.login();
          store.clearSearch();
          await store.addSearchTerm('요약');
          await store.addSearchTerm('AI');
        }}
      >
        SCR-07 다중검색(&quot;요약+AI&quot;)
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={async () => {
          store.setExtensionPreviewTab(null);
          if (!store.user) await store.login();
          await store.executeSearch('요약', false);
          store.openSearchDetail('v_0101');
        }}
      >
        SCR-08 검색상세
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={async () => {
          store.setExtensionPreviewTab(null);
          if (!store.user) await store.login();
          await store.resetDemoData();
          store.selectVideo('v_0107');
        }}
      >
        SCR-09 정리중
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={async () => {
          store.setExtensionPreviewTab(null);
          if (!store.user) await store.login();
          await store.resetDemoData();
          store.selectVideo('v_0101');
          store.startEdit();
        }}
      >
        SCR-10 수정
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={async () => {
          store.setExtensionPreviewTab(null);
          if (!store.user) await store.login();
          await store.resetDemoData();
          store.selectVideo('v_0101');
          store.requestDelete('v_0101');
        }}
      >
        SCR-11 삭제모달
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={async () => {
          store.setExtensionPreviewTab(null);
          if (!store.user) await store.login();
          await store.simulateEmptyList();
        }}
      >
        SCR-12 빈목록
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={async () => {
          store.setExtensionPreviewTab(null);
          if (!store.user) await store.login();
          await store.resetDemoData();
          await store.setPlatform('youtube');
          await store.executeSearch('제주 카페', false);
        }}
      >
        SCR-13 결과없음
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={async () => {
          store.setExtensionPreviewTab(null);
          if (!store.user) await store.login();
          await store.resetDemoData();
          store.selectVideo('v_0108');
        }}
      >
        SCR-14 실패(3종)
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={async () => {
          store.setExtensionPreviewTab(null);
          if (!store.user) await store.login();
          store.simulateListLoading();
        }}
      >
        로딩
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={async () => {
          store.setExtensionPreviewTab(null);
          if (!store.user) await store.login();
          store.simulateListError();
        }}
      >
        불러오기 실패
      </button>
      <button
        type="button"
        className={styles.btn}
        onClick={() => {
          void store.resetDemoData();
        }}
      >
        초기화
      </button>
      <button type="button" className={styles.btn} onClick={() => setOpen(false)}>
        숨기기
      </button>
    </aside>
  );
}
