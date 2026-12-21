import { useMemo, useState } from 'react';
import {
  Button,
  ConfirmDialog,
  formatSeconds,
  StatusBadge,
  Tag,
  TagAddButton,
  UndoIcon,
  type KeyInfoItem,
  type TagItem,
  type UpdateVideoRequest,
  type Video,
} from '@dama/shared';
import styles from './EditDetailForm.module.css';

export interface EditDetailFormProps {
  video: Video;
  onCancel: () => void;
  onSave: (payload: UpdateVideoRequest) => Promise<void>;
}

/**
 * SCR-10 수정하기 (오른쪽 상세 인라인 편집 모드)
 * - 제목(필수, 100자), 태그(20자), 주요 정보, 문장별 받아쓴 내용(500자)
 * - 변경 후 취소 시 '고친 내용을 버릴까요?' 확인 모달
 * - '처음 받아쓴 내용으로 되돌리기'는 받아쓴 내용만 복원 (태그·주요 정보 유지)
 */
export function EditDetailForm({ video, onCancel, onSave }: EditDetailFormProps) {
  const [title, setTitle] = useState(video.title);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [tags, setTags] = useState<TagItem[]>(video.tags);
  const [addingTag, setAddingTag] = useState(false);
  const [newTagText, setNewTagText] = useState('');
  const [keyInfo, setKeyInfo] = useState<KeyInfoItem[]>(video.key_info);
  const [lines, setLines] = useState(
    video.transcript_lines.map((l) => ({
      seq: l.seq,
      start_sec: l.start_sec,
      text: l.text,
      original_text: l.original_text,
    })),
  );
  const [discardOpen, setDiscardOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const hasTranscript = video.status === 'done' && video.transcript_lines.length > 0;

  const isDirty = useMemo(() => {
    if (title !== video.title) return true;
    if (tags.length !== video.tags.length) return true;
    if (tags.some((t, i) => t.name !== video.tags[i]?.name)) return true;
    if (keyInfo.some((k, i) => k.value !== video.key_info[i]?.value)) return true;
    if (lines.some((l, i) => l.text !== video.transcript_lines[i]?.text)) return true;
    return false;
  }, [title, tags, keyInfo, lines, video]);

  const handleAddTagCommit = () => {
    const cleaned = newTagText.replace(/^#/, '').trim().slice(0, 20);
    if (cleaned && !tags.some((t) => t.name === cleaned)) {
      setTags((prev) => [...prev, { id: `u_${Date.now()}`, name: cleaned, source: 'user' }]);
    }
    setNewTagText('');
    setAddingTag(false);
  };

  const handleRevertTranscript = () => {
    setLines((prev) => prev.map((l) => ({ ...l, text: l.original_text })));
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    onCancel();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError('제목을 입력해 주세요');
      return;
    }
    setIsSaving(true);
    try {
      await onSave({
        title: trimmedTitle.slice(0, 100),
        tags,
        key_info: keyInfo.map((k) => ({ ...k, source: 'user' })),
        transcript_lines: hasTranscript
          ? lines.map((l) => ({ seq: l.seq, text: l.text.slice(0, 500) }))
          : undefined,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className={styles.panel} aria-label="영상 정보 수정">
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.bar}>
          <StatusBadge tone="ing">수정 중</StatusBadge>
          <span className={styles.spacer} />
          <Button variant="outline" size="sm" onClick={handleCancelClick}>
            취소
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
            {isSaving ? '저장 중…' : '저장'}
          </Button>
        </div>

        <label className={styles.field}>
          제목
          <input
            className={`${styles.input} ${titleError ? styles.inputError : ''}`}
            value={title}
            maxLength={100}
            required
            onChange={(e) => {
              setTitle(e.target.value);
              if (titleError) setTitleError(null);
            }}
          />
          {titleError && (
            <span className={styles.errorMsg} role="alert">
              {titleError}
            </span>
          )}
        </label>

        <div className={styles.field}>
          태그
          <div className={styles.tags}>
            {tags.map((t) => (
              <Tag
                key={t.id ?? t.name}
                removeLabel={`${t.name} 태그 지우기`}
                onRemove={() => setTags((prev) => prev.filter((x) => x.name !== t.name))}
              >
                #{t.name}
              </Tag>
            ))}

            {addingTag ? (
              <input
                type="text"
                className={styles.tagInput}
                placeholder="태그 입력"
                maxLength={20}
                autoFocus
                value={newTagText}
                onChange={(e) => setNewTagText(e.target.value)}
                onBlur={handleAddTagCommit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTagCommit();
                  } else if (e.key === 'Escape') {
                    setNewTagText('');
                    setAddingTag(false);
                  }
                }}
              />
            ) : (
              <TagAddButton onClick={() => setAddingTag(true)} />
            )}
          </div>
        </div>

        {video.status === 'done' && keyInfo.length > 0 && (
          <div className={styles.field}>
            주요 정보
            <div className={styles.kvEdit}>
              {keyInfo.map((item, idx) => (
                <div key={item.id ?? item.label} style={{ display: 'contents' }}>
                  <span className={styles.kvLabel}>{item.label}</span>
                  <input
                    className={styles.input}
                    value={item.value}
                    onChange={(e) =>
                      setKeyInfo((prev) =>
                        prev.map((k, i) => (i === idx ? { ...k, value: e.target.value } : k)),
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {hasTranscript && (
          <>
            <div className={styles.field}>
              받아쓴 내용
              <div className={styles.sentences}>
                {lines.map((line, idx) => (
                  <div key={line.seq} className={styles.sentence}>
                    <time className={styles.time}>{formatSeconds(line.start_sec)}</time>
                    <textarea
                      className={styles.textarea}
                      rows={2}
                      maxLength={500}
                      aria-label={`${formatSeconds(line.start_sec)} 문장`}
                      value={line.text}
                      onChange={(e) =>
                        setLines((prev) =>
                          prev.map((l, i) => (i === idx ? { ...l, text: e.target.value } : l)),
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Button variant="outline" size="sm" dashed onClick={handleRevertTranscript}>
                <UndoIcon size={14} />
                처음 받아쓴 내용으로 되돌리기
              </Button>
            </div>
          </>
        )}
      </form>

      <ConfirmDialog
        open={discardOpen}
        title="고친 내용을 버릴까요?"
        description="저장하지 않은 내용은 사라져요."
        cancelLabel="계속 고치기"
        confirmLabel="버리기"
        confirmTone="primary"
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          setDiscardOpen(false);
          onCancel();
        }}
      />
    </section>
  );
}
