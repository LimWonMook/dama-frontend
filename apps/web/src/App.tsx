import { useEffect, useState } from 'react';
import { ConfirmDialog } from '@dama/shared';
import { DevPreviewBar } from './components/DevPreviewBar';
import { EditDetailForm } from './features/edit/EditDetailForm';
import { ExtensionPreviewView } from './features/extension-preview/ExtensionPreviewView';
import { AppHeader } from './features/list/AppHeader';
import { SearchBar } from './features/list/SearchBar';
import { VideoDetailPanel } from './features/list/VideoDetailPanel';
import { VideoListPanel } from './features/list/VideoListPanel';
import { LoginView } from './features/login/LoginView';
import { SearchDetailView } from './features/search-detail/SearchDetailView';
import { Sidebar } from './features/sidebar/Sidebar';
import { EmptyListView } from './features/states/EmptyListView';
import { DetailSkeleton, ListErrorView, ListSkeleton } from './features/states/ListStates';
import { NoResultsView } from './features/states/NoResultsView';
import { useDamaStore } from './stores/useDamaStore';
import styles from './App.module.css';

export function App() {
  const {
    extensionPreviewTab,
    setExtensionPreviewTab,
    folders,
    selectedFolderId,
    sidebarTags,
    addFolder,
    updateFolder,
    deleteFolder,
    selectFolder,
    addSidebarTag,
    updateSidebarTag,
    deleteSidebarTag,
    user,
    authChecked,
    loginReason,
    loginError,
    isLoggingIn,
    videos,
    totalCount,
    nextCursor,
    platform,
    selectedVideoId,
    isLoadingList,
    listError,
    mobileDetailOpen,
    query,
    searchTerms,
    searchResults,
    recentSearches,
    searchDetailVideoId,
    platformCounts,
    isEditing,
    deleteTargetId,
    init,
    login,
    logout,
    fetchVideos,
    setPlatform,
    selectVideo,
    closeMobileDetail,
    setQuery,
    executeSearch,
    addSearchTerm,
    removeSearchTerm,
    clearSearch,
    removeRecentSearch,
    clearAllRecentSearches,
    openSearchDetail,
    closeSearchDetail,
    startEdit,
    cancelEdit,
    saveEdit,
    requestDelete,
    cancelDelete,
    confirmDelete,
    retryVideo,
  } = useDamaStore();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [noticeModal, setNoticeModal] = useState<{ title: string; desc: string } | null>(null);

  useEffect(() => {
    void init();
  }, [init]);

  if (!authChecked) return null;

  // 확장 프로그램 프리뷰 모드 (SCR-02, SCR-03·04, SCR-05)
  if (extensionPreviewTab) {
    return (
      <>
        <ExtensionPreviewView
          tab={extensionPreviewTab}
          onChangeTab={setExtensionPreviewTab}
          onOpenWebList={async () => {
            setExtensionPreviewTab(null);
            if (!user) await login();
            await fetchVideos();
          }}
          onRequireLogin={() => {
            setExtensionPreviewTab(null);
            void logout('need-login');
          }}
        />
        <DevPreviewBar />
      </>
    );
  }

  // SCR-01 시작(로그인)
  if (!user) {
    return (
      <>
        <LoginView
          reason={loginReason}
          error={loginError}
          isLoading={isLoggingIn}
          onLogin={() => void login()}
        />
        <DevPreviewBar />
      </>
    );
  }

  const trimmedQ = query.trim();
  const effectiveQueryText =
    searchTerms.length > 0
      ? trimmedQ
        ? [...searchTerms, trimmedQ].join(' ')
        : searchTerms.join(' ')
      : trimmedQ;
  const isSearchMode = searchTerms.length > 0 || trimmedQ.length > 0;

  // SCR-08 검색 결과 상세 (전체 화면 전환)
  if (isSearchMode && searchDetailVideoId) {
    const target =
      searchResults.find((r) => r.video.video_id === searchDetailVideoId)?.video ??
      videos.find((v) => v.video_id === searchDetailVideoId);

    if (target) {
      return (
        <div className={styles.fullHeight}>
          <SearchDetailView
            video={target}
            query={searchTerms[0] ?? trimmedQ}
            resultCount={searchResults.length}
            onBack={closeSearchDetail}
          />
          <DevPreviewBar />
        </div>
      );
    }
  }

  const activeSearchResult = isSearchMode
    ? searchResults.find((r) => r.video.video_id === selectedVideoId) ?? searchResults[0]
    : undefined;

  const selectedVideo = isSearchMode
    ? activeSearchResult?.video ?? null
    : videos.find((v) => v.video_id === selectedVideoId) ?? videos[0] ?? null;

  const deleteTargetVideo = deleteTargetId
    ? videos.find((v) => v.video_id === deleteTargetId) ??
      searchResults.find((r) => r.video.video_id === deleteTargetId)?.video ??
      null
    : null;

  const isEmptyList = !isSearchMode && videos.length === 0 && platform === 'all';
  const isNoSearchResults = isSearchMode && searchResults.length === 0;

  const handleSelectStatusVideo = (targetStatus: 'processing' | 'failed') => {
    clearSearch();
    const match = videos.find((v) =>
      targetStatus === 'processing'
        ? v.status === 'processing'
        : v.status === 'no_speech' || v.status === 'unavailable' || v.status === 'retry_needed',
    );
    if (match) {
      selectVideo(match.video_id, true);
    }
  };

  return (
    <div className={styles.shell}>
      <Sidebar
        user={user}
        videos={videos}
        platform={platform}
        query={query}
        folders={folders}
        selectedFolderId={selectedFolderId}
        sidebarTags={sidebarTags}
        collapsed={sidebarCollapsed}
        mobileOpen={sidebarMobileOpen}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setSidebarMobileOpen(false)}
        onSelectDashboard={() => {
          void selectFolder(null);
          void setPlatform('all');
          clearSearch();
        }}
        onSelectPlatform={(p) => {
          void selectFolder(null);
          setQuery('');
          void setPlatform(p);
        }}
        onSelectFolder={(folder) => void selectFolder(folder)}
        onAddFolder={(p, name) => void addFolder(p, name)}
        onUpdateFolder={(id, name) => void updateFolder(id, name)}
        onDeleteFolder={(id) => void deleteFolder(id)}
        onSelectStatusVideo={handleSelectStatusVideo}
        onSelectTagSearch={(tag) => {
          void selectFolder(null);
          void addSearchTerm(tag);
        }}
        onAddSidebarTag={(tag) => void addSidebarTag(tag)}
        onUpdateSidebarTag={(oldTag, nextTag) => void updateSidebarTag(oldTag, nextTag)}
        onDeleteSidebarTag={(tag) => void deleteSidebarTag(tag)}
        onOpenNotice={(title, desc) => setNoticeModal({ title, desc })}
        onLogout={() => void logout('default')}
      />

      <div className={styles.app}>
        <AppHeader
          totalCount={totalCount}
          onOpenMobileMenu={() => setSidebarMobileOpen(true)}
        />

      <SearchBar
        query={query}
        searchTerms={searchTerms}
        resultCount={searchResults.length}
        platform={platform}
        platformCounts={platformCounts}
        recentSearches={recentSearches}
        disabled={isEmptyList}
        onQueryChange={setQuery}
        onSearchSubmit={(q) => void executeSearch(q, false)}
        onAddSearchTerm={(term) => void addSearchTerm(term)}
        onRemoveSearchTerm={(term) => void removeSearchTerm(term)}
        onClearAll={clearSearch}
        onPlatformChange={(p) => void setPlatform(p)}
        onRemoveRecent={(kw) => void removeRecentSearch(kw)}
        onClearAllRecent={() => void clearAllRecentSearches()}
      />

      {listError ? (
        <main className={`${styles.cols} ${styles.colsOne}`}>
          <ListErrorView message={listError} onRetry={() => void fetchVideos()} />
        </main>
      ) : isLoadingList && videos.length === 0 ? (
        <main className={styles.cols}>
          <ListSkeleton />
          <DetailSkeleton />
        </main>
      ) : isLoadingList && !isSearchMode && videos.length > 0 && !selectedVideo ? (
        <main className={styles.cols}>
          <ListSkeleton />
          <DetailSkeleton />
        </main>
      ) : isEmptyList ? (
        <main className={`${styles.cols} ${styles.colsOne}`}>
          <EmptyListView />
        </main>
      ) : isNoSearchResults ? (
        <main className={`${styles.cols} ${styles.colsOne}`}>
          <NoResultsView
            query={effectiveQueryText}
            platform={platform}
            onSearchAllPlatforms={() => void setPlatform('all')}
          />
        </main>
      ) : isLoadingList ? (
        <main className={styles.cols}>
          <ListSkeleton />
          <DetailSkeleton />
        </main>
      ) : (
        <main className={styles.cols}>
          <div className={mobileDetailOpen ? styles.hideOnMobile : ''} style={{ minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <VideoListPanel
              query={effectiveQueryText}
              videos={videos}
              searchResults={searchResults}
              selectedVideoId={selectedVideo?.video_id ?? null}
              hasMore={Boolean(nextCursor)}
              onSelectVideo={(id) => selectVideo(id, true)}
              onOpenSearchDetail={(id) => openSearchDetail(id)}
              onLoadMore={() => void fetchVideos({ append: true })}
            />
          </div>

          <div className={!mobileDetailOpen ? styles.hideOnMobile : ''} style={{ minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            {selectedVideo ? (
              isEditing ? (
                <EditDetailForm
                  key={selectedVideo.video_id}
                  video={selectedVideo}
                  onCancel={cancelEdit}
                  onSave={(payload) => saveEdit(selectedVideo.video_id, payload)}
                />
              ) : (
                <VideoDetailPanel
                  video={selectedVideo}
                  query={effectiveQueryText}
                  searchResult={activeSearchResult}
                  onBackMobile={closeMobileDetail}
                  onEdit={startEdit}
                  onDelete={() => requestDelete(selectedVideo.video_id)}
                  onOpenSearchDetail={
                    isSearchMode ? () => openSearchDetail(selectedVideo.video_id) : undefined
                  }
                  onRetry={() => void retryVideo(selectedVideo.video_id)}
                />
              )
            ) : (
              <div className={styles.emptyFallback}>영상을 선택해 주세요.</div>
            )}
          </div>
        </main>
      )}

      {/* SCR-11 삭제 확인 모달 */}
      <ConfirmDialog
        open={Boolean(deleteTargetVideo)}
        title="이 영상을 지울까요?"
        description={
          deleteTargetVideo
            ? `"${deleteTargetVideo.title}"의 받아쓴 내용과 태그도 함께 지워지고 되살릴 수 없어요.`
            : ''
        }
        cancelLabel="취소"
        confirmLabel="지우기"
        confirmTone="danger"
        onCancel={cancelDelete}
        onConfirm={() => void confirmDelete()}
      />

      {/* 준비 중 안내 모달 (구독 관리 · 프리미엄 · 설정 · 고객센터) */}
      <ConfirmDialog
        open={Boolean(noticeModal)}
        title={noticeModal?.title ?? ''}
        description={noticeModal?.desc ?? ''}
        cancelLabel="닫기"
        confirmLabel="확인"
        confirmTone="primary"
        onCancel={() => setNoticeModal(null)}
        onConfirm={() => setNoticeModal(null)}
      />

      <DevPreviewBar />
      </div>
    </div>
  );
}
