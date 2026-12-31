/**
 * The pen every fish is drawn with (a file for each rarity and batch here;
 * which fish: PLAZA_FISH). Each has a drawing of its own in a 64 × 40 box
 * (plaza-fish-art.ts), head to the right.
 * `form` gives a part its volume: lit from above, a shaded underside and an
 * outline in its own dark colour. Every part is also kept for the fish's
 * shadow, the Fish book's card before it is caught.
 */
/** Mix a colour toward another (0 = a, 1 = b). */
export function mix(a: string, b: string, k: number) {
  const n = (h: string) => parseInt(h.slice(1, 7), 16),
    x = n(a),
    y = n(b);
  return (
    "#" +
    [16, 8, 0]
      .map((s) =>
        Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
const INK = "#10142a";
/** A colour's light (k > 0) or shaded (k < 0) side. */
export const tone = (c: string, k: number) =>
  k >= 0 ? mix(c, "#fffaf0", k) : mix(c, INK, -k);

const f1 = (n: number) => String(Math.round(n * 10) / 10),
  f2 = (n: number) => String(Math.round(n * 100) / 100);

/** An ellipse, as a path. */
export const oval = (x: number, y: number, rx: number, ry = rx) =>
  `M${f2(x - rx)} ${f2(y)}a${f2(rx)} ${f2(ry)} 0 1 1 ${f2(rx * 2)} 0a${f2(rx)} ${f2(ry)} 0 1 1 ${f2(-rx * 2)} 0Z`;

/** An ellipse with `n` bumps round it. */
export function scallop(
  x: number,
  y: number,
  rx: number,
  ry: number,
  n: number,
  bump: number,
) {
  const at = (a: number, by = 0) =>
    `${f1(x + Math.cos(a) * (rx + by))} ${f1(y + Math.sin(a) * (ry + by))}`;
  let d = `M${at(0)}`;
  for (let i = 0; i < n; i++)
    d += `Q${at(((i + 0.5) / n) * Math.PI * 2, bump * 2)} ${at(((i + 1) / n) * Math.PI * 2)}`;
  return d + "Z";
}

/** A tube along points of [x, y, width], tapering between them: tails,
 * tentacles, long bodies, horns. */
export function tube(points: readonly (readonly [number, number, number])[]) {
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))],
    line: [number, number, number][] = [];
  for (let i = 0; i < points.length - 1; i++)
    for (let s = 0; s < 6; s++) {
      const t = s / 6;
      line.push(
        [0, 1, 2].map((k) => {
          const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)].map(
            (p) => p[k],
          );
          return (
            0.5 *
            (2 * b +
              (c - a) * t +
              (2 * a - 5 * b + 4 * c - d) * t * t +
              (3 * b - a - 3 * c + d) * t * t * t)
          );
        }) as [number, number, number],
      );
    }
  line.push([...at(points.length)] as [number, number, number]);
  const side = (sign: number) =>
    line.map(([x, y, w], i) => {
      const [ax, ay] = line[Math.max(0, i - 1)],
        [bx, by] = line[Math.min(line.length - 1, i + 1)],
        l = Math.hypot(bx - ax, by - ay) || 1,
        r = (Math.max(0.1, w) / 2) * sign;
      return `${f1(x - ((by - ay) / l) * r)} ${f1(y + ((bx - ax) / l) * r)}`;
    });
  return `M${side(1).join("L")}L${side(-1).reverse().join("L")}Z`;
}

/** A tongue of flame (or a pointed leaf) from its foot to its tip, `w` wide,
 * leaning by `sway`. */
export function flame(
  x: number,
  y: number,
  tx: number,
  ty: number,
  w: number,
  sway = 0.25,
) {
  const dx = tx - x,
    dy = ty - y,
    l = Math.hypot(dx, dy) || 1,
    nx = -dy / l,
    ny = dx / l,
    at = (k: number, off: number) =>
      `${f1(x + dx * k + nx * off)} ${f1(y + dy * k + ny * off)}`;
  return `M${at(0, -w / 2)}C${at(0.35, -w * 0.75)} ${at(0.6, -w * 0.35 + sway * w)} ${tx} ${ty}C${at(0.75, w * 0.1 + sway * w)} ${at(0.4, w * 0.8)} ${at(0, w / 2)}Z`;
}

/** The same outline on the other side of the box's middle: absolute
 * commands with x y pairs only (M L C Q Z). */
export const mirror = (d: string) =>
  d.replace(
    /(-?[\d.]+)[ ,](-?[\d.]+)/g,
    (_, x: string, y: string) => `${f1(64 - Number(x))} ${y}`,
  );

/** A four-pointed star. */
export const star = (x: number, y: number, r: number) =>
  `M${f2(x)} ${f2(y - r)}Q${f2(x + r * 0.18)} ${f2(y - r * 0.18)} ${f2(x + r)} ${f2(y)}Q${f2(x + r * 0.18)} ${f2(y + r * 0.18)} ${f2(x)} ${f2(y + r)}Q${f2(x - r * 0.18)} ${f2(y + r * 0.18)} ${f2(x - r)} ${f2(y)}Q${f2(x - r * 0.18)} ${f2(y - r * 0.18)} ${f2(x)} ${f2(y - r)}Z`;

/** The box as shown: a little air round it, so no fin, foot or outline is
 * cut at the picture's edge. */
const VIEW = "-1.6 -1 67.2 42";

