// Every icon of the app, drawn for it: 24 × 24 grid, 1.75 px stroke, round caps and joins, no
// fills (the favourite star is filled from CSS). Inline SVG, so nothing is loaded from anywhere.

const ICONS = {
  // interface
  back: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  up: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
  down: '<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  settings:
    '<path d="M10.4 5.08l.29-2.39h2.62l.29 2.39a7.1 7.1 0 0 1 2.16.9l1.9-1.49 1.85 1.85-1.49 1.9a7.1 7.1 0 0 1 .9 2.16l2.39.29v2.62l-2.39.29a7.1 7.1 0 0 1-.9 2.16l1.49 1.9-1.85 1.85-1.9-1.49a7.1 7.1 0 0 1-2.16.9l-.29 2.39h-2.62l-.29-2.39a7.1 7.1 0 0 1-2.16-.9l-1.9 1.49-1.85-1.85 1.49-1.9a7.1 7.1 0 0 1-.9-2.16l-2.39-.29v-2.62l2.39-.29a7.1 7.1 0 0 1 .9-2.16l-1.49-1.9 1.85-1.85 1.9 1.49a7.1 7.1 0 0 1 2.16-.9z"/><circle cx="12" cy="12" r="2.75"/>',
  sliders:
    '<path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h2"/><path d="M10 17h10"/><circle cx="8" cy="17" r="2"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
  share:
    '<circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="m8.7 10.7 6.6-3.9"/><path d="m8.7 13.3 6.6 3.9"/>',
  external:
    '<path d="M14 5h5v5"/><path d="m19 5-8 8"/><path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><path d="M12 7.75v.01"/>',
  shield:
    '<path d="M12 3.5 5 6v5.5c0 4.2 2.9 7.4 7 9 4.1-1.6 7-4.8 7-9V6z"/><path d="m9 12 2.2 2.2L15 10.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M2.5 12h2M19.5 12h2M6.7 17.3l-1.4 1.4M18.7 5.3l-1.4 1.4"/>',
  moon: '<path d="M20.5 12.8A8.5 8.5 0 1 1 11.2 3.5a6.6 6.6 0 0 0 9.3 9.3z"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  list: '<path d="M9 7h11"/><path d="M9 12h11"/><path d="M9 17h11"/><path d="M4.5 7v.01"/><path d="M4.5 12v.01"/><path d="M4.5 17v.01"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7.5 8 6 8-6"/>',
  code: '<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m13.5 5-3 14"/>',
  globe:
    '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5S9.7 5.9 12 3.5z"/>',
  refresh:
    '<path d="M19.5 12a7.5 7.5 0 0 1-13.2 4.9"/><path d="M4.5 12a7.5 7.5 0 0 1 13.2-4.9"/><path d="M17.9 3.5v3.8h-3.8"/><path d="M6.1 20.5v-3.8h3.8"/>',
  swap: '<path d="M8 4v16"/><path d="m4 8 4-4 4 4"/><path d="M16 20V4"/><path d="m12 16 4 4 4-4"/>',
  reset: '<path d="M5 9.2A7.5 7.5 0 1 1 5.5 15.75"/><path d="M5 4.7v4.5h4.5"/>',
  file: '<path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M13.5 3.5v5h5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  play: '<path d="M8 5.5v13a.6.6 0 0 0 .9.5l10.2-6.5a.6.6 0 0 0 0-1L8.9 5a.6.6 0 0 0-.9.5z"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/>',
  expand: '<path d="M4 9V4h5"/><path d="M15 4h5v5"/><path d="M20 15v5h-5"/><path d="M9 20H4v-5"/>',

  // tools
  hash: '<path d="M9.5 4 8 20"/><path d="M16 4l-1.5 16"/><path d="M4.5 9H20"/><path d="M4 15h15.5"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m10.9 12.1 9.1-9.1"/><path d="m16 7 3 3"/><path d="m19 4 1.5 1.5"/>',
  transfer: '<path d="M4 8h15"/><path d="m15 4 4 4-4 4"/><path d="M20 16H5"/><path d="m9 12-4 4 4 4"/>',
  tag: '<path d="M4 5.5v6.1a1.5 1.5 0 0 0 .44 1.06l7.4 7.4a1.5 1.5 0 0 0 2.12 0l6.1-6.1a1.5 1.5 0 0 0 0-2.12l-7.4-7.4A1.5 1.5 0 0 0 11.6 4H5.5A1.5 1.5 0 0 0 4 5.5z"/><path d="M8.25 8.25v.01"/>',
  braces:
    '<path d="M9 4H8a2 2 0 0 0-2 2v3.5A2.5 2.5 0 0 1 4 12a2.5 2.5 0 0 1 2 2.5V18a2 2 0 0 0 2 2h1"/><path d="M15 4h1a2 2 0 0 1 2 2v3.5a2.5 2.5 0 0 0 2 2.5 2.5 2.5 0 0 0-2 2.5V18a2 2 0 0 1-2 2h-1"/>',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5"/><path d="M20 14v.01"/><path d="M14 20v.01"/><path d="M20 17.5V20h-2.5"/>',
  lines: '<path d="M4 6h16"/><path d="M4 10.5h16"/><path d="M4 15h9"/><path d="M4 19.5h5"/>',
  ruler:
    '<g transform="rotate(-45 12 12)"><rect x="2.5" y="8" width="19" height="8" rx="1.5"/><path d="M6.5 8v3"/><path d="M10.2 8v4.5"/><path d="M13.8 8v3"/><path d="M17.5 8v4.5"/></g>',
  ticket:
    '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z"/><path d="M14.5 6v2"/><path d="M14.5 11v2"/><path d="M14.5 16v2"/>',
  vibration:
    '<rect x="8" y="4.5" width="8" height="15" rx="1.75"/><path d="m4.5 8.5-1.5 1.75 1.5 1.75-1.5 1.75 1.5 1.75"/><path d="m19.5 8.5 1.5 1.75-1.5 1.75 1.5 1.75-1.5 1.75"/>',
  speaker:
    '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9.25a4 4 0 0 1 0 5.5"/><path d="M18.25 6.5a8 8 0 0 1 0 11"/>',
  screenTest:
    '<rect x="6" y="2.75" width="12" height="18.5" rx="2"/><rect x="9.75" y="9.75" width="4.5" height="4.5" rx="0.75"/>',

  // categories
  toolbox:
    '<rect x="3.5" y="8" width="17" height="11.5" rx="2"/><path d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8"/><path d="M3.5 13h17"/><path d="M12 11.5v3"/>',
  type: '<path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  repeat:
    '<path d="M4 11V9.5A2.5 2.5 0 0 1 6.5 7H19"/><path d="m16 4 3 3-3 3"/><path d="M20 13v1.5a2.5 2.5 0 0 1-2.5 2.5H5"/><path d="m8 14-3 3 3 3"/>',
  phoneCheck: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="m9.8 12 1.6 1.6 2.8-3"/>',
  calculator:
    '<rect x="5.5" y="3" width="13" height="18" rx="2"/><rect x="8.5" y="6" width="7" height="3.5" rx="0.75"/><path d="M8.75 13.25v.01"/><path d="M12 13.25v.01"/><path d="M15.25 13.25v.01"/><path d="M8.75 17v.01"/><path d="M12 17v.01"/><path d="M15.25 17v.01"/>',
  image:
    '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="9.5" r="1.75"/><path d="m20.5 15-4.5-4.5-8.5 9"/>',
} as const;

export type IconName = keyof typeof ICONS;

const SVG_NS = "http://www.w3.org/2000/svg";

/** A decorative icon (hidden from screen readers: the control around it carries the label). */
export function icon(name: IconName, size = 24): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.75");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", `icon icon-${name}`);
  svg.innerHTML = ICONS[name];
  return svg;
}
