// Eigene Linien-Icons im 24er-Raster.
const P = {
  today: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="4"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01"/>',
  stretch: '<circle cx="12" cy="4.6" r="2.1"/><path d="M5 5.5l3.5 4.5H15.500L19 5.500M12 10v4.500M12 14.500l-4.500 6M12 14.500l4.500 6"/>',
  user: '<circle cx="12" cy="8.2" r="3.8"/><path d="M4.5 20.2c1.2-3.8 4-5.4 7.5-5.4s6.300 1.600 7.5 5.4"/>',
  play: '<path d="M8 5.500v13l10.500-6.500z"/>',
  pause: '<path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3.500"/>',
  prev: '<path d="M18 6l-8 6 8 6zM6.500 6v12"/>',
  next: '<path d="M6 6l8 6-8 6zM17.500 6v12"/>',
  close: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>',
  left: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
  right: '<path d="M9.500 5.500L16 12l-6.500 6.500"/>',
  down: '<path d="M6 9.500l6 6 6-6"/>',
  share: '<path d="M12 14.500V3.500M7.500 7.500L12 3l4.500 4.500"/><path d="M8 10.500H6.500a2 2 0 00-2 2V19a2 2 0 002 2h11a2 2 0 002-2v-6.500a2 2 0 00-2-2H16"/>',
  copy: '<rect x="8.500" y="8.500" width="12" height="12" rx="3"/><path d="M15.500 5.500v-.5a2 2 0 00-2-2h-8a2.500 2.500 0 00-2.500 2.500v8a2 2 0 002 2h.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  addhome: '<rect x="3.500" y="3.500" width="17" height="17" rx="5"/><path d="M12 8v8M8 12h8"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  video: '<rect x="3" y="5.500" width="18" height="13" rx="4"/><path d="M10 9.200v5.600l5-2.800z"/>',
  trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5M14 11v5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500h.01"/>',
  cloudoff: '<path d="M3 3l18 18M8.500 8A6 6 0 0012 19h5.500M10 5.400A6 6 0 0117.800 10a4.500 4.500 0 012.400 7.400M7 9.500A4.800 4.800 0 007.500 19H12"/>',
  flame: '<path d="M12 3c.8 3.200 5.800 5.700 5.800 11a5.800 5.800 0 01-11.600 0c0-2.200 1-3.800 2.300-4.800.1 1.600.8 2.500 1.800 2.800C9.800 8.500 10.500 5.200 12 3z"/>',
  spark: '<path d="M12 3.500l2.100 6.400 6.400 2.100-6.400 2.100-2.100 6.400-2.100-6.400L3.500 12l6.400-2.100z"/>',
  star: '<path d="M12 3.800l2.500 5.300 5.700.7-4.200 4 1.100 5.700-5.100-2.800-5.100 2.800 1.100-5.700-4.200-4 5.700-.7z"/>',
  users: '<circle cx="9" cy="9" r="3.300"/><path d="M3 19c.8-3 3-4.500 6-4.500s5.200 1.500 6 4.500M15.500 5.900a3.300 3.300 0 010 6.200M17.500 14.800c1.900.6 3 2 3.500 4.200"/>',
  crown: '<path d="M4 8l4.200 3.500L12 5.500l3.800 6L20 8l-1.600 10H5.600z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M5.300 18.700L7 17M17 7l1.700-1.700"/>',
  moon: '<path d="M19.500 14.500A8 8 0 019.500 4.500a8 8 0 1010 10z"/>',
};

export const icon = (name, cls = "") =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[name]}</svg>`;

// Gefüllte Flamme mit Verlauf für die Serien.
export const flame = (tone, on = true) =>
  `<svg class="flame ${on ? "" : "off"}" viewBox="0 0 24 24" aria-hidden="true"><path fill="url(#g${tone})" d="M12 2c1 3.800 7 6.600 7 12.600a7 7 0 01-14 0c0-2.700 1.200-4.600 2.800-5.900.1 2 1 3.200 2.300 3.600C9 8.600 10 4.800 12 2z"/><path fill="#fff" opacity=".55" d="M12.200 13c1.700 1.700 2.800 2.900 2.800 4.600a3 3 0 01-6 0c0-1.800 1.700-2.700 3.200-4.600z"/></svg>`;

const TONES = {
  coral: ["#ff6f66", "#ffb45c"], mint: ["#35d6a5", "#a5ffd6"], violet: ["#8c6bff", "#d0a5ff"],
  gold: ["#e59a2f", "#ffe39a"], ice: ["#4fb6ff", "#b4ecff"],
};

// Medaille mit Verlauf und Glanz. Gesperrt nur als Umriss mit Fortschrittsring.
export function medal(badge) {
  const [c1, c2] = TONES[badge.tone];
  const id = `m-${badge.tone}`;
  const hex = "M50 6l38 22v44L50 94 12 72V28z";
  const content = badge.label
    ? `<text x="50" y="${badge.label.length > 2 ? 62 : 63}" text-anchor="middle" font-size="${badge.label.length > 2 ? 30 : 36}" font-weight="800" style="font-family:var(--round)">${badge.label}</text>`
    : `<g transform="translate(26 26) scale(2)" fill="none" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round">${P[badge.icon]}</g>`;
  if (!badge.done) {
    const part = badge.have / badge.need;
    return `<svg class="medal" viewBox="0 0 100 108" aria-hidden="true">
      <path d="${hex}" transform="translate(0 4)" fill="rgba(255,255,255,.025)" stroke="rgba(255,255,255,.16)" stroke-width="3" stroke-linejoin="round"/>
      ${part > 0 ? `<path d="${hex}" transform="translate(0 4)" fill="none" stroke="${c2}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" pathLength="100" stroke-dasharray="${part * 100} 100"/>` : ""}
      <g transform="translate(0 4)" opacity=".3" ${badge.label ? 'fill="#fff"' : 'stroke="#fff"'}>${content}</g></svg>`;
  }
  return `<svg class="medal" viewBox="0 0 100 108" aria-hidden="true" style="filter:drop-shadow(0 6px 12px ${c1}66)">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>
    <g transform="translate(0 4)">
      <path d="${hex}" fill="url(#${id})" stroke="url(#${id})" stroke-width="7" stroke-linejoin="round"/>
      <path d="M50 16l29 17v34L50 84 21 67V33z" fill="rgba(10,8,24,.2)" stroke="rgba(255,255,255,.55)" stroke-width="1.500" stroke-linejoin="round"/>
      <path d="M50 6l38 22v10C64 46 34 52 12 66V28z" fill="#fff" opacity=".16"/>
      <g ${badge.label ? 'fill="#fff"' : 'stroke="#fff"'}>${content}</g>
    </g></svg>`;
}
