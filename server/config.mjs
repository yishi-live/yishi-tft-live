/** 弈势后端配置：筛选维度、缓存周期与端口。 */
export const SERVER = {
  host: process.env.HOST || '0.0.0.0',
  port: Number(process.env.PORT || 8787),
  defaultDays: 3,
  defaultRank: 'platinum',
  refreshTtlMs: 5 * 60 * 1000,
  forceThrottleMs: 15 * 1000,
  unitItemsTtlMs: 30 * 60 * 1000,
  schedulerTickMs: 60 * 1000,
  activeWindowMs: 35 * 60 * 1000,
};

export const DAYS_OPTIONS = [
  { id: 1, label: '近 1 天', short: '1天' },
  { id: 3, label: '近 3 天', short: '3天' },
  { id: 7, label: '近 7 天', short: '7天' },
];

export const RANK_OPTIONS = [
  {
    id: 'all',
    label: '全段位',
    short: '全段位',
    tiers: ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'],
    hint: '黑铁至王者',
  },
  {
    id: 'platinum',
    label: '铂金+',
    short: '铂金+',
    tiers: ['PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'],
    hint: '铂金及以上 · 推荐',
  },
  {
    id: 'diamond',
    label: '钻石+',
    short: '钻石+',
    tiers: ['DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'],
    hint: '钻石及以上',
  },
  {
    id: 'master',
    label: '大师+',
    short: '大师+',
    tiers: ['MASTER', 'GRANDMASTER', 'CHALLENGER'],
    hint: '大师及以上 · 高分局',
  },
];

export const UPSTREAM = {
  hosts: ['https://api-hc.metatft.com', 'https://api-hc2.metatft.com'],
  queue: '1100',
  patch: 'current',
  timeoutMs: 15000,
};

export function getRankOption(id) {
  return RANK_OPTIONS.find((r) => r.id === id) || null;
}

export function getDaysOption(id) {
  return DAYS_OPTIONS.find((d) => d.id === Number(id)) || null;
}

export function filterKey(days, rank) {
  return `${days}-${rank}`;
}

export function parseFilter(query) {
  const d = Number(query.get('days') || SERVER.defaultDays);
  const r = String(query.get('rank') || SERVER.defaultRank).toLowerCase();
  const daysOption = getDaysOption(d);
  const rankOption = getRankOption(r);
  if (!daysOption || !rankOption) return null;
  return { days: d, rank: r, key: filterKey(d, r) };
}
