#!/usr/bin/env node
/** 离线/部署前刷新数据快照：node server/refresh.mjs [--all] [--days=3] [--rank=platinum] */
import { SERVER, DAYS_OPTIONS, RANK_OPTIONS, filterKey } from './config.mjs';
import { createStore } from './store.mjs';

const args = process.argv.slice(2);
const all = args.includes('--all');
const readArg = (name, fallback) => {
  const prefix = `--${name}=`;
  const found = args.find((a) => a.startsWith(prefix));
  return found ? found.slice(prefix.length) : fallback;
};
const defaultDays = Number(readArg('days', SERVER.defaultDays));
const defaultRank = readArg('rank', SERVER.defaultRank);

const store = createStore();
const jobs = all
  ? DAYS_OPTIONS.flatMap((d) => RANK_OPTIONS.map((r) => ({ days: d.id, rank: r.id })))
  : [{ days: defaultDays, rank: defaultRank }];
if (!jobs.every((j) => DAYS_OPTIONS.some((d) => d.id === j.days) && RANK_OPTIONS.some((r) => r.id === j.rank))) {
  console.error('参数无效。示例：node server/refresh.mjs --all');
  process.exit(1);
}

let failed = 0;
const started = Date.now();
let index = 0;
const concurrency = Math.min(3, jobs.length);
async function worker() {
  while (index < jobs.length) {
    const job = jobs[index++];
    const startedJob = Date.now();
    try {
      const record = await store.refreshKey(job.days, job.rank, 'cli');
      const s = record.snapshot;
      console.log(
        `✓ ${filterKey(job.days, job.rank)}  英雄 ${s.units.length} · 阵容 ${s.comps.length} · 装备 ${s.items.length} · 样本 ${(s.sample / 10000).toFixed(0)} 万 · 版本 ${s.patch.label} · ${Date.now() - startedJob}ms`,
      );
    } catch (err) {
      failed += 1;
      console.error(`✗ ${filterKey(job.days, job.rank)}  ${err.message}`);
    }
  }
}
console.log(`→ 刷新 ${jobs.length} 个筛选组合（并发 ${concurrency}）…`);
await Promise.all(Array.from({ length: concurrency }, worker));
console.log(`完成：${jobs.length - failed}/${jobs.length} 个成功，用时 ${((Date.now() - started) / 1000).toFixed(1)}s`);
process.exit(failed ? 1 : 0);
