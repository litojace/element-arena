/**
 * DEMO: the three pets redrawn with the Plaza backdrop's finish (outline,
 * three tones of shade, rim light, texture). Same 100 × 100 box, ground at
 * y = 92, same layer names as pet-art.ts, so it can drop into the rig.
 */
export interface Colors {
  body: string;
  body2?: string;
  belly: string;
  accent: string;
  trim: string;
  eye: string;
  cheek: string;
}
export type View = "front" | "side";

/* ------------------------------------------------------------ colour */
const hex = (c: string) => {
  const v = c.replace("#", "");
  const n = parseInt(v.length === 3 ? v.split("").map((x) => x + x).join("") : v, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
const mix = (a: string, b: string, t: number) => {
  const [r1, g1, b1] = hex(a), [r2, g2, b2] = hex(b);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
};
const light = (c: string, t: number) => mix(c, "#ffffff", t);
const dark = (c: string, t: number) => mix(c, "#141026", t);
const luma = (h: string) => {
  const [r, g, b] = hex(h);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};
const f = (n: number) => +n.toFixed(2);

interface P {
  c: Colors;
  line: string;
  ink: string;
  iris: string;
  id: (n: string) => string;
}
const u = (p: P, n: string) => `url(#${p.id(n)})`;
type Layers = [string, string][];

/* ------------------------------------------------------------ shared bits */
function eye(p: P, x: number, y: number, rx: number, ry: number, g: 1 | -1) {
  return (
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${u(p, "eye")}"/>` +
    `<ellipse cx="${x}" cy="${f(y + ry * 0.3)}" rx="${f(rx * 0.7)}" ry="${f(ry * 0.5)}" fill="${p.iris}" opacity=".55"/>` +
    `<ellipse cx="${x}" cy="${f(y - ry * 0.08)}" rx="${f(rx * 0.48)}" ry="${f(ry * 0.56)}" fill="${p.ink}" opacity=".75"/>` +
    `<path d="M${f(x - rx * 1.02)} ${f(y - ry * 0.12)} Q ${x} ${f(y - ry * 1.32)} ${f(x + rx * 1.02)} ${f(y - ry * 0.12)}" fill="none" stroke="${p.ink}" stroke-width="1.25" stroke-linecap="round"/>` +
    `<circle cx="${f(x + g * rx * 0.3)}" cy="${f(y - ry * 0.36)}" r="${f(rx * 0.4)}" fill="#fff"/>` +
    `<circle cx="${f(x - g * rx * 0.34)}" cy="${f(y + ry * 0.38)}" r="${f(rx * 0.17)}" fill="#fff" opacity=".9"/>` +
    `<circle cx="${f(x + g * rx * 0.42)}" cy="${f(y + ry * 0.22)}" r="${f(rx * 0.09)}" fill="#fff" opacity=".7"/>`
  );
}
const blush = (p: P, x: number, y: number, s = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${f(3.4 * s)}" ry="${f(2 * s)}" fill="${p.c.cheek}" opacity=".55"/>` +
  `<ellipse cx="${x}" cy="${y}" rx="${f(2 * s)}" ry="${f(1.1 * s)}" fill="${p.c.cheek}" opacity=".5"/>` +
  `<circle cx="${f(x + 1.1 * s)}" cy="${f(y - 0.6 * s)}" r="${f(0.45 * s)}" fill="#fff" opacity=".8"/>`;
/** Quadratic Bézier point. */
const qp = (a: number[], b: number[], c: number[], t: number) => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
];
const mirror = (svg: string, x = 50) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${svg}</g>`;
/** Tiny scale arcs on reptile skin. */
function scales(p: P, pts: [number, number][], s = 1, op = 0.4) {
  return (
    `<g fill="none" stroke="${dark(p.c.body, 0.45)}" stroke-width=".6" stroke-linecap="round" opacity="${op}">` +
    pts.map(([x, y]) => `<path d="M${f(x - 1.5 * s)} ${y} q ${f(1.5 * s)} ${f(1.5 * s)} ${f(3 * s)} 0"/>`).join("") +
    `</g>`
  );
}
/** Pale claws pointing down (dir 0) or down-forward (dir -1: left). */
function claws(p: P, xs: number[], y: number, w = 1.25, lean = 0) {
  const nail = light(mix(p.c.body, "#f6ecd6", 0.7), 0.2);
  return xs
    .map(
      (x) =>
        `<path d="M${f(x - w)} ${y} C ${f(x - w + lean * 0.4)} ${f(y + 1.7)} ${f(x - 0.2 + lean)} ${f(y + 2.4)} ${f(x + lean * 0.9)} ${f(y + 2.5)} C ${f(x + 0.4 + lean)} ${f(y + 2.2)} ${f(x + w)} ${f(y + 1.6)} ${f(x + w)} ${y} Z" fill="${nail}" stroke="${p.line}" stroke-width=".6" stroke-linejoin="round"/>`,
    )
    .join("");
}

/* ================================================================ SHELLKIN */

/** A scute's growth rings: its outline shrunk round its middle. */
function rings(p: P, pts: number[][], cx: number, cy: number) {
  const at = (k: number) => pts.map(([x, y]) => `${f(cx + (x - cx) * k)},${f(cy + (y - cy) * k)}`).join(" ");
  const a = p.c.accent;
  return (
    `<polygon points="${at(0.74)}" fill="none" stroke="${dark(a, 0.3)}" stroke-width=".55" stroke-linejoin="round" opacity=".45"/>` +
    `<polygon points="${at(0.56)}" fill="${light(a, 0.1)}" fill-opacity=".35" stroke="${light(a, 0.4)}" stroke-width=".55" stroke-linejoin="round" opacity=".8"/>` +
    `<polygon points="${at(0.33)}" fill="${light(a, 0.28)}" stroke="${dark(a, 0.28)}" stroke-width=".55" stroke-linejoin="round" opacity=".85"/>` +
    `<ellipse cx="${f(cx - 1)}" cy="${f(cy - 1.2)}" rx="1.6" ry=".8" fill="#fff" opacity=".35"/>`
  );
}
/** A domed shell: its outline (scalloped rim) and every detail inside. */
function shell(
  p: P,
  top: string,
  x0: number,
  x1: number,
  rimY: number,
  n: number,
  regions: { pts: number[][]; c: number[] }[],
  marginLine: string,
  marginAt: (x: number) => number,
  hi: [number, number, number],
) {
  const a = p.c.accent;
  const w = (x1 - x0) / n;
  let rim = "";
  for (let i = n; i > 0; i--) {
    const xa = x0 + i * w,
      xb = x0 + (i - 1) * w;
    rim += ` Q ${f((xa + xb) / 2)} ${f(rimY + 3.2)} ${f(xb)} ${f(rimY + 0.4)}`;
  }
  const outline = `M${x0} ${rimY} ${top} L ${x1} ${f(rimY + 0.4)}${rim} Z`;
  const clip = p.id("shellclip");
  const dividers = Array.from({ length: n - 1 }, (_, i) => {
    const x = x0 + (i + 1) * w;
    return `<path d="M${f(x)} ${f(marginAt(x))} L ${f(x)} ${f(rimY + 1)}"/>`;
  }).join("");
  const groove = dark(a, 0.5);
  return (
    `<clipPath id="${clip}"><path d="${outline}"/></clipPath>` +
    `<path d="${outline}" fill="${u(p, "shell")}"/>` +
    `<g clip-path="url(#${clip})">` +
    // the rim's plates: a band a shade warmer, lit along its top edge
    `<path d="${marginLine} L ${x1 + 4} ${rimY + 6} L ${x0 - 4} ${rimY + 6} Z" fill="${mix(a, p.c.body, 0.28)}" opacity=".75"/>` +
    `<path d="${marginLine} L ${x1 + 4} ${rimY + 6} L ${x0 - 4} ${rimY + 6} Z" fill="${u(p, "rimshade")}"/>` +
    regions.map((r) => rings(p, r.pts, r.c[0], r.c[1])).join("") +
    `<g fill="none" stroke="${groove}" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round">` +
    regions.map((r) => `<polygon points="${r.pts.map((q) => q.join(",")).join(" ")}"/>`).join("") +
    `<path d="${marginLine}"/>${dividers}</g>` +
    // light grooves under the dark ones: each plate's edge catching light
    `<g fill="none" stroke="${light(a, 0.45)}" stroke-width=".5" opacity=".55" transform="translate(.5 .7)">` +
    regions.map((r) => `<polygon points="${r.pts.map((q) => q.join(",")).join(" ")}"/>`).join("") +
    `</g>` +
    // form: a big soft light high on the dome, shade low and to the right
    `<ellipse cx="${hi[0]}" cy="${hi[1]}" rx="${hi[2]}" ry="${f(hi[2] * 0.48)}" fill="url(#${p.id("domeglow")})" transform="rotate(-16 ${hi[0]} ${hi[1]})"/>` +
    `<path d="${outline}" fill="url(#${p.id("domeshade")})"/>` +
    `<ellipse cx="${f(hi[0] - 2)}" cy="${f(hi[1] - 1.5)}" rx="4.6" ry="1.5" fill="#fff" opacity=".55" transform="rotate(-18 ${hi[0]} ${hi[1]})"/>` +
    `</g>` +
    `<path d="${outline}" fill="none" stroke="${p.line}" stroke-width="2" stroke-linejoin="round"/>`
  );
}

