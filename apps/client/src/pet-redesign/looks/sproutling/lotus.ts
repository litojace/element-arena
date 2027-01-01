import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { HEAD_X, NEAR_ARM } from "../../sproutling-place";
import { put, ring, spotOn, type Ball } from "../around";
import type { LookDraw, SkinLook } from "../look";

/** The open lotus it sits in: two tiers of petals, their feet and tips. */
interface Tier {
  foot: Ball;
  tip: Ball;
  n: number;
  first: number;
  /** Half its width, face on. */
  wide: number;
}
const INNER: Tier = {
  foot: { x: 50, y: 85, rx: 20, ry: 0, tip: 3 },
  tip: { x: 50, y: 65, rx: 31, ry: 0, tip: 10 },
  n: 10,
  first: 18,
  wide: 9,
};
const OUTER: Tier = {
  foot: { x: 50, y: 86, rx: 21, ry: 0, tip: 4 },
  tip: { x: 50, y: 74, rx: 40, ry: 0, tip: 3.4 },
  n: 11,
  first: 0,
  wide: 9.4,
};
/** In profile its two ends open lower, so its mouth is over the petals. */
const LOW = 6;
function petals(
  p: BodyPaint,
  view: BodyView,
  near: boolean,
  { foot, tip, n, first, wide }: Tier,
) {
  const c = p.c.trim;
  const root = spotOn(view, foot);
  return ring(spotOn(view, tip), n, first)
    .map((s) =>
      view === "side" ? { ...s, y: s.y + LOW * (1 - Math.abs(s.z)) } : s,
    )
    .filter((s) => s.z >= 0 === near)
    .map((s) => {
      const a = root(s.lon);
      const [dx, dy] = [s.x - a.x, s.y - a.y];
      const l = Math.hypot(dx, dy);
      const w = wide * (0.5 + 0.5 * s.wide);
      // Along y, its foot at (0, 0): full in the belly, a point at the tip.
      const d = `M0 0C${f(-w * 0.9)} ${f(-l * 0.1)} ${f(-w * 1.3)} ${f(-l * 0.62)} 0 ${f(-l)}C${f(w * 1.3)} ${f(-l * 0.62)} ${f(w * 0.9)} ${f(-l * 0.1)} 0 0Z`;
      const blush = `M0 ${f(-l)}C${f(-w * 0.5)} ${f(-l * 0.84)} ${f(-w * 0.74)} ${f(-l * 0.7)} ${f(-w * 0.8)} ${f(-l * 0.56)}Q0 ${f(-l * 0.78)} ${f(w * 0.8)} ${f(-l * 0.56)}C${f(w * 0.74)} ${f(-l * 0.7)} ${f(w * 0.5)} ${f(-l * 0.84)} 0 ${f(-l)}Z`;
      return put(
        fill(d, near ? lit(c, 0.68) : lit(c, 0.26)) +
          fill(blush, near ? c : deep(c), 0.85) +
          stroke(`M0 ${f(-l * 0.2)}V${f(-l * 0.72)}`, c, 1.1, 0.55) +
          stroke(d, p.line, 1.6),
        a.x,
        a.y,
        { turn: (Math.atan2(dx, -dy) * 180) / Math.PI },
      );
    })
    .join("");
}
/**
 * The lily pad at its back, (0, 0) its middle: its upper side, or the one
 * toward its back. Edge on its notch is not seen.
 */
