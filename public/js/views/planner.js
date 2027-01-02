import { state } from '../state.js';
import { icon } from '../icons.js';
import { esc, fmtPct, fmtAvg, CATEGORY_LABELS, CATEGORY_ORDER, clamp } from '../util.js';
import { openSheet, closeSheet, showToast, copyText, confirmSheet } from '../ui.js';
import { snapshotNotice, tierBadge, itemIcon } from '../components.js';
import {
  BOARD_COLS,
  BOARD_ROWS,
  MAX_UNITS,
  MAX_ITEMS,
  emptyBoard,
  sanitizeBoard,
  boardFromComp,
  addUnitToBoard,
  moveUnit,
  computeTraits,
  traitSuggestions,
  matchComps,
  encodeBoard,
  decodeBoard,
  boardSummary,
  tierName,
  savedPlannerBoards,
  loadPlannerStore,
  savePlannerDraft,
  saveBoardToStore,
  deleteBoardFromStore,
} from '../planner-core.js';

let board = emptyBoard();
let initializedFor = null;
let currentRoute = null;
let rootRef = null;
let moveMode = null;
let initialNote = null;
let trayMode = 'champions';
let trayQuery = '';
let trayCost = 'all';
let trayType = 'all';
let trayRace = 'all';
let trayClass = 'all';
let trayFilterOpen = false;
let trayHeight = null;
let selectedTrayHero = null;
let selectedTrayItem = null;
let dragState = null;
let unitDragState = null;
let trayResizeState = null;
let selectedBoardUnit = null;
let pendingUnitTap = null;
let suppressBoardClickUntil = 0;
let autoScrollFrame = null;
let suppressTrayClickUntil = 0;
let undoRemoval = null;
const UNDO_REMOVAL_MS = 5000;
const LANDSCAPE_KEY = 'yishi:v1:planner-landscape';
const TRAY_HEIGHT_KEY = (landscape) => `yishi:v1:planner-tray-height-${landscape ? 'landscape' : 'portrait'}`;
const TRAY_LONG_PRESS_MS = 180;
const TFT_RACE_TRAITS = new Set(['哥特', '探戈', '迪斯科', 'R&B', '爵士乐', '海之歌', 'EMO', '古典乐', '心之钢', '节奏大师', '五杀乐队', '马里亚奇', '灵罗吉他', '唱片大亨', '摇滚恶魔', '电子舞曲', '高能流行', '离子火花', 'K/DA', '真实伤害', '合成器浪潮', '乡村音乐', '独立音乐人', '8比特音乐', '一只怪乐团', '幻翎BOYS']);
const TFT_CLASS_TRAITS = new Set(['国风', '主唱', '舞者', '护卫', '安可', '作曲家', '天才', '主宰', '法师', '合奏', '编舞师', '非主流', '经纪人', '花式射手', '迅击鼓手', '音乐制作人', '大触打击乐', '气氛大王', '明日新星', '超级巨星', '乐风仙子', '说唱女王', '神秘乐器', '音乐总监']);
let landscapeMode = false;
try {
  landscapeMode = localStorage.getItem(LANDSCAPE_KEY) === '1';
} catch {
  /* localStorage 不可用时保持竖屏 */
}

function defaultTrayHeight() {
  return landscapeMode ? 242 : 300;
}

function loadTrayHeight() {
  try {
    const value = Number(localStorage.getItem(TRAY_HEIGHT_KEY(landscapeMode)));
    return Number.isFinite(value) && value >= 86 && value <= 560 ? value : null;
  } catch {
    return null;
  }
}

function saveTrayHeight() {
  try {
    if (trayHeight == null) localStorage.removeItem(TRAY_HEIGHT_KEY(landscapeMode));
    else localStorage.setItem(TRAY_HEIGHT_KEY(landscapeMode), String(Math.round(trayHeight)));
  } catch {
    /* noop */
  }
}

trayHeight = loadTrayHeight();

function applyDeviceOrientation(mode) {
  try {
    if (window.YishiNative && typeof window.YishiNative.setOrientation === 'function') {
      window.YishiNative.setOrientation(mode);
      return;
    }
  } catch {
    /* 回退到 Web API */
  }
  try {
    if (mode === 'landscape') {
      const p = screen.orientation?.lock?.('landscape');
      p?.catch?.(() => {});
    } else {
      screen.orientation?.unlock?.();
    }
  } catch {
    /* 浏览器不支持锁定方向时仅切换页面布局 */
  }
}

function rememberLandscape() {
  try {
    if (landscapeMode) localStorage.setItem(LANDSCAPE_KEY, '1');
    else localStorage.removeItem(LANDSCAPE_KEY);
  } catch {
    /* noop */
  }
}

function cats() {
  return { championById: state.championById, itemById: state.itemById, traitById: state.traitById };
}

function unitById(unitId) {
  return board.units.find((u) => u.id === unitId);
}

function championOf(unitId) {
  return state.championById.get(unitId);
}

function currentBoardName() {
  const raw = rootRef?.querySelector('#planner-name')?.value;
  if (typeof raw === 'string') return raw.trim().slice(0, 30);
  return String(board.name || '').trim().slice(0, 30);
}

function applySourceRoute(route) {
  const c = cats();
  const params = route?.params || {};
  if (params.code) {
    try {
      const decoded = decodeBoard(params.code, c);
      return {
        board: decoded,
        note: { tone: 'ok', text: `已从站位码载入「${decoded.name}」；可继续调整，记得保存到本机。` },
      };
    } catch (err) {
      return { board: null, note: { tone: 'warn', text: `无法载入分享的站位码：${err?.message || '格式错误'}` } };
    }
  }
  if (params.compId) {
    const comp = state.snapshot?.comps?.find((c0) => c0.id === params.compId);
    if (comp) {
      return {
        board: boardFromComp(comp, c),
        note: {
          tone: 'ok',
          text: `已从「${comp.title}」带入英雄、核心装备与推荐星级；站位按近战/远程自动排，可自行调整。`,
        },
      };
    }
    return { board: null, note: { tone: 'warn', text: '没有找到对应阵容（可能已随版本/筛选范围变化），已为你打开空白阵容板。' } };
  }
  return null;
}

function setInitialBoard(route) {
  dismissUndoRemoval();
  const c = cats();
  moveMode = null;
  initialNote = null;
  const params = route?.params || {};
  const stored = loadPlannerStore();
  const draft = stored.draft ? sanitizeBoard(stored.draft, c) : null;
  // 带参数的入口（阵容详情带入 / 分享码深链）只“首次应用”URL 参数；
  // 同一个 URL 刷新时优先恢复草稿，避免未点保存的编辑被原阵容/原分享码覆盖。
  if (params.code || params.compId) {
    if (stored.sourceKey === route.key && draft && draft.units.length) {
      board = draft;
      initialNote = {
        tone: 'ok',
        text: params.compId
          ? '已恢复你上次编辑的草稿；要回到最初带入的阵容，请点下方「重新载入原阵容」。'
          : '已恢复你上次编辑的草稿；要回到最初的分享内容，请点下方「重新载入分享码」。',
      };
      return;
    }
    const applied = applySourceRoute(route);
    if (applied) {
      initialNote = applied.note;
      if (applied.board) {
        board = applied.board;
        savePlannerDraft(board, route.key);
      } else {
        board = emptyBoard();
      }
      return;
    }
  }
  // 草稿保留原已保存阵容的 id：返回阵容工坊后继续编辑并点「保存」会更新同一套，而不是复制一份
  board = draft && draft.units.length ? draft : emptyBoard();
}

function glyphStars(star) {
  return '★'.repeat(Math.min(3, Math.max(1, Number(star) || 1)));
}

function trayChampionsHtml(c) {
  const q = trayQuery.trim().toLowerCase();
  const list = [...state.championById.values()].filter((ch) => {
    const matchQuery = !q || String(ch.name || '').toLowerCase().includes(q) || String(ch.id || '').toLowerCase().includes(q);
    const matchCost = trayCost === 'all' || Number(ch.cost) === Number(trayCost);
    const matchType = trayType === 'all' || (ch.roleLabel || '') === trayType;
    const traits = ch.traitIds || [];
    const matchRace = trayRace === 'all' || traits.includes(trayRace);
    const matchClass = trayClass === 'all' || traits.includes(trayClass);
    return matchQuery && matchCost && matchType && matchRace && matchClass;
  });
  const groups = [1, 2, 3, 4, 5]
    .map((cost) => ({ cost, items: list.filter((ch) => Number(ch.cost) === cost).sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'zh-CN')) }))
    .filter((g) => g.items.length);
  if (!groups.length) {
    return `<p class="panel-empty">没有找到符合条件的英雄。<button type="button" class="btn btn-ghost btn-sm" data-tray-filter-reset>重置筛选</button></p>`;
  }
  return groups
    .map(
      (g) => `<div class="planner-tray-group">
        <div class="planner-tray-group-title"><span class="tray-cost-dot is-cost-${g.cost}"></span>${g.cost} 费<small>${g.items.length} 位</small></div>
        <div class="planner-tray-grid">${g.items
          .map(
            (ch) => `<button type="button" class="planner-tray-tile planner-tray-champ ${selectedTrayHero === ch.id ? 'is-selected' : ''}" data-tray-hero="${esc(ch.id)}" aria-label="${esc(ch.name)}，${Number(ch.cost) || '?'} 费，拖到棋盘空位上阵或点击选中" aria-pressed="${selectedTrayHero === ch.id}">
              <img src="${esc(ch.asset || '')}" width="48" height="48" alt="" loading="lazy" decoding="async">
              <span class="planner-tray-name">${esc(ch.name || ch.id)}</span>
              <span class="planner-tray-cost">${Number(ch.cost) || ''}</span>
            </button>`,
          )
          .join('')}</div>
      </div>`,
    )
    .join('');
}

function trayItemsHtml() {
  const q = trayQuery.trim().toLowerCase();
  const order = new Map(CATEGORY_ORDER.map((k, i) => [k, i]));
  const items = [...state.itemById.values()]
    .filter((it) => !q || `${it.name || ''} ${it.id || ''} ${it.category || ''}`.toLowerCase().includes(q))
    .sort((a, b) => (order.get(a.category) ?? 9) - (order.get(b.category) ?? 9) || String(a.name || '').localeCompare(String(b.name || ''), 'zh-CN'));
  if (!items.length) return `<p class="panel-empty">没有找到符合条件的装备。</p>`;
  return `<div class="planner-tray-grid planner-tray-items">${items
    .map(
      (it) => `<button type="button" class="planner-tray-tile planner-tray-item ${selectedTrayItem === it.id ? 'is-selected' : ''}" data-tray-item="${esc(it.id)}" aria-label="${esc(it.name || it.id)}，拖到已上阵英雄上装备或点击选中" aria-pressed="${selectedTrayItem === it.id}">
        <span class="planner-tray-item-ico">${itemIcon(it.id, { size: 34 })}</span>
        <span class="planner-tray-name">${esc(it.name || it.id)}</span>
      </button>`,
    )
    .join('')}</div>`;
}

function paintTrayList() {
  if (!rootRef) return;
  const list = rootRef.querySelector('#planner-tray-list');
  if (list) list.innerHTML = trayMode === 'items' ? trayItemsHtml() : trayChampionsHtml(cats());
}

function activeTrayFilterCount() {
  return [trayCost, trayType, trayRace, trayClass].filter((v) => v !== 'all').length;
}

function resetTrayFilters() {
  trayCost = 'all';
  trayType = 'all';
  trayRace = 'all';
  trayClass = 'all';
}

