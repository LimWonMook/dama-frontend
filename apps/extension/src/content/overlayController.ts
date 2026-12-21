import { OVERLAY_SHADOW_CSS } from './overlayStyles';

export type SaveButtonState = 'idle' | 'saved' | 'failed';

const ICON_BOOKMARK = `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3.5L6 20V5a1 1 0 0 1 1-1z"/><path d="M9.5 9h5M9.5 12h5"/></svg>`;
const ICON_CHECK = `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const ICON_REFRESH = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>`;

export interface OverlayMountOptions {
  initialState?: SaveButtonState;
  /** 프리뷰 컨테이너 내부에 absolute 배치할 때 true */
  inline?: boolean;
  onClick: () => Promise<SaveButtonState> | SaveButtonState;
}

export interface OverlayHandle {
  setState: (state: SaveButtonState) => void;
  getState: () => SaveButtonState;
  destroy: () => void;
}

/**
 * Shadow DOM 내부에 SCR-03·04 저장 버튼을 마운트하고 제어 핸들을 반환
 */
export function mountShadowSaveButton(
  host: HTMLElement,
  options: OverlayMountOptions,
): OverlayHandle {
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
  shadow.innerHTML = '';

  const styleEl = document.createElement('style');
  styleEl.textContent = OVERLAY_SHADOW_CSS;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = options.inline ? 'da-save is-inline' : 'da-save';
  btn.setAttribute('aria-live', 'polite');

  let currentState: SaveButtonState = options.initialState ?? 'idle';
  let busy = false;

  const render = (state: SaveButtonState) => {
    currentState = state;
    btn.setAttribute('data-state', state);
    if (state === 'saved') {
      btn.setAttribute('aria-pressed', 'true');
      btn.innerHTML = `${ICON_CHECK}<span>저장했어요</span>`;
    } else if (state === 'failed') {
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML = `${ICON_REFRESH}<span>다시 저장하기</span>`;
    } else {
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML = `${ICON_BOOKMARK}<span>이 쇼츠 저장</span>`;
    }
  };

  btn.addEventListener('click', async () => {
    // 연타 방지 및 이미 저장된 영상 중복 저장 방지 (SAV-07)
    if (busy || currentState === 'saved') return;
    busy = true;
    try {
      const next = await options.onClick();
      render(next);
    } catch {
      render('failed');
    } finally {
      busy = false;
    }
  });

  render(currentState);
  shadow.appendChild(styleEl);
  shadow.appendChild(btn);

  return {
    setState: render,
    getState: () => currentState,
    destroy: () => {
      shadow.innerHTML = '';
    },
  };
}
