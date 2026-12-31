import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { CROWN } from "../../leaf";
import { NEAR_ARM, TURN } from "../../sproutling-place";
import { put, ring, spotOn } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { onBody } from "./wrap";

const POLLEN = "#ffb21f";

/** A band round its body between two heights (degrees up). */
function band(view: BodyView, low: number, high: number, color: string) {
  const at = onBody(view);
  const edge = (lat: number) =>
    Array.from({ length: 13 }, (_, i) => at(-TURN[view] - 96 + i * 16, lat));
  // Seen a little from above: it dips in the middle.
  const line = (lat: number) =>
    edge(lat).map((s) => `${f(50 + (s.x - 50) * 1.2)} ${f(s.y + s.z * 4)}`);
  return fill(
    `M${line(high).join("L")}L${line(low).reverse().join("L")}Z`,
    color,
  );
}
/** A glassy wing from its root at (0, 0), up and out along x. */
function wing(p: BodyPaint, long: number, wide: number) {
  const d = `M0 0C${f(long * 0.18)} ${-wide} ${f(long * 0.72)} ${f(-wide * 1.25)} ${long} ${f(-wide * 0.4)}C${f(long * 1.08)} ${f(wide * 0.3)} ${f(long * 0.62)} ${f(wide * 0.8)} 0 0Z`;
  return (
    fill(d, "#dff3ff", 0.94) +
    fill(
      `M0 0C${f(long * 0.3)} ${f(wide * 0.5)} ${f(long * 0.7)} ${f(wide * 0.6)} ${long} ${f(-wide * 0.4)}Q${f(long * 0.5)} ${f(wide * 0.1)} 0 0Z`,
      "#a9d6f2",
      0.8,
    ) +
    stroke(
      `M${f(long * 0.1)} ${f(-wide * 0.1)}Q${f(long * 0.5)} ${f(-wide * 0.5)} ${f(long * 0.86)} ${f(-wide * 0.42)}M${f(long * 0.4)} ${f(-wide * 0.36)}Q${f(long * 0.5)} ${f(-wide * 0.8)} ${f(long * 0.66)} ${f(-wide * 0.92)}M${f(long * 0.46)} ${f(-wide * 0.36)}Q${f(long * 0.6)} ${f(wide * 0.1)} ${f(long * 0.74)} ${f(wide * 0.12)}`,
      "#6fa9cf",
      1,
      0.9,
    ) +
    stroke(
      `M${f(long * 0.24)} ${f(-wide * 0.62)}Q${f(long * 0.4)} ${f(-wide * 0.92)} ${f(long * 0.6)} ${f(-wide * 0.96)}`,
      "#ffffff",
      1.8,
    ) +
    stroke(d, p.line, 1.7)
  );
}
/** Two wings a side: where they grow, how they lie. */
const WINGS: Record<BodyView, readonly (readonly number[])[]> = {
  // x, y, long, wide, turn, mirrored
  front: [
    [36, 66, 31, 11, 16, -1],
    [64, 66, 31, 11, 16, 1],
    [34, 56, 34, 13, -32, -1],
    [66, 56, 34, 13, -32, 1],
  ],
  front3q: [
    [38, 58, 26, 11, -34, -1],
    [66, 67, 27, 10, 8, 1],
    [66, 57, 35, 14, -36, 1],
  ],
  side: [
    [63, 68, 27, 10, 0, 1],
    [61, 57, 36, 14, -42, 1],
  ],
  back3q: [
    [55, 66, 24, 10, 12, 1],
    [46, 66, 31, 11, 14, -1],
    [56, 57, 27, 12, -34, 1],
    [47, 57, 36, 14, -32, -1],
  ],
  back: [
    [44, 66, 32, 11, 14, -1],
    [56, 66, 32, 11, 14, 1],
    [45, 57, 36, 14, -32, -1],
    [55, 57, 36, 14, -32, 1],
  ],
};
const wings = (p: BodyPaint, view: BodyView) =>
  WINGS[view]
    .map(([x, y, long, wide, turn, dir]) =>
      put(
        `<g transform="rotate(${turn})">${wing(p, long!, wide!)}</g>`,
        x!,
        y!,
        { sx: dir!, sy: 1 },
      ),
    )
    .join("");
