// The belun.app brand mark: a staff and Belun's sack that falls, leans on the staff and becomes
// a lowercase "b". Same drawing and SMIL timeline as the site's BrandMark.astro (generated from
// the brand kit), with the site's Tailwind classes swapped for the app's (.bm-tile, .bm-ink,
// .bm-line in styles.css). No JavaScript runs the animation. With prefers-reduced-motion the
// static "b" is shown (styles.css).

const MARK =
  '<rect width="512" height="512" rx="112" class="bm-tile"/><g class="bm-ink"><g class="belun-mark-rest"><animate attributeName="opacity" values="1;0;0" keyTimes="0;.05;1" dur="1.3s" begin="0s;belunMarkHit.mouseover;belunMarkHit.click" restart="whenNotActive"/><rect x="118" y="88" width="56" height="336" rx="28"/><path fill-rule="evenodd" d="M270 224a100 100 0 1 0 .1 0zm0 52a48 48 0 1 1-.1 0z"/></g><g opacity="0" class="belun-mark-story"><animate attributeName="opacity" values="0;1;1" keyTimes="0;.05;1" dur="1.3s" begin="0s;belunMarkHit.mouseover;belunMarkHit.click" restart="whenNotActive"/><path d="M0 0"><animate attributeName="d" calcMode="spline" values="M117 91C118 76 132 65 147 66C147 66 147 66 147 66C162 67 174 81 172 96C165 182 165 318 172 398C173 413 161 427 146 428C146 428 146 428 146 428C131 429 117 418 116 402C109 322 109 178 117 91Z;M117 91C118 76 132 65 147 66C147 66 147 66 147 66C162 67 174 81 172 96C165 182 165 318 172 398C173 413 161 427 146 428C146 428 146 428 146 428C131 429 117 418 116 402C109 322 109 178 117 91Z;M118 116C118 101 131 88 146 88C146 88 146 88 146 88C161 88 174 101 174 116C174 200 174 312 174 396C174 411 161 424 146 424C146 424 146 424 146 424C131 424 118 411 118 396C118 312 118 200 118 116Z" keyTimes="0;0.269;1" keySplines="0 0 1 1;.45 0 .25 1" dur="1.3s" begin="0s;belunMarkHit.mouseover;belunMarkHit.click" restart="whenNotActive"/></path><path d="M207 120L203 89L166 121L166 150L174 155Z" class="bm-line" stroke-width="10" stroke-linejoin="round"><animate attributeName="d" calcMode="spline" values="M207 120L203 89L166 121L166 150L174 155Z;M207 120L203 89L166 121L166 150L174 155Z;M148 116L148 116L146 120L146 128L148 130Z;M148 116L148 116L146 120L146 128L148 130Z" keyTimes="0;0.077;0.269;1" keySplines="0 0 1 1;.5 0 .4 1;.45 0 .25 1" dur="1.3s" begin="0s;belunMarkHit.mouseover;belunMarkHit.click" restart="whenNotActive"/></path><g transform="translate(300 348)"><animateTransform attributeName="transform" type="translate" calcMode="spline" values="300 348;300 348;300 424;300 424" keyTimes="0;0.154;0.462;1" keySplines="0 0 1 1;.5 0 1 .75;0 0 1 1" dur="1.3s" begin="0s;belunMarkHit.mouseover;belunMarkHit.click" restart="whenNotActive"/><g><animateTransform attributeName="transform" type="rotate" calcMode="spline" values="0;0;-8;0;0" keyTimes="0;0.369;0.631;0.769;1" keySplines="0 0 1 1;.4 0 .3 1;.4 0 .4 1;0 0 1 1" dur="1.3s" begin="0s;belunMarkHit.mouseover;belunMarkHit.click" restart="whenNotActive"/><g><animateTransform attributeName="transform" type="scale" calcMode="spline" values="1 1;1 1;1.06 .9;1 1;1 1" keyTimes="0;0.462;0.523;0.662;1" keySplines="0 0 1 1;0 0 .3 1;.4 0 .6 1;0 0 1 1" dur="1.3s" begin="0s;belunMarkHit.mouseover;belunMarkHit.click" restart="whenNotActive"/><path fill-rule="evenodd" d="M0 0"><animate attributeName="d" calcMode="spline" values="M-82 -216C-58 -190 -32 -192 2 -192C58 -192 98 -146 98 -92C98 -36 62 0 14 0C4 0 -6 0 -16 0C-66 0 -98 -30 -98 -76C-98 -116 -94 -156 -116 -182C-105 -193 -93 -205 -82 -216ZM0 -96C0 -96 0 -96 0 -96C0 -96 0 -96 0 -96C0 -96 0 -96 0 -96C0 -96 0 -96 0 -96Z;M-82 -216C-58 -190 -32 -192 2 -192C58 -192 98 -146 98 -92C98 -36 62 0 14 0C4 0 -6 0 -16 0C-66 0 -98 -30 -98 -76C-98 -116 -94 -156 -116 -182C-105 -193 -93 -205 -82 -216ZM0 -96C0 -96 0 -96 0 -96C0 -96 0 -96 0 -96C0 -96 0 -96 0 -96C0 -96 0 -96 0 -96Z;M-97 -174C-79 -191 -55 -200 -30 -200C37 -200 85 -135 66 -71C54 -32 19 -4 -21 0C-30 0 -38 0 -47 -1C-80 -7 -109 -29 -122 -61C-134 -88 -133 -119 -119 -145C-114 -156 -106 -166 -97 -174ZM-30 -100C-30 -100 -30 -100 -30 -100C-30 -100 -30 -100 -30 -100C-30 -100 -30 -100 -30 -100C-30 -100 -30 -100 -30 -100Z;M-97 -174C-79 -191 -55 -200 -30 -200C37 -200 85 -135 66 -71C54 -32 19 -4 -21 0C-30 0 -38 0 -47 -1C-80 -7 -109 -29 -122 -61C-134 -88 -133 -119 -119 -145C-114 -156 -106 -166 -97 -174ZM-30 -148C-3 -148 18 -127 18 -100C18 -73 -3 -52 -30 -52C-57 -52 -78 -73 -78 -100C-78 -127 -57 -148 -30 -148Z" keyTimes="0;0.269;0.808;1" keySplines="0 0 1 1;.45 0 .7 .75;.3 .4 .25 1" dur="1.3s" begin="0s;belunMarkHit.mouseover;belunMarkHit.click" restart="whenNotActive"/></path></g></g></g></g></g><rect class="belun-mark-hit" id="belunMarkHit" width="512" height="512" fill="none" pointer-events="all"/>';

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * The first frame of the story (the staff and the raised sack) as static markup: the picture of
 * the native splash and of the launch overlay in index.html, which vite.config.ts fills from
 * here so the drawing has one source. Three shapes, no animation; colours come from the
 * overlay's own CSS (.bm-tile, .bm-ink, .bm-line).
 */