function setTrayFilterOpen(open) {
  if (trayFilterOpen === open) return;
  trayFilterOpen = open;
  repaint();
  positionTrayFilterPanel();
  requestAnimationFrame(() => {
    positionTrayFilterPanel();
    if (open) rootRef?.querySelector('.planner-tray-filter-panel .planner-tray-filter-close')?.focus({ preventScroll: true });
    else rootRef?.querySelector('.planner-tray-filter-btn')?.focus({ preventScroll: true });
  });
}

/** 让筛选面板出现在触发按钮附近（而不是屏幕底部），并在窗口变化时跟随。 */
function positionTrayFilterPanel() {
  if (!trayFilterOpen) return;
  const panel = rootRef?.querySelector('.planner-tray-filter-panel');
  const trigger = rootRef?.querySelector('.planner-tray-filter-btn');
  if (!panel || !trigger) return;
  const tray = trigger.closest('.planner-tray');
  if (!tray) return;
  const trayRect = tray.getBoundingClientRect();
  const rect = trigger.getBoundingClientRect();
  const margin = 8;
  const gap = 6;
  const width = Math.min(680, window.innerWidth - margin * 2);
  const left = Math.min(Math.max(margin, rect.right - width), window.innerWidth - width - margin);
  let viewportTop = rect.bottom + gap;
  let maxHeight = window.innerHeight - margin - viewportTop;
  if (maxHeight < 190) {
    viewportTop = margin;
    maxHeight = Math.min(window.innerHeight - margin * 2, Math.round(window.innerHeight * 0.8));
  }
  // 面板在英雄池内绝对定位；用触发按钮/视口的实时测量结果写 CSS 变量，避免与样式表冲突。
  panel.style.setProperty('--filter-left', `${Math.round(left - trayRect.left)}px`);
  panel.style.setProperty('--filter-top', `${Math.round(viewportTop - trayRect.top)}px`);
  panel.style.setProperty('--filter-width', `${Math.round(width)}px`);
  panel.style.setProperty('--filter-max-height', `${Math.round(Math.max(150, maxHeight))}px`);
}