function pad(p: BodyPaint, inside: boolean, notch: boolean) {
  const c = p.c.accent;
  const R = 25.6;
  const at = (deg: number, r = R) =>
    `${f(r * Math.sin((deg * Math.PI) / 180))} ${f(-r * Math.cos((deg * Math.PI) / 180))}`;
  const d = notch
    ? `M0 3L${at(14)}A${R} ${R} 0 1 1 ${at(-14)}Z`
    : `M0 ${-R}A${R} ${R} 0 1 1 -0.1 ${-R}Z`;
  const veins = [45, 80, 115, 150, 180, 210, 245, 280, 315]
    .map((a) => `M0 3L${at(a, R * 0.84)}`)
    .join("");
  return form(
    p,
    "pad",
    d,
    inside ? lit(c, 0.3) : c,
    `<circle r="${R}" fill="none" stroke="${lit(c, 0.5)}" stroke-width="5" opacity=".7"/>` +
      stroke(veins, inside ? deep(c) : lit(c, 0.62), 1.4, 0.75) +
      (inside
        ? ""
        : oval(-9, -9, 3.4, 2.2, "#ffffff", 0.75, -40) +
          oval(9.6, 5.6, 2.8, 2.2, "#dff6ff") +
          oval(8.8, 4.8, 0.9, 0.8, "#ffffff") +
          oval(-10, 9.6, 1.9, 1.5, "#dff6ff")),
    { w: 1.9 },
  );
}
const PAD: Record<BodyView, { x: number; sx: number; turn?: number }> = {
  front: { x: 50, sx: 1 },
  front3q: { x: 58, sx: 0.8 },
  side: { x: 69, sx: 0.36, turn: 14 },
  back3q: { x: 56, sx: 0.84 },
  back: { x: 50, sx: 1 },
};
/** A lotus's seed pod for a crown, gold stamens round it. */
function pod(p: BodyPaint) {
  const c = mix(p.c.accent, "#d8e07a", 0.45);
  const threads = Array.from({ length: 13 }, (_, i) => {
    const x = -15 + i * 2.5;
    const y = -9 - 6 * Math.sqrt(1 - (x / 17) ** 2) - (i % 2) * 1.6;
    return { d: `M${f(x * 0.4)} 1Q${f(x * 0.9)} -3 ${f(x)} ${f(y)}`, x, y };
  });
  const cup =
    "M-11.4 -14C-10.6 -6 -6 -1.4 -4.4 2.4Q0 4.4 4.4 2.4C6 -1.4 10.6 -6 11.4 -14Z";
  return (
    threads.map((t) => stroke(t.d, p.line, 2.6)).join("") +
    threads
      .map(
        (t) =>
          stroke(t.d, "#ffd35c", 1.2) +
          `<circle cx="${f(t.x)}" cy="${f(t.y)}" r="1.9" fill="#ffc22e" stroke="${p.line}" stroke-width=".9"/>`,
      )
      .join("") +
    form(
      p,
      "pod",
      cup,
      c,
      oval(8, -4, 6, 12, deep(c), 0.5) +
        stroke("M-7 -9Q-5.4 -4 -3 -1", lit(c, 0.8), 1.5, 0.8),
      { w: 1.7 },
    ) +
    `<ellipse cy="-14" rx="11.6" ry="4.4" fill="${lit(c, 0.42)}" stroke="${p.line}" stroke-width="1.6"/>` +
    [
      [-7, -14],
      [-2.6, -15.8],
      [-2.4, -12.2],
      [2.6, -14],
      [7.2, -14.6],
      [6, -12.2],
    ]
      .map(
        ([x, y]) =>
          oval(x!, y!, 1.7, 1.1, deep(p.c.accent)) +
          oval(x!, y! - 0.4, 1, 0.5, lit(c, 0.6)),
      )
      .join("")
  );
}

/** Lotus Dream: it sits in an open lotus, a pad at its back, a pod for a crown. */
const draw: LookDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const { x, sx, turn } = PAD[view];
  const near = petals(p, view, true, INNER) + petals(p, view, true, OUTER);
  return {
    back: put(pad(p, !behind, view !== "side"), x, 51, { turn, sx, sy: 1 }),
    // From behind the pad covers the pod's foot; the petals stand round both.
    backOver: behind ? "top" : undefined,
    body: { marks: " ", tail: "" },
    behind: {
      body: petals(p, view, false, OUTER) + petals(p, view, false, INNER),
    },
    front: near,
    under: behind ? undefined : (NEAR_ARM[view] ?? "eyes"),
    instead: {
      top: `<g class="pet-sprout">${put(pod(p), HEAD_X[view], 38.6)}</g>`,
    },
  };
};
export const lotus: SkinLook = { draw };
