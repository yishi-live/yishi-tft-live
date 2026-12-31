/** 与弈势后端通信的轻量客户端。所有请求同源，不直接访问第三方。 */
export class ApiError extends Error {
  constructor(message, { status = 0, retryable = true, detail = '' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryable = retryable;
    this.detail = detail;
  }
}

async function request(url, { method = 'GET', timeoutMs = 30000, retries = 0 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method,
        cache: 'no-store',
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timer);
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = null;
      }
      if (!res.ok) {
        throw new ApiError(data?.error || `请求失败（${res.status}）`, {
          status: res.status,
          retryable: res.status >= 500 || res.status === 429,
          detail: data?.detail || '',
        });
      }
      return data;
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof ApiError) {
        lastError = err;
        if (!err.retryable || attempt === retries) throw err;
      } else {
        const aborted = err?.name === 'AbortError';
        lastError = new ApiError(aborted ? '请求超时，请检查网络后重试' : '网络连接异常，请检查网络后重试', {
          status: 0,
          retryable: true,
          detail: String(err?.message || err),
        });
        if (attempt === retries) throw lastError;
      }
      await new Promise((resolve) => setTimeout(resolve, 500 + attempt * 500));
    }
  }
  throw lastError || new ApiError('请求失败');
}

const qs = (params) => {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) sp.set(key, String(value));
  }
  return sp.toString();
};

export function fetchCatalog() {
  return request('/api/catalog', { timeoutMs: 20000, retries: 1 });
}

export function fetchStatus() {
  return request('/api/status', { timeoutMs: 8000 });
}

export function fetchBootstrap(days, rank) {
  return request(`/api/bootstrap?${qs({ days, rank })}`, { timeoutMs: 30000 });
}

export function fetchMeta(days, rank) {
  return request(`/api/meta?${qs({ days, rank })}`, { timeoutMs: 45000 });
}

export function refreshMeta(days, rank) {
  return request(`/api/refresh?${qs({ days, rank })}`, { method: 'POST', timeoutMs: 45000 });
}

export function fetchHistory(days, rank, unit) {
  return request(`/api/history?${qs({ days, rank, unit })}`, { timeoutMs: 12000 });
}

export function fetchUnitDetail(days, rank, unit) {
  return request(`/api/unit-detail?${qs({ days, rank, unit })}`, { timeoutMs: 30000, retries: 1 });
}

export function fetchNetwork() {
  return request('/api/network', { timeoutMs: 12000 });
}
