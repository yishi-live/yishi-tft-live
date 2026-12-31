/** MetaTFT 公开聚合数据的上游适配器。所有数据在服务端归一化，浏览器不直接访问第三方。 */
import { UPSTREAM, getDaysOption, getRankOption } from './config.mjs';

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Linux; Android 12; Redmi K40) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
  Origin: 'https://www.metatft.com',
  Referer: 'https://www.metatft.com/',
  Accept: 'application/json',
};

export class UpstreamError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'UpstreamError';
    this.cause = cause;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url, { timeoutMs = UPSTREAM.timeoutMs } = {}) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(url, {
        headers: HEADERS,
        signal: AbortSignal.timeout(timeoutMs),
        redirect: 'follow',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      try {
        return JSON.parse(text.replace(/^\uFEFF/, ''));
      } catch {
        throw new Error('上游返回了非 JSON 内容');
      }
    } catch (err) {
      lastError = err;
      if (attempt === 0) await sleep(450);
    }
  }
  throw new UpstreamError(`上游请求失败：${lastError?.message || '未知错误'}`, lastError);
}

function statQuery(days, rank) {
  const rankOption = getRankOption(rank);
  if (!rankOption) throw new Error(`未知段位筛选：${rank}`);
  const params = new URLSearchParams({
    queue: UPSTREAM.queue,
    patch: UPSTREAM.patch,
    days: String(days),
    rank: rankOption.tiers.join(','),
    permit_filter_adjustment: 'true',
  });
  return params.toString();
}

async function fetchWithHosts(pathname) {
  let lastError;
  for (const host of UPSTREAM.hosts) {
    try {
      return await fetchJson(host + pathname);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new UpstreamError('没有可用的上游主机');
}

/** 单个统计端点在指定 days / rank 下的数据。 */
export function fetchStat(endpoint, days, rank) {
  return fetchWithHosts(`/tft-stat-api/${endpoint}?${statQuery(days, rank)}`);
}

export function fetchCompsData(days, rank) {
  return fetchWithHosts(`/tft-comps-api/comps_data?${statQuery(days, rank)}`);
}

export function fetchCompsStats(days, rank, clusterId = null) {
  let path = `/tft-comps-api/comps_stats?${statQuery(days, rank)}`;
  if (clusterId != null && clusterId !== '') path += `&cluster_id=${encodeURIComponent(String(clusterId))}`;
  return fetchWithHosts(path);
}

export function fetchUnitItems() {
  return fetchWithHosts('/tft-comps-api/unit_items_processed');
}

export function fetchPatch() {
  return fetchWithHosts('/tft-stat-api/patch');
}

/**
 * 单英雄增强数据（英雄详情页按需加载，不进入主快照）：
 * - unit_detail_items：该英雄的三件套组合（受 days / rank 筛选影响）
 * - unit_trends：每日平均名次走势（受 rank 影响；该端点忽略 days 与 patch）
 */
export async function fetchUnitDetailRaw(days, rank, unit) {
  const rankOption = getRankOption(rank);
  if (!rankOption) throw new Error(`未知段位筛选：${rank}`);
  const base = statQuery(days, rank);
  const unitParam = encodeURIComponent(unit);
  const trendsQuery = new URLSearchParams({
    unit,
    time: 'daily',
    queue: UPSTREAM.queue,
    rank: rankOption.tiers.join(','),
    permit_filter_adjustment: 'true',
  }).toString();
  const [items, trends] = await Promise.all([
    fetchWithHosts(`/tft-stat-api/unit_detail_items?${base}&unit=${unitParam}&num_items=3&artifact_count=0`),
    fetchWithHosts(`/tft-stat-api/unit_trends?${trendsQuery}`),
  ]);
  if (items?.error) throw new UpstreamError(`单英雄出装数据不可用：${items.error}`);
  if (trends?.error) throw new UpstreamError(`单英雄走势数据不可用：${trends.error}`);
  return { items, trends, fetchedAt: Date.now() };
}

/**
 * 拉取一个筛选组合的原始快照。
 * 关键端点（所选窗口 / 装备 / 羁绊 / 阵容）失败会整体失败；
 * 辅助窗口与公共数据失败时优雅降级（没有动量数据也能展示）。
 */
export async function fetchMetaRaw(days, rank) {
  if (!getDaysOption(days) || !getRankOption(rank)) throw new Error('无效的筛选组合');

  const corePromise = Promise.all([
    fetchStat('units', days, rank),
    fetchStat('traits', days, rank),
    fetchStat('items_matches', days, rank),
    fetchCompsData(days, rank),
  ]);

  const optional = {
    units1d: days === 1 ? null : fetchStat('units', 1, rank),
    units3d: days === 3 ? null : fetchStat('units', 3, rank),
    units7d: days === 7 ? null : fetchStat('units', 7, rank),
    patch: fetchPatch(),
    unitItems: fetchUnitItems(),
  };

  const [core, settled] = await Promise.all([
    corePromise,
    Promise.allSettled(Object.entries(optional).map(async ([key, promise]) => [key, promise ? await promise : null])),
  ]);
  const extras = Object.fromEntries(
    settled.map((result, index) => {
      const key = Object.keys(optional)[index];
      return [key, result.status === 'fulfilled' ? result.value[1] : null];
    }),
  );
  const [units, traits, items, compsData] = core;
  // comps_data 是与筛选无关的阵容定义，comps_stats 才随 days/rank 变化。
  // 先拿到定义的 cluster_id，再请求同一聚类的统计，避免上游聚类更新时错位。
  const clusterId = compsData?.results?.data?.cluster_id ?? null;
  const compsStats = await fetchCompsStats(days, rank, clusterId);
  const unitWindows = {
    1: days === 1 ? units : extras.units1d || null,
    3: days === 3 ? units : extras.units3d || null,
    7: days === 7 ? units : extras.units7d || null,
  };
  const warnings = [];
  if (extras.patch == null) warnings.push('版本号接口暂时不可用，已回退到统计响应中的版本信息');
  if (extras.unitItems == null) warnings.push('英雄出装接口暂时不可用，英雄详情中的热门装备可能不完整');
  if (!unitWindows[1] || !unitWindows[3]) warnings.push('短周期动量数据暂时不可用');

  return {
    days,
    rank,
    fetchedAt: Date.now(),
    units,
    traits,
    items,
    compsStats,
    compsData,
    unitWindows,
    patch: extras.patch,
    unitItems: extras.unitItems,
    warnings,
  };
}