export function markStill(size: number): string {
  const first = (values: string | undefined): string => (values ?? "").split(";")[0] ?? "";
  const shapes = [...MARK.matchAll(/<animate attributeName="d"[^>]*? values="([^"]*)"/g)].map((m) => first(m[1]));
  const [staff, knot, sack] = shapes;
  const at = first(MARK.match(/type="translate"[^>]*? values="([^"]*)"/)?.[1]);
  return (
    `<svg viewBox="0 0 512 512" width="${size}" height="${size}" class="belun-mark" aria-hidden="true" focusable="false">` +
    '<rect width="512" height="512" rx="112" class="bm-tile"/><g class="bm-ink">' +
    `<path d="${staff}"/>` +
    `<path d="${knot}" class="bm-line" stroke-width="10" stroke-linejoin="round"/>` +
    `<g transform="translate(${at})"><path fill-rule="evenodd" d="${sack}"/></g>` +
    "</g></svg>"
  );
}

/**
 * The mark as an inline SVG. `autoplay` plays the story once as soon as it is on screen;
 * either way a tap on the mark plays it again. "manual" shows the first frame and waits: the
 * caller starts the story (beginElement() on every animation), as the launch does once the
 * native splash has gone. Marks that can be on screen at the same time
 * need different `hitId`s (letters and digits only: SMIL event references cannot contain "-").
 * `dur` is the length of the story in seconds: every animation shares it, so one number scales
 * the whole timeline (the launch plays it at 1.1 s).
 */
export function brandMark(
  size: number,
  autoplay: boolean | "manual",
  hitId = "belunMarkHit",
  dur = 1.3,
): SVGSVGElement {
  // Every animation freezes on its last frame (the "b"). The static values are the first frame
  // (the sack) for autoplay and "manual", so nothing flashes before the timeline starts, or the
  // last frame otherwise. The separate static "b" group is only shown for reduced motion.
  const first = autoplay !== false;
  const frame = (values: string): string => {
    const v = values.split(";");
    return (first ? v[0] : v[v.length - 1]) ?? "";
  };
  const markup = MARK.replaceAll("belunMarkHit", hitId)
    .replaceAll('dur="1.3s"', `dur="${dur}s"`)
    .replaceAll('begin="0s;', autoplay === true ? 'begin="0s;' : 'begin="')
    .replace(/<animate attributeName="opacity"[^>]*\/>/g, "")
    .replace('<g class="belun-mark-rest">', '<g class="belun-mark-rest" opacity="0">')
    .replace('<g opacity="0" class="belun-mark-story">', '<g class="belun-mark-story">')
    .replace(
      /<path([^>]*?) d="[^"]*"([^>]*)><animate attributeName="d"([^>]*?) values="([^"]*)"/g,
      (_m, a: string, b: string, c: string, values: string) =>
        `<path${a} d="${frame(values)}"${b}><animate attributeName="d"${c} values="${values}"`,
    )
    .replace(
      /<g transform="translate\([^)]*\)"><animateTransform([^>]*?) type="translate"([^>]*?) values="([^"]*)"/,
      (_m, a: string, b: string, values: string) =>
        `<g transform="translate(${frame(values)})"><animateTransform${a} type="translate"${b} values="${values}"`,
    )
    .replace(/<(animate|animateTransform) /g, '<$1 fill="freeze" ');

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 512 512");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("class", "belun-mark");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.innerHTML = markup;
  return svg;
}
