import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A small hanok roof (giwa jibung): columns of gray clay tiles from the ridge
 * down to round end tiles, its eaves dipping in the middle and lifting at the
 * corners, the rafters' ends under them. Seen from its end it has a gable.
 */
type Curve = readonly [Pt, Pt, Pt];
export interface GiwaRoof {
  /** The eave and the ridge, from left to right: end, middle, end. */
  eave: Curve;
  ridge: Curve;
  columns: number;
  /** The top of the gable, seen from the roof's end. */
  gable?: Pt;
  ink: string;
}
const TILE = {
  pale: "#c3cddb",
  lit: "#8f9db3",
  base: "#5f6d86",
  deep: "#323c54",
};
const WOOD = { lit: "#e0a565", base: "#a8683a", deep: "#5c3218" };
const n = (v: number) => v.toFixed(1);
const at = ([a, b, c]: Curve, t: number): Pt => {
  // The middle point lies on the curve: the control point is past it.
  const bend = [0, 1].map((i) => 2 * b[i] - (a[i] + c[i]) / 2);
  const s = 1 - t;
  return [0, 1].map(
    (i) => s * s * a[i] + 2 * s * t * bend[i] + t * t * c[i],
  ) as unknown as Pt;
};
const run = (curve: Curve, dy = 0, from = 0, to = 1) =>
  Array.from({ length: 13 }, (_, i) => {
    const [x, y] = at(curve, from + ((to - from) * i) / 12);
    return `${i ? "L" : "M"}${n(x)} ${n(y + dy)}`;
  }).join("");
/** One row from the ridge to the eave: steep above, flatter below. */
const slope = (roof: GiwaRoof, t: number, from = 0, to = 1) => {
  const [rx, ry] = at(roof.ridge, t),
    [ex, ey] = at(roof.eave, t);
  return Array.from({ length: 9 }, (_, i) => {
    const s = from + ((to - from) * i) / 8;
    return `${i ? "L" : "M"}${n(rx + (ex - rx) * s ** 1.18)} ${n(ry + (ey - ry) * s ** 0.82)}`;
  }).join("");
};
const ridgeOf = (curve: Curve, ink: string, thick: number) =>
  line(run(curve, -1), ink, thick + 3.4) +
  line(run(curve, -1), TILE.base, thick) +
  line(run(curve, 1), TILE.deep, 1.1) +
  line(run(curve, -1.4), "#eef2f8", 1.2, 0.8) +
  line(run(curve, -3), TILE.lit, 1.2);
