/** 通用浮层：底部抽屉、确认框、轻提示与复制。保持键盘与读屏可用。 */
import { icon } from './icons.js';
import { esc } from './util.js';

let activeSheet = null;
let sheetSeq = 0;
let toastTimer = null;

function focusables(root) {
  return [...root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  );
}

function lockScroll(lock) {
  document.documentElement.classList.toggle('sheet-open', lock);
  document.body.classList.toggle('sheet-open', lock);
}

export function closeSheet() {
  if (!activeSheet) return;
  const { backdrop, cleanup } = activeSheet;
  cleanup?.();
  backdrop.remove();
  activeSheet = null;
  lockScroll(false);
}

export function isSheetOpen() {
  return Boolean(activeSheet);
}

/**
 * 打开底部抽屉。
 * @param {{title:string, subtitle?:string, html:string, onMount?:(ctx:{sheet:HTMLElement, close:()=>void, body:HTMLElement})=>void, dismissible?:boolean}} options
 */
export function openSheet({ title, subtitle = '', html, onMount, dismissible = true, className = '' }) {
  closeSheet();
  const root = document.getElementById('sheet-root') || document.body;
  const id = `sheet-title-${++sheetSeq}`;
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.innerHTML = `
    <section class="sheet ${esc(className)}" role="dialog" aria-modal="true" aria-labelledby="${id}" tabindex="-1">
      <div class="sheet-grab" aria-hidden="true"></div>
      <header class="sheet-head">
        <div class="sheet-head-text">
          <h2 id="${id}">${esc(title)}</h2>
          ${subtitle ? `<p>${esc(subtitle)}</p>` : ''}
        </div>
        <button class="icon-btn sheet-close" type="button" aria-label="关闭" data-sheet-close>${icon('close', 20)}</button>
      </header>
      <div class="sheet-body">${html}</div>
    </section>`;
  const sheet = backdrop.querySelector('.sheet');
  const previousFocus = document.activeElement;
  let closed = false;
  const onKeyDown = (event) => {
    if (event.key === 'Escape' && dismissible) {
      event.preventDefault();
      closeSheet();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = focusables(sheet);
    if (!items.length) {
      event.preventDefault();
      sheet.focus();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === sheet)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  const onBackdrop = (event) => {
    if (!dismissible) return;
    if (event.target === backdrop || event.target.closest?.('[data-sheet-close]')) {
      event.preventDefault();
      closeSheet();
    }
  };
  backdrop.addEventListener('click', onBackdrop);
  document.addEventListener('keydown', onKeyDown);
  activeSheet = {
    backdrop,
    cleanup: () => {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKeyDown);
      if (previousFocus && typeof previousFocus.focus === 'function') {
        try {
          previousFocus.focus({ preventScroll: true });
        } catch {
          /* noop */
        }
      }
    },
  };
  root.appendChild(backdrop);
  lockScroll(true);
  onMount?.({ sheet, close: closeSheet, body: sheet.querySelector('.sheet-body') });
  requestAnimationFrame(() => {
    if (!sheet.isConnected) return;
    const focusTarget = sheet.querySelector('[data-autofocus]') || focusables(sheet)[0] || sheet;
    try {
      focusTarget.focus({ preventScroll: true });
    } catch {
      /* noop */
    }
  });
  return closeSheet;
}

export function showToast(message, { tone = 'default', duration = 2600, iconName = null } = {}) {
  const root = document.getElementById('toast-root') || document.body;
  clearTimeout(toastTimer);
  root.querySelectorAll('.toast').forEach((el) => el.remove());
  const el = document.createElement('div');
  el.className = `toast toast-${tone}`;
  el.setAttribute('role', 'status');
  const glyph = iconName || (tone === 'error' ? 'info' : tone === 'warn' ? 'info' : 'check');
  el.innerHTML = `<span class="toast-ico">${icon(glyph, 17)}</span><span>${esc(message)}</span>`;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 240);
  }, duration);
}

export function confirmSheet({ title, message, confirmLabel = '确认', cancelLabel = '取消', danger = false }) {
  return new Promise((resolve) => {
    let settled = false;
    const settle = (value) => {
      if (settled) return;
      settled = true;
      closeSheet();
      resolve(value);
    };
    openSheet({
      title,
      html: `
        <p class="confirm-text">${esc(message)}</p>
        <div class="confirm-actions">
          <button type="button" class="btn btn-ghost" data-confirm-cancel>${esc(cancelLabel)}</button>
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-confirm-ok>${esc(confirmLabel)}</button>
        </div>`,
      onMount({ body }) {
        body.querySelector('[data-confirm-cancel]')?.addEventListener('click', () => settle(false));
        body.querySelector('[data-confirm-ok]')?.addEventListener('click', () => settle(true));
        body.querySelector('[data-confirm-ok]')?.setAttribute('data-autofocus', '');
      },
    });
    // 关闭抽屉（点击背景 / Esc / ×）视为取消
    const observer = new MutationObserver(() => {
      const stillOpen = document.querySelector('#sheet-root .sheet');
      if (!stillOpen && !settled) {
        settled = true;
        observer.disconnect();
        resolve(false);
      }
    });
    observer.observe(document.getElementById('sheet-root') || document.body, { childList: true });
  });
}

export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 尝试降级方案 */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
