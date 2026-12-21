import type { ReactNode } from 'react';
import { CloseIcon, PlusIcon } from './Icons';
import styles from './Tag.module.css';

export interface TagProps {
  children: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
}

export function Tag({ children, onRemove, removeLabel }: TagProps) {
  return (
    <span className={styles.tag}>
      {children}
      {onRemove && (
        <button
          type="button"
          className={styles.removeBtn}
          onClick={onRemove}
          aria-label={removeLabel ?? '태그 지우기'}
        >
          <CloseIcon size={11} strokeWidth={2.4} />
        </button>
      )}
    </span>
  );
}

export function TagAddButton({
  onClick,
  label = '태그 추가',
}: {
  onClick?: () => void;
  label?: string;
}) {
  return (
    <button type="button" className={styles.addBtn} onClick={onClick}>
      <PlusIcon size={11} />
      {label}
    </button>
  );
}
