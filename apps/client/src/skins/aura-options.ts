// DRAFT ONLY (scratch worktree, never committed): Auralynx options for the
// owner in place of the mandorla. AURA_OPTION picks: "now" | "A" | "B" | "C".
import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import type { Kit } from "./modern-designs";
import type { CreaturePart } from "../creature-design";

export const AURA_OPTION: string = "now";
export const hasLotus = () => AURA_OPTION === "A" || AURA_OPTION === "C";
export const hasCrown = () => AURA_OPTION === "B" || AURA_OPTION === "C";
export const hasMandorla = () => AURA_OPTION === "now";

const INK = "#29324a";
const CRYSTAL = "#dff8ff",
  CRYSTAL_DEEP = "#8fdcf5";

/** One petal from (x, y) along angle `a` (radians), `len` long, `w` wide. */
function petal(
  x: number,
  y: number,
  a: number,
  len: number,
  w: number,
  glow: boolean,
  part: "body" | "vein" = "body",
) {
  const tx = x + Math.cos(a) * len,
    ty = y + Math.sin(a) * len;
  const nx = -Math.sin(a) * w,
    ny = Math.cos(a) * w;
  const mx = x + Math.cos(a) * len * 0.45,
    my = y + Math.sin(a) * len * 0.45;
  const d = `M${r1(x)} ${r1(y)}Q${r1(mx + nx)} ${r1(my + ny)} ${r1(tx)} ${r1(ty)}Q${r1(mx - nx)} ${r1(my - ny)} ${r1(x)} ${r1(y)}Z`;
  const vein = `M${r1(x + Math.cos(a) * len * 0.15)} ${r1(y + Math.sin(a) * len * 0.15)}L${r1(x + Math.cos(a) * len * 0.8)} ${r1(y + Math.sin(a) * len * 0.8)}`;
  if (part === "vein")
    return `<path d="${vein}" stroke="${glow ? "#ffffff" : CRYSTAL_DEEP}" stroke-width="${glow ? 0.9 : 1.2}" stroke-linecap="round"/>`;
  return (
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="${CRYSTAL}" stroke="${GLAZE.gilt}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="${vein}" stroke="${CRYSTAL_DEEP}" stroke-width="1.2" stroke-linecap="round"/>`
  );
}

/**
 * A. A gold crystal lotus seat: petals round the feet, the far ones under
 * the figure, the near ones over the feet; wider and longer at III.
 */
export function lotus(
  k: Kit,
  light: string,
  stage: number,
  ground: { cx: number; cy: number },
): [CreaturePart, string][] {
  const open = stage >= 3 ? 1.25 : 1;
  const cx = ground.cx + (k.side ? -k.side * 4 : 0),
    cy = ground.cy - 3;
  const sx = k.side ? 0.8 : 1;
  const far: string[] = [],
    near: string[] = [];
  // Far row: seven rising round and behind the body, wider than it.
  [-3, -2, -1, 0, 1, 2, 3].forEach((i) =>
    far.push(
      petal(
        cx + i * 12 * sx,
        cy - 1,
        -Math.PI / 2 + i * 0.36,
        (30 - Math.abs(i) * 2.5) * open,
        9.5,
        stage >= 3,
      ),
    ),
  );
  // Near row: five low over the feet, splayed out and down.
  [-2, -1, 0, 1, 2].forEach((i) =>
    near.push(
      petal(
        cx + i * 15 * sx,
        cy,
        Math.PI / 2 - i * 0.5,
        15 * open,
        9,
        stage >= 3,
      ),
    ),
  );
  const base = `<ellipse cx="${r1(cx)}" cy="${r1(cy + 1)}" rx="${r1(42 * sx * open)}" ry="5" fill="${GLAZE.gilt}" stroke="${INK}" stroke-width="1.4"/>`;
  // At III only the veins glow; the petals stay crystal.
  const veins = (list: string[]) =>
    stage >= 3
      ? `<g class="lume" data-lume="pulse" data-i="2" data-color="${light}">${list
          .map((p) =>
            p
              .replace(/^.*(<path d="M[^"]*" stroke="#8fdcf5"[^>]*\/>)$/, "$1")
              .replace(
                'stroke="#8fdcf5" stroke-width="1.2"',
                'stroke="#ffffff" stroke-width=".9"',
              ),
          )
          .join("")}</g>`
      : "";
  // From behind, the near row is the one the body hides.
  if (k.back) return [["scarf", far.join("") + veins(far) + base]];
  return [
    ["backpiece", far.join("") + veins(far)],
    ["scarf", base + near.join("") + veins(near)],
  ];
}

/** B. Gold-set ear-tip crystals with a soft glow (on the ears layer). */
export function setEarCrystals(ears: string, stage: number, light: string) {
  return ears.replace(
    /<path d="([^"]+)" fill="(url\(#[^)]*jewel\))"\/>/g,
    (_m, d: string) => {
      // 1.5x about its first point (absolute in every view), so the
      // crystal reads inside its gold.
      const [x, y] = d
        .match(/-?\d*\.?\d+/g)!
        .slice(0, 2)
        .map(Number);
      const about = (f: number) =>
        `transform="translate(${x} ${y}) scale(${f}) translate(${-x} ${-y})"`;
      const set =
        `<g ${about(1.5)}>` +
        `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>` +
        `<path d="${d}" fill="${CRYSTAL}" stroke="${GLAZE.gilt}" stroke-width=".75" stroke-linejoin="round"/>` +
        `</g><g ${about(0.9)}><path d="${d}" fill="${CRYSTAL_DEEP}" opacity=".7" stroke="none"/></g>`;
      return stage >= 3
        ? `<g class="lume" data-lume="pulse" data-i="5" data-color="${light}">${set}</g>`
        : set;
    },
  );
}

/** B. The diadem's gem grown into a small crystal star crown on the brow. */
export function starCrown(flame: string, stage: number, light: string) {
  // The diadem's gold triangle and its gem (goldmend-heads, auralynx).
  const tri =
    /<path d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)Z" fill="#f0d68a"[^>]*\/>/.exec(
      flame,
    );
  if (!tri) return flame;
  const [x0, y0, x1, , x2] = tri.slice(1, 6).map(Number);
  const cx = x1,
    base = y0,
    half = (x2 - x0) / 2;
  // A five-point star rising from the band, two small crystals beside it.
  const star = (x: number, y: number, R: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? R * 0.45 : R;
      pts.push(`${r1(x + Math.cos(a) * r)} ${r1(y + Math.sin(a) * r)}`);
    }
    const d = `M${pts.join("L")}Z`;
    return (
      `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="${CRYSTAL}" stroke="${GLAZE.gilt}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(R * 0.22)}" fill="${CRYSTAL_DEEP}"/>`
    );
  };
  const R = half * 1.6;
  const crown =
    star(cx, base - R * 0.95, R) +
    star(cx - half * 2.1, base - R * 0.35, R * 0.45) +
    star(cx + half * 2.1, base - R * 0.35, R * 0.45);
  const lit =
    stage >= 3
      ? `<g class="lume" data-lume="pulse" data-i="3" data-color="${light}">${crown}</g>`
      : crown;
  // Drop the old triangle and the gem group after it; the star takes their place.
  const after = flame
    .slice(tri.index + tri[0].length)
    .replace(/^<g class="lume"[^>]*>.*?<\/g>/, "");
  return flame.slice(0, tri.index) + lit + after;
}
