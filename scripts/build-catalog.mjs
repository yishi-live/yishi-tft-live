#!/usr/bin/env node
/**
 * 将 CommunityDragon 的云顶之弈中文静态数据整理为弈势前端/后端共用的目录数据。
 * 用法：node scripts/build-catalog.mjs [--fetch]
 * 默认复用 data/source/cdragon-zh-cn.json；加 --fetch 会从 CommunityDragon 拉取最新版本。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SET_NUMBER = process.env.TFT_SET || '19';
const SOURCE_URL = 'https://raw.communitydragon.org/latest/cdragon/tft/zh_cn.json';
const SOURCE_PATH = path.join(ROOT, 'data', 'source', 'cdragon-zh-cn.json');
const OUT_PATH = path.join(ROOT, 'data', 'catalog.json');

fs.mkdirSync(path.dirname(SOURCE_PATH), { recursive: true });
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });

if (process.argv.includes('--fetch') || !fs.existsSync(SOURCE_PATH)) {
  console.log('→ 拉取 CommunityDragon 中文数据 …');
  const res = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(45000) });
  if (!res.ok) throw new Error(`CommunityDragon ${res.status}`);
  fs.writeFileSync(SOURCE_PATH, await res.text());
}

const raw = JSON.parse(fs.readFileSync(SOURCE_PATH, 'utf8'));
const set = raw.sets?.[SET_NUMBER];
if (!set) throw new Error(`未找到第 ${SET_NUMBER} 赛季数据`);

export function cleanText(input = '') {
  return String(input)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|row|li|div)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/%i:[^%\s]+%/g, '')
    .replace(/@[^@\n]+@/g, '')
    // 变量被移除后残留的“获得%额外”之类占位符，读起来会不通顺
    .replace(/([\u4e00-\u9fa5])%(?=[\u4e00-\u9fa5])/g, '$1')
    .replace(/[（(]\s*[）)]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s+([，。；：、])/g, '$1')
    .trim();
}

/** 羁绊文案里的档位行常常只剩「(2)%, %」这类占位残片，统一清理为可读的效果说明。 */
function cleanTraitDesc(input = '') {
  const lines = cleanText(input)
    .split('\n')
    .map((line) =>
      line
        .replace(/^\s*[（(]\s*\d+\s*[）)]\s*/, '')
        .replace(/^[\s%,，、;；:：]+/, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((line) => line && !/^[%\s,，、;；:：()（）0-9.+\-]+$/.test(line))
    .map((line) => line.replace(/^[\s%,，、;；:：]+/, '').trim())
    // 仍含 % 的行说明原句里的关键数值被数据源占位符替换掉了，保留只会得到「获得%」这类残句
    .filter((line) => Boolean(line) && !/[%％]/.test(line))
    .filter(Boolean);
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}

const slug = (apiName) => apiName.toLowerCase();
const asset = {
  champion: (apiName) => `/assets/champions/${slug(apiName)}.webp`,
  splash: (apiName) => `/assets/splashes/${slug(apiName)}.webp`,
  trait: (apiName) => `/assets/traits/${slug(apiName)}.webp`,
  item: (apiName) => `/assets/items/${slug(apiName)}.webp`,
};

const roleLabels = {
  APTank: '法系前排',
  ADTank: '物理前排',
  APFighter: '法系战士',
  ADFighter: '物理战士',
  APCaster: '法系输出',
  ADCaster: '物理输出',
  APCarry: '法系主C',
  ADCarry: '物理主C',
  APReaper: '法系刺客',
  ADReaper: '物理刺客',
  APSpecialist: '法系专精',
  ADSpecialist: '物理专精',
  HSpecialist: '特殊定位',
};

// ---- 英雄 ----
const champions = set.champions.map((c) => ({
  id: c.apiName,
  name: c.name,
  cost: Number(c.cost) || 0,
  role: c.role || null,
  roleLabel: roleLabels[c.role] || '特殊定位',
  traits: c.traits || [],
  ability: {
    name: c.ability?.name || '',
    desc: cleanText(c.ability?.desc || ''),
  },
  stats: {
    hp: c.stats?.hp ?? null,
    mana: c.stats?.mana ?? null,
    initialMana: c.stats?.initialMana ?? null,
    armor: c.stats?.armor ?? null,
    magicResist: c.stats?.magicResist ?? null,
    attackDamage: c.stats?.damage ?? null,
    attackSpeed: c.stats?.attackSpeed ?? null,
    range: c.stats?.range ?? null,
  },
  asset: asset.champion(c.apiName),
  splash: asset.splash(c.apiName),
}));

// ---- 羁绊 ----
const traitIcons = {};
const traits = (set.traits || []).map((t) => {
  traitIcons[t.apiName] = t.icon || '';
  const tiers = (t.effects || [])
    .map((e) => ({
      minUnits: e.minUnits ?? null,
      maxUnits: e.maxUnits ?? null,
      style: e.style ?? null,
    }))
    .filter((e) => e.minUnits != null)
    .sort((a, b) => a.minUnits - b.minUnits);
  return {
    id: t.apiName,
    name: t.name,
    desc: cleanTraitDesc(t.desc || '') || '该羁绊的效果数值会随档位变化，完整描述请以游戏内为准；上表展示各档位在当前对局样本中的表现。',
    tiers,
    icon: asset.trait(t.apiName),
    iconSource: t.icon || '',
  };
});
const traitByName = new Map(traits.map((t) => [t.name, t]));
for (const c of champions) {
  c.traitIds = c.traits.map((name) => traitByName.get(name)?.id || null).filter(Boolean);
}

// ---- 装备 ----
const itemById = new Map((raw.items || []).map((it) => [it.apiName, it]));
const usedItemNames = new Set();
for (const p of ['data/source/items-matches.json', 'data/source/unit-items.json']) {
  // 目录构建时若已有接口样本，则只收录真正出现在本赛季统计中的装备
  const file = path.join(ROOT, p);
  if (fs.existsSync(file)) {
    try {
      const j = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
      if (Array.isArray(j.results)) for (const r of j.results) usedItemNames.add(r.itemName);
      if (j.itemNames) for (const k of Object.keys(j.itemNames)) usedItemNames.add(k);
      if (j.units) for (const u of Object.values(j.units)) for (const it of u.items || []) usedItemNames.add(it.itemName);
    } catch {
      /* 忽略损坏样本 */
    }
  }
}

function itemCategory(it) {
  const tags = it.tags || [];
  if (tags.some((t) => t.includes('.Item.Component'))) return 'component';
  // 部分纹章只带 Emblem.Elusive 子标签，不能用全等匹配
  if (tags.some((t) => t.includes('.Emblem'))) return 'emblem';
  if (tags.some((t) => t.includes('.Item.Radiant') || t.includes('.Item.Artifact'))) return 'special';
  const specialHints = ['Tacticians', 'GoldGenerating', 'Support', 'Set19', 'Unique', 'SlamminExclude', 'Special'];
  if (tags.some((t) => specialHints.some((hint) => t.includes(hint)))) return 'special';
  return 'completed';
}

const items = [...usedItemNames]
  .map((apiName) => itemById.get(apiName))
  .filter(Boolean)
  .map((it) => {
    const rawDesc = it.desc || '';
    const rawStatLine = it.statLine || '';
    const hasUnresolved = (text) => /@[^@\n]+@|%i:[^%\s]+%/.test(text);
    return {
      id: it.apiName,
      name: it.name,
      category: itemCategory(it),
      // 带未解析变量的装备说明会出现“最初秒内”这类缺数字的病句，干脆不展示，避免误导
      desc: hasUnresolved(rawDesc) ? '' : cleanText(rawDesc),
      statLine: hasUnresolved(rawStatLine) ? '' : cleanText(rawStatLine),
      icon: asset.item(it.apiName),
      iconSource: it.icon || '',
      composition: (it.composition || []).map((id) => itemById.get(id)?.name || id),
      tags: (it.tags || []).filter((t) => /Craftable|Radiant|Artifact|Emblem|Component|Tacticians|Support/.test(t)),
    };
  })
  .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name, 'zh-CN'));