const gableOf = (k: Kit, { ridge, ink }: GiwaRoof, top: Pt) => {
  const [l, , r] = ridge,
    foot = (l[1] + r[1]) / 2 + 1.6;
  const face = `M${n(l[0] + 3)} ${n(foot)}Q${n((l[0] + top[0]) / 2 + 4)} ${n(foot - 3)} ${n(top[0])} ${n(top[1])}Q${n((r[0] + top[0]) / 2 - 4)} ${n(foot - 3)} ${n(r[0] - 3)} ${n(foot)}Z`;
  const barge = `M${n(l[0] - 1)} ${n(foot - 1)}Q${n((l[0] + top[0]) / 2 + 3)} ${n(foot - 4)} ${n(top[0])} ${n(top[1] - 1)}Q${n((r[0] + top[0]) / 2 - 3)} ${n(foot - 4)} ${n(r[0] + 1)} ${n(foot - 1)}`;
  return (
    k.form(
      face,
      k.linear(
        "plaster",
        [0, top[1], 0, foot],
        [
          [0, "#d9c3a2"],
          [1, "#fff4de"],
        ],
      ),
      line(
        `M${n(top[0])} ${n(top[1])}V${n(foot)}M${n(top[0] - 9)} ${n(foot - 5)}H${n(top[0] + 9)}`,
        WOOD.base,
        2,
      ),
      { kind: "seam" },
    ) +
    line(barge, ink, 7.4) +
    line(barge, TILE.base, 4.4) +
    line(barge, TILE.pale, 1.1, 0.8) +
    dot(top[0], top[1] - 1.6, 4.6, 4.4, ink) +
    dot(top[0], top[1] - 1.6, 3, 2.8, TILE.lit) +
    dot(top[0], top[1] - 1.6, 1.2, 1.1, TILE.deep)
  );
};
export function giwaRoof(k: Kit, roof: GiwaRoof) {
  const { eave, ridge, columns, gable, ink } = roof;
  const rows = Array.from({ length: columns }, (_, i) => i / (columns - 1));
  const back = (d: string) => d.replace("M", "L");
  const under = (dy: number) =>
    `${run(eave)}${back(run([eave[2], eave[1], eave[0]], dy))}Z`;
  const body = `${slope(roof, 0)}${back(run(eave))}${back(
    slope({ ...roof }, 1)
      .split(/(?=[ML])/)
      .reverse()
      .join("")
      .replace(/M/g, "L"),
  )}${back(run([ridge[2], ridge[1], ridge[0]]))}Z`;
  const rafters = rows
    .slice(1, -1)
    .map((t) => at(eave, t))
    .map(
      ([x, y]) =>
        dot(x, y + 4.4, 2.1, 2.1, WOOD.deep) +
        dot(x, y + 4.1, 1.5, 1.4, WOOD.lit),
    )
    .join("");
  const tiles = rows
    .map(
      (t) =>
        line(slope(roof, t), TILE.deep, 6.2) +
        line(slope(roof, t), TILE.base, 4.4) +
        line(slope(roof, t, 0.04), TILE.lit, 1.7, 0.95),
    )
    .join("");
  // The joints of the tiles, across the slope.
  const joints = [0.36, 0.68]
    .map((s) =>
      line(
        rows
          .map((t) =>
            slope(roof, t, s, s + 0.03)
              .split("L")[0]
              .slice(1),
          )
          .map((spot) => {
            const [x, y] = spot.split(" ").map(Number);
            return `M${n(x - 2)} ${n(y)}Q${n(x)} ${n(y + 1.6)} ${n(x + 2)} ${n(y)}`;
          })
          .join(""),
        TILE.deep,
        0.9,
        0.8,
      ),
    )
    .join("");
  const ends = rows
    .map((t) => at(eave, t))
    .map(
      ([x, y]) =>
        dot(x, y, 3.9, 3.8, ink) +
        dot(x, y, 2.7, 2.6, TILE.lit) +
        dot(x, y, 1.1, 1, TILE.deep) +
        dot(x - 0.9, y - 0.9, 0.7, 0.6, "#ffffff", 0.8),
    )
    .join("");
  return (
    path(under(6.4), WOOD.deep, ` stroke="${ink}" stroke-width="2.1"`) +
    rafters +
    k.form(
      body,
      TILE.deep,
      tiles +
        joints +
        flat(under(-5), TILE.deep, 0.35) +
        // The light from above, on the upper left.
        flat(
          body,
          k.linear(
            "light",
            [...ridge[0], ...eave[2]],
            [
              [0, "rgba(255,255,255,.3)"],
              [0.45, "rgba(255,255,255,0)"],
              [1, "rgba(16,20,44,.34)"],
            ],
          ),
        ),
    ) +
    ends +
    line(slope(roof, 0, 0, 0.94), ink, 7) +
    line(slope(roof, 0, 0, 0.94), TILE.lit, 3.8) +
    line(slope(roof, 1, 0, 0.94), ink, 7) +
    line(slope(roof, 1, 0, 0.94), TILE.base, 3.8) +
    (gable ? gableOf(k, roof, gable) : ridgeOf(ridge, ink, 5.4))
  );
}
/** Where a thing hangs from the eave, `t` of the way along it. */
export const underEave = ({ eave }: GiwaRoof, t: number): Pt => {
  const [x, y] = at(eave, t);
  return [x, y + 3];
};
/** A wind chime (punggyeong): a bronze bell with a little fish for a sail. */
export const windChime = (k: Kit, [x, y]: Pt, ink: string, size = 1) =>
  group(
    line("M0 -2V4", ink, 2.6) +
      line("M0 -2V4", "#f3cf6a", 1) +
      line("M0 13V21", ink, 2) +
      line("M0 13V21", "#f3cf6a", 0.8) +
      k.form(
        "M-2.6 4Q0 2.4 2.6 4Q4 8 5.8 13Q0 15.6 -5.8 13Q-4 8 -2.6 4Z",
        k.linear(
          "bell",
          [-5, 0, 5, 0],
          [
            [0, "#ffe9a0"],
            [0.4, "#d3a23c"],
            [1, "#6f8a5a"],
          ],
        ),
        line("M-4.6 11Q0 13 4.6 11", "#7a5418", 0.9),
        { kind: "seam" },
      ) +
      path(
        "M-7 24Q-3 19.6 3 22.6L7.4 19.8Q6.4 24 7.4 28L3 25.4Q-3 28.4 -7 24Z",
        "#e8c050",
        ` stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"`,
      ) +
      dot(-3.8, 23.6, 0.7, 0.7, ink) +
      line("M-1.4 22.4Q-0.2 24 -1.4 25.8", "#8a5a14", 0.8),
    `translate(${n(x)} ${n(y)}) scale(${size})`,
  );