interface FormLook {
  /** How much lighter its top and darker its underside are. */
  top?: number;
  low?: number;
  /** Its own colours from top to bottom, in place of `top` and `low`. */
  stops?: readonly string[];
  /** Markings, cut to the part. */
  inner?: string;
  /** The outline's width and colour. */
  line?: number;
  ink?: string;
  /** False: not part of the fish's shadow (steam, a glow). */
  shadow?: boolean;
  opacity?: number;
}

export class FishPen {
  private defs: string[] = [];
  private parts: { d: string; w?: number }[] = [];
  private n = 0;
  /** `id`: what this drawing's gradients and clips are called on the page. */
  constructor(private readonly id: string) {}

  private def(markup: (id: string) => string) {
    const id = `${this.id}-${this.n++}`;
    this.defs.push(markup(id));
    return id;
  }
  /** A part with volume: lit from above, shaded below, outlined. */
  form(d: string, color: string, look: FormLook = {}) {
    const { top = 0.35, low = 0.28, inner = "", line = 1, opacity = 1 } = look,
      stops = look.stops ?? [tone(color, top), color, tone(color, -low)],
      ink = look.ink ?? tone(color, -0.62),
      fill = this.def(
        (id) =>
          `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${f1(i / (stops.length - 1))}" stop-color="${c}"/>`).join("")}</linearGradient>`,
      ),
      clip = this.def(
        (id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`,
      );
    if (look.shadow !== false) this.parts.push({ d });
    return `<g${opacity < 1 ? ` opacity="${opacity}"` : ""}><path d="${d}" fill="url(#${fill})"/><g clip-path="url(#${clip})" fill="none">${inner}<path d="${d}" stroke="${ink}" stroke-width="3" opacity=".2" transform="translate(-.4 -1.3)"/><path d="${d}" stroke="#fff" stroke-width="1.1" opacity=".5" transform="translate(.3 1.3)"/></g><path d="${d}" fill="none" stroke="${ink}" stroke-width="${line}" stroke-linejoin="round"/></g>`;
  }
  /** A small part: one colour and an outline. */
  flat(
    d: string,
    color: string,
    { ink = tone(color, -0.55), line = 0.7, shadow = true } = {},
  ) {
    if (shadow) this.parts.push({ d });
    return `<path d="${d}" fill="${color}"${line ? ` stroke="${ink}" stroke-width="${line}" stroke-linejoin="round"` : ""}/>`;
  }
  /** A limb of one width: a leg, a stalk, a straw. */
  limb(d: string, color: string, w: number, ink = tone(color, -0.62)) {
    this.parts.push({ d, w });
    const at = (c: string, width: number, more = "") =>
      `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(width)}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
    return (
      at(ink, w + 1.6) +
      at(color, w) +
      at("#fff", w * 0.3, ` opacity=".4" transform="translate(0 ${-w * 0.2})"`)
    );
  }
  /** A line on the drawing. */
  line(d: string, color: string, w = 0.7, opacity = 1) {
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;
  }
  /** A filled mark with no outline. */
  mark(d: string, color: string, opacity = 1) {
    return `<path d="${d}" fill="${color}" stroke="none"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;
  }
  /** A soft light, gone at its edge. */
  glow(x: number, y: number, r: number, color: string, opacity = 0.8) {
    const id = this.def(
      (id) =>
        `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
    );
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" stroke="none"/>`;
  }
  /** An open eye, looking a little to the right. */
  eye(x: number, y: number, r: number, look = 0.15) {
    const c = (dx: number, dy: number, k: number, fill: string, more = "") =>
      `<circle cx="${f1(x + r * dx)}" cy="${f1(y + r * dy)}" r="${(r * k).toFixed(2)}" fill="${fill}"${more}/>`;
    return (
      c(0, 0, 1, "#fff", ` stroke="${INK}" stroke-width=".6"`) +
      c(look, 0.06, 0.68, "#0b1020") +
      c(look + 0.22, -0.26, 0.27, "#fff") +
      c(look - 0.22, 0.32, 0.13, "#fff")
    );
  }
  /** A shut, smiling eye. */
  shut(x: number, y: number, r: number, ink: string) {
    return this.line(
      `M${x - r} ${y}Q${x} ${y + r * 1.3} ${x + r} ${y}`,
      ink,
      1,
    );
  }
  smile(x: number, y: number, w: number, ink: string) {
    return this.line(
      `M${x - w} ${y}Q${x} ${y + w * 1.1} ${x + w} ${y - w * 0.1}`,
      ink,
      0.9,
    );
  }
  blush(x: number, y: number, r = 1.7) {
    return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.62)}" fill="#ff5f7a" opacity=".5"/>`;
  }

  /** The finished picture. */
  picture(body: string) {
    return `<svg viewBox="${VIEW}" aria-hidden="true"><defs>${this.defs.join("")}</defs>${body}</svg>`;
  }
  /** Its shadow: the parts together, one plain shape. */
  shadow() {
    const all = (grow: number) =>
      this.parts
        .map(({ d, w }) =>
          w
            ? `<path d="${d}" fill="none" stroke-width="${f1(w + 0.8 + grow)}" stroke-linecap="round"/>`
            : `<path d="${d}" stroke-width="${f1(0.4 + grow)}"/>`,
        )
        .join("");
    return `<svg viewBox="${VIEW}" aria-hidden="true"><g fill="#3a4468" stroke="#3a4468" stroke-linejoin="round">${all(1.4)}</g><g fill="#28304e" stroke="#28304e" stroke-linejoin="round">${all(0)}</g></svg>`;
  }
}
/** Draws one fish; its two colours are its row's in PLAZA_FISH. */
export type FishDrawing = (p: FishPen, color: string, fin: string) => string;
