/** 快照存储、5 分钟新鲜度策略、磁盘种子、轻量历史与事件订阅。 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SERVER, DAYS_OPTIONS, RANK_OPTIONS, getDaysOption, getRankOption, filterKey } from './config.mjs';
import { fetchMetaRaw, fetchUnitDetailRaw } from './upstream.mjs';
import { normalizeSnapshot, normalizeUnitDetail, buildIndexes } from './normalize.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HISTORY_LIMIT = 144;

function readJson(file, fallback = null) {
  try {
    if (!fs.existsSync(file)) return fallback;
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value));
  fs.renameSync(tmp, file);
}

const errorMessage = (err) => String(err?.message || err || '未知错误');

export function createStore(options = {}) {
  const {
    fetchRaw = fetchMetaRaw,
    fetchUnitDetail = fetchUnitDetailRaw,
    dataDir = path.join(ROOT, 'data'),
    catalog: suppliedCatalog = null,
    now = () => Date.now(),
    ttlMs = SERVER.refreshTtlMs,
    forceThrottleMs = SERVER.forceThrottleMs,
    autoScheduler = false,
  } = options;

  const catalog = suppliedCatalog || readJson(path.join(dataDir, 'catalog.json'));
  if (!catalog) throw new Error('缺少 data/catalog.json，请先运行 scripts/build-catalog.mjs');
  const indexes = buildIndexes(catalog);
  const snapshotsDir = path.join(dataDir, 'snapshots');
  const historyDir = path.join(dataDir, 'history');
  const records = new Map(); // key -> {snapshot, lastError, lastErrorAt, refreshedAt, lastAccessAt, lastAttemptAt}
  const inflight = new Map();
  const unitDetailCache = new Map();
  const unitDetailInflight = new Map();
  const listeners = new Set();
  let lastSuccessAt = null;
  let lastFailureAt = null;
  let lastFailure = null;
  let scheduler = null;

  function hydrate() {
    fs.mkdirSync(snapshotsDir, { recursive: true });
    for (const days of DAYS_OPTIONS) {
      for (const rank of RANK_OPTIONS) {
        const key = filterKey(days.id, rank.id);
        const snapshot = readJson(path.join(snapshotsDir, `${key}.json`));
        if (!snapshot || !snapshot.units) continue;
        records.set(key, {
          snapshot,
          lastError: null,
          lastErrorAt: null,
          refreshedAt: Number(snapshot.fetchedAt) || 0,
          lastAttemptAt: Number(snapshot.fetchedAt) || 0,
          lastAccessAt: 0,
        });
      }
    }
  }
  hydrate();

  function emit(event) {
    for (const listener of listeners) {
      try {
        listener(event);
      } catch {
        /* 单个订阅者出错不影响其他客户端 */
      }
    }
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function recordAge(record) {
    return now() - (Number(record?.refreshedAt) || 0);
  }

  function publicSnapshot(record, extra = {}) {
    if (!record) return null;
    const stale = Boolean(record.lastError) || recordAge(record) >= ttlMs;
    return {
      ...record.snapshot,
      stale,
      refreshing: inflight.has(record.snapshot.filter.key),
      lastError: record.lastError || null,
      lastErrorAt: record.lastErrorAt || null,
      ageMs: Math.max(0, recordAge(record)),
      servedAt: now(),
      ...extra,
    };
  }

  async function doRefresh(days, rank, reason) {
    const key = filterKey(days, rank);
    const previous = records.get(key) || null;
    try {
      const raw = await fetchRaw(days, rank);
      const upstreamSet = raw.units?.tft_set || raw.units?.tftSet || raw.compsData?.results?.data?.tft_set;
      if (upstreamSet && upstreamSet !== catalog.setCode) {
        throw new Error(`上游赛季已从 ${catalog.setCode} 变为 ${upstreamSet}，请更新目录数据后再试`);
      }
      const snapshot = normalizeSnapshot(raw, catalog, { days: Number(days), rank, key }, indexes);
      if (!snapshot.units.length) throw new Error('上游没有返回可用的英雄数据');
      if (raw.unitItems == null && previous) {
        snapshot.hotItems = previous.snapshot.hotItems || {};
        snapshot.itemHolders = previous.snapshot.itemHolders || {};
      }
      snapshot.filter.key = key;
      const t = now();
      snapshot.fetchedAt = Number(raw.fetchedAt) || t;
      const record = {
        snapshot,
        lastError: null,
        lastErrorAt: null,
        refreshedAt: snapshot.fetchedAt,
        lastAttemptAt: t,
        lastAccessAt: t,
      };
      records.set(key, record);
      lastSuccessAt = t;
      lastFailure = null;
      writeJsonAtomic(path.join(snapshotsDir, `${key}.json`), snapshot);
      appendHistory(key, snapshot);
      emit({
        type: 'meta',
        key,
        filter: { days: Number(days), rank },
        updatedAt: snapshot.updatedAt,
        fetchedAt: snapshot.fetchedAt,
        reason,
        serverTime: t,
      });
      return record;
    } catch (err) {
      const message = errorMessage(err);
      lastFailureAt = now();
      lastFailure = message;
      if (previous) {
        previous.lastError = message;
        previous.lastErrorAt = now();
        previous.lastAccessAt = now();
      }
      throw err;
    } finally {
      inflight.delete(key);
    }
  }

  function refreshKey(days, rank, reason = 'auto') {
    const key = filterKey(days, rank);
    if (inflight.has(key)) return inflight.get(key);
    const promise = doRefresh(days, rank, reason).finally(() => {
      if (inflight.get(key) === promise) inflight.delete(key);
    });
    inflight.set(key, promise);
    return promise;
  }

  function appendHistory(key, snapshot) {
    try {
      const file = path.join(historyDir, `${key}.json`);
      let rows = readJson(file, []);
      if (!Array.isArray(rows)) rows = [];
      const last = rows[rows.length - 1];
      const t = Number(snapshot.updatedAt) || now();
      if (!last || Math.abs(t - last.t) >= 60 * 1000) {
        const compact = {};
        for (const u of snapshot.units) {
          compact[u.id] = [u.winRate, u.top4Rate, u.pickRate, u.avgPlace];
        }
        rows.push({ t, u: compact });
        if (rows.length > HISTORY_LIMIT) rows = rows.slice(-HISTORY_LIMIT);
        writeJsonAtomic(file, rows);
      }
    } catch (err) {
      // 历史数据是增强功能，写入失败不能影响实时快照
      console.warn('[history]', errorMessage(err));
    }
  }

  async function getMeta(days, rank, { force = false, reason = 'request' } = {}) {
    const daysOption = getDaysOption(days);
    const rankOption = getRankOption(rank);
    if (!daysOption || !rankOption) {
      const err = new Error('筛选参数无效：days 只能为 1 / 3 / 7，rank 只能为 all / platinum / diamond / master');
      err.code = 'BAD_FILTER';
      throw err;
    }
    const key = filterKey(days, rank);
    let record = records.get(key) || null;
    if (record) record.lastAccessAt = now();

    if (record && !force) {
      if (recordAge(record) < ttlMs) return publicSnapshot(record);
      // 有旧数据时立即返回，后台更新，通过 SSE 通知客户端刷新；避免网络慢导致白屏
      if (!inflight.has(key)) {
        refreshKey(days, rank, 'stale-while-revalidate').catch(() => {});
      }
      return publicSnapshot(record);
    }

    if (record && force) {
      if (recordAge(record) < forceThrottleMs) {
        return publicSnapshot(record, { throttled: true });
      }
      try {
        record = await refreshKey(days, rank, 'manual');
        return publicSnapshot(record, { throttled: false });
      } catch (err) {
        return publicSnapshot(record, { stale: true, refreshFailed: true, lastError: errorMessage(err) });
      }
    }

    // 无缓存：必须等到首次抓取完成；失败则让路由返回 503
    record = await refreshKey(days, rank, reason);
    return publicSnapshot(record);
  }

  function getUnitHistory(days, rank, unitId) {
    const key = filterKey(days, rank);
    const rows = readJson(path.join(historyDir, `${key}.json`), []);
    if (!Array.isArray(rows)) return [];
    const points = [];
    for (const row of rows) {
      const u = row?.u?.[unitId];
      if (!Array.isArray(u)) continue;
      points.push({ t: row.t, winRate: u[0], top4Rate: u[1], pickRate: u[2], avgPlace: u[3] });
    }
    return points;
  }

  /** 单英雄增强数据：三件套组合 + 每日平均名次走势，按需抓取并在内存中缓存 5 分钟。 */
  async function getUnitDetail(days, rank, unitId, { force = false } = {}) {
    const daysOption = getDaysOption(days);
    const rankOption = getRankOption(rank);
    if (!daysOption || !rankOption) {
      const err = new Error('筛选参数无效');
      err.code = 'BAD_FILTER';
      throw err;
    }
    if (!indexes.championById.has(unitId)) {
      const err = new Error('未找到这位英雄');
      err.code = 'BAD_UNIT';
      throw err;
    }
    const cacheKey = `${days}-${rank}-${unitId}`;
    const cached = unitDetailCache.get(cacheKey);
    if (cached && !force && now() - cached.cachedAt < ttlMs) return { ...cached.data, stale: false };
    if (unitDetailInflight.has(cacheKey)) return unitDetailInflight.get(cacheKey);
    const promise = (async () => {
      try {
        const raw = await fetchUnitDetail(days, rank, unitId);
        const data = normalizeUnitDetail(raw, unitId, catalog, { days: Number(days), rank }, indexes);
        data.fetchedAt = Number(raw.fetchedAt) || now();
        unitDetailCache.set(cacheKey, { data, cachedAt: now() });
        if (unitDetailCache.size > 120) {
          const oldest = unitDetailCache.keys().next().value;
          unitDetailCache.delete(oldest);
        }
        return data;
      } catch (err) {
        if (cached) return { ...cached.data, stale: true, error: errorMessage(err) };
        throw err;
      } finally {
        unitDetailInflight.delete(cacheKey);
      }
    })();
    unitDetailInflight.set(cacheKey, promise);
    return promise;
  }

  function getStatus() {
    const t = now();
    const snapshotList = [];
    for (const [key, record] of records) {
      const stale = Boolean(record.lastError) || recordAge(record) >= ttlMs;
      snapshotList.push({
        key,
        days: record.snapshot.filter.days,
        rank: record.snapshot.filter.rank,
        updatedAt: record.snapshot.updatedAt,
        fetchedAt: record.refreshedAt,
        ageMs: Math.max(0, t - record.refreshedAt),
        stale,
        refreshing: inflight.has(key),
        lastError: record.lastError || null,
        refreshingAt: inflight.has(key) ? t : null,
      });
    }
    return {
      ok: true,
      name: '弈势',
      serverTime: t,
      catalog: {
        setNumber: catalog.setNumber,
        setCode: catalog.setCode,
        setName: catalog.setName,
        generatedAt: catalog.generatedAt,
        champions: catalog.champions.length,
        traits: catalog.traits.length,
        items: catalog.items.length,
      },
      defaults: { days: SERVER.defaultDays, rank: SERVER.defaultRank },
      filters: { days: DAYS_OPTIONS, ranks: RANK_OPTIONS },
      ttlMs,
      upstream: {
        label: 'MetaTFT 公开聚合数据',
        lastSuccessAt,
        lastFailureAt,
        lastFailure,
        refreshingKeys: [...inflight.keys()],
      },
      snapshots: snapshotList,
    };
  }

  function startScheduler() {
    if (scheduler) return scheduler;
    const tick = () => {
      const t = now();
      for (const [key, record] of records) {
        const isDefault = key === filterKey(SERVER.defaultDays, SERVER.defaultRank);
        const recentlyUsed = t - (record.lastAccessAt || 0) < SERVER.activeWindowMs;
        if (!isDefault && !recentlyUsed) continue;
        if (recordAge(record) >= ttlMs && !inflight.has(key)) {
          refreshKey(record.snapshot.filter.days, record.snapshot.filter.rank, 'scheduler').catch(() => {});
        }
      }
      // 首次启动且种子尚未写入时，后台补一份默认快照
      const defaultKey = filterKey(SERVER.defaultDays, SERVER.defaultRank);
      if (!records.has(defaultKey) && !inflight.has(defaultKey)) {
        refreshKey(SERVER.defaultDays, SERVER.defaultRank, 'scheduler-bootstrap').catch(() => {});
      }
    };
    scheduler = setInterval(tick, SERVER.schedulerTickMs);
    if (typeof scheduler.unref === 'function') scheduler.unref();
    return scheduler;
  }

  function stopScheduler() {
    if (scheduler) clearInterval(scheduler);
    scheduler = null;
  }

  return {
    catalog,
    indexes,
    records,
    hydrate,
    getMeta,
    refreshKey,
    getUnitHistory,
    getUnitDetail,
    getStatus,
    subscribe,
    startScheduler,
    stopScheduler,
  };
}

export { ROOT as PROJECT_ROOT };