/** Fluff round its neck, under its chin. */
function ruff(p: BodyPaint, view: BodyView) {
  const at = spotOn(view, { x: 50, y: 75.6, rx: 25.6, ry: 0, tip: 4 });
  const tufts = ring(at, 13, 8)
    .filter((s) => s.z > -0.12)
    // In profile it dips in front, under the mouth.
    .map((s) =>
      view === "side" ? { ...s, y: s.y + Math.max(0, 50 - s.x) * 0.2 } : s,
    )
    .sort((a, b) => a.x - b.x);
  // One fluff: its outline first, then every tuft over it.
  const tuft = (s: { x: number; y: number; wide: number }, grow: number) => {
    const w = 3.4 + 2.8 * s.wide + grow,
      h = 4.4 + grow;
    return `M${f(s.x - w)} ${f(s.y - h * 0.6)}Q${s.x} ${f(s.y - h * 1.3)} ${f(s.x + w)} ${f(s.y - h * 0.6)}Q${f(s.x + w * 0.9)} ${f(s.y + h * 0.7)} ${s.x} ${f(s.y + h * 1.25)}Q${f(s.x - w * 0.9)} ${f(s.y + h * 0.7)} ${f(s.x - w)} ${f(s.y - h * 0.6)}Z`;
  };
  return (
    tufts.map((s) => fill(tuft(s, 0.9), p.line)).join("") +
    tufts.map((s) => fill(tuft(s, 0), "#fff3cc")).join("") +
    tufts
      .map((s) =>
        stroke(
          `M${f(s.x - 1.2 * s.wide)} ${f(s.y + 0.6)}l${f(1.2 * s.wide)} 2.6l${f(1.2 * s.wide)} -2.6`,
          "#e2bd6c",
          1,
          0.9,
        ),
      )
      .join("")
  );
}
function feelers(p: BodyPaint, view: BodyView) {
  const { x } = CROWN[view];
  const lean = view === "side" ? -5 : view === "front3q" ? -3 : 0;
  const one = (dir: 1 | -1) => {
    const bx = x + dir * 15 + lean,
      by = view === "side" && dir > 0 ? 17 : 15;
    const d = `M${x + dir * 4.6} 41C${x + dir * 4} 30 ${x + dir * 7 + lean} 22 ${bx} ${by}`;
    return (
      stroke(d, p.line, 4.2) +
      stroke(d, lit(p.c.accent, 0.35), 1.6) +
      `<circle cx="${bx}" cy="${by}" r="6.4" fill="${POLLEN}" stroke="${p.line}" stroke-width="1.6"/>` +
      [
        [-2.4, 1.6],
        [2, 2.6],
        [2.8, -1.4],
      ]
        .map(([dx, dy]) => oval(bx + dx!, by + dy!, 1.1, 1, deep(POLLEN), 0.6))
        .join("") +
      oval(bx - 2, by - 2.6, 2.2, 1.5, "#fff", 0.85, -30)
    );
  };
  return `<g class="pet-sprout">${one(-1)}${one(1)}</g>`;
}
/** Its round stinger, where the others' root curls. */
const stinger = (p: BodyPaint, view: BodyView) => {
  const c = lit(p.c.accent, 0.2);
  if (view === "front") return undefined;
  if (view === "back" || view === "back3q") {
    const x = view === "back" ? 50 : 60;
    return form(
      p,
      "sting",
      `M${x - 4.6} 76Q${x} 72.6 ${x + 4.6} 76Q${x + 3} 82 ${x} 85.4Q${x - 3} 82 ${x - 4.6} 76Z`,
      c,
      oval(x - 1.4, 76.6, 1.6, 1.2, "#fff", 0.5),
      { w: 1.5 },
    );
  }
  return form(
    p,
    "sting",
    "M70 72.6Q77 72.4 84.4 80.4Q76 83 69 81Z",
    c,
    oval(74, 75.6, 2.6, 1, "#fff", 0.5, 20),
    { w: 1.5 },
  );
};

/** Honeybee: a round bee, all fluff, bands and wings, dusted with pollen. */
const draw: LookDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const dark = lit(p.c.accent, 0.12);
  return {
    back: wings(p, view),
    // From behind they are nearer than its arm.
    backOver: behind ? (NEAR_ARM[view] ?? "body") : undefined,
    body: {
      marks:
        band(view, 28, 50, dark) +
        band(view, -14, 7, dark) +
        band(view, -58, -36, dark),
      tail: stinger(p, view),
    },
    on: behind ? {} : { body: ruff(p, view) },
    instead: { top: feelers(p, view) },
  };
};
export const honeybee: SkinLook = { draw };