/** A tortoise leg: a scaly column, shaded under the shell, claws at its foot. */
function tortoiseLeg(p: P, d: string, scalePts: [number, number][], clawXs: number[], clawY: number, near: boolean, lean = 0, hiLine = "") {
  const fill = near ? u(p, "leg") : u(p, "legfar");
  return (
    `<path d="${d}" fill="${fill}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>` +
    (hiLine ? `<path d="${hiLine}" fill="none" stroke="${light(p.c.body, 0.55)}" stroke-width="1.1" stroke-linecap="round" opacity="${near ? 0.7 : 0.3}"/>` : "") +
    scales(p, scalePts, 0.95, near ? 0.45 : 0.3) +
    claws(p, clawXs, clawY, 1.15, lean)
  );
}

function shellkin(p: P, view: View): Layers {
  const { c, line } = p;
  if (view === "side") {
    const regions = [
      { pts: [[30, 56], [47, 52], [47, 41], [36, 45]], c: [40.5, 49.5] },
      { pts: [[47, 52], [72, 52], [72, 41], [47, 41]], c: [59.5, 47.5] },
      { pts: [[72, 52], [88, 56], [85, 46], [72, 41]], c: [79, 50] },
      { pts: [[30, 56], [40, 53.6], [40, 73.4], [24, 71.5], [25, 60]], c: [32.5, 63.5] },
      { pts: [[40, 53.6], [47, 52], [59.5, 52], [59.5, 74.2], [40, 73.4]], c: [50, 63.3] },
      { pts: [[59.5, 52], [72, 52], [79, 53.6], [79, 73.4], [59.5, 74.2]], c: [69, 63.3] },
      { pts: [[79, 53.6], [88, 56], [92, 62], [93, 71.5], [79, 73.4]], c: [86, 63.8] },
    ];
    const ml = (x: number) => 71.5 + 2.7 * (1 - ((x - 58.5) / 33) ** 2);
    const body =
      // the belly plate between the legs, in shade under the rim
      `<path d="M45 76 L 74 76 L 73 83.4 C 64 84.6 55 84.6 46 83.4 Z" fill="${u(p, "belly")}" stroke="${line}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M59.5 77 L 59.5 84" stroke="${dark(c.belly, 0.3)}" stroke-width=".8" opacity=".6"/>` +
      shell(p, "C 25 53 42 41.5 59.5 41.5 C 77 41.5 92 54 91 80", 25.5, 91, 80, 10, regions, "M24 71.5 Q 58.5 77 93 71.5", ml, [47, 49, 15]) ;
    // the neck: from under the rim (the shell covers its root), folds round it
    const neck =
      `<path d="M38 68.5 C 30 66 22 62.5 14 62.5 L 15 73.4 C 22 75.8 30 79.6 38 81 Z" fill="${u(p, "leg")}" stroke="${line}" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M30 69.3 C 28.4 72 28.2 78 29.6 81.7 L 38 81 L 38 69 Z" fill="${dark(c.body, 0.45)}" opacity=".4"/>` +
      `<g fill="none" stroke="${dark(c.body, 0.4)}" stroke-width=".75" stroke-linecap="round" opacity=".55"><path d="M26 64.8 Q 24.4 71 26 77.8"/><path d="M22 63.4 Q 20.6 69.4 22 76"/><path d="M18.4 62.8 Q 17.4 68.6 18.4 74.6"/></g>` +
      `<path d="M16 72 C 21 74.2 25.6 76.4 30 78.2" fill="none" stroke="${light(c.belly, 0.2)}" stroke-width="1.2" opacity=".6"/>`;
    const head =
      // the head: round crown, a short beak, plates on top
      `<path d="M25.6 68 C 25.6 60.5 21 56.4 15 56.4 C 9 56.4 4.8 60.6 4.4 66.4 C 4.2 69 4.4 71.6 5.4 73.6 C 7.2 77.6 11.2 80.6 16 80.6 C 22 80.6 25.6 75.4 25.6 68 Z" fill="${u(p, "head")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
      `<g fill="${light(c.body, 0.16)}" stroke="${dark(c.body, 0.35)}" stroke-width=".6" opacity=".75"><path d="M10 60 L 14.6 58 L 19 59.6 L 17.4 63 L 12 63.2 Z"/><path d="M19.4 60.2 L 23.2 62.4 L 22.4 66 L 18 63.6 Z"/><path d="M7 63.4 L 11.4 63.8 L 9.6 66.6 L 6 66.2 Z"/></g>` +
      `<path d="M7.8 62 Q 11.6 60.2 15.4 61.8" fill="none" stroke="${dark(c.body, 0.45)}" stroke-width="1" stroke-linecap="round" opacity=".6"/>` +
      `<path d="M16 80.6 C 21.4 80.6 25 76 25.5 70.5 C 23 75.6 19.5 78.4 14 78.6 Z" fill="${dark(c.body, 0.3)}" opacity=".3"/>` +
      `<ellipse cx="12.5" cy="60.2" rx="4.4" ry="2" fill="#fff" opacity=".4" transform="rotate(-18 12.5 60.2)"/>` +
      // beak: a hooked upper lip, the jaw's line, a nostril
      `<path d="M4.6 71.8 C 6.6 74.6 10 75.4 14.6 74" fill="none" stroke="${p.ink}" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M4.6 71.8 C 4.9 73 5.6 73.6 6.4 73.8" fill="none" stroke="${p.ink}" stroke-width="1.1" stroke-linecap="round"/>` +
      `<path d="M7.2 76.8 C 10 78.4 13.6 78.6 16.6 77.6" fill="none" stroke="${dark(c.body, 0.4)}" stroke-width=".7" opacity=".55"/>` +
      `<ellipse cx="5.6" cy="67.4" rx=".6" ry=".85" fill="${p.ink}"/>` +
      blush(p, 17.4, 72.6, 0.85);
    const far = (d: string, sc: [number, number][], cx: number[], cy: number, lean = 0) => tortoiseLeg(p, d, sc, cx, cy, false, lean);
    return [
      ["tail", `<path d="M88 76.6 C 92.4 77 95.8 79.4 97.4 82.4 C 93.8 83.2 90.6 82.8 87.6 81.4 Z" fill="${u(p, "leg")}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`],
      ["footR", far("M43 72 C 42.6 77.6 40.8 82 38.2 85.2 C 36.4 87.4 37.4 89.6 40.6 89.6 L 47.6 89.6 C 50.4 89.4 51.4 87.8 50.6 85.6 C 49.8 81.8 51 77 52 72 Z", [[45, 80], [47.6, 83.4]], [39.6, 42.4, 45.2], 88.4, -0.8)],
      ["legBR", far("M80.4 75 C 80.4 80 80 83.6 79.6 86 C 79.4 88.4 80.8 89.6 83.6 89.6 L 89 89.6 C 91.2 89.4 92 88.2 91.6 86 C 91.2 83 90.6 79.6 90.4 75 Z", [[84, 81], [86.6, 84.2]], [81.8, 84.8, 87.8], 88.4)],
      ["neck", neck],
      ["footL", tortoiseLeg(p, "M35 71 C 34.6 77.6 32.6 82.4 29.6 86 C 27.4 88.8 28.4 91.3 32 91.3 L 39.8 91.3 C 42.8 91.1 43.8 89.4 43 87 C 42.2 83 43.6 77.6 44.6 71 Z", [[37.6, 78.6], [40.6, 78], [36, 82.4], [39.2, 82.2], [34.4, 86], [37.6, 86.2]], [30.6, 33.6, 36.6], 89.8, true, -0.9, "M37 74 C 36.4 79 34.6 83 32 86.4")],
      ["legBL", tortoiseLeg(p, "M74.4 71 C 74.4 78.4 74 83.6 73.6 87 C 73.4 89.8 75 91.3 78 91.3 L 84.6 91.3 C 87.2 91.1 88.2 89.8 87.8 87.2 C 87.2 83.4 86.6 78 86.4 71 Z", [[77.6, 78.2], [80.8, 78.6], [76.8, 82.2], [80, 82.6], [83.2, 82.4], [78.4, 86.2], [81.6, 86.4]], [75.8, 79.4, 83, 86.2], 89.8, true, 0, "M76.6 74 C 76.6 80 76.2 84.4 75.8 87")],
      ["body", body],
      ["head", `<g transform="translate(-1.6 -7.5) translate(15 68) scale(.92) translate(-15 -68)">${head}</g>`],
      ["eyes", eye(p, 10.6, 58.8, 2.6, 3.4, -1)],
    ];
  }
  // ---- front: the shell's rim lies over the top of every leg
  const regions = [
    { pts: [[42, 40.5], [58, 40.5], [63.5, 50.5], [58, 60], [42, 60], [36.5, 50.5]], c: [50, 50.3] },
    { pts: [[42, 40.5], [36.5, 50.5], [42, 60], [38.5, 69.5], [13, 68], [14, 55], [22, 44], [33, 37.5]], c: [28, 55] },
    { pts: [[58, 40.5], [63.5, 50.5], [58, 60], [61.5, 69.5], [87, 68], [86, 55], [78, 44], [67, 37.5]], c: [72, 55] },
    { pts: [[42, 60], [58, 60], [61.5, 69.5], [38.5, 69.5]], c: [50, 65] },
  ];
  const ml = (x: number) => 68.2 + 3.4 * (1 - ((x - 50) / 39) ** 2);
  const body =
    // the front of the belly plate, between the front legs
    `<path d="M39.6 72 C 39.6 79 41.6 84.6 50 85.2 C 58.4 84.6 60.4 79 60.4 72 Z" fill="${u(p, "belly")}" stroke="${line}" stroke-width="1.4"/>` +
    shell(p, "C 10.5 49 30 35.5 50 35.5 C 70 35.5 89.5 49 87.5 76", 12.5, 87.5, 76, 9, regions, "M11 68.2 Q 50 75 89 68.2", ml, [37, 45, 17]) +
    // the head's shade on the rim
    `<ellipse cx="50" cy="74" rx="17" ry="10" fill="url(#${p.id("ao")})"/>`;
  const head =
    // the chin's fold of neck under the head
    `<path d="M42.6 77 C 43 80.6 45.6 83 50 83.2 C 54.4 83 57 80.6 57.4 77 Z" fill="${dark(c.body, 0.18)}" stroke="${line}" stroke-width="1.4"/>` +
    `<path d="M44.4 80.2 Q 50 82.2 55.6 80.2" fill="none" stroke="${dark(c.body, 0.45)}" stroke-width=".7" opacity=".6"/>` +
    `<path d="M36.4 67.6 C 36.4 59.4 42.4 54.6 50 54.6 C 57.6 54.6 63.6 59.4 63.6 67.6 C 63.6 75.8 57.6 81 50 81 C 42.4 81 36.4 75.8 36.4 67.6 Z" fill="${u(p, "head")}" stroke="${line}" stroke-width="2"/>` +
    // plates on the crown
    `<g fill="${light(c.body, 0.18)}" stroke="${dark(c.body, 0.35)}" stroke-width=".6" opacity=".75"><path d="M46 57.2 L 50 55.8 L 54 57.2 L 53 60.2 L 47 60.2 Z"/><path d="M41.6 58.8 L 45.6 58 L 46.4 61 L 42.4 62.4 Z"/><path d="M58.4 58.8 L 54.4 58 L 53.6 61 L 57.6 62.4 Z"/></g>` +
    `<path d="M57 79.6 C 61.4 77.6 63.6 73 63.6 67.6 C 62.4 72.6 58.4 76.6 51 77.6 Z" fill="${dark(c.body, 0.3)}" opacity=".3"/>` +
    `<ellipse cx="44.4" cy="58.6" rx="4.8" ry="2.2" fill="#fff" opacity=".4" transform="rotate(-20 44.4 58.6)"/>` +
    // beak, nostrils, jaw
    `<ellipse cx="48.6" cy="70.6" rx=".55" ry=".75" fill="${p.ink}"/><ellipse cx="51.4" cy="70.6" rx=".55" ry=".75" fill="${p.ink}"/>` +
    `<path d="M46 73.8 Q 48.2 75.8 50 74.9 Q 51.8 75.8 54 73.8" fill="none" stroke="${p.ink}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M44.6 77.2 Q 50 79.4 55.4 77.2" fill="none" stroke="${dark(c.body, 0.4)}" stroke-width=".7" opacity=".5"/>` +
    blush(p, 41, 71.4, 0.82) +
    blush(p, 59, 71.4, 0.82);
  const legL = tortoiseLeg(
    p,
    "M27.4 64 C 27 72.4 26.2 79.4 25.2 85.2 C 24.6 88.6 26 90.9 29.2 91.2 L 37.2 91.2 C 40.4 91 41.8 89.2 41.2 86 C 40.4 80.4 39.8 72.6 39.6 64 Z",
    [[30.4, 79.6], [34, 79.2], [37.4, 79.8], [29.2, 83.4], [32.8, 83.2], [36.4, 83.4], [31, 86.8], [34.6, 86.8]],
    [28.8, 32.4, 36, 39.2],
    89.6,
    true,
    0,
    "M29.6 70 C 29.2 76.6 28.6 81.6 27.6 86",
  );
  const backL = tortoiseLeg(
    p,
    "M15 63 C 14.6 71.4 14 78.6 13.4 83.6 C 13 86.8 14.8 88.6 18 88.6 L 23.4 88.6 C 25.8 88.4 26.8 86.8 26.4 84 C 25.8 79 25.2 71.6 25 63 Z",
    [[17.4, 80.4], [21, 80.6], [19, 84]],
    [15.6, 19, 22.4],
    87,
    false,
  );
  return [
    ["legBL", backL],
    ["legBR", mirror(backL)],
    ["footL", legL],
    ["footR", mirror(legL)],
    ["body", body],
    ["head", head],
    ["eyes", eye(p, 44.4, 65.8, 3.1, 3.9, 1) + eye(p, 55.6, 65.8, 3.1, 3.9, 1)],
  ];
}

