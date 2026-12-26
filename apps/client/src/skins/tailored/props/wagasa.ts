import { mixHex } from "../../../champion-markings";
import { flat, line, path, type Pt } from "../../../champion-redesign/kit";

/**
 * A paper umbrella (wagasa): oiled washi over many thin bamboo ribs, with the
 * white ring that is called a snake's eye (janome). It is placed as it is held
 * in space, so it looks right from inside, from outside and from the side.
 */
export interface Wagasa {
  /** The middle of its rim. */
  at: Pt;
  radius: number;
  /** Which way its top points on the picture, 0 up, clockwise, in degrees. */
  turn: number;
  /**
   * How far its top leans to the viewer: 90 straight at them, 0 across the
   * picture, below 0 away from them, so that they see it from inside.
   */
  toward: number;
  ink: string;
  paper: { light: string; base: string; deep: string };
  ring: string;
}
const RIBS = 20,
  /** How high its top stands over the rim, and where the ring is. */
  RISE = 0.36,
  RING = [0.5, 0.7] as const;
const BAMBOO = { lit: "#e8c184", base: "#a8733c" };
const n = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const shape = (points: readonly Pt[]) => `M${points.map(n).join("L")}Z`;
const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** A point of the umbrella: `out` from its shaft, `up` along it, `a` round it. */
const inSpace = ({ at, radius, turn, toward }: Wagasa) => {
  const t = rad(turn),
    lean = rad(toward),
    axis: Pt = [Math.sin(t) * Math.cos(lean), -Math.cos(t) * Math.cos(lean)],
    across: Pt = [Math.cos(t), Math.sin(t)],
    deep: Pt = [-Math.sin(t) * Math.sin(lean), Math.cos(t) * Math.sin(lean)];
  return (out: number, up: number, a = 0): Pt => {
    const c = Math.cos(a) * out,
      s = Math.sin(a) * out;
    return [0, 1].map(
      (i) => at[i] + radius * (axis[i] * up + across[i] * c + deep[i] * s),
    ) as unknown as Pt;
  };
};
const between = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
const turnOf = (a: Pt, b: Pt, c: Pt) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** The outline of a set of points (Andrew's monotone chain). */
const hull = (points: readonly Pt[]): Pt[] => {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (run: readonly Pt[]) => {
    const kept: Pt[] = [];
    for (const p of run) {
      while (kept.length > 1 && turnOf(kept.at(-2)!, kept.at(-1)!, p) <= 0)
        kept.pop();
      kept.push(p);
    }
    return kept.slice(0, -1);
  };
  return [...half(sorted), ...half([...sorted].reverse())];
};
/** Where a point of its shaft is, `down` radiuses below the middle of its rim. */
export const onShaft = (held: Wagasa, down: number) => inSpace(held)(0, -down);
/** Its bamboo handle between two points. */
export const shaft = (from: Pt, to: Pt, ink: string) => {
  const d = `M${n(from)}L${n(to)}`;
  return (
    line(d, ink, 6.4) + line(d, BAMBOO.base, 3.6) + line(d, BAMBOO.lit, 1.2)
  );
};

export const wagasa = (held: Wagasa) => {
  const { paper, ring, ink, radius } = held,
    place = inSpace(held),
    top = place(0, RISE),
    rim = Array.from({ length: RIBS }, (_, i) =>
      place(1, 0, ((i + 0.5) / RIBS) * 2 * Math.PI),
    );
  const outside = held.toward >= 0;
  const panels = rim.map((a, i) => {
    const b = rim[(i + 1) % RIBS],
      seenOutside = turnOf(top, a, b) > 0 === outside;
    // Light from above, on the left.
    const [mx, my] = between(a, b, 0.5),
      lit = ((held.at[0] - mx) * 0.5 + (held.at[1] - my) * 0.86) / radius;
    const fill = seenOutside
      ? lit > 0
        ? mixHex(paper.base, paper.light, Math.min(0.62, lit * 0.62))
        : mixHex(paper.base, paper.deep, Math.min(0.6, -lit * 0.6))
      : mixHex(paper.base, paper.deep, 0.55 - Math.max(-0.4, lit) * 0.2);
    const [from, to] = RING;
    return {
      near: outside === seenOutside,
      art:
        flat(shape([top, a, b]), fill) +
        flat(
          shape([
            between(top, a, from),
            between(top, a, to),
            between(top, b, to),
            between(top, b, from),
          ]),
          seenOutside ? ring : mixHex(ring, paper.base, 0.42),
        ) +
        line(
          `M${n(between(top, a, 0.08))}L${n(a)}`,
          seenOutside ? paper.deep : BAMBOO.lit,
          seenOutside ? 1 : 1.3,
          0.8,
        ),
    };
  });
  const edge = shape(rim);
  const drawn = [
    ...panels.filter(({ near }) => !near),
    ...panels.filter(({ near }) => near),
  ]
    .map(({ art }) => art)
    .join("");
  const whole = shape(hull([top, ...rim]));
  // The thin struts from the shaft to the ribs, seen from inside.
  const struts = outside
    ? ""
    : line(
        rim
          .map((a) => `M${n(place(0, -0.06))}L${n(between(top, a, 0.46))}`)
          .join(""),
        BAMBOO.lit,
        1,
        0.85,
      );
  const cap = [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
    place(0.13, RISE - 0.03, (i / 8) * 2 * Math.PI),
  );
  return (
    line(whole, ink, 4.4) +
    drawn +
    line(edge, paper.deep, 1.5) +
    struts +
    (outside
      ? path(
          shape(hull([place(0, RISE + 0.1), ...cap])),
          "#2c2230",
          ` stroke="${ink}" stroke-width="1.6"`,
        )
      : "")
  );
};
