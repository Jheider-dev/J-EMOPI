const ICONS = {
  play: `<path d="M7 5.5v13l11-6.5-11-6.5z" fill="currentColor"/>`,
  map: `<path d="M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4Zm0 0v13m6-10.5v13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  arrowLeft: `<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  arrowRight: `<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  volumeOn: `<path d="M4 9.5h4l5-4.5v14l-5-4.5H4v-5Z" fill="currentColor"/><path d="M16.5 8.5a4.8 4.8 0 0 1 0 7M19 6a8.2 8.2 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  volumeOff: `<path d="M4 9.5h4l5-4.5v14l-5-4.5H4v-5Z" fill="currentColor"/><path d="M16 9l5 6m0-6-5 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  book: `<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v16H6.5A2.5 2.5 0 0 0 4 21V5.5Zm16 0A2.5 2.5 0 0 0 17.5 3H12v16h5.5a2.5 2.5 0 0 1 2.5 2V5.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,
  settings: `<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5v2.2m0 12.6v2.2M3.5 12h2.2m12.6 0h2.2M6 6l1.6 1.6m8.8 8.8L18 18m0-12-1.6 1.6m-8.8 8.8L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  star: `<path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6L12 16.8 6.6 19.6l1-6L3.3 9.4l6-.9L12 3z" fill="currentColor"/>`,
  trophy: `<path d="M7 4h10v5a5 5 0 0 1-10 0V4Zm0 2H4a2 2 0 0 0 2 3h1m10-3h3a2 2 0 0 1-2 3h-1M12 14v4m-4 2h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  check: `<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  repeat: `<path d="M18.5 8A7 7 0 1 0 19 14m-.5-9.5V8H15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  lightbulb: `<path d="M9 18h6m-5 3h4M8.5 14.5C7 13.3 6 11.5 6 9.5a6 6 0 1 1 12 0c0 2-1 3.8-2.5 5-.5.4-.8 1-.9 1.5h-5.2c-.1-.5-.4-1.1-.9-1.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  user: `<circle cx="12" cy="8" r="3.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 19.5c1.2-3.5 4-5 7-5s5.8 1.5 7 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  sliders: `<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="11" cy="17" r="2" fill="currentColor"/>`,
  home: `<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,
  wind: `<path d="M3 9h12a2.5 2.5 0 1 0-2.5-2.5M3 13h15a2.5 2.5 0 1 1-2.5 2.5M3 17h8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  cloudStorm: `<path d="M7 15a4 4 0 0 1-.4-8A5.2 5.2 0 0 1 17 8a3.5 3.5 0 0 1 .5 7H7Z" fill="#495057"/><path d="M12.5 14 10 18.5h2.4L11 22l4.2-5h-2.3l1.3-3Z" fill="#FFD43B"/>`,
  cloudPartly: `<circle cx="16.5" cy="8.5" r="3.5" fill="#FFD43B"/><path d="M6.5 17a3.5 3.5 0 0 1-.3-7A4.6 4.6 0 0 1 15 11a3 3 0 0 1 .4 6H6.5Z" fill="#ADB5BD"/>`,
  sun: `<circle cx="12" cy="12" r="4.5" fill="#FFD43B" stroke="#F59F00" stroke-width="1.8"/><path d="M12 2.5v2.3m0 14.4v2.3M2.5 12h2.3m14.4 0h2.3M5.3 5.3l1.6 1.6m10.2 10.2 1.6 1.6m0-13.4-1.6 1.6M6.9 17.1l-1.6 1.6" stroke="#F59F00" stroke-width="2" stroke-linecap="round"/>`,
  eyesWide: `<circle cx="8" cy="12" r="3.6" fill="#FFFFFF" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="12" r="3.6" fill="#FFFFFF" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="12" r="1.4" fill="currentColor"/><circle cx="16" cy="12" r="1.4" fill="currentColor"/>`,
  browsUp: `<path d="M5 10.5Q8 6.5 11 10.5M13 10.5Q16 6.5 19 10.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="8" cy="14.5" r="1.6" fill="currentColor"/><circle cx="16" cy="14.5" r="1.6" fill="currentColor"/>`,
  mouthOpen: `<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="12" cy="13.5" rx="3" ry="3.8" fill="currentColor"/>`,
  handsUp: `<path d="M7 18v-7a1.5 1.5 0 0 1 3 0v3m7 4v-7a1.5 1.5 0 0 0-3 0v3M5 9l2-3 2 3m6 0 2-3 2 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  spark: `<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z" fill="currentColor"/>`,
  heart: `<path d="M12 20s-7-4.4-7-10a4.2 4.2 0 0 1 7-3.1A4.2 4.2 0 0 1 19 10c0 5.6-7 10-7 10Z" fill="currentColor"/>`,
  blocks: `<rect x="4" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="8.5" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/>`,
  cheeks: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="13.5" r="2.2" fill="#FA5252"/><circle cx="16" cy="13.5" r="2.2" fill="#FA5252"/>`,
  browAngry: `<path d="M5 8.5l5.5 2.5m8.5-2.5L13.5 11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="8.5" cy="14" r="1.6" fill="currentColor"/><circle cx="15.5" cy="14" r="1.6" fill="currentColor"/>`,
  fist: `<rect x="6" y="8" width="12" height="10" rx="4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M9 8v4m3-4v4m3-4v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  giftBox: `<rect x="4" y="9" width="16" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 9h18M12 9v11M12 9C10 6 7 5.5 7 7.5S10 9 12 9Zm0 0c2-3 5-3.5 5-1.5S14 9 12 9Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,
};

export function uiIcon(name, className = '', size = 20) {
  const body = ICONS[name];
  if (!body) return '';
  const cls = className ? `ui-icon ${className}` : 'ui-icon';
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}