/* ============================================================== SPROUTLING */

function leaf(p: P, dir: 1 | -1, x: number, y0: number) {
  // a full leaf with a turned-up tip, its midrib and veins
  const base = [x, y0],
    tip = [x + dir * 18, y0 - 12],
    mid = [x + dir * 9, y0 - 8.4];
  const d =
    `M${x} ${y0} C ${x + dir * 3} ${y0 - 10} ${x + dir * 12} ${y0 - 16.5} ${tip[0]} ${tip[1]} ` +
    `C ${tip[0] - dir * 1.2} ${y0 - 4.5} ${x + dir * 7} ${y0 + 2.4} ${x} ${y0} Z`;
  const veins: string[] = [];
  for (const t of [0.28, 0.48, 0.68]) {
    const [vx, vy] = qp(base, mid, tip, t);
    veins.push(`M${f(vx)} ${f(vy)} q ${f(dir * 1.2)} -3.4 ${f(dir * 3.4)} -4.4`);
    veins.push(`M${f(vx)} ${f(vy)} q ${f(dir * 2.6)} 1.2 ${f(dir * 4.6)} 1.4`);
  }
  const under =
    // the leaf's lower half, turned from the light
    `<path d="M${x} ${y0} Q ${mid[0]} ${mid[1]} ${tip[0]} ${tip[1]} C ${tip[0] - dir * 1.2} ${y0 - 4.5} ${x + dir * 7} ${y0 + 2.4} ${x} ${y0} Z" fill="${dark(p.c.accent, 0.3)}" opacity=".28"/>`;
  return (
    `<path d="${d}" fill="${u(p, "leaf")}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    under +
    `<path d="M${x + dir * 1} ${y0 - 0.6} Q ${mid[0]} ${mid[1]} ${tip[0] - dir * 1.4} ${tip[1] + 0.5}" fill="none" stroke="${light(p.c.accent, 0.55)}" stroke-width="1.1" stroke-linecap="round"/>` +
    `<path d="${veins.join(" ")}" fill="none" stroke="${light(p.c.accent, 0.4)}" stroke-width=".6" stroke-linecap="round" opacity=".85"/>` +
    `<path d="M${x + dir * 3} ${y0 - 6.5} C ${x + dir * 6} ${y0 - 12} ${x + dir * 11} ${y0 - 14.6} ${x + dir * 15} ${y0 - 13.4}" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".45"/>`
  );
}
function sprout(p: P, x: number) {
  const { c, line } = p;
  return (
    `<g class="pet-sprout">` +
    `<path d="M${x} 37 C ${x - 0.6} 34 ${x + 0.8} 31.4 ${x} 29" fill="none" stroke="${line}" stroke-width="3.4" stroke-linecap="round"/>` +
    `<path d="M${x} 37 C ${x - 0.6} 34 ${x + 0.8} 31.4 ${x} 29" fill="none" stroke="${dark(c.accent, 0.1)}" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M${x - 0.3} 35.6 C ${x - 0.7} 33.6 ${x + 0.2} 31.6 ${x - 0.2} 30" fill="none" stroke="${light(c.accent, 0.5)}" stroke-width=".6" stroke-linecap="round"/>` +
    leaf(p, -1, x, 30) +
    leaf(p, 1, x, 30) +
    // a bud between the leaves, a dewdrop on one
    `<path d="M${x} 30 C ${x - 2.4} 27 ${x - 1.4} 23.4 ${x} 22.4 C ${x + 1.4} 23.4 ${x + 2.4} 27 ${x} 30 Z" fill="${light(c.accent, 0.2)}" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M${x - 0.4} 28.4 Q ${x - 0.9} 25.6 ${x} 23.8" fill="none" stroke="#fff" stroke-width=".6" opacity=".6"/>` +
    `<circle cx="${x + 11}" cy="22.4" r="1.5" fill="#eaf8ff" fill-opacity=".75" stroke="${dark(c.accent, 0.3)}" stroke-width=".4"/>` +
    `<circle cx="${x + 10.5}" cy="21.9" r=".5" fill="#fff"/>` +
    `</g>`
  );
}
function sproutling(p: P, view: View): Layers {
  const { c, line } = p;
  const b2 = c.body2 ?? c.body;
  const arm = (x: number, y: number, r: number, fill: string) =>
    `<g transform="translate(${x} ${y}) rotate(${r})">` +
    `<path d="M0 -7.2 C 4.6 -5.6 5.4 2.4 0 7.4 C -5.4 2.4 -4.6 -5.6 0 -7.2 Z" fill="${fill}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M0 -6 Q -.8 1 0 6" fill="none" stroke="${dark(b2, 0.25)}" stroke-width=".6" opacity=".6"/>` +
    `<path d="M-2.4 -3 C -3.4 0 -2.8 3 -1 5" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".5"/>` +
    `</g>`;
  const foot = (x: number, y: number, rx: number, fill: string) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="3.7" fill="${fill}" stroke="${line}" stroke-width="1.5"/>` +
    `<ellipse cx="${x}" cy="${f(y - 1.2)}" rx="${f(rx * 0.55)}" ry="1.1" fill="#fff" opacity=".28"/>` +
    `<path d="M${f(x - rx * 0.36)} ${f(y + 0.6)} v 2 M${x} ${f(y + 1)} v 2.2 M${f(x + rx * 0.36)} ${f(y + 0.6)} v 2" stroke="${line}" stroke-width=".7" stroke-linecap="round" opacity=".45"/>`;
  const speckle = (pts: number[][]) =>
    `<g fill="${dark(c.body, 0.3)}" opacity=".22">` + pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("") + `</g>`;
  const clip = p.id("seedclip");
  if (view === "side") {
    const out = "M52 35 C 70 35 74.5 51 73 63.5 C 71.5 77.5 61.5 85 50.5 85 C 39 85 29.5 78.5 27.5 65 C 26 53 33 35 52 35 Z";
    const body =
      `<clipPath id="${clip}"><path d="${out}"/></clipPath>` +
      `<path d="${out}" fill="${u(p, "seed")}"/>` +
      `<g clip-path="url(#${clip})">` +
      `<path d="M52 37 C 63 44 66 62 58 84" fill="none" stroke="${dark(c.body, 0.25)}" stroke-width="1.1" opacity=".22"/>` +
      `<path d="M58 36 C 68 46 70 64 64 82" fill="none" stroke="${dark(c.body, 0.25)}" stroke-width=".8" opacity=".16"/>` +
      speckle([[60, 42, 0.6], [66, 49, 0.5], [63, 55, 0.7], [69, 60, 0.5], [57, 46, 0.4], [65, 70, 0.6], [60, 77, 0.5], [55, 40, 0.5]]) +
      `<ellipse cx="40.5" cy="70" rx="11" ry="11.4" fill="${u(p, "bellyR")}"/>` +
      `<path d="${out}" fill="url(#${p.id("seedshade")})"/>` +
      `<path d="M70.4 52 C 72.6 60 71.6 70 66 78" fill="none" stroke="${light(c.body, 0.6)}" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>` +
      `</g>` +
      `<ellipse cx="42" cy="44" rx="8" ry="4.6" fill="#fff" opacity=".42" transform="rotate(-25 42 44)"/>` +
      `<ellipse cx="39" cy="42.4" rx="2.6" ry="1.3" fill="#fff" opacity=".8" transform="rotate(-25 39 42.4)"/>` +
      `<path d="${out}" fill="none" stroke="${line}" stroke-width="2"/>` +
      blush(p, 33.6, 61.6, 0.95) +
      `<path d="M29.6 64.2 Q 31.6 67.4 34.8 65 Q 32.4 65.8 29.6 64.2 Z" fill="${p.ink}" stroke="${p.ink}" stroke-width="1.1" stroke-linejoin="round"/>`;
    return [
      ["armR", arm(65, 67, -18, dark(b2, 0.2))],
      ["footR", foot(56.5, 84.4, 5.6, dark(c.body, 0.3))],
      ["body", body],
      ["footL", foot(43, 85.4, 6.4, u(p, "foot"))],
      ["armL", arm(51, 68.5, 12, u(p, "seed"))],
      ["eyes", eye(p, 36.6, 55.4, 3.3, 4.7, -1)],
      ["top", sprout(p, 51.5)],
    ];
  }
  const out = "M50 35 C 70 35 76 52 74.5 64 C 73 78 62.5 85 50 85 C 37.5 85 27 78 25.5 64 C 24 52 30 35 50 35 Z";
  const body =
    `<clipPath id="${clip}"><path d="${out}"/></clipPath>` +
    `<path d="${out}" fill="${u(p, "seed")}"/>` +
    `<g clip-path="url(#${clip})">` +
    // the seed's faint grain, freckles round the edge
    `<path d="M50 37 C 37 46 33 62 38 84 M50 37 C 63 46 67 62 62 84" fill="none" stroke="${dark(c.body, 0.25)}" stroke-width="1" opacity=".16"/>` +
    speckle([[35, 50, 0.6], [31, 58, 0.5], [66, 47, 0.6], [70, 56, 0.5], [62, 41, 0.45], [38, 42, 0.4], [29, 66, 0.5], [71, 68, 0.55], [67, 76, 0.5], [33, 75, 0.45]]) +
    `<ellipse cx="50" cy="69.5" rx="16" ry="12.6" fill="${u(p, "bellyR")}"/>` +
    `<path d="${out}" fill="url(#${p.id("seedshade")})"/>` +
    `<path d="M71.6 52 C 74 60 73.2 70 67 79" fill="none" stroke="${light(c.body, 0.6)}" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>` +
    `</g>` +
    `<ellipse cx="41" cy="44" rx="8.4" ry="4.8" fill="#fff" opacity=".42" transform="rotate(-25 41 44)"/>` +
    `<ellipse cx="38.2" cy="42.6" rx="2.8" ry="1.4" fill="#fff" opacity=".8" transform="rotate(-25 38.2 42.6)"/>` +
    // where the sprout comes out: a little knot
    `<ellipse cx="50" cy="36.6" rx="3" ry="1.3" fill="${dark(c.body, 0.35)}" opacity=".5"/>` +
    `<path d="${out}" fill="none" stroke="${line}" stroke-width="2"/>` +
    blush(p, 39.4, 62.4) +
    blush(p, 60.6, 62.4) +
    `<path d="M46.4 64.2 Q 50 68.8 53.6 64.2 Q 50 65.6 46.4 64.2 Z" fill="${p.ink}" stroke="${p.ink}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M48.4 66.2 Q 50 67.4 51.6 66.2" fill="none" stroke="${c.cheek}" stroke-width="1" stroke-linecap="round"/>`;
  return [
    ["footL", foot(42, 85, 5.6, u(p, "foot"))],
    ["footR", foot(58, 85, 5.6, u(p, "foot"))],
    ["armL", arm(25.5, 66, 25, u(p, "seed"))],
    ["armR", arm(74.5, 66, -25, u(p, "seed"))],
    ["body", body],
    ["eyes", eye(p, 41.5, 56, 3.9, 4.7, 1) + eye(p, 58.5, 56, 3.9, 4.7, 1)],
    ["top", sprout(p, 50)],
  ];
}

/* ================================================================ QUILLPUP */

/**
 * A mass of quills: one spiky shape (the outline reads at battle size),
 * cream tips on every spike and dark quill strokes inside, as a real
 * hedgehog's banded quills.
 */
function quillMass(p: P, cx: number, cy: number, a0: number, a1: number, n: number, r0: number, r1: number, tone: number, close = true) {
  const pt = (a: number, r: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const pts: number[][] = [];
  const tips: { a: number; r: number }[] = [];
  for (let i = 0; i <= 2 * n; i++) {
    const a = a0 + ((a1 - a0) * i) / (2 * n);
    const edge = Math.min(i, 2 * n - i) / n; // 0 at the ends, 1 in the middle
    const k = 0.78 + 0.22 * Math.sqrt(edge);
    const wob = 1 + Math.sin(i * 1.7) * 0.04;
    if (i % 2) {
      tips.push({ a, r: r1 * k * wob });
      pts.push(pt(a, r1 * k * wob));
    } else pts.push(pt(a, r0 * k));
  }
  const d = (close ? `M${cx} ${cy} L ` : "M") + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L ") + (close ? " Z" : "");
  const base = dark(p.c.accent, tone);
  const tip = light(mix(p.c.belly, p.c.accent, 0.2), 0.3);
  const caps = tips
    .map(({ a, r }) => {
      const spread = ((a1 - a0) / (2 * n)) * 0.42;
      const back = r - (r1 - r0) * 0.55;
      const [x1, y1] = pt(a, r), [x2, y2] = pt(a - spread, back), [x3, y3] = pt(a + spread, back);
      return `<polygon points="${f(x1)},${f(y1)} ${f(x2)},${f(y2)} ${f(x3)},${f(y3)}"/>`;
    })
    .join("");
  const strokes: string[] = [];
  for (let i = 0; i < n * 3; i++) {
    const a = a0 + ((a1 - a0) * (i + 0.5)) / (n * 3);
    const rr = r0 * (0.55 + ((i * 7) % 5) * 0.08);
    const [x1, y1] = pt(a, rr - 5), [x2, y2] = pt(a, rr + 1.5);
    strokes.push(`M${f(x1)} ${f(y1)} L ${f(x2)} ${f(y2)}`);
  }
  return (
    `<path d="${d}" fill="${base}" stroke="${p.line}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="${strokes.join(" ")}" stroke="${dark(p.c.accent, tone + 0.3)}" stroke-width=".8" stroke-linecap="round" opacity=".7"/>` +
    `<path d="${strokes.join(" ")}" stroke="${light(p.c.accent, 0.35)}" stroke-width=".45" stroke-linecap="round" opacity=".45" transform="translate(.6 .3)"/>` +
    `<g fill="${tip}">${caps}</g>`
  );
}
/**
 * The quills over the crown of the head, down to a jagged hairline (a
 * peak in its middle), cut to the head's own outline.
 */
