import type { ReactNode } from 'react';
import styles from './StatusBadge.module.css';

export type StatusTone = 'ing' | 'gray' | 'fail';

export interface StatusBadgeProps {
  tone: StatusTone;
  children: ReactNode;
  className?: string;
}

export function StatusBadge({ tone, children, className = '' }: StatusBadgeProps) {
  return <span className={`${styles.badge} ${styles[tone]} ${className}`}>{children}</span>;
}
