import styles from './HighlightText.module.css';

export interface HighlightTextProps {
  text: string;
  query: string;
  active?: boolean;
}

/**
 * 검색어를 부분 일치(영문 대소문자 무시)로 강조 렌더링
 */
export function HighlightText({ text, query, active = false }: HighlightTextProps) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={idx}
            className={`${styles.hl} ${active ? styles.now : ''}`}
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </>
  );
}