function quillCap(p: P, headD: string, clip: string, from: number[], to: number[], bow: number[], n: number, depth: number, beyond: string, rayFrom: number[]) {
  const pts: number[][] = [];
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const len = Math.hypot(dx, dy);
  const [nx, ny] = [dy / len, -dx / len]; // the tips point this way (toward the face)
  for (let i = 0; i <= 2 * n; i++) {
    const t = i / (2 * n);
    const [x, y] = qp(from, bow, to, t);
    const peak = Math.abs(t - 0.5) < 0.04 ? 1.5 : 1;
    const dd = i % 2 ? -depth * peak : 0;
    pts.push([x + nx * dd, y + ny * dd]);
  }
  const d = "M" + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L ") + " " + beyond + " Z";
  const base = dark(p.c.accent, 0.04);
  const rays: string[] = [];
  for (let i = 0; i < 2 * n; i++) {
    const [x, y] = pts[i + (i % 2 ? 0 : 1)];
    const ax = x - rayFrom[0], ay = y - rayFrom[1], al = Math.hypot(ax, ay);
    rays.push(`M${f(x - (ax / al) * 0.5)} ${f(y - (ay / al) * 0.5)} l ${f((ax / al) * -6.5)} ${f((ay / al) * -6.5)}`);
  }
  return (
    `<clipPath id="${clip}"><path d="${headD}"/></clipPath>` +
    `<g clip-path="url(#${clip})">` +
    `<path d="${d}" fill="${base}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="${rays.join(" ")}" stroke="${dark(p.c.accent, 0.38)}" stroke-width=".8" stroke-linecap="round" opacity=".65"/>` +
    `<path d="${rays.join(" ")}" stroke="${light(mix(p.c.belly, p.c.accent, 0.2), 0.3)}" stroke-width=".5" stroke-linecap="round" opacity=".55" transform="translate(.7 -.4)"/>` +
    `</g>` +
    `<path d="${headD}" fill="none" stroke="${p.line}" stroke-width="2" stroke-linejoin="round"/>`
  );
}
function quillpup(p: P, view: View): Layers {
  const { c, line } = p;
  const mask = mix(c.body, c.belly, 0.5);
  const fur = (pts: number[][], col = dark(c.body, 0.35), op = 0.4) =>
    `<g fill="none" stroke="${col}" stroke-width=".6" stroke-linecap="round" opacity="${op}">` +
    pts.map(([x, y, a]) => `<path d="M${x} ${y} l ${f(Math.sin(a) * 2.2)} ${f(Math.cos(a) * 2.2)}"/>`).join("") +
    `</g>`;
  const paw = (x: number, y: number, r: number, fill: string) =>
    `<g transform="translate(${x} ${y}) rotate(${r})">` +
    `<path d="M0 -5 C 3.6 -5 4.3 -1 3.7 2.4 C 3.1 5.6 -3.1 5.6 -3.7 2.4 C -4.3 -1 -3.6 -5 0 -5 Z" fill="${fill}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M-2.6 2.6 C -1.4 3.6 1.4 3.6 2.6 2.6 C 2 4.8 -2 4.8 -2.6 2.6 Z" fill="${light(c.belly, 0.2)}" opacity=".9"/>` +
    `<path d="M-1.2 3.4 v 1.2 M1.2 3.4 v 1.2" stroke="${line}" stroke-width=".6" stroke-linecap="round" opacity=".6"/>` +
    `<path d="M-2.2 -3.6 C -2.8 -1 -2.6 1 -2 2.4" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".35"/>` +
    `</g>`;
  const foot = (x: number, y: number, rx: number, fill: string) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="3.9" fill="${fill}" stroke="${line}" stroke-width="1.5"/>` +
    `<ellipse cx="${x}" cy="${f(y - 1.3)}" rx="${f(rx * 0.55)}" ry="1.1" fill="#fff" opacity=".22"/>` +
    claws(p, [x - rx * 0.5, x, x + rx * 0.5], y + 1.6, 0.75);
  const nose = (x: number, y: number, s = 1) =>
    `<path d="M${f(x - 3.4 * s)} ${y} C ${f(x - 3.4 * s)} ${f(y - 2 * s)} ${f(x + 3.4 * s)} ${f(y - 2 * s)} ${f(x + 3.4 * s)} ${y} C ${f(x + 3.4 * s)} ${f(y + 2.1 * s)} ${f(x + 1.4 * s)} ${f(y + 3.3 * s)} ${x} ${f(y + 3.3 * s)} C ${f(x - 1.4 * s)} ${f(y + 3.3 * s)} ${f(x - 3.4 * s)} ${f(y + 2.1 * s)} ${f(x - 3.4 * s)} ${y} Z" fill="url(#${p.id("nose")})" stroke="#1a1210" stroke-width=".6"/>` +
    `<ellipse cx="${f(x - 1.2 * s)}" cy="${f(y - 0.5 * s)}" rx="${f(1.3 * s)}" ry="${f(0.7 * s)}" fill="#fff" opacity=".75"/>` +
    `<circle cx="${f(x - 1.3 * s)}" cy="${f(y + 1.3 * s)}" r="${f(0.45 * s)}" fill="#000" opacity=".7"/><circle cx="${f(x + 1.3 * s)}" cy="${f(y + 1.3 * s)}" r="${f(0.45 * s)}" fill="#000" opacity=".7"/>`;
  const ear = (x: number, y: number, r: number, fill: string, inner = true) =>
    `<g transform="translate(${x} ${y}) rotate(${r})">` +
    `<path d="M0 -6.8 C 4.6 -6.8 6.2 -2 5.6 2.4 C 5.2 5 -5.2 5 -5.6 2.4 C -6.2 -2 -4.6 -6.8 0 -6.8 Z" fill="${fill}" stroke="${line}" stroke-width="1.6"/>` +
    (inner
      ? `<path d="M0 -4.4 C 3 -4.4 3.8 -1.2 3.4 1.8 C 2.4 3 -2.4 3 -3.4 1.8 C -3.8 -1.2 -3 -4.4 0 -4.4 Z" fill="${mix(c.cheek, c.body, 0.35)}"/>` +
        `<path d="M-1.6 2.4 l .6 -2.4 M0 2.6 l 0 -2.6 M1.6 2.4 l -.6 -2.4" stroke="${light(c.belly, 0.3)}" stroke-width=".55" stroke-linecap="round" opacity=".8"/>`
      : "") +
    `</g>`;
  const whiskers = (x: number, y: number, dir: 1 | -1) =>
    `<g fill="none" stroke="${dark(c.body, 0.55)}" stroke-width=".45" stroke-linecap="round" opacity=".55">` +
    `<path d="M${x} ${y} q ${dir * 4} -1.6 ${dir * 8} -1.2"/><path d="M${x} ${y + 1.4} q ${dir * 4} 0 ${dir * 8.4} .8"/><path d="M${x} ${y + 2.8} q ${dir * 3.6} 1.2 ${dir * 7.4} 2.8"/></g>`;
  if (view === "side") {
    const headD =
      "M52 33 C 63.5 33 70.5 41.5 70.5 51.5 C 70.5 62.5 62.5 70 51.5 70 C 47.4 70 44 69.2 41 67.6 L 39.4 69.2 L 38.8 66.4 C 35.5 65.6 31 64.4 27 62.2 C 24.6 60.8 24.2 57.6 26 56 C 28 54.4 30.6 53 32.4 50.6 C 33.6 40.5 41 33 52 33 Z";
    const head =
      `<path d="${headD}" fill="${u(p, "fur")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
      // the pale face: round the eye and down the snout
      `<path d="M27 57 C 30.6 54.6 33.4 51.6 35.4 47 C 38.6 43.6 44.6 43.6 47.4 47.6 C 49.6 51.6 48.6 58 45.2 62.4 C 43 65.4 39.6 66.6 37 66.2 C 33.4 65.6 29.6 64.2 27 62.2 C 25 60.6 25.2 58.4 27 57 Z" fill="${mask}" opacity=".95"/>` +
      `<ellipse cx="35" cy="61.4" rx="8" ry="3.6" fill="${light(c.belly, 0.25)}" opacity=".9"/>` +
      fur([[60, 62, 0.6], [64, 58, 0.9], [66, 52, 1.4], [56, 66, 0.3], [47, 66.4, -0.2]]) +
      quillCap(p, headD, p.id("capclip"), [37, 39], [70.5, 61], [50, 44], 6, 3, "L 95 70 L 95 20 L 30 20", [80, 30]) +
      `<ellipse cx="50" cy="38.8" rx="6" ry="2.4" fill="#fff" opacity=".22" transform="rotate(-12 50 38.8)"/>` +
      `<path d="M44 68.6 C 52 70.6 62 68 67.4 60.4 C 64 65.6 57 67.6 50.6 67.4 Z" fill="${dark(c.body, 0.35)}" opacity=".3"/>` +
      nose(25.6, 57.6, 0.75) +
      `<path d="M27.4 61.2 Q 30.6 64.2 35 62.2" fill="none" stroke="#2a1d18" stroke-width="1.3" stroke-linecap="round"/>` +
      whiskers(30.4, 59.4, -1) +
      blush(p, 42.4, 59.4, 0.9);
    const body =
      `<path d="M53 64.2 C 63 64.2 69.6 70 69.6 77 C 69.6 84.2 62.6 89.8 53 89.8 C 43.4 89.8 36.4 84.2 36.4 77 C 36.4 70 43 64.2 53 64.2 Z" fill="${u(p, "fur")}" stroke="${line}" stroke-width="2"/>` +
      `<path d="M38.4 74 L 40.6 72.6 L 41.4 75 L 44 73.6 L 44.6 76.2 L 47.4 75.2 C 51 78 52.2 82 51 86.4 C 47.6 88.8 41.4 87.8 38.6 83.6 C 37 81 37 77 38.4 74 Z" fill="${u(p, "bellyR")}"/>` +
      fur([[60, 70, 1.8], [64, 76, 2.2], [62, 83, 2.6], [56, 86.4, 3]]) +
      `<path d="M66.6 72 C 70 78 68 85 61 88.6" fill="none" stroke="${dark(c.body, 0.35)}" stroke-width="1.4" opacity=".3"/>`;
    return [
      ["quills", quillMass(p, 55, 53, (-112 * Math.PI) / 180, (42 * Math.PI) / 180, 12, 24, 33, 0.16) + quillMass(p, 56, 54, (-100 * Math.PI) / 180, (34 * Math.PI) / 180, 10, 19, 27.5, 0.02)],
      ["tail", quillMass(p, 64, 80, (-45 * Math.PI) / 180, (15 * Math.PI) / 180, 3, 6, 12, 0.08)],
      ["armR", paw(59.5, 77.5, -10, dark(c.body, 0.25))],
      ["footR", foot(58.4, 88.2, 5.8, dark(light(c.body, 0.08), 0.25))],
      ["body", body],
      ["footL", foot(44.5, 89, 6.6, u(p, "foot"))],
      ["armL", paw(45, 78.5, 14, u(p, "fur"))],
      ["earR", ear(62.4, 37, 20, dark(c.body, 0.2), false)],
      ["earL", ear(54, 35, 4, u(p, "fur"))],
      ["head", head],
      ["eyes", eye(p, 38.6, 49, 3, 4.2, -1)],
    ];
  }
  const headD =
    "M50 32.5 C 62.5 32.5 72 40.5 72 51.5 C 72 54 71.6 56 71 57.6 L 73.6 59.4 L 70.4 60.6 L 71.4 63.8 L 68 64 L 67.8 67.2 L 64.6 66.6 C 60.8 69.8 55.8 71.5 50 71.5 C 44.2 71.5 39.2 69.8 35.4 66.6 L 32.2 67.2 L 32 64 L 28.6 63.8 L 29.6 60.6 L 26.4 59.4 L 29 57.6 C 28.4 56 28 54 28 51.5 C 28 40.5 37.5 32.5 50 32.5 Z";
  const head =
    `<path d="${headD}" fill="${u(p, "fur")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
    // the pale face mask, the muzzle, the quills starting at the brow
    `<path d="M50 41 C 56.6 41 62.6 44.6 64.4 50.6 C 66.2 57.6 61.4 66.6 50 68 C 38.6 66.6 33.8 57.6 35.6 50.6 C 37.4 44.6 43.4 41 50 41 Z" fill="${mask}" opacity=".95"/>` +
    quillCap(p, headD, p.id("capclip"), [73, 47.5], [27, 47.5], [50, 37.5], 7, 3, "L 20 20 L 80 20", [50, 20]) +
    `<ellipse cx="50" cy="60.6" rx="9.6" ry="6.8" fill="${light(c.belly, 0.25)}"/>` +
    `<path d="M41 62 C 43 66 47 67.6 50 67.6 C 53 67.6 57 66 59 62 C 57 64.6 53.6 65.6 50 65.6 C 46.4 65.6 43 64.6 41 62 Z" fill="${dark(c.belly, 0.25)}" opacity=".35"/>` +
    fur([[31, 55, 1.2], [33, 60.6, 1.6], [69, 55, -1.2], [67, 60.6, -1.6], [38, 66, 2.6], [62, 66, -2.6]]) +
    `<path d="M62 69 C 67 66.4 71.4 61 71.6 54 C 69.6 60.4 65 65 57 67 Z" fill="${dark(c.body, 0.35)}" opacity=".28"/>` +
    nose(50, 56.2) +
    `<path d="M50 59.6 L 50 61.2 M46.6 60.6 Q 48.4 63 50 61.2 Q 51.6 63 53.4 60.6" fill="none" stroke="#2a1d18" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>` +
    whiskers(43.4, 59.6, -1) +
    whiskers(56.6, 59.6, 1) +
    blush(p, 39.2, 56.2, 0.92) +
    blush(p, 60.8, 56.2, 0.92);
  const bodyD = "M50 64 C 60.4 64 67 70 67 77 C 67 84.4 60 90 50 90 C 40 90 33 84.4 33 77 C 33 70 39.6 64 50 64 Z";
  const body =
    `<path d="${bodyD}" fill="${u(p, "fur")}" stroke="${line}" stroke-width="2"/>` +
    `<path d="M41.4 74 L 43.6 72 L 45.6 74 L 48 71.8 L 50 73.8 L 52 71.8 L 54.4 74 L 56.4 72 L 58.6 74 C 60 77 59.6 82 57.6 85.4 C 55.6 88 52.6 88.6 50 88.6 C 47.4 88.6 44.4 88 42.4 85.4 C 40.4 82 40 77 41.4 74 Z" fill="${u(p, "bellyR")}"/>` +
    fur([[36, 74, 1.6], [35.4, 80, 2], [64, 74, -1.6], [64.6, 80, -2]]) +
    `<path d="M63 72 C 67 78 65 85 58 88.6" fill="none" stroke="${dark(c.body, 0.35)}" stroke-width="1.4" opacity=".3"/>`;
  return [
    ["quills", quillMass(p, 50, 54, Math.PI * 0.94, Math.PI * 2.06, 14, 25, 33.5, 0.16) + quillMass(p, 50, 54, Math.PI * 1.0, Math.PI * 2.0, 12, 21, 28.5, 0.02)],
    ["tail", quillMass(p, 61, 80, (-60 * Math.PI) / 180, (0 * Math.PI) / 180, 3, 6, 12, 0.08)],
    ["body", body],
    ["footL", foot(42, 88.6, 6, u(p, "foot"))],
    ["footR", foot(58, 88.6, 6, u(p, "foot"))],
    ["armL", paw(39.5, 78.5, 18, u(p, "fur"))],
    ["armR", paw(60.5, 78.5, -18, u(p, "fur"))],
    ["earL", ear(31.4, 39.4, -28, u(p, "fur"))],
    ["earR", ear(68.6, 39.4, 28, u(p, "fur"))],
    ["head", head],
    ["eyes", eye(p, 41, 49, 3.6, 4.4, 1) + eye(p, 59, 49, 3.6, 4.4, 1)],
  ];
}

/* ------------------------------------------------------------ the svg */
export function demoSvg(species: string, c: Colors, view: View, scope: string, shadow = true) {
  const id = (n: string) => `d-${scope}-${n}`;
  const line = dark(c.body2 ? mix(c.body, c.body2, 0.5) : c.body, 0.62);
  const pale = luma(c.eye) > 0.5;
  const ink = pale ? mix("#141026", c.eye, 0.08) : c.eye;
  const iris = !pale ? mix(c.eye, "#6d8fe6", 0.55) : luma(c.eye) > 0.9 ? light(c.accent, 0.12) : c.eye;
  const p: P = { c, line, ink, iris, id };
  const b2 = c.body2 ?? dark(c.body, 0.16);
  const a = c.accent;
  const defs =
    `<defs>` +
    `<radialGradient id="${id("seed")}" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="${light(c.body, 0.5)}"/><stop offset=".35" stop-color="${light(c.body, 0.14)}"/><stop offset=".7" stop-color="${c.body}"/><stop offset="1" stop-color="${b2}"/></radialGradient>` +
    `<radialGradient id="${id("seedshade")}" cx=".3" cy=".25" r="1"><stop offset=".55" stop-color="${dark(b2, 0.3)}" stop-opacity="0"/><stop offset="1" stop-color="${dark(b2, 0.3)}" stop-opacity=".45"/></radialGradient>` +
    `<radialGradient id="${id("bellyR")}" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="${light(c.belly, 0.4)}"/><stop offset=".7" stop-color="${c.belly}"/><stop offset="1" stop-color="${c.belly}" stop-opacity=".0"/></radialGradient>` +
    `<linearGradient id="${id("foot")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark(c.body, 0.05)}"/><stop offset="1" stop-color="${dark(c.body, 0.22)}"/></linearGradient>` +
    `<linearGradient id="${id("leaf")}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${light(a, 0.35)}"/><stop offset=".55" stop-color="${a}"/><stop offset="1" stop-color="${dark(a, 0.18)}"/></linearGradient>` +
    `<linearGradient id="${id("fur")}" x1=".2" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${light(c.body, 0.26)}"/><stop offset=".55" stop-color="${c.body}"/><stop offset="1" stop-color="${b2}"/></linearGradient>` +
    `<radialGradient id="${id("nose")}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#5a4038"/><stop offset="1" stop-color="#1e1412"/></radialGradient>` +
    `<radialGradient id="${id("shell")}" cx=".38" cy=".22" r=".9"><stop offset="0" stop-color="${light(a, 0.42)}"/><stop offset=".45" stop-color="${light(a, 0.08)}"/><stop offset=".8" stop-color="${a}"/><stop offset="1" stop-color="${dark(a, 0.22)}"/></radialGradient>` +
    `<radialGradient id="${id("domeglow")}"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${id("domeshade")}" x1=".2" y1="0" x2=".8" y2="1"><stop offset=".5" stop-color="${dark(a, 0.4)}" stop-opacity="0"/><stop offset="1" stop-color="${dark(a, 0.4)}" stop-opacity=".4"/></linearGradient>` +
    `<linearGradient id="${id("rimshade")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${dark(a, 0.4)}" stop-opacity=".35"/></linearGradient>` +
    `<radialGradient id="${id("ao")}"><stop offset=".55" stop-color="${dark(a, 0.6)}" stop-opacity=".4"/><stop offset="1" stop-color="${dark(a, 0.6)}" stop-opacity="0"/></radialGradient>` +
    // a leg: deep in shade where it goes under the shell, lit lower down
    `<linearGradient id="${id("leg")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark(c.body, 0.42)}"/><stop offset=".28" stop-color="${dark(c.body, 0.12)}"/><stop offset=".6" stop-color="${c.body}"/><stop offset="1" stop-color="${light(c.body, 0.1)}"/></linearGradient>` +
    `<linearGradient id="${id("legfar")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark(c.body, 0.55)}"/><stop offset=".35" stop-color="${dark(c.body, 0.32)}"/><stop offset="1" stop-color="${dark(c.body, 0.2)}"/></linearGradient>` +
    `<radialGradient id="${id("head")}" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="${light(c.body, 0.3)}"/><stop offset=".6" stop-color="${c.body}"/><stop offset="1" stop-color="${b2}"/></radialGradient>` +
    `<linearGradient id="${id("belly")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark(c.belly, 0.25)}"/><stop offset=".45" stop-color="${c.belly}"/><stop offset="1" stop-color="${dark(c.belly, 0.08)}"/></linearGradient>` +
    `<linearGradient id="${id("eye")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ink}"/><stop offset=".45" stop-color="${ink}"/><stop offset="1" stop-color="${iris}"/></linearGradient>` +
    `</defs>`;
  const layers = species === "shellkin" ? shellkin(p, view) : species === "sproutling" ? sproutling(p, view) : quillpup(p, view);
  const sh = shadow
    ? `<ellipse cx="${species === "shellkin" ? (view === "side" ? 56 : 50) : 50}" cy="92" rx="${species === "shellkin" ? 38 : 24}" ry="4.6" fill="#0a0c1c" opacity=".28"/>`
    : "";
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${defs}${sh}${layers.map(([, s]) => s).join("")}</svg>`;
}
