/** 通用格式化与安全工具。 */
export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function fmtPct(rate, digits = 1) {
  const n = Number(rate);
  if (!Number.isFinite(n)) return '—';
  return `${(n * 100).toFixed(digits)}%`;
}

export function fmtSignedPct(delta, digits = 1) {
  const n = Number(delta);
  if (!Number.isFinite(n)) return '—';
  const value = (n * 100).toFixed(digits);
  return `${n > 0 ? '+' : ''}${value}%`;
}

export function fmtAvg(value, digits = 2) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return '—';
  return n.toFixed(digits);
}

export function fmtInt(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return Math.round(n).toLocaleString('zh-CN');
}

/** 中文紧凑数字：991万 / 1.80亿 / 8,421。 */
export function fmtCompact(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  if (n >= 1e8) return `${(n / 1e8).toFixed(2)}亿`;
  if (n >= 1e4) {
    const w = n / 1e4;
    return `${w >= 100 ? w.toFixed(0) : w >= 10 ? w.toFixed(1) : w.toFixed(2)}万`;
  }
  return Math.round(n).toLocaleString('zh-CN');
}

export function fmtSignedNum(delta, digits = 2) {
  const n = Number(delta);
  if (!Number.isFinite(n)) return '—';
  return `${n > 0 ? '+' : ''}${n.toFixed(digits)}`;
}

export function fmtClock(timestamp) {
  const n = Number(timestamp);
  if (!Number.isFinite(n) || n <= 0) return '—';
  try {
    return new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(n));
  } catch {
    return '—';
  }
}

export function fmtDateShort(timestamp) {
  const n = Number(timestamp);
  if (!Number.isFinite(n) || n <= 0) return '—';
  const d = new Date(n);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function fmtMonthDayTime(timestamp) {
  const n = Number(timestamp);
  if (!Number.isFinite(n) || n <= 0) return '—';
  const d = new Date(n);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${fmtClock(n)}`;
}

export function timeAgo(timestamp, now = Date.now()) {
  const diff = Math.max(0, now - Number(timestamp || 0));
  const min = Math.floor(diff / 60000);
  if (min < 1) return '刚刚';
  if (min < 60) return `${min} 分钟前`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours} 小时前`;
  return `${Math.floor(hours / 24)} 天前`;
}

export function pctWidth(rate, max = 1) {
  const n = Number(rate);
  if (!Number.isFinite(n) || max <= 0) return 0;
  return Math.max(0, Math.min(100, (n / max) * 100));
}

export const CATEGORY_LABELS = {
  completed: '成装',
  special: '特殊',
  emblem: '纹章',
  component: '散件',
};

export const CATEGORY_ORDER = ['completed', 'special', 'emblem', 'component'];

export const COST_LABELS = { 1: '1 费', 2: '2 费', 3: '3 费', 4: '4 费', 5: '5 费' };

export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export function debounce(fn, ms = 140) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/** 安全读写 localStorage（隐私模式/配额不足时不抛错）。 */
export function readLocal(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeLocal(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

export function vibrate(pattern = 8) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
  } catch {
    /* noop */
  }
}

export function hashString(input) {
  let h = 2166136261;
  const s = String(input);
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
