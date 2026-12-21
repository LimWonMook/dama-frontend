import type { ToolbarIconState } from './messages';

/**
 * OffscreenCanvas로 툴바 아이콘 3벌(기본 / 파란 점 / 체크) ImageData 생성
 * - 화면설계서 6.1: 크롬 배지는 글자만 넣을 수 있어 아이콘 이미지를 바꿔 끼움(chrome.action.setIcon)
 */
function drawToolbarIcon(size: number, state: ToolbarIconState): ImageData {
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('OffscreenCanvas 2D context unavailable');
  }

  const s = size / 24;
  ctx.clearRect(0, 0, size, size);

  // 파란 둥근 사각형 배경
  const r = 6 * s;
  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.arcTo(size, 0, size, size, r);
  ctx.arcTo(size, size, 0, size, r);
  ctx.arcTo(0, size, 0, 0, r);
  ctx.arcTo(0, 0, size, 0, r);
  ctx.closePath();
  ctx.fill();

  // 흰색 책갈피 심볼
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(7.4 * s, 5.2 * s);
  ctx.lineTo(16.6 * s, 5.2 * s);
  ctx.lineTo(16.6 * s, 18.8 * s);
  ctx.lineTo(12 * s, 15.4 * s);
  ctx.lineTo(7.4 * s, 18.8 * s);
  ctx.closePath();
  ctx.fill();

  // 책갈피 내부 작은 폴더 디테일
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(9.2 * s, 9.2 * s, 5.6 * s, 3.8 * s);

  // 상태 오버레이 (우측 상단)
  if (state === 'dot') {
    const cx = 19.5 * s;
    const cy = 4.5 * s;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.4 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.1 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (state === 'check') {
    const cx = 18.5 * s;
    const cy = 5.5 * s;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, 5.2 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.1 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(1.4, 1.8 * s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(16.4 * s, 5.6 * s);
    ctx.lineTo(17.9 * s, 7.1 * s);
    ctx.lineTo(20.6 * s, 4.1 * s);
    ctx.stroke();
  }

  return ctx.getImageData(0, 0, size, size);
}

export async function setToolbarIconForTab(
  tabId: number | undefined,
  state: ToolbarIconState,
): Promise<void> {
  if (typeof chrome === 'undefined' || !chrome.action?.setIcon) return;
  try {
    const imageData: Record<string, ImageData> = {
      16: drawToolbarIcon(16, state),
      32: drawToolbarIcon(32, state),
    };
    await chrome.action.setIcon({ tabId, imageData });
  } catch {
    // OffscreenCanvas 미지원 또는 닫힌 탭 무시
  }
}