const catalog = {
  generatedAt: new Date().toISOString(),
  game: 'teamfight-tactics',
  setName: set.name || `第${SET_NUMBER}赛季`,
  setNumber: SET_NUMBER,
  setCode: `TFTSet${SET_NUMBER}`,
  locale: 'zh-CN',
  source: {
    metadata: 'CommunityDragon — cdragon/tft/zh_cn.json',
    sourceUrl: SOURCE_URL,
    stats: 'MetaTFT 公开聚合接口（非 Riot 官方 API）',
  },
  champions,
  traits,
  items,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(catalog, null, 2) + '\n');
const counts = {
  champions: champions.length,
  traits: traits.length,
  items: items.length,
  itemCategories: items.reduce((acc, it) => ((acc[it.category] = (acc[it.category] || 0) + 1), acc), {}),
};
console.log('✓ data/catalog.json', counts);
fs.writeFileSync(path.join(ROOT, 'data', 'source', 'asset-inputs.json'), JSON.stringify({
  setNumber: SET_NUMBER,
  champions: set.champions.map((c) => ({
    id: c.apiName, name: c.name, squareIcon: c.squareIcon, icon: c.icon,
  })),
  traits: traits.map((t) => ({ id: t.id, name: t.name, iconSource: t.iconSource })),
  items: items.map((it) => ({ id: it.id, name: it.name, iconSource: it.iconSource })),
  traitIcons,
}, null, 2) + '\n');
