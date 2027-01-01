/** 极简内联 SVG 图标库：无外部依赖、随主题变色。 */
const STROKE = {
  home: '<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9.3V20h13V9.3"/><path d="M9.8 20v-6.2h4.4V20"/>',
  heroes: '<path d="M12 3.2 14.8 8l5.5 1.1-3.8 4 .7 5.6L12 16.2l-5.2 2.5.7-5.6-3.8-4L9.2 8 12 3.2Z"/>',
  comps: '<rect x="3.2" y="3.2" width="7.2" height="7.2" rx="2"/><rect x="13.6" y="3.2" width="7.2" height="7.2" rx="2"/><rect x="3.2" y="13.6" width="7.2" height="7.2" rx="2"/><rect x="13.6" y="13.6" width="7.2" height="7.2" rx="2"/>',
  items: '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z"/><path d="m4.4 7.6 7.6 4.3 7.6-4.3"/><path d="M12 11.9v9"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4.2 20.2c.7-4 3.6-6.3 7.8-6.3s7.1 2.3 7.8 6.3"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.4 4.4"/>',
  refresh: '<path d="M20 7v5h-5"/><path d="M18.4 16.8A8.2 8.2 0 1 1 19.7 9"/>',
  rotate: '<path d="M20 11a8 8 0 0 0-14.4-4.8L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.4 4.8L20 16"/><path d="M20 20v-4h-4"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  chevronLeft: '<path d="m15 6-6 6 6 6"/>',
  arrowRight: '<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  close: '<path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="m4.5 12.5 5 5L19.5 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 10.8v5.4"/><path d="M12 7.3h.01"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  flame: '<path d="M13.2 2.8c.7 3.4-1.2 4.6-2.3 6.6-1.1 2-.5 3.9.6 4.8-.1-2 1-3.1 1.9-3.9 2.5 2.2 4 4.7 3.2 7.3-.8 2.8-3.1 4.3-5.7 4.3-3.4 0-5.9-2.4-5.9-5.8 0-2.7 1.7-4.9 3.3-6.8 1.6-2 3.6-3.7 4.9-6.5Z"/>',
  crown: '<path d="M3.5 7.5 7 11l5-6.5L17 11l3.5-3.5-1.5 11h-14L3.5 7.5Z"/><path d="M6 20h12"/>',
  shield: '<path d="M12 2.8 20 6v6c0 4.6-3.1 7.8-8 9.4C7.1 19.8 4 16.6 4 12V6l8-3.2Z"/><path d="m8.5 12 2.4 2.4 4.7-4.9"/>',
  share: '<circle cx="18" cy="5" r="2.3"/><circle cx="6" cy="12" r="2.3"/><circle cx="18" cy="19" r="2.3"/><path d="m8 10.9 7.8-4.5M8 13.1l7.8 4.5"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2 7.5 14 3 9.6l6.2-.9L12 3Z"/>',
  compare: '<path d="M8 4 4 8l4 4"/><path d="M4 8h13"/><path d="m16 12 4 4-4 4"/><path d="M20 16H7"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11"/><path d="M12 13v4M8.5 20h7M10 17h4"/>',
  bolt: '<path d="M13 2.5 4.8 13h6.4l-1.2 8.5L18.8 11h-6.3l.5-8.5Z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6.3 7l.8 12.5h9.8L17.7 7M10 11v5M14 11v5"/>',
  download: '<path d="M12 3v12"/><path d="m7 10.5 5 5 5-5"/><path d="M4.5 20h15"/>',
  qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18 14h2.5M14 18v2.5h2.5M18 18h2.5v2.5H18z"/>',
  wifiOff: '<path d="m3 3 18 18"/><path d="M8.5 14.6a5 5 0 0 1 7 0M5 11.2a10 10 0 0 1 3.5-2.2M19 11.2a10 10 0 0 0-8.4-2.6M2.5 7.7A14.3 14.3 0 0 1 6 5.5M21.5 7.7a14.3 14.3 0 0 0-11-3.3"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/>',
  layers: '<path d="m12 3 9 4.7-9 4.7-9-4.7L12 3Z"/><path d="m3 12 9 4.7 9-4.7M3 16.5l9 4.7 9-4.7"/>',
  sparkles: '<path d="m12 3 1.7 5.2L19 10l-5.3 1.8L12 17l-1.7-5.2L5 10l5.3-1.8L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
  filter: '<path d="M3.5 5h17l-6.4 7.6v5.1l-4.2 2v-7.1L3.5 5Z"/>',
  sort: '<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M2.8 19.5c.5-3.5 2.7-5.5 6.2-5.5s5.7 2 6.2 5.5"/><path d="M16 5.4a3 3 0 0 1 0 5.7M17 14c2.4.4 3.8 2.1 4.2 4.8"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13.5V20H4V6h6.5"/>',
  eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  trendUp: '<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
  trendDown: '<path d="m3 7 6 6 4-4 8 9"/><path d="M15 18h6v-6"/>',
  book: '<path d="M4 5.5c2.8-.9 5.6-.6 8 1 2.4-1.6 5.2-1.9 8-1V19c-2.8-.9-5.6-.6-8 1-2.4-1.6-5.2-1.9-8-1V5.5Z"/><path d="M12 6.5V20"/>',
};

export function icon(name, size = 22, className = '') {
  const body = STROKE[name] || STROKE.info;
  return `<svg class="ico ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function iconFilled(name, size = 22, className = '') {
  return `<svg class="ico ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${STROKE[name] || STROKE.star}</svg>`;
}

/** 品牌标记：三根上升的柱 + 青色趋势箭头，代表“弈势”。 */
export function brandMark(size = 34) {
  return `<svg class="brand-mark-svg" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="46" height="46" rx="14" fill="#0D1627"/>
    <rect x="1" y="1" width="46" height="46" rx="14" stroke="rgba(255,255,255,.14)"/>
    <rect x="10.5" y="28" width="5.2" height="10" rx="2.6" fill="#A4EC3F" opacity=".55"/>
    <rect x="19.5" y="22" width="5.2" height="16" rx="2.6" fill="#B9F248" opacity=".8"/>
    <rect x="28.5" y="15" width="5.2" height="23" rx="2.6" fill="#D5FF52"/>
    <path d="M9.5 26.5 16 21l5.4 3.2L36 11" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M29.5 11H36v6.5" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
