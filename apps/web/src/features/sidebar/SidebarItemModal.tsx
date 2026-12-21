import { useEffect, useState } from 'react';
import { Button, PLATFORM_LABEL, type Platform } from '@dama/shared';
import styles from './SidebarItemModal.module.css';

export type SidebarModalMode =
  | { kind: 'add-folder'; defaultPlatform: Platform; lockPlatform?: boolean }
  | { kind: 'edit-folder'; folderId: string; platform: Platform; initialName: string }
  | { kind: 'add-tag' }
  | { kind: 'edit-tag'; initialTag: string };

export interface SidebarItemModalProps {
  mode: SidebarModalMode | null;
  onClose: () => void;
  onSubmitFolderAdd: (platform: Platform, name: string) => void;
  onSubmitFolderEdit: (folderId: string, name: string) => void;
  onSubmitTagAdd: (tag: string) => void;
  onSubmitTagEdit: (oldTag: string, nextTag: string) => void;
}

export function SidebarItemModal({
  mode,
  onClose,
  onSubmitFolderAdd,
  onSubmitFolderEdit,
  onSubmitTagAdd,
  onSubmitTagEdit,
}: SidebarItemModalProps) {
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState<Platform>('youtube');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!mode) return;
    setError(null);
    if (mode.kind === 'add-folder') {
      setPlatform(mode.defaultPlatform);
      setName('');
    } else if (mode.kind === 'edit-folder') {
      setPlatform(mode.platform);
      setName(mode.initialName);
    } else if (mode.kind === 'add-tag') {
      setName('');
    } else {
      setName(mode.initialTag);
    }
  }, [mode]);

  useEffect(() => {
    if (!mode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, onClose]);

  if (!mode) return null;

  const isFolder = mode.kind === 'add-folder' || mode.kind === 'edit-folder';
  const titleMap: Record<SidebarModalMode['kind'], string> = {
    'add-folder': '보관함 추가',
    'edit-folder': '보관함 이름 수정',
    'add-tag': '주요 태그 추가',
    'edit-tag': '주요 태그 수정',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.replace(/^#/, '').trim();
    if (!trimmed) {
      setError(isFolder ? '보관함 이름을 입력해 주세요' : '태그 이름을 입력해 주세요');
      return;
    }
    if (mode.kind === 'add-folder') {
      onSubmitFolderAdd(platform, trimmed);
    } else if (mode.kind === 'edit-folder') {
      onSubmitFolderEdit(mode.folderId, trimmed);
    } else if (mode.kind === 'add-tag') {
      onSubmitTagAdd(trimmed);
    } else {
      onSubmitTagEdit(mode.initialTag, trimmed);
    }
    onClose();
  };

  return (
    <div
      className={styles.scrim}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className={styles.modal} onSubmit={handleSubmit} role="dialog" aria-modal="true">
        <h2 className={styles.title}>{titleMap[mode.kind]}</h2>

        {mode.kind === 'add-folder' && (
          <label className={styles.field}>
            플랫폼
            <select
              className={styles.select}
              value={platform}
              disabled={mode.lockPlatform}
              onChange={(e) => setPlatform(e.target.value as Platform)}
            >
              <option value="youtube">{PLATFORM_LABEL.youtube} 쇼츠</option>
              <option value="instagram">{PLATFORM_LABEL.instagram} 릴스</option>
              <option value="tiktok">{PLATFORM_LABEL.tiktok}</option>
              <option value="other">{PLATFORM_LABEL.other}</option>
            </select>
          </label>
        )}

        <label className={styles.field}>
          {isFolder ? '보관함 이름' : '태그 이름 (# 제외)'}
          <input
            type="text"
            className={styles.input}
            maxLength={24}
            autoFocus
            placeholder={isFolder ? '예: 마케팅 레퍼런스' : '예: 프롬프트'}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
          />
          {error && (
            <span className={styles.error} role="alert">
              {error}
            </span>
          )}
        </label>

        <div className={styles.actions}>
          <Button variant="outline" onClick={onClose}>
            취소
          </Button>
          <Button type="submit" variant="primary">
            {mode.kind.startsWith('add') ? '추가' : '저장'}
          </Button>
        </div>
      </form>
    </div>
  );
}
