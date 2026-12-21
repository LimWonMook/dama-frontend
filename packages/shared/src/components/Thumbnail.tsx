import { PlayIcon } from './Icons';
import styles from './Thumbnail.module.css';

export interface ThumbnailProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'lg';
}

export function Thumbnail({ src, alt = '', size = 'sm' }: ThumbnailProps) {
  return (
    <span className={`${styles.thumb} ${styles[size]}`}>
      {src ? (
        <img src={src} alt={alt} className={styles.img} loading="lazy" />
      ) : (
        <PlayIcon size={size === 'lg' ? 18 : 14} />
      )}
    </span>
  );
}
