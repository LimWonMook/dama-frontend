/**
 * Shadow DOM 내부에 주입되는 SCR-03 · SCR-04 전용 스타일
 * - 외부 사이트(YouTube/Instagram/TikTok) CSS와 완전히 격리
 * - code/shorts-save-button.html 및 code/shorts-saved.html 기준
 */
export const OVERLAY_SHADOW_CSS = `
:host {
  all: initial;
  --da-primary: #2563EB;
  --da-primary-hover: #1D4ED8;
  --da-primary-weak: #EFF4FF;
  --da-surface: #FFFFFF;
  --da-danger: #DC2626;
  --da-danger-weak: #FEF2F2;
  --da-pill: 999px;
  --da-shadow: 0 8px 24px rgba(17, 24, 39, 0.14);
  --da-focus: 0 0 0 3px rgba(37, 99, 235, 0.35);
  --da-font: "Noto Sans KR", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
}

*, *::before, *::after {
  box-sizing: border-box;
}

.da-save {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 2147483647;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  padding: 0 20px;
  border-radius: var(--da-pill);
  border: 1.5px solid var(--da-primary);
  background: var(--da-surface);
  color: var(--da-primary);
  font-family: var(--da-font);
  font-size: 15px;
  font-weight: 800;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: var(--da-shadow);
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
  -webkit-font-smoothing: antialiased;
}

.da-save.is-inline {
  position: absolute;
  right: 24px;
  bottom: 24px;
  z-index: 20;
}

.da-save:hover {
  background: var(--da-primary-weak);
}

.da-save:active {
  transform: scale(0.98);
}

.da-save:focus-visible {
  outline: none;
  box-shadow: var(--da-shadow), var(--da-focus);
}

.da-save[data-state="saved"] {
  background: var(--da-primary);
  border-color: var(--da-primary);
  color: #ffffff;
  cursor: default;
}

.da-save[data-state="saved"]:hover {
  background: var(--da-primary);
}

.da-save[data-state="saved"]:active {
  transform: none;
}

.da-save[data-state="failed"] {
  background: var(--da-surface);
  border-color: var(--da-danger);
  color: var(--da-danger);
}

.da-save[data-state="failed"]:hover {
  background: var(--da-danger-weak);
}

.da-save svg {
  flex: none;
  display: block;
}
`;
