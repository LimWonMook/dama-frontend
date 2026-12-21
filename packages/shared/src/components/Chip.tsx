import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Chip.module.css';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  variant?: 'filter' | 'ghost';
  children: ReactNode;
}

export function Chip({
  active = false,
  variant = 'filter',
  className = '',
  type = 'button',
  children,
  ...rest
}: ChipProps) {
  const classes = [styles.chip, variant === 'ghost' ? styles.ghost : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      aria-pressed={variant === 'filter' ? active : undefined}
      {...rest}
    >
      {children}
    </button>
  );
}