function syncTrayFilterUi() {
  const root = rootRef;
  if (!root) return;
  root.querySelectorAll('.planner-tray-filter-panel .tray-filter-opt').forEach((btn) => {
    const kind = btn.dataset.trayFilter;
    const value = btn.dataset.filterValue || 'all';
    let active = false;
    if (kind === 'cost') active = String(trayCost) === value;
    else if (kind === 'type') active = trayType === value;
    else if (kind === 'race') active = trayRace === value;
    else if (kind === 'class') active = trayClass === value;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  root.querySelectorAll('.planner-tray-cost-chip').forEach((btn) => {
    const active = String(trayCost) === String(btn.dataset.trayCost);
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  const count = activeTrayFilterCount();
  const foot = root.querySelector('.tray-filter-foot span');
  if (foot) foot.textContent = `已选 ${count} 项条件`;
  const trigger = root.querySelector('.planner-tray-filter-btn');
  if (trigger) {
    const label = trigger.querySelector('span');
    if (label) label.textContent = `筛选${count ? ` ${count}` : ''}`;
  }
  const list = root.querySelector('#planner-tray-list');
  const scrollTop = list ? list.scrollTop : 0;
  paintTrayList();
  if (list && root.querySelector('#planner-tray-list')) root.querySelector('#planner-tray-list').scrollTop = scrollTop;
}

function handlePlannerKeydown(event) {
  if (!trayFilterOpen) return;
  const panel = rootRef?.querySelector('.planner-tray-filter-panel');
  if (!panel) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    setTrayFilterOpen(false);
    return;
  }
  if (event.key !== 'Tab') return;
  const focusables = [...panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(
    (el) => !el.disabled && el.getClientRects().length > 0,
  );
  if (!focusables.length) {
    event.preventDefault();
    panel.focus();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !panel.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}

function trayFilterPanelHtml() {
  const costs = ['all', 1, 2, 3, 4, 5];
  const types = [...new Set([...state.championById.values()].map((ch) => ch.roleLabel).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'zh-CN'));
  const races = [...state.traitById.values()].filter((t) => TFT_RACE_TRAITS.has(t.name));
  const classes = [...state.traitById.values()].filter((t) => TFT_CLASS_TRAITS.has(t.name));
  const opts = (kind, values, selected) =>
    values
      .map((v) => {
        const value = String(v.value ?? v);
        const label = String(v.label ?? (value === 'all' ? '全部' : value));
        const active = String(selected) === value;
        return `<button type="button" class="tray-filter-opt ${active ? 'is-active' : ''}" data-tray-filter="${kind}" data-filter-value="${esc(value)}" aria-pressed="${active}">${esc(label)}</button>`;
      })
      .join('');
  return `<div class="planner-tray-filter-panel" id="planner-tray-filter-panel" role="dialog" aria-modal="true" aria-labelledby="planner-filter-title" tabindex="-1">
    <div class="tray-filter-head"><b id="planner-filter-title">${icon('sliders', 14)} 筛选英雄</b><button type="button" class="planner-tray-filter-close" data-tray-filter-toggle aria-label="关闭筛选">${icon('close', 14)}</button></div>
    <div class="tray-filter-columns">
      <section class="tray-filter-column"><h4>费用</h4><div class="tray-filter-opts">${opts('cost', [{ value: 'all', label: '全部' }, ...costs.slice(1).map((c) => ({ value: c, label: `${c} 费` }))], trayCost)}</div></section>
      <section class="tray-filter-column"><h4>弈子类型</h4><div class="tray-filter-opts">${opts('type', [{ value: 'all', label: '全部' }, ...types.map((t) => ({ value: t, label: t }))], trayType)}</div></section>
      <section class="tray-filter-column"><h4>种族</h4><div class="tray-filter-opts">${opts('race', [{ value: 'all', label: '全部' }, ...races.map((t) => ({ value: t.id, label: t.name }))], trayRace)}</div></section>
      <section class="tray-filter-column"><h4>职业</h4><div class="tray-filter-opts">${opts('class', [{ value: 'all', label: '全部' }, ...classes.map((t) => ({ value: t.id, label: t.name }))], trayClass)}</div></section>
    </div>
    <div class="tray-filter-foot"><span>已选 ${activeTrayFilterCount()} 项条件</span><button type="button" class="btn btn-ghost btn-sm" data-tray-filter-reset>重置</button><button type="button" class="btn btn-soft btn-sm" data-tray-filter-toggle>完成</button></div>
  </div>`;
}

function renderPlannerTray(c) {
  const isItems = trayMode === 'items';
  const costs = ['all', 1, 2, 3, 4, 5];
  const activeFilters = activeTrayFilterCount();
  return `<aside class="planner-tray" aria-label="拖拽素材池" style="height:${Number(trayHeight) || defaultTrayHeight()}px">
    <button type="button" class="planner-tray-handle" data-tray-handle aria-label="拖动调整英雄装备栏高度，点击收起或展开">
      <span class="tray-grip" aria-hidden="true"></span><span class="tray-handle-label">${icon('heroes', 13)} 英雄 / 装备池</span><span class="tray-handle-hint">${(Number(trayHeight) || defaultTrayHeight()) <= 120 ? '展开' : '拖动调整'} ${icon('chevronDown', 12)}</span>
    </button>
    <div class="planner-tray-tabs" role="tablist" aria-label="拖拽素材类型">
      <button type="button" role="tab" class="planner-tray-tab ${!isItems ? 'is-active' : ''}" aria-selected="${!isItems}" data-tray-mode="champions">${icon('heroes', 15)} 英雄</button>
      <button type="button" role="tab" class="planner-tray-tab ${isItems ? 'is-active' : ''}" aria-selected="${isItems}" data-tray-mode="items">${icon('items', 15)} 装备</button>
    </div>
    <div class="planner-tray-toolrow">
      <label class="planner-tray-search" for="planner-tray-search">${icon('search', 15)}<input id="planner-tray-search" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="${isItems ? '搜索装备…' : '搜索英雄…'}" value="${esc(trayQuery)}" aria-label="${isItems ? '搜索装备' : '搜索英雄'}"></label>
      ${isItems ? '' : `<button type="button" class="planner-tray-filter-btn ${trayFilterOpen ? 'is-active' : ''}" data-tray-filter-toggle aria-expanded="${trayFilterOpen}" aria-controls="planner-tray-filter-panel" aria-label="筛选英雄：费用、弈子类型、种族与职业">${icon('sliders', 14)}<span>筛选${activeFilters ? ` ${activeFilters}` : ''}</span></button>`}
    </div>
    ${
      isItems
        ? ''
        : `<div class="planner-tray-costs" role="group" aria-label="按费用筛选">${costs
            .map((v) => `<button type="button" class="planner-tray-cost-chip ${String(trayCost) === String(v) ? 'is-active' : ''}" data-tray-cost="${v}" aria-pressed="${String(trayCost) === String(v)}">${v === 'all' ? '全部' : `${v}费`}</button>`)
            .join('')}</div>`
    }
    ${trayFilterOpen && !isItems ? `<button type="button" class="planner-filter-backdrop" data-tray-filter-toggle aria-label="关闭筛选"></button>${trayFilterPanelHtml()}` : ''}
    <p class="planner-tray-hint">${icon('info', 12)}<span>${isItems ? '上下滑动浏览；长按约 0.2 秒后拖到已上阵英雄上装备（或点装备再点英雄）。' : '上下滑动浏览；长按约 0.2 秒后拖到棋盘空位上阵（或点英雄再点空位）。'}</span></p>
    <div class="planner-tray-list" id="planner-tray-list">${isItems ? trayItemsHtml(c) : trayChampionsHtml(c)}</div>
  </aside>`;
}

function renderBoard(c) {
  const byCell = new Map(board.units.map((u) => [u.cell, u]));
  const rows = [];
  for (let r = 0; r < BOARD_ROWS; r += 1) {
    const cells = [];
    for (let col = 0; col < BOARD_COLS; col += 1) {
      const index = r * BOARD_COLS + col;
      const unit = byCell.get(index);
      const rowName = ['一', '二', '三', '四'][r];
      const colName = ['一', '二', '三', '四', '五', '六', '七'][col];
      if (unit) {
        const champion = championOf(unit.id);
        const itemNames = (unit.items || []).map((id) => state.itemById.get(id)?.name || id).join('、');
        cells.push(`<button class="hex-cell is-filled is-cost-${Number(champion?.cost) || 1} ${moveMode === unit.id ? 'is-moving' : ''} ${selectedBoardUnit === unit.id ? 'is-selected' : ''}" type="button" data-planner-cell="${index}" aria-label="第${rowName}排第${colName}格：${esc(champion?.name || unit.id)}，${glyphStars(unit.star)}${itemNames ? `，装备 ${esc(itemNames)}` : '，无装备'}。单击编辑，快速点两下移除；可拖到其他格移动或拖回英雄池移除">
          <span class="hex-portrait"><img src="${esc(champion?.asset || '')}" width="42" height="42" alt="" loading="lazy" decoding="async" draggable="false"></span>
          <span class="hex-stars" aria-hidden="true">${glyphStars(unit.star)}</span>
          ${unit.items?.length ? `<span class="hex-items" aria-hidden="true">${unit.items.map((id) => itemIcon(id, { size: 15 })).join('')}</span>` : ''}
        </button>`);
      } else {
        cells.push(`<button class="hex-cell ${moveMode ? 'is-target' : ''}" type="button" data-planner-cell="${index}" aria-label="第${rowName}排第${colName}格：空位。${moveMode ? '点击把选中英雄移到这里' : selectedTrayHero ? '点击把选中的英雄放在这里' : '可拖入英雄或点选英雄后点击上阵'}">${icon('plus', 15)}</button>`);
      }
    }
    rows.push(`<div class="hex-row ${r % 2 === 1 ? 'is-offset' : ''}">${cells.join('')}</div>`);
  }
  return `<div class="hex-board" role="group" aria-label="阵容站位板：4 排 7 列，共 28 格">${rows.join('')}</div>`;
}

function renderTraitRow(trait) {
  const styleClass = trait.activeStyle ? `is-style-${trait.activeStyle}` : 'is-inactive';
  const progressMax = trait.nextMin || trait.activeMin || 1;
  const progress = trait.nextMin ? clamp((trait.count / progressMax) * 100, 4, 100) : 100;
  const tierLabel = trait.activeStyle ? (trait.isUnique ? '独特羁绊' : `${tierName(trait.activeStyle)} · ${trait.activeMin} 人`) : '未激活';
  const nextLabel = trait.nextMin ? (trait.count >= trait.nextMin ? '' : `下一档 ${trait.nextMin} 人 · 还差 ${trait.missing} 人`) : trait.isUnique ? '' : '已达最高档';
  return `<div class="planner-trait-row ${styleClass}">
    <span class="planner-trait-ico">${trait.icon ? `<img src="${esc(trait.icon)}" width="26" height="26" alt="" loading="lazy" decoding="async">` : ''}</span>
    <div class="planner-trait-main">
      <div class="planner-trait-line"><b>${esc(trait.name)}</b><span class="planner-trait-count num">${trait.count}</span><small>${tierLabel}</small></div>
      <span class="planner-trait-bar" aria-hidden="true"><i style="width:${progress.toFixed(0)}%"></i></span>
      <div class="planner-trait-sub">${nextLabel ? `<span>${nextLabel}</span>` : ''}${trait.emblems.length ? `<span class="planner-emblem-note">含 ${trait.emblems.length} 枚纹章</span>` : ''}</div>
    </div>
  </div>`;
}

function renderTraitPanel(traits, suggestions) {
  if (!traits.length) {
    return `<p class="panel-empty">先上阵英雄，羁绊人数、激活档位和下一档缺口会在这里实时计算。</p>`;
  }
  const active = traits.filter((t) => t.activeStyle > 0);
  const inactive = traits.filter((t) => !t.activeStyle);
  return `
    <div class="planner-trait-section-title"><span>已激活</span><small>${active.length} 项</small></div>
    <div class="planner-trait-list">${active.map(renderTraitRow).join('') || '<p class="panel-empty">还没有激活羁绊，继续上阵英雄或补纹章。</p>'}</div>
    ${
      inactive.length
        ? `<details class="planner-trait-more"><summary>未激活的羁绊（${inactive.length}）</summary><div class="planner-trait-list">${inactive.map(renderTraitRow).join('')}</div></details>`
        : ''
    }
    ${
      suggestions.length
        ? `<div class="planner-suggest"><h3>${icon('sparkles', 15)} 补羁绊建议</h3>${suggestions
            .map(
              (s) => `<div class="planner-suggest-row">
              <div class="planner-suggest-head"><b>${esc(s.trait.name)}</b><small>再上 ${s.missing} 人 → ${s.trait.nextMin} 人（${tierName(s.trait.nextStyle)}）</small></div>
              <div class="planner-suggest-chips">${s.candidates
                .map(
                  (ch) => `<button type="button" class="planner-suggest-chip" data-planner-suggest="${esc(ch.id)}" aria-label="加入 ${esc(ch.name)}，${ch.cost} 费，以推进 ${esc(s.trait.name)} 羁绊"><img src="${esc(ch.asset)}" width="24" height="24" alt="" loading="lazy" decoding="async"><span>${esc(ch.name)}</span><small class="num">${ch.cost}费</small></button>`,
                )
                .join('')}</div>
            </div>`,
            )
            .join('')}</div>`
        : ''
    }`;
}

function renderMatchPanel(matches) {
  if (!board.units.length) {
    return `<p class="panel-empty">先放上你手里的英雄（没有装备也可以），这里会按当前 MetaTFT 阵容快照给出最契合的 3 套，并列出还差的英雄。</p>`;
  }
  if (!matches.length) return `<p class="panel-empty">当前上阵的英雄没有匹配到快照中的成型阵容；继续添加或查看完整阵容库。</p>`;
  return `<div class="planner-match-list">${matches
    .map((m) => {
      const comp = m.comp;
      const missing = m.missing
        .slice(0, 6)
        .map((id) => {
          const ch = state.championById.get(id);
          return ch ? `<span class="planner-missing-unit"><img src="${esc(ch.asset)}" width="22" height="22" alt="" loading="lazy" decoding="async"><span>${esc(ch.name)}</span></span>` : '';
        })
        .join('');
      return `<article class="planner-match-card">
        <div class="planner-match-head">
          <div class="planner-match-title">${tierBadge(comp.tier, 'sm')}<b>${esc(comp.title)}</b></div>
          <span class="planner-match-score"><b class="num">${Math.round(m.score * 100)}%</b><small>契合度</small></span>
        </div>
        <p class="planner-match-meta">已有 ${m.overlap}/${(comp.units || []).length} 名英雄 · 前四率 ${fmtPct(comp.top4Rate, 1)} · 共同羁绊 ${m.sharedTraitIds.length}</p>
        ${m.missing.length ? `<div class="planner-match-missing"><small>还差</small>${missing}${m.missing.length > 6 ? `<span>+${m.missing.length - 6}</span>` : ''}</div>` : '<p class="planner-match-complete">英雄已经齐了，补上装备和站位即可。</p>'}
        <button class="btn btn-soft btn-sm full-btn" type="button" data-planner-load-match="${esc(comp.id)}">载入这套阵容</button>
      </article>`;
    })
    .join('')}</div>`;
}

function renderSavedPanel(saved) {
  if (!saved.length) {
    return `<p class="panel-empty">还没有保存的阵容板。编辑后点「保存」，就会存到这台设备，下一次打开阵容工坊还能继续改。</p>`;
  }
  return `<div class="planner-saved-grid">${saved
    .map((s) => {
      const avatars = s.units
        .slice(0, 7)
        .map((u) => {
          const ch = championOf(u.id);
          return ch ? `<img src="${esc(ch.asset)}" width="30" height="30" alt="${esc(ch.name)}" loading="lazy" decoding="async">` : '';
        })
        .join('');
      return `<div class="planner-saved-card">
        <button type="button" class="planner-saved-main" data-planner-load-saved="${esc(s.id)}" aria-label="载入已保存阵容：${esc(s.name || '未命名')}，${s.units.length} 人口">
          <span class="planner-saved-name">${esc(s.name || '未命名阵容')}</span>
          <span class="planner-saved-avatars">${avatars}${s.units.length > 7 ? `<small class="num">+${s.units.length - 7}</small>` : ''}</span>
          <small>${s.units.length} 人口 · ${s.updatedAt ? new Date(s.updatedAt).toLocaleDateString('zh-CN') : '本机保存'}</small>
        </button>
        <button type="button" class="planner-saved-del" data-planner-delete-saved="${esc(s.id)}" aria-label="删除已保存阵容：${esc(s.name || '未命名')}">${icon('trash', 15)}</button>
      </div>`;
    })
    .join('')}</div>`;
}

function renderPlannerPage() {
  const c = cats();
  const traits = computeTraits(board, c);
  const suggestions = traitSuggestions(traits, board, c);
  const matches = matchComps(board, state.snapshot, c, 3);
  const saved = savedPlannerBoards()
    .map((b) => sanitizeBoard(b, c))
    .filter((b) => b.units.length);
  const activeCount = traits.filter((t) => t.activeStyle > 0).length;
  const context = state.snapshot?.filter ? `${state.snapshot.filter.rankLabel} · ${state.snapshot.filter.daysLabel}` : '当前快照';
  return `
  <div class="view view-enter planner-view ${landscapeMode ? 'is-landscape' : ''}">
    <header class="planner-topbar">
      <button class="icon-btn" type="button" data-action="go-back" aria-label="返回上一页">${icon('chevronLeft', 21)}</button>
      <div class="planner-topbar-title"><b>${landscapeMode ? esc(board.name || '我的阵容') : '阵容工坊'}</b><small>${landscapeMode ? 'TEAM PLANNER' : `TEAM PLANNER · SET ${esc(state.catalog.setNumber)} · ${esc(state.snapshot?.patch?.label || '')}`}</small></div>
      ${
        landscapeMode
          ? `<div class="planner-top-quick">
        <button class="btn btn-soft" type="button" data-planner-import>${icon('download', 14)} 导入阵容码</button>
        <button class="btn btn-ghost" type="button" data-planner-clear ${board.units.length ? '' : 'disabled'}>${icon('trash', 14)} 清空</button>
        <button class="btn btn-primary" type="button" data-planner-save>${icon('book', 14)} 保存</button>
        <button class="btn btn-ghost icon-only-quick" type="button" data-planner-from-comp aria-label="从阵容库载入" title="从阵容库载入">${icon('comps', 15)}</button>
        <button class="btn btn-ghost icon-only-quick" type="button" data-planner-share aria-label="分享阵容" title="分享阵容">${icon('share', 15)}</button>
        ${currentRoute?.params?.code || currentRoute?.params?.compId ? `<button class="btn btn-ghost icon-only-quick" type="button" data-planner-reseed aria-label="${currentRoute?.params?.code ? '重新载入分享码' : '重新载入原阵容'}" title="${currentRoute?.params?.code ? '重新载入分享码' : '重新载入原阵容'}">${icon('refresh', 15)}</button>` : ''}
      </div>`
          : ''
      }
      <button class="icon-btn" type="button" data-action="open-search" aria-label="搜索英雄、装备与羁绊">${icon('search', 20)}</button>
    </header>
    <div class="planner-intro">
      <div class="eyebrow">BUILD IT YOUR WAY</div>
      <h1>自己摆一套，<br><span>羁绊实时算。</span></h1>
      <p>从上方/左侧英雄池拖动英雄到棋盘空位上阵，或点选英雄再点空位。点已上阵英雄可升星、换装与移动；点站位板右上角可切换横屏布局。所有内容只在本机计算与保存。</p>
    </div>
    ${snapshotNotice(state.snapshot)}
    ${initialNote ? `<div class="notice ${initialNote.tone === 'warn' ? 'notice-warn' : 'notice-loading'}">${icon(initialNote.tone === 'warn' ? 'info' : 'sparkles', 16)}<div><b>${initialNote.tone === 'warn' ? '载入提示' : '已载入阵容'}</b><span>${esc(initialNote.text)}</span></div></div>` : ''}
    <div class="planner-layout">
      <section class="panel planner-board-panel" aria-labelledby="planner-board-heading">
        <div class="planner-board-head">
          <div>
            <div class="eyebrow">HEX BOARD</div>
            <h2 id="planner-board-heading">阵容站位板</h2>
            <p>4×7 六边形棋盘 · 前排在上、后排在下</p>
          </div>
          <span class="planner-pop-badge"><b class="num">${board.units.length}</b><small> / ${MAX_UNITS} 人口</small></span>
          <button class="planner-orientation-btn" type="button" data-planner-orientation aria-pressed="${landscapeMode}" aria-label="${landscapeMode ? '切换回竖屏布局' : '切换横屏布局'}">${icon('rotate', 16)}<span>${landscapeMode ? '竖屏' : '横屏'}</span></button>
        </div>
        <label class="planner-name-field" for="planner-name">
          <span>阵容名</span>
          <input id="planner-name" name="planner-name" type="text" maxlength="30" value="${esc(board.name || '我的阵容')}" placeholder="给这套阵容起个名字" autocomplete="off" enterkeyhint="done">
        </label>
        <div class="planner-workspace">
          ${renderPlannerTray(c)}
          <div class="planner-board-stage">
            ${moveMode ? `<div class="planner-move-banner">${icon('compare', 15)} 正在移动「${esc(championOf(moveMode)?.name || '')}」：点击棋盘上的目标格${board.units.some((u) => u.id !== moveMode) ? '（占用格会互换）' : ''}<button class="btn btn-ghost btn-sm" type="button" data-planner-cancel-move>取消</button></div>` : ''}
            ${renderBoard(c)}
            <p class="planner-board-hint">${icon('info', 13)}<span>英雄池可上下滑动；长按约 0.2 秒再拖到空位上阵（或点英雄再点空位）。单击英雄格稍候可编辑，快速点两下移除；也可把棋盘英雄拖到其他格移动/交换，或拖回英雄池移除。${activeCount ? `当前已激活 ${activeCount} 项羁绊。` : '上阵英雄后自动计算羁绊。'}</span></p>
          </div>
        </div>
        <div class="planner-board-actions">
          <button class="btn btn-soft" type="button" data-planner-from-comp>${icon('comps', 16)} 从阵容库载入</button>
          <button class="btn btn-soft" type="button" data-planner-save>${icon('book', 16)} 保存</button>
          <button class="btn btn-soft" type="button" data-planner-share>${icon('share', 16)} 分享</button>
          <button class="btn btn-ghost" type="button" data-planner-import>${icon('download', 16)} 导入码</button>
          ${
            currentRoute?.params?.code || currentRoute?.params?.compId
              ? `<button class="btn btn-ghost" type="button" data-planner-reseed>${icon('refresh', 16)} ${currentRoute?.params?.code ? '重新载入分享码' : '重新载入原阵容'}</button>`
              : ''
          }
          <button class="btn btn-ghost-danger" type="button" data-planner-clear ${board.units.length ? '' : 'disabled'}>${icon('trash', 16)} 清空</button>
        </div>
      </section>
      <div class="planner-side">
        <section class="panel planner-traits-panel" aria-labelledby="planner-traits-heading">
          <div class="panel-head">
            <div><h2 id="planner-traits-heading">羁绊追踪</h2><p>随英雄、纹章实时更新 · 当前 ${state.snapshot?.patch?.label || ''}</p></div>
            <span class="panel-note">${activeCount} 项已激活</span>
          </div>
          ${renderTraitPanel(traits, suggestions)}
        </section>
        <section class="panel planner-match-panel" aria-labelledby="planner-match-heading">
          <div class="panel-head">
            <div><h2 id="planner-match-heading">这手牌适合玩什么</h2><p>按当前 MetaTFT 阵容（${esc(context)}）匹配 · 覆盖 55% / 保留手牌 30% / 共同羁绊 15%</p></div>
            <span class="panel-note">前 3 套</span>
          </div>
          ${renderMatchPanel(matches)}
        </section>
      </div>
    </div>
    <section class="panel planner-saved-panel" aria-labelledby="planner-saved-heading">
      <div class="panel-head">
        <div><h2 id="planner-saved-heading">我的阵容板</h2><p>保存在这台设备 · 最多 20 套 · 不上传、不登录</p></div>
        <span class="panel-note">${saved.length} 套已保存</span>
      </div>
      ${renderSavedPanel(saved)}
    </section>
    <p class="planner-footnote">阵容工坊灵感来自同类型云顶助手广受好评的「可交互站位板 / 羁绊模拟器 / 手牌匹配」功能；所有计算只使用本仓库的当前赛季目录与你所选的 MetaTFT 快照，不调用外部 AI，也不读取游戏客户端。站位码含校验位，便于跨设备分享。</p>
    ${renderUndoBarHtml()}
  </div>`;
}

function repaint() {
  if (!rootRef) return;
  rootRef.innerHTML = renderPlannerPage();
  bind(rootRef);
}

function saveDraft() {
  board.updatedAt = Date.now();
  savePlannerDraft(board);
}

function updateBoardName() {
  const name = currentBoardName();
  board.name = name || '我的阵容';
  saveDraft();
}

function saveCurrent() {
  updateBoardName();
  if (!board.units.length) {
    showToast('先添加至少一位英雄再保存', { tone: 'warn' });
    return;
  }
  const saved = saveBoardToStore(board);
  board.id = saved.id;
  board.updatedAt = saved.updatedAt;
  board.name = saved.name;
  repaint();
  showToast('已保存到本机阵容板');
}

async function clearCurrent() {
  if (!board.units.length) return;
  const ok = await confirmSheet({ title: '清空当前阵容板？', message: '棋盘上的英雄与装备都会被移除；已保存到「我的阵容板」的阵容不受影响。', confirmLabel: '清空棋盘', danger: true });
  if (!ok) return;
  dismissUndoRemoval();
  board = emptyBoard(board.name || '我的阵容');
  moveMode = null;
  repaint();
  saveDraft();
  showToast('已清空阵容板');
}

async function shareCurrent() {
  updateBoardName();
  if (!board.units.length) {
    showToast('先添加英雄再分享', { tone: 'warn' });
    return;
  }
  const c = cats();
  const clean = sanitizeBoard(board, c);
  const code = encodeBoard(clean);
  const summary = boardSummary(clean, c);
  const localMode = Boolean(window.__YISHI_LOCAL_MODE__);
  let text = summary;
  if (localMode) text += '\n（在「我的 → 阵容工坊 → 导入码」中粘贴上述站位码即可打开）';
  else text += `\n打开站位：${location.origin}${location.pathname}#/planner/code/${code}`;
  if (navigator.share && !localMode) {
    try {
      await navigator.share({ title: `弈势阵容工坊 · ${clean.name}`, text });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  const ok = await copyText(text);
  showToast(ok ? '阵容摘要与站位码已复制，去粘贴分享吧' : '复制失败，可点「导入码」旁的分享码手动复制', { tone: ok ? 'default' : 'warn' });
}

/** 显式重新带入 URL 对应的原阵容 / 原分享码（草稿优先，只有用户确认后才覆盖）。 */
async function reseedCurrentSource() {
  if (!currentRoute) return;
  const isCode = Boolean(currentRoute.params?.code);
  const isComp = Boolean(currentRoute.params?.compId);
  if (!isCode && !isComp) return;
  const label = isCode ? '重新载入分享码' : '重新载入原阵容';
  const ok = await confirmSheet({
    title: `${label}？`,
    message: isCode
      ? '当前草稿会被替换为这条分享码最初的内容；已保存到「我的阵容板」的阵容不受影响。'
      : '当前草稿会被替换为这份阵容刚带入时的英雄、装备与站位；已保存到「我的阵容板」的阵容不受影响。',
    confirmLabel: label,
  });
  if (!ok) return;
  dismissUndoRemoval();
  const applied = applySourceRoute(currentRoute);
  if (applied?.board) {
    board = applied.board;
    moveMode = null;
    initialNote = applied.note;
    savePlannerDraft(board, currentRoute.key);
    repaint();
    showToast(isCode ? '已重新载入分享码' : '已重新载入原阵容');
  } else {
    initialNote = applied?.note || { tone: 'warn', text: '无法重新载入原始内容' };
    repaint();
  }
}

function boardTraitDelta(currentBoard, nextBoard) {
  const c = cats();
  const cur = computeTraits(currentBoard, c);
  const next = computeTraits(nextBoard, c);
  const curMap = new Map(cur.map((t) => [t.id, t]));
  const nextMap = new Map(next.map((t) => [t.id, t]));
  const ids = new Set([...curMap.keys(), ...nextMap.keys()]);
  const order = { gain: 0, up: 1, change: 2, down: 3, loss: 4 };
  const tierLabel = (trait, count) => {
    if (!trait || !trait.activeStyle) return `未激活 · ${count} 人`;
    return `${trait.isUnique ? '独特' : tierName(trait.activeStyle)} · ${trait.activeMin} 人`;
  };
  const rows = [];
  for (const id of ids) {
    const before = curMap.get(id);
    const after = nextMap.get(id);
    const beforeStyle = before?.activeStyle || 0;
    const afterStyle = after?.activeStyle || 0;
    const beforeCount = before?.count || 0;
    const afterCount = after?.count || 0;
    if (beforeStyle === afterStyle && beforeCount === afterCount) continue;
    let kind = 'change';
    let label = '人数变化';
    if (!beforeStyle && afterStyle) {
      kind = 'gain';
      label = '新增激活';
    } else if (beforeStyle && !afterStyle) {
      kind = 'loss';
      label = '失去激活';
    } else if (beforeStyle !== afterStyle) {
      const beforeMin = before?.activeMin || 0;
      const afterMin = after?.activeMin || 0;
      kind = afterMin > beforeMin ? 'up' : 'down';
      label = afterMin > beforeMin ? '档位提升' : '档位变化';
    }
    rows.push({
      id,
      name: after?.name || before?.name || id,
      kind,
      label,
      beforeLabel: tierLabel(before, beforeCount),
      afterLabel: tierLabel(after, afterCount),
      delta: afterCount - beforeCount,
    });
  }
  rows.sort((a, b) => (order[a.kind] - order[b.kind]) || Math.abs(b.delta) - Math.abs(a.delta) || String(a.name).localeCompare(String(b.name), 'zh-CN'));
  return {
    rows,
    beforeActive: cur.filter((t) => t.activeStyle > 0).length,
    afterActive: next.filter((t) => t.activeStyle > 0).length,
    beforeUnits: currentBoard.units.length,
    afterUnits: nextBoard.units.length,
  };
}

/** 替换棋盘前显示羁绊差值预览（新增激活 / 失去 / 档位提升 / 人数变化）。 */
function confirmBoardReplacement(next, { confirmText = '当前棋盘上的未保存修改会被替换，已保存的阵容不受影响。' } = {}) {
  const delta = boardTraitDelta(board, next);
  const activeDelta = delta.afterActive - delta.beforeActive;
  const rowsHtml = delta.rows.length
    ? delta.rows
        .map(
          (row) => `<div class="replace-delta-row is-${row.kind}">
            <span class="replace-delta-badge">${esc(row.label)}</span>
            <b class="replace-delta-name">${esc(row.name)}</b>
            <span class="replace-delta-change"><small>${esc(row.beforeLabel)}</small><i aria-hidden="true">→</i><small>${esc(row.afterLabel)}</small></span>
          </div>`,
        )
        .join('')
    : `<p class="replace-delta-empty">${icon('check', 15)} 替换后已激活羁绊不变。</p>`;
  return new Promise((resolve) => {
    let settled = false;
    const settle = (value) => {
      if (settled) return;
      settled = true;
      closeSheet();
      resolve(value);
    };
    openSheet({
      title: '替换当前阵容板？',
      subtitle: '替换前预览 · 羁绊差值',
      className: 'planner-replace-sheet',
      html: `<div class="planner-replace-preview">
        <p class="confirm-text">${esc(confirmText)}</p>
        <div class="replace-delta-summary">
          <span>英雄 <b>${delta.beforeUnits} → ${delta.afterUnits}</b></span>
          <span>已激活羁绊 <b>${delta.beforeActive} → ${delta.afterActive}</b> <em class="${activeDelta > 0 ? 'is-up' : activeDelta < 0 ? 'is-down' : ''}">${activeDelta > 0 ? '+' : ''}${activeDelta}</em></span>
        </div>
        <div class="replace-delta-list" role="group" aria-label="替换后的羁绊差值">${rowsHtml}</div>
        <p class="sheet-note">${icon('info', 13)} 差值按当前赛季羁绊目录和当前棋盘计算；已保存到「我的阵容板」的阵容不受影响。</p>
        <div class="confirm-actions">
          <button type="button" class="btn btn-ghost" data-confirm-cancel>取消</button>
          <button type="button" class="btn btn-primary" data-confirm-ok data-autofocus>载入并替换</button>
        </div>
      </div>`,
      onMount({ body }) {
        body.querySelector('[data-confirm-cancel]')?.addEventListener('click', () => settle(false));
        body.querySelector('[data-confirm-ok]')?.addEventListener('click', () => settle(true));
      },
    });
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

async function replaceWithBoard(next, { confirmText = '当前棋盘上的未保存修改会被替换，已保存的阵容不受影响。' } = {}) {
  if (board.units.length) {
    const ok = await confirmBoardReplacement(next, { confirmText });
    if (!ok) return false;
  }
  dismissUndoRemoval();
  board = next;
  moveMode = null;
  initialNote = null;
  saveDraft();
  repaint();
  return true;
}

async function loadCompById(compId, { fromMatch = false } = {}) {
  const comp = state.snapshot?.comps?.find((c0) => c0.id === compId);
  if (!comp) {
    showToast('没有找到这套阵容', { tone: 'warn' });
    return;
  }
  const next = boardFromComp(comp, cats());
  const done = await replaceWithBoard(next, { confirmText: fromMatch ? '将载入该候选阵容（英雄、自动站位、核心装备与推荐星级），替换当前棋盘。' : '将载入这套阵容（英雄、自动站位、核心装备与推荐星级），替换当前棋盘。' });
  if (done) showToast(`已载入「${comp.title}」`);
}

/* ------------------------------ 抽屉：选英雄 ------------------------------ */

function openChampionPicker({ cell = null } = {}) {
  const c = cats();
  let query = '';
  let cost = 'all';
  openSheet({
    title: '添加英雄',
    subtitle: `第 ${state.catalog.setNumber} 赛季 · 最多 ${MAX_UNITS} 人口，同一英雄只能上阵一次`,
    className: 'planner-pick-sheet',
    html: `<div class="planner-picker">
      <label class="search-box" for="planner-champ-search">${icon('search', 17)}<input id="planner-champ-search" type="search" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄名、羁绊或 id…" aria-label="搜索英雄"></label>
      <div class="planner-cost-chips" role="group" aria-label="按费用筛选">${['all', 1, 2, 3, 4, 5].map((k) => `<button type="button" class="cost-chip ${k === 'all' ? 'is-active' : ''}" data-champ-cost="${k}">${k === 'all' ? '全部' : `${k} 费`}</button>`).join('')}</div>
      <div class="planner-pick-list" id="planner-champ-list"></div>
    </div>`,
    onMount({ body, close }) {
      const input = body.querySelector('#planner-champ-search');
      const list = body.querySelector('#planner-champ-list');
      const chips = [...body.querySelectorAll('[data-champ-cost]')];
      const paint = () => {
        const q = query.trim().toLowerCase();
        const champs = [...state.championById.values()]
          .filter((ch) => (cost === 'all' || Number(ch.cost) === Number(cost)) && (!q || `${ch.name} ${ch.id} ${(ch.traitIds || []).map((id) => state.traitById.get(id)?.name || '').join(' ')}`.toLowerCase().includes(q)))
          .sort((a, b) => Number(a.cost) - Number(b.cost) || String(a.name).localeCompare(String(b.name), 'zh-CN'));
        const onBoard = new Set(board.units.map((u) => u.id));
        list.innerHTML = champs.length
          ? champs
              .map((ch) => {
                const taken = onBoard.has(ch.id);
                const traits = (ch.traitIds || []).map((id) => state.traitById.get(id)?.name).filter(Boolean).slice(0, 2).join(' · ');
                return `<button type="button" class="planner-pick-row" data-add-champion="${esc(ch.id)}" ${taken ? 'disabled' : ''}>
                  <span class="planner-pick-avatar cost-ring-${Number(ch.cost) || 1}"><img src="${esc(ch.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
                  <span class="planner-pick-text"><b>${esc(ch.name)}</b><small>${Number(ch.cost) || '?'} 费${traits ? ` · ${esc(traits)}` : ''}</small></span>
                  <span class="planner-pick-add">${taken ? '已上阵' : `${icon('plus', 15)} 上阵`}</span>
                </button>`;
              })
              .join('')
          : `<p class="panel-empty">没有找到符合的英雄，试试其他名字或费用。</p>`;
      };
      input.addEventListener('input', () => {
        query = input.value;
        paint();
      });
      chips.forEach((btn) =>
        btn.addEventListener('click', () => {
          cost = btn.dataset.champCost;
          chips.forEach((b) => b.classList.toggle('is-active', b === btn));
          paint();
        }),
      );
      list.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-add-champion]');
        if (!btn || btn.disabled) return;
        const id = btn.dataset.addChampion;
        const res = addUnitToBoard(board, id, c);
        if (!res.added) {
          showToast(res.reason === 'full' ? `最多 ${MAX_UNITS} 人口，先移除一位英雄` : res.reason === 'duplicate' ? '这位英雄已经上阵了' : '当前赛季没有找到这位英雄', { tone: 'warn' });
          return;
        }
        let next = res.board;
        if (cell !== null && !board.units.some((u) => u.cell === cell)) next = moveUnit(next, id, cell);
        board = next;
        moveMode = null;
        saveDraft();
        close();
        repaint();
        showToast(`已上阵 ${championOf(id)?.name || '英雄'}`);
      });
      paint();
    },
  });
}

/* ------------------------------ 抽屉：英雄编辑 ------------------------------ */

function openUnitEditor(unitId) {
  const unit = unitById(unitId);
  const champion = championOf(unitId);
  if (!unit || !champion) return;
  const itemsHtml = Array.from({ length: MAX_ITEMS }, (_, i) => {
    const itemId = unit.items[i];
    if (itemId) {
      return `<div class="planner-slot is-filled"><button type="button" class="planner-slot-item" data-open-item-pick="${esc(unitId)}" data-item-slot="${i}" aria-label="更换第 ${i + 1} 件装备：${esc(state.itemById.get(itemId)?.name || itemId)}">${itemIcon(itemId, { size: 38 })}</button><button type="button" class="planner-slot-x" data-remove-unit-item="${i}" aria-label="移除装备 ${esc(state.itemById.get(itemId)?.name || '')}">${icon('close', 12)}</button></div>`;
    }
    return `<button type="button" class="planner-slot" data-open-item-pick="${esc(unitId)}" data-item-slot="${i}" aria-label="为 ${esc(champion.name)} 添加第 ${i + 1} 件装备">${icon('plus', 17)}<span>装备</span></button>`;
  }).join('');
  openSheet({
    title: `${champion.name} · ${glyphStars(unit.star)}`,
    subtitle: `${Number(champion.cost) || '?'} 费 · ${champion.roleLabel || ''} · ${(champion.traitIds || []).map((id) => state.traitById.get(id)?.name).filter(Boolean).join(' / ')}`,
    className: 'planner-unit-sheet',
    html: `<div class="planner-editor">
      <div class="planner-editor-hero"><span class="planner-editor-avatar cost-ring-${Number(champion.cost) || 1}"><img src="${esc(champion.asset)}" width="72" height="72" alt="${esc(champion.name)}" loading="lazy" decoding="async"></span>
        <div><div class="eyebrow">STAR LEVEL</div><div class="planner-star-row" role="group" aria-label="选择星级">${[1, 2, 3].map((s) => `<button type="button" class="planner-star-btn ${unit.star === s ? 'is-active' : ''}" data-unit-star="${s}" aria-pressed="${unit.star === s}" aria-label="${s} 星">${'★'.repeat(s)}</button>`).join('')}</div><small>升星会改变该英雄的展示；不改变其余英雄的星级。</small></div>
      </div>
      <div class="planner-editor-field"><span class="planner-editor-label">装备（${unit.items.length}/${MAX_ITEMS}）</span><div class="planner-slot-row">${itemsHtml}</div><small>可添加成型装备或纹章；纹章会为对应羁绊 +1 人。点已装备图标可更换。</small></div>
      <div class="planner-editor-links"><a class="btn btn-ghost btn-sm" href="#/hero/${encodeURIComponent(unitId)}" data-sheet-close-link>${icon('eye', 15)} 查看英雄数据</a></div>
      <div class="planner-editor-actions">
        <button type="button" class="btn btn-soft" data-unit-move>${icon('compare', 16)} 移动站位</button>
        <button type="button" class="btn btn-danger" data-unit-remove>${icon('trash', 16)} 移除英雄</button>
      </div>
    </div>`,
    onMount({ body, close }) {
      body.addEventListener('click', (event) => {
        const starBtn = event.target.closest('[data-unit-star]');
        if (starBtn) {
          unit.star = Number(starBtn.dataset.unitStar);
          saveDraft();
          close();
          repaint();
          return;
        }
        const pickSlot = event.target.closest('[data-open-item-pick]');
        if (pickSlot) {
          openItemPicker(unitId, Number(pickSlot.dataset.itemSlot));
          return;
        }
        const removeItem = event.target.closest('[data-remove-unit-item]');
        if (removeItem) {
          unit.items.splice(Number(removeItem.dataset.removeUnitItem), 1);
          saveDraft();
          close();
          repaint();
          return;
        }
        if (event.target.closest('[data-unit-move]')) {
          close();
          moveMode = unitId;
          repaint();
          showToast('点击棋盘上的目标格完成移动');
          return;
        }
        if (event.target.closest('[data-unit-remove]')) {
          close();
          board.units = board.units.filter((u) => u.id !== unitId);
          moveMode = null;
          saveDraft();
          repaint();
          showToast(`已移除 ${champion.name}`);
          return;
        }
        const closeLink = event.target.closest('[data-sheet-close-link]');
        if (closeLink) close();
      });
    },
  });
}

function openItemPicker(unitId, slotIndex = null) {
  const unit = unitById(unitId);
  const champion = championOf(unitId);
  if (!unit || !champion) return;
  const slot = Number.isInteger(slotIndex) && slotIndex >= 0 && slotIndex < MAX_ITEMS ? slotIndex : null;
  const replacing = slot !== null && slot < unit.items.length;
  const currentItemId = replacing ? unit.items[slot] : null;
  let query = '';
  openSheet({
    title: `为 ${champion.name} 选择装备`,
    subtitle: replacing
      ? `正在更换第 ${slot + 1} 件装备（当前：${state.itemById.get(currentItemId)?.name || '—'}）· 选择后替换`
      : `已装备 ${unit.items.length}/${MAX_ITEMS} · 点击装备添加到此英雄`,
    className: 'planner-pick-sheet',
    html: `<div class="planner-picker">
      <label class="search-box" for="planner-item-search">${icon('search', 17)}<input id="planner-item-search" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="搜索装备名称…" aria-label="搜索装备"></label>
      <div class="planner-pick-list" id="planner-item-list"></div>
    </div>`,
    onMount({ body, close }) {
      const input = body.querySelector('#planner-item-search');
      const list = body.querySelector('#planner-item-list');
      const order = new Map(CATEGORY_ORDER.map((k, i) => [k, i]));
      const paint = () => {
        const q = query.trim().toLowerCase();
        const items = [...state.itemById.values()]
          .filter((it) => !q || `${it.name} ${it.id}`.toLowerCase().includes(q))
          .sort((a, b) => (order.get(a.category) ?? 9) - (order.get(b.category) ?? 9) || String(a.name).localeCompare(String(b.name), 'zh-CN'));
        list.innerHTML = items.length
          ? items
              .map((it) => {
                const usedElsewhere = unit.items.some((id, idx) => id === it.id && idx !== slot);
                const isCurrent = replacing && it.id === currentItemId;
                const full = !replacing && unit.items.length >= MAX_ITEMS;
                const disabled = isCurrent || usedElsewhere || full;
                return `<button type="button" class="planner-pick-row" data-pick-item="${esc(it.id)}" ${disabled ? 'disabled' : ''}>
                  <span class="planner-item-ico">${itemIcon(it.id, { size: 34 })}</span>
                  <span class="planner-pick-text"><b>${esc(it.name || it.id)}</b><small>${esc(CATEGORY_LABELS[it.category] || it.category || '')}${it.composition?.length ? ` · ${esc(it.composition.slice(0, 2).join(' + '))}` : ''}</small></span>
                  <span class="planner-pick-add">${isCurrent ? '当前' : usedElsewhere ? '已装备' : full ? '已满 3 件' : `${icon('plus', 15)} ${replacing ? '替换' : '装备'}`}</span>
                </button>`;
              })
              .join('')
          : `<p class="panel-empty">没有找到符合条件的装备。</p>`;
      };
      input.addEventListener('input', () => {
        query = input.value;
        paint();
      });
      list.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-pick-item]');
        if (!btn || btn.disabled) return;
        const itemId = btn.dataset.pickItem;
        if (replacing) unit.items[slot] = itemId;
        else unit.items.push(itemId);
        saveDraft();
        close();
        repaint();
        showToast(`${replacing ? '已更换为' : '已装备'} ${state.itemById.get(itemId)?.name || '装备'}`);
        setTimeout(() => {
          if (unitById(unitId)) openUnitEditor(unitId);
        }, 0);
      });
      paint();
    },
  });
}

/* ------------------------------ 抽屉：阵容库 / 导入 ------------------------------ */

function openCompPicker() {
  const comps = [...(state.snapshot?.comps || [])].sort((a, b) => (a.rank || 999) - (b.rank || 999));
  openSheet({
    title: '从阵容库载入',
    subtitle: '带入英雄、核心装备与推荐星级；自动排前后排，载入后仍可自由调整',
    className: 'planner-pick-sheet',
    html: `<div class="planner-picker"><div class="planner-pick-list" id="planner-comp-list">${comps
      .map((comp) => {
        const units = (comp.units || [])
          .slice(0, 7)
          .map((id) => {
            const ch = state.championById.get(id);
            return ch ? `<img src="${esc(ch.asset)}" width="28" height="28" alt="${esc(ch.name)}" loading="lazy" decoding="async">` : '';
          })
          .join('');
        return `<button type="button" class="planner-comp-pick" data-pick-comp="${esc(comp.id)}">
          <span class="planner-comp-pick-head">${tierBadge(comp.tier, 'sm')}<b>${esc(comp.title)}</b><small>#${comp.rank || '—'}</small></span>
          <span class="planner-comp-pick-meta">前四 ${fmtPct(comp.top4Rate, 1)} · 均名 ${fmtAvg(comp.avgPlace, 2)} · ${esc(comp.leveling || '')}</span>
          <span class="planner-comp-pick-units">${units}</span>
        </button>`;
      })
      .join('')}</div></div>`,
    onMount({ body, close }) {
      body.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-pick-comp]');
        if (!btn) return;
        const compId = btn.dataset.pickComp;
        close();
        loadCompById(compId, { fromMatch: false });
      });
    },
  });
}

function openImportSheet() {
  openSheet({
    title: '导入站位码',
    subtitle: '粘贴以 YS1- 开头的完整站位码；导入会替换当前草稿（已保存的阵容不受影响）',
    className: 'planner-import-sheet',
    html: `<div class="planner-import-form">
      <label class="planner-editor-label" for="planner-import-code">站位码</label>
      <textarea id="planner-import-code" class="planner-import-text" rows="4" spellcheck="false" autocomplete="off" placeholder="YS1-xxxxxxxx-…" aria-describedby="planner-import-error"></textarea>
      <p id="planner-import-error" class="planner-import-error" role="alert" hidden></p>
      <button class="btn btn-primary full-btn" type="button" id="planner-import-go">${icon('download', 16)} 导入并替换站位</button>
    </div>`,
    onMount({ body, close }) {
      const textarea = body.querySelector('#planner-import-code');
      const errorEl = body.querySelector('#planner-import-error');
      const go = body.querySelector('#planner-import-go');
      textarea.addEventListener('input', () => {
        errorEl.hidden = true;
      });
      go.addEventListener('click', () => {
        try {
          const next = decodeBoard(textarea.value, cats());
          dismissUndoRemoval();
          board = next;
          moveMode = null;
          initialNote = null;
          saveDraft();
          close();
          repaint();
          showToast(`已导入「${next.name}」`);
        } catch (err) {
          errorEl.hidden = false;
          errorEl.textContent = err?.message || '站位码无法识别';
        }
      });
    },
  });
}

/* ------------------------------ 事件绑定 ------------------------------ */

function placeHeroAtCell(heroId, cell) {
  const champion = championOf(heroId);
  if (!champion) return;
  if (board.units.some((u) => u.cell === cell)) {
    showToast('这个格子已经有英雄了，可以选择其他空位', { tone: 'warn' });
    return;
  }
  const res = addUnitToBoard(board, heroId, cats());
  if (!res.added) {
    showToast(res.reason === 'full' ? `最多 ${MAX_UNITS} 人口` : res.reason === 'duplicate' ? '这位英雄已经在阵容里了' : '无法上阵', { tone: 'warn' });
    return;
  }
  let next = res.board;
  const placed = next.units.find((u) => u.id === heroId);
  if (placed && placed.cell !== cell) next = moveUnit(next, heroId, cell);
  board = next;
  moveMode = null;
  selectedTrayHero = null;
  saveDraft();
  repaint();
  showToast(`已上阵 ${champion.name || '英雄'}`);
}

function equipTrayItemToUnit(unit, itemId) {
  const item = state.itemById.get(itemId);
  if (!unit || !item) return;
  if ((unit.items || []).includes(itemId)) {
    showToast('这位英雄已经装备了这件装备', { tone: 'warn' });
    return;
  }
  if ((unit.items || []).length >= MAX_ITEMS) {
    showToast(`装备已满 ${MAX_ITEMS} 件，请点击英雄调整已装备槽`, { tone: 'warn' });
    return;
  }
  unit.items = [...(unit.items || []), itemId];
  selectedTrayItem = null;
  saveDraft();
  repaint();
  showToast(`已为 ${championOf(unit.id)?.name || '英雄'} 装备 ${item.name || '装备'}`);
}

function cleanupTrayDrag() {
  if (dragState?.longPressTimer) clearTimeout(dragState.longPressTimer);
  window.removeEventListener('pointermove', handleTrayPointerMove);
  window.removeEventListener('pointerup', handleTrayPointerUp);
  window.removeEventListener('pointercancel', handleTrayPointerCancel);
  if (dragState?.ghost) dragState.ghost.remove();
  if (dragState?.tile) dragState.tile.classList.remove('is-dragging');
  document.querySelectorAll('.hex-cell.is-drop-hover').forEach((el) => el.classList.remove('is-drop-hover'));
  document.body.classList.remove('is-planner-dragging');
  document.body.classList.remove('is-tray-scrolling');
  stopTrayAutoScroll();
  dragState = null;
}

function stopTrayAutoScroll() {
  if (autoScrollFrame != null) cancelAnimationFrame(autoScrollFrame);
  autoScrollFrame = null;
}

function startTrayAutoScroll() {
  if (autoScrollFrame != null) return;
  const tick = () => {
    autoScrollFrame = null;
    if (!dragState || dragState.mode !== 'drag') return;
    const list = rootRef?.querySelector('.planner-tray-list');
    if (list) {
      const rect = list.getBoundingClientRect();
      const y = dragState.lastY;
      if (y < rect.top + 34 && list.scrollTop > 0) list.scrollTop -= 10;
      else if (y > rect.bottom - 34 && list.scrollTop < list.scrollHeight - list.clientHeight) list.scrollTop += 10;
      else if (y < rect.top || y > rect.bottom) {
        const delta = y < rect.top ? -12 : 12;
        list.scrollTop = Math.max(0, Math.min(list.scrollHeight - list.clientHeight, list.scrollTop + delta));
      }
    }
    autoScrollFrame = requestAnimationFrame(tick);
  };
  autoScrollFrame = requestAnimationFrame(tick);
}

function beginTrayDrag(d) {
  if (dragState !== d || d.mode !== 'pending') return;
  d.mode = 'drag';
  d.longPressTimer = null;
  suppressTrayClickUntil = Date.now() + 260;
  d.tile.classList.add('is-dragging');
  d.ghost = document.createElement('div');
  d.ghost.className = 'planner-drag-ghost';
  if (d.heroId) {
    const ch = championOf(d.heroId);
    d.ghost.innerHTML = `<img src="${esc(ch?.asset || '')}" alt="">`;
  } else {
    d.ghost.innerHTML = itemIcon(d.itemId, { size: 42 });
  }
  document.body.appendChild(d.ghost);
  document.body.classList.add('is-planner-dragging');
  d.ghost.style.transform = `translate(${d.lastX + 14}px, ${d.lastY + 14}px)`;
  startTrayAutoScroll();
  try {
    if (state.prefs.haptics && navigator.vibrate) navigator.vibrate(8);
  } catch {
    /* noop */
  }
  updateTrayDropHover(d.lastX, d.lastY);
}

function updateTrayDropHover(x, y) {
  document.querySelectorAll('.hex-cell.is-drop-hover').forEach((el) => el.classList.remove('is-drop-hover'));
  const under = document.elementFromPoint(x, y);
  const cellEl = under?.closest?.('[data-planner-cell]');
  if (!cellEl || !dragState || dragState.mode !== 'drag') return;
  const cell = Number(cellEl.dataset.plannerCell);
  const occupied = board.units.some((u) => u.cell === cell);
  const compatible = dragState.heroId ? !occupied : occupied;
  if (compatible) cellEl.classList.add('is-drop-hover');
}

function handleTrayPointerDown(event) {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  if (event.target.closest('input, select, textarea, a')) return;
  const tile = event.target.closest('[data-tray-hero],[data-tray-item]');
  if (!tile) return;
  event.preventDefault();
  cleanupTrayDrag();
  dragState = {
    pointerId: event.pointerId,
    x0: event.clientX,
    y0: event.clientY,
    lastX: event.clientX,
    lastY: event.clientY,
    heroId: tile.dataset.trayHero || null,
    itemId: tile.dataset.trayItem || null,
    tile,
    mode: 'pending',
    ghost: null,
    longPressTimer: null,
  };
  dragState.longPressTimer = setTimeout(() => beginTrayDrag(dragState), TRAY_LONG_PRESS_MS);
  window.addEventListener('pointermove', handleTrayPointerMove, { passive: false });
  window.addEventListener('pointerup', handleTrayPointerUp);
  window.addEventListener('pointercancel', handleTrayPointerCancel);
}

function handleTrayPointerMove(event) {
  const d = dragState;
  if (!d || event.pointerId !== d.pointerId) return;
  event.preventDefault();
  if (d.mode === 'pending') {
    const dx = event.clientX - d.x0;
    const dy = event.clientY - d.y0;
    if (Math.hypot(dx, dy) < 6) return;
    // 直接滑动 = 滚动英雄/装备列表（不进入拖拽）；长按计时在移动时取消。
    if (d.longPressTimer) clearTimeout(d.longPressTimer);
    d.longPressTimer = null;
    d.mode = 'scroll';
    d.lastY = event.clientY;
    suppressTrayClickUntil = Date.now() + 320;
    d.tile.classList.add('is-dragging');
    document.body.classList.add('is-tray-scrolling');
  }
  if (d.mode === 'scroll') {
    const list = d.tile.closest('.planner-tray-list');
    if (list) list.scrollTop -= event.clientY - d.lastY;
    d.lastY = event.clientY;
    return;
  }
  d.lastX = event.clientX;
  d.lastY = event.clientY;
  d.ghost.style.transform = `translate(${event.clientX + 14}px, ${event.clientY + 14}px)`;
  updateTrayDropHover(event.clientX, event.clientY);
}

function handleTrayPointerUp(event) {
  const d = dragState;
  if (!d || event.pointerId !== d.pointerId) return;
  const mode = d.mode;
  const heroId = d.heroId;
  const itemId = d.itemId;
  const under = mode === 'drag' ? document.elementFromPoint(event.clientX, event.clientY) : null;
  const cellEl = under?.closest?.('[data-planner-cell]');
  cleanupTrayDrag();
  if (mode === 'pending') return;
  if (mode === 'scroll') {
    suppressTrayClickUntil = Date.now() + 140;
    return;
  }
  suppressTrayClickUntil = Date.now() + 220;
  if (!cellEl) return;
  const cell = Number(cellEl.dataset.plannerCell);
  if (heroId) {
    placeHeroAtCell(heroId, cell);
  } else if (itemId) {
    const unit = board.units.find((u) => u.cell === cell);
    if (!unit) showToast('请把装备拖到已上阵英雄上', { tone: 'warn' });
    else equipTrayItemToUnit(unit, itemId);
  }
}

function handleTrayPointerCancel(event) {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  cleanupTrayDrag();
}

function cleanupTrayResize() {
  window.removeEventListener('pointermove', handleTrayResizeMove);
  window.removeEventListener('pointerup', handleTrayResizeUp);
  window.removeEventListener('pointercancel', handleTrayResizeUp);
  trayResizeState = null;
}

function handleTrayResizeDown(event) {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  const handle = event.target.closest('[data-tray-handle]');
  if (!handle) return;
  event.preventDefault();
  cleanupTrayResize();
  const tray = handle.closest('.planner-tray');
  if (!tray) return;
  trayResizeState = { pointerId: event.pointerId, startY: event.clientY, startHeight: tray.getBoundingClientRect().height, tray, moved: false };
  window.addEventListener('pointermove', handleTrayResizeMove, { passive: false });
  window.addEventListener('pointerup', handleTrayResizeUp);
  window.addEventListener('pointercancel', handleTrayResizeUp);
}

function handleTrayResizeMove(event) {
  const r = trayResizeState;
  if (!r || event.pointerId !== r.pointerId) return;
  const delta = r.startY - event.clientY;
  if (Math.abs(delta) > 3) r.moved = true;
  if (!r.moved) return;
  event.preventDefault();
  trayHeight = clamp(Math.round(r.startHeight + delta), 86, 560);
  r.tray.style.height = `${trayHeight}px`;
  suppressTrayClickUntil = Date.now() + 220;
}

function handleTrayResizeUp(event) {
  const r = trayResizeState;
  if (!r || event.pointerId !== r.pointerId) return;
  const moved = r.moved;
  cleanupTrayResize();
  if (moved) {
    saveTrayHeight();
    suppressTrayClickUntil = Date.now() + 220;
  }
}

function cleanupBoardUnitDrag() {
  window.removeEventListener('pointermove', handleBoardUnitPointerMove);
  window.removeEventListener('pointerup', handleBoardUnitPointerUp);
  window.removeEventListener('pointercancel', handleBoardUnitPointerCancel);
  if (unitDragState?.ghost) unitDragState.ghost.remove();
  if (unitDragState?.tile) unitDragState.tile.classList.remove('is-dragging');
  document.querySelectorAll('.hex-cell.is-drop-hover, .hex-cell.is-selected').forEach((el) => el.classList.remove('is-drop-hover'));
  document.querySelectorAll('.planner-tray.is-remove-hover').forEach((el) => el.classList.remove('is-remove-hover'));
  document.body.classList.remove('is-planner-dragging');
  unitDragState = null;
}

function handleBoardUnitPointerDown(event) {
  if (moveMode) return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  const cellEl = event.target.closest('.hex-cell.is-filled');
  if (!cellEl) return;
  const unit = board.units.find((u) => u.cell === Number(cellEl.dataset.plannerCell));
  if (!unit) return;
  event.preventDefault();
  cleanupBoardUnitDrag();
  unitDragState = { pointerId: event.pointerId, x0: event.clientX, y0: event.clientY, unitId: unit.id, tile: cellEl, started: false, ghost: null };
  window.addEventListener('pointermove', handleBoardUnitPointerMove, { passive: false });
  window.addEventListener('pointerup', handleBoardUnitPointerUp);
  window.addEventListener('pointercancel', handleBoardUnitPointerCancel);
}

function handleBoardUnitPointerMove(event) {
  const d = unitDragState;
  if (!d || event.pointerId !== d.pointerId) return;
  if (!d.started) {
    if (Math.hypot(event.clientX - d.x0, event.clientY - d.y0) < 7) return;
    d.started = true;
    suppressBoardClickUntil = Date.now() + 300;
    if (pendingUnitTap) {
      clearTimeout(pendingUnitTap.timer);
      pendingUnitTap = null;
    }
    d.tile.classList.add('is-dragging');
    d.ghost = document.createElement('div');
    d.ghost.className = 'planner-drag-ghost is-unit-ghost';
    const ch = championOf(d.unitId);
    d.ghost.innerHTML = `<img src="${esc(ch?.asset || '')}" alt="">`;
    document.body.appendChild(d.ghost);
    document.body.classList.add('is-planner-dragging');
  }
  event.preventDefault();
  d.ghost.style.transform = `translate(${event.clientX + 14}px, ${event.clientY + 14}px)`;
  document.querySelectorAll('.hex-cell.is-drop-hover').forEach((el) => el.classList.remove('is-drop-hover'));
  document.querySelectorAll('.planner-tray.is-remove-hover').forEach((el) => el.classList.remove('is-remove-hover'));
  const under = document.elementFromPoint(event.clientX, event.clientY);
  const trayEl = under?.closest?.('.planner-tray');
  if (trayEl) {
    trayEl.classList.add('is-remove-hover');
    d.ghost.classList.add('is-remove-ghost');
    return;
  }
  d.ghost.classList.remove('is-remove-ghost');
  const cellEl = under?.closest?.('[data-planner-cell]');
  if (cellEl && Number(cellEl.dataset.plannerCell) !== board.units.find((u) => u.id === d.unitId)?.cell) cellEl.classList.add('is-drop-hover');
}

function dismissUndoRemoval() {
  if (undoRemoval?.timer) clearTimeout(undoRemoval.timer);
  undoRemoval = null;
  rootRef?.querySelector('.planner-undo-bar')?.remove();
}

function armUndoRemoval(unit) {
  dismissUndoRemoval();
  const entry = {
    unit: { id: unit.id, cell: unit.cell, star: unit.star || 2, items: [...(unit.items || [])] },
    name: championOf(unit.id)?.name || '英雄',
    timer: null,
    expiresAt: Date.now() + UNDO_REMOVAL_MS,
  };
  entry.timer = setTimeout(() => {
    if (undoRemoval === entry) {
      undoRemoval = null;
      rootRef?.querySelector('.planner-undo-bar')?.remove();
    }
  }, Math.max(0, entry.expiresAt - Date.now()));
  undoRemoval = entry;
}

function renderUndoBarHtml() {
  if (!undoRemoval) return '';
  const remaining = Math.max(0, Math.min(UNDO_REMOVAL_MS, undoRemoval.expiresAt - Date.now()));
  const startPct = Math.max(0, Math.min(100, (remaining / UNDO_REMOVAL_MS) * 100));
  return `<div class="planner-undo-bar" role="status" aria-live="polite">
    <span class="planner-undo-text">${icon('trash', 14)} 已移除 ${esc(undoRemoval.name)}</span>
    <button type="button" class="planner-undo-btn" data-planner-undo-remove>${icon('refresh', 14)} 撤销</button>
    <i class="planner-undo-progress" aria-hidden="true" style="--undo-start:${startPct.toFixed(2)}%;animation-duration:${Math.max(0, remaining)}ms"></i>
  </div>`;
}

async function undoLastRemoval() {
  const entry = undoRemoval;
  if (!entry) {
    showToast('没有可撤销的移除');
    return;
  }
  if (board.units.some((u) => u.id === entry.unit.id)) {
    dismissUndoRemoval();
    showToast(`${entry.name} 已经在阵容中`);
    return;
  }
  if (board.units.length >= MAX_UNITS) {
    showToast(`阵容已有 ${MAX_UNITS} 人，无法撤销移除`, { tone: 'warn' });
    return;
  }
  let cell = entry.unit.cell;
  const occupant = board.units.find((u) => u.cell === cell);
  if (occupant) {
    const occupantName = championOf(occupant.id)?.name || '另一位英雄';
    const ok = await confirmSheet({
      title: '原位置已被占用',
      message: `「${entry.name}」原来的格子现在是「${occupantName}」。是否把「${entry.name}」恢复到最近的一个空格？选择「暂不恢复」会保留当前棋盘。`,
      confirmLabel: '放到最近空位',
      cancelLabel: '暂不恢复',
    });
    if (!ok) return;
    if (undoRemoval !== entry) {
      showToast('撤销已过期，未恢复英雄', { tone: 'warn' });
      return;
    }
  }
  clearTimeout(entry.timer);
  undoRemoval = null;
  if (board.units.some((u) => u.cell === cell)) {
    const used = new Set(board.units.map((u) => u.cell));
    cell = [...Array(BOARD_COLS * BOARD_ROWS).keys()].find((index) => !used.has(index));
  }
  if (cell === undefined) {
    showToast('棋盘没有空位，无法撤销移除', { tone: 'warn' });
    return;
  }
  board.units.push({ id: entry.unit.id, cell, star: entry.unit.star, items: [...entry.unit.items] });
  board.units.sort((a, b) => a.cell - b.cell);
  selectedBoardUnit = null;
  moveMode = null;
  saveDraft();
  repaint();
  showToast(occupant ? `原格已被占用，已撤销移除并把 ${entry.name} 放到最近空位` : `已撤销移除：${entry.name}`);
}

function removeUnitFromBoard(unitId, message = '') {
  const name = championOf(unitId)?.name || '英雄';
  if (pendingUnitTap) {
    clearTimeout(pendingUnitTap.timer);
    pendingUnitTap = null;
  }
  const removed = board.units.find((u) => u.id === unitId);
  if (removed) armUndoRemoval(removed);
  board.units = board.units.filter((u) => u.id !== unitId);
  selectedBoardUnit = null;
  moveMode = null;
  saveDraft();
  repaint();
  showToast(message || `已移除 ${name}`);
}

function handleBoardUnitPointerUp(event) {
  const d = unitDragState;
  if (!d || event.pointerId !== d.pointerId) return;
  const started = d.started;
  const unitId = d.unitId;
  const under = started ? document.elementFromPoint(event.clientX, event.clientY) : null;
  const trayEl = under?.closest?.('.planner-tray');
  const cellEl = under?.closest?.('[data-planner-cell]');
  cleanupBoardUnitDrag();
  if (!started) return;
  suppressBoardClickUntil = Date.now() + 300;
  if (trayEl) {
    removeUnitFromBoard(unitId, `已移除 ${championOf(unitId)?.name || '英雄'}（拖回英雄池）`);
    return;
  }
  if (!cellEl) return;
  const targetCell = Number(cellEl.dataset.plannerCell);
  const current = board.units.find((u) => u.id === unitId);
  if (!current || current.cell === targetCell) return;
  const name = championOf(unitId)?.name || '英雄';
  board = moveUnit(board, unitId, targetCell);
  selectedBoardUnit = null;
  pendingUnitTap = null;
  saveDraft();
  repaint();
  showToast(`已移动 ${name} 的站位`);
}

function handleBoardUnitPointerCancel(event) {
  if (!unitDragState || event.pointerId !== unitDragState.pointerId) return;
  cleanupBoardUnitDrag();
}

async function handlePageClick(event) {
  if (event.target.closest('[data-planner-undo-remove]')) {
    undoLastRemoval();
    return;
  }
  if (Date.now() < suppressTrayClickUntil || Date.now() < suppressBoardClickUntil) return;
  const page = event.currentTarget;
  const cellEl = event.target.closest('[data-planner-cell]');
  if (cellEl) {
    const cell = Number(cellEl.dataset.plannerCell);
    if (moveMode) {
      if (pendingUnitTap) { clearTimeout(pendingUnitTap.timer); pendingUnitTap = null; }
      const name = championOf(moveMode)?.name || '英雄';
      board = moveUnit(board, moveMode, cell);
      moveMode = null;
      saveDraft();
      repaint();
      showToast(`已移动 ${name} 的站位`);
      return;
    }
    const occupant = board.units.find((u) => u.cell === cell);
    if (occupant) {
      if (selectedTrayItem) {
        equipTrayItemToUnit(occupant, selectedTrayItem);
        return;
      }
      // 双击移除：第一次点击高亮并延时打开编辑；相同英雄在 260ms 内再次点击则直接移除。
      if (pendingUnitTap && pendingUnitTap.id === occupant.id) {
        clearTimeout(pendingUnitTap.timer);
        pendingUnitTap = null;
        removeUnitFromBoard(occupant.id, `已移除 ${championOf(occupant.id)?.name || '英雄'}（双击）`);
        return;
      }
      if (pendingUnitTap) {
        clearTimeout(pendingUnitTap.timer);
        pendingUnitTap = null;
      }
      selectedBoardUnit = occupant.id;
      document.querySelectorAll('.hex-cell.is-selected').forEach((el) => {
        if (el !== cellEl) el.classList.remove('is-selected');
      });
      cellEl.classList.add('is-selected');
      const targetId = occupant.id;
      const timer = setTimeout(() => {
        if (pendingUnitTap && pendingUnitTap.id === targetId && pendingUnitTap.timer === timer) {
          pendingUnitTap = null;
          if (unitById(targetId)) openUnitEditor(targetId);
        }
      }, 320);
      pendingUnitTap = { id: targetId, timer };
      return;
    } else if (selectedTrayHero) {
      if (pendingUnitTap) { clearTimeout(pendingUnitTap.timer); pendingUnitTap = null; }
      placeHeroAtCell(selectedTrayHero, cell);
    } else {
      if (pendingUnitTap) { clearTimeout(pendingUnitTap.timer); pendingUnitTap = null; }
      showToast('从英雄池拖动英雄到空位，或先点选一个英雄再点空位');
    }
    return;
  }
  const trayHandleEl = event.target.closest('[data-tray-handle]');
  if (trayHandleEl) {
    const current = Number(trayHeight) || defaultTrayHeight();
    trayHeight = current <= 120 ? Math.max(300, defaultTrayHeight()) : 90;
    saveTrayHeight();
    repaint();
    return;
  }
  const filterToggleEl = event.target.closest('[data-tray-filter-toggle]');
  if (filterToggleEl) {
    setTrayFilterOpen(!trayFilterOpen);
    return;
  }
  const filterResetEl = event.target.closest('[data-tray-filter-reset]');
  if (filterResetEl) {
    resetTrayFilters();
    syncTrayFilterUi();
    return;
  }
  const filterOptEl = event.target.closest('[data-tray-filter]');
  if (filterOptEl) {
    const kind = filterOptEl.dataset.trayFilter;
    const value = filterOptEl.dataset.filterValue || 'all';
    if (kind === 'cost') trayCost = value === 'all' ? 'all' : Number(value);
    else if (kind === 'type') trayType = trayType === value ? 'all' : value;
    else if (kind === 'race') trayRace = trayRace === value ? 'all' : value;
    else if (kind === 'class') trayClass = trayClass === value ? 'all' : value;
    syncTrayFilterUi();
    return;
  }
  const trayTab = event.target.closest('[data-tray-mode]');
  if (trayTab) {
    const nextMode = trayTab.dataset.trayMode === 'items' ? 'items' : 'champions';
    if (nextMode !== trayMode) {
      trayMode = nextMode;
      trayQuery = '';
      resetTrayFilters();
      trayFilterOpen = false;
      selectedTrayHero = null;
      selectedTrayItem = null;
      repaint();
    }
    return;
  }
  const trayCostBtn = event.target.closest('[data-tray-cost]');
  if (trayCostBtn) {
    const nextCost = trayCostBtn.dataset.trayCost === 'all' ? 'all' : Number(trayCostBtn.dataset.trayCost);
    trayCost = String(trayCost) === String(nextCost) ? 'all' : nextCost;
    selectedTrayHero = null;
    repaint();
    return;
  }
  const trayTile = event.target.closest('[data-tray-hero],[data-tray-item]');
  if (trayTile) {
    if (trayTile.dataset.trayHero) {
      selectedTrayHero = selectedTrayHero === trayTile.dataset.trayHero ? null : trayTile.dataset.trayHero;
      selectedTrayItem = null;
      repaint();
      if (selectedTrayHero) showToast(`已选中 ${championOf(selectedTrayHero)?.name || '英雄'}，点击棋盘空位放置（也可直接拖动）`);
    } else if (trayTile.dataset.trayItem) {
      selectedTrayItem = selectedTrayItem === trayTile.dataset.trayItem ? null : trayTile.dataset.trayItem;
      selectedTrayHero = null;
      repaint();
      if (selectedTrayItem) showToast('已选中装备，点击已上阵英雄即可装备（也可直接拖动）');
    }
    return;
  }
  const btn = event.target.closest('[data-planner-from-comp],[data-planner-save],[data-planner-share],[data-planner-import],[data-planner-clear],[data-planner-cancel-move],[data-planner-reseed],[data-planner-orientation],[data-planner-suggest],[data-planner-load-match],[data-planner-load-saved],[data-planner-delete-saved]');
  if (!btn) return;
  if (btn.hasAttribute('data-planner-orientation')) {
    updateBoardName();
    landscapeMode = !landscapeMode;
    rememberLandscape();
    trayHeight = loadTrayHeight();
    trayFilterOpen = false;
    if (pendingUnitTap) { clearTimeout(pendingUnitTap.timer); pendingUnitTap = null; }
    selectedBoardUnit = null;
    applyDeviceOrientation(landscapeMode ? 'landscape' : 'portrait');
    repaint();
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    showToast(landscapeMode ? '已切换横屏布局，向下滑动仍可查看羁绊、匹配与阵容板' : '已切回竖屏布局');
    return;
  }
  if (btn.hasAttribute('data-planner-from-comp')) {
    updateBoardName();
    openCompPicker();
    return;
  }
  if (btn.hasAttribute('data-planner-save')) {
    saveCurrent();
    return;
  }
  if (btn.hasAttribute('data-planner-share')) {
    shareCurrent();
    return;
  }
  if (btn.hasAttribute('data-planner-import')) {
    updateBoardName();
    openImportSheet();
    return;
  }
  if (btn.hasAttribute('data-planner-clear')) {
    clearCurrent();
    return;
  }
  if (btn.hasAttribute('data-planner-reseed')) {
    reseedCurrentSource();
    return;
  }
  if (btn.hasAttribute('data-planner-cancel-move')) {
    moveMode = null;
    repaint();
    return;
  }
  if (btn.dataset.plannerSuggest) {
    const res = addUnitToBoard(board, btn.dataset.plannerSuggest, cats());
    if (!res.added) {
      showToast(res.reason === 'full' ? `最多 ${MAX_UNITS} 人口` : '这位英雄已在阵容中', { tone: 'warn' });
      return;
    }
    board = res.board;
    moveMode = null;
    saveDraft();
    repaint();
    showToast(`已上阵 ${championOf(btn.dataset.plannerSuggest)?.name || '英雄'}`);
    return;
  }
  if (btn.dataset.plannerLoadMatch) {
    updateBoardName();
    loadCompById(btn.dataset.plannerLoadMatch, { fromMatch: true });
    return;
  }
  if (btn.dataset.plannerLoadSaved) {
    const stored = savedPlannerBoards().find((b) => b.id === btn.dataset.plannerLoadSaved);
    if (!stored) return;
    const next = sanitizeBoard(stored, cats());
    next.id = stored.id;
    dismissUndoRemoval();
    board = next;
    moveMode = null;
    initialNote = null;
    saveDraft();
    repaint();
    showToast(`已载入「${board.name}」`);
    return;
  }
  if (btn.dataset.plannerDeleteSaved) {
    const id = btn.dataset.plannerDeleteSaved;
    const stored = savedPlannerBoards().find((b) => b.id === id);
    const ok = await confirmSheet({ title: '删除已保存的阵容？', message: `「${stored?.name || '未命名阵容'}」将从本机永久删除；当前棋盘不会被清空。`, confirmLabel: '删除', danger: true });
    if (!ok) return;
    deleteBoardFromStore(id);
    if (board.id === id) board.id = null;
    saveDraft();
    repaint();
    showToast('已删除已保存阵容');
    return;
  }
}

function bind(root) {
  const page = root.querySelector('.planner-view');
  if (!page) return;
  page.addEventListener('click', handlePageClick);
  page.addEventListener('keydown', handlePlannerKeydown);
  window.removeEventListener('resize', positionTrayFilterPanel);
  window.removeEventListener('scroll', positionTrayFilterPanel, true);
  window.addEventListener('resize', positionTrayFilterPanel);
  window.addEventListener('scroll', positionTrayFilterPanel, true);
  page.addEventListener('pointerdown', handleTrayPointerDown);
  page.addEventListener('pointerdown', handleTrayResizeDown);
  page.addEventListener('pointerdown', handleBoardUnitPointerDown);
  const traySearch = page.querySelector('#planner-tray-search');
  if (traySearch) {
    traySearch.addEventListener('input', () => {
      trayQuery = traySearch.value;
      paintTrayList();
    });
  }
  const nameInput = page.querySelector('#planner-name');
  if (nameInput) {
    nameInput.addEventListener('input', () => {
      board.name = nameInput.value.slice(0, 30);
      savePlannerDraft(board);
    });
    nameInput.addEventListener('blur', () => {
      const name = nameInput.value.trim().slice(0, 30) || '我的阵容';
      board.name = name;
      nameInput.value = name;
      savePlannerDraft(board);
    });
  }
}

export function renderPlanner(route) {
  currentRoute = route;
  if (initializedFor !== route.key) {
    initializedFor = route.key;
    setInitialBoard(route);
  }
  return renderPlannerPage();
}

export function mountPlanner(root) {
  rootRef = root;
  bind(root);
  if (landscapeMode) applyDeviceOrientation('landscape');
}

export function resetPlannerForRoute(route) {
  initializedFor = route.key;
  setInitialBoard(route);
}

/** 离开阵容工坊时恢复竖屏（仅当用了应用内横屏切换时），避免其他页面保持横屏。 */
export function leavePlanner() {
  trayFilterOpen = false;
  dismissUndoRemoval();
  if (pendingUnitTap) { clearTimeout(pendingUnitTap.timer); pendingUnitTap = null; }
  cleanupBoardUnitDrag();
  cleanupTrayDrag();
  cleanupTrayResize();
  if (!landscapeMode) return;
  landscapeMode = false;
  selectedTrayHero = null;
  selectedTrayItem = null;
  cleanupTrayDrag();
  rememberLandscape();
  applyDeviceOrientation('portrait');
}
