import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import type { Kit } from "../../types";
import { seat } from "../props/seat";
import { checks } from "../props/checks";
import { star } from "../props/star";
import { DENIM, FLAME, INK, LEATHER, STEEL, TEE } from "./cloth";

/** Painted flames licking up from the hem, all the way round. */
const flames = (on: Drape, tall: number, color: string) => {
  const COUNT = 9,
    foot = 158;
  const at = (u: number, v: number) => {
    const { x, y } = on.spot(u, v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  const step = 2 / COUNT;
  let d = `M${at(-1, foot)}L${at(-1, 151)}`;
  for (let i = 0; i < COUNT; i++) {
    const u = -1 + i * step,
      h = tall * (i % 2 ? 0.68 : 1);
    // Up in an S to the tip, and down the short way.
    d += `C${at(u + step * 0.1, 150 - h * 0.5)} ${at(u + step * 0.72, 150 - h * 0.4)} ${at(u + step * 0.5, 150 - h)}`;
    d += `C${at(u + step * 1.06, 150 - h * 0.6)} ${at(u + step * 0.8, 151)} ${at(u + step, 151)}`;
  }
  return flat(`${d}L${at(1, foot)}Z`, color);
};
const ribbing = (on: Drape) => {
  const d = on.level(156);
  return (
    line(d, LEATHER.deep, 8) +
    line(d, "#4a4358", 5.6) +
    `<path d="${d}" fill="none" stroke="${LEATHER.deep}" stroke-width="5.6" stroke-dasharray=".9 2.6"/>`
  );
};
/** The jacket hangs open a hand's breadth on the tee, a zip down each edge. */
const opening = (k: Kit, on: Drape, dir: RedesignView) => {
  const u = dir === "left" ? -0.62 : 0,
    top = dir === "left" ? 0.26 : 0.3;
  const edge = (way: 1 | -1): Pt[] =>
    [112, 124, 136, 148, 160].map((v, i): Pt => {
      const { x, y } = on.spot(u + way * (top - i * 0.035), v);
      return [x, y];
    });
  const [a, b] = [edge(-1), edge(1)];
  const zip = (run: readonly Pt[]) => {
    const d = smooth(run, false);
    return (
      line(d, INK, 4.6) +
      line(d, "#6d6880", 2.8) +
      `<path d="${d}" fill="none" stroke="${STEEL}" stroke-width="2.4" stroke-dasharray="1.2 1.4"/>`
    );
  };
  /** A lapel, turned back from the edge. */
  const lapel = (run: readonly Pt[], way: 1 | -1) => {
    const [[x0, y0], , [x2, y2]] = run;
    return k.form(
      `M${x0} ${y0}L${x2} ${y2 - 1}L${x2 + way * 10} ${y2 - 9}L${x2 + way * 6.6} ${y2 - 13}L${x0 + way * 11} ${y0}Z`,
      clothFill(k, way < 0 ? "lapell" : "lapelr", LEATHER, [
        x0 - 8,
        y0,
        x0 + 10,
        y2,
      ]),
      "",
      { extra: ' stroke-width="1.8"' },
    );
  };
  return (
    flat(
      `${smooth(a, false)}${smooth([...b].reverse(), false).replace("M", "L")}Z`,
      clothFill(k, "tee", TEE, [84, 120, 116, 150]),
    ) +
    zip(a) +
    zip(b) +
    (dir === "left" ? "" : lapel(a, -1)) +
    lapel(b, 1)
  );
};
/** A scarf in checks, wound once round the neck, its ends hanging in front. */
const WHITE = fabric("cotton", "#fffaf2", {
  light: "#ffffff",
  deep: "#a99bb0",
});
const NECK: Record<RedesignView, ReturnType<typeof drape>> = {
  down: drape([
    [110, 70, 130, 9],
    [121, 69, 131, 10],
  ]),
  left: drape([
    [109, 73, 125, 10],
    [120, 72, 126, 11],
  ]),
  up: drape([
    [109, 70, 130, 8],
    [120, 69, 131, 9],
  ]),
};
const scarfEnd = (k: Kit, name: string, x: number, y: number, lean: number) => {
  const at = (s: number, t: number): Pt => [
    x - 5 - s * 0.8 + t * (10 + s * 1.6) + lean * s,
    y + s * 19 + Math.sin(t * Math.PI) * 1.4,
  ];
  const p = (s: number, t: number) =>
    at(s, t)
      .map((v) => v.toFixed(1))
      .join(" ");
  return k.form(
    `M${p(0, 0)}L${p(1, 0)}Q${p(1.06, 0.5)} ${p(1, 1)}L${p(0, 1)}Z`,
    clothFill(k, name, WHITE, [x - 6, y, x + 6, y + 18]),
    checks(at, 5, 3, "#262130"),
    { extra: ' stroke-width="1.8"' },
  );
};
const scarf = (k: Kit, dir: RedesignView) => {
  const on = NECK[dir],
    x = dir === "left" ? 82 : 100;
  const roll = k.form(
    on.band(110, 121),
    clothFill(k, "scarf", WHITE, [72, 112, 128, 124]),
    checks(
      (s, t) => {
        const { x: px, y } = on.spot(s * 2 - 1, 110 + t * 11);
        return [px, y];
      },
      13,
      3,
      "#262130",
    ) + flat("M60 100H140V114H60Z", WHITE.deep, 0.4),
  );
  if (dir === "up") return roll;
  return (
    scarfEnd(k, "enda", x + 4.6, 126, 3) +
    scarfEnd(k, "endb", x - 4, 126, -3) +
    roll +
    k.form(
      `M${x - 6} 121Q${x} 118.6 ${x + 6} 121Q${x + 7} 128 ${x + 4} 131Q${x} 132.6 ${x - 4} 131Q${x - 7} 128 ${x - 6} 121Z`,
      clothFill(k, "knot", WHITE, [x - 6, 120, x + 6, 131]),
      checks((s, t) => [x - 7 + s * 14, 119 + t * 14], 3, 3, "#262130"),
      { extra: ' stroke-width="1.8"' },
    )
  );
};
/** On its back: a piston, a flame behind it, and a star. */
const backPatch = (k: Kit) =>
  path(
    "M0 -17Q8 -11 6 -5Q11 -9 11 -14Q19 -4 15 5Q12 13 0 14Q-12 13 -15 5Q-19 -4 -11 -12Q-11 -8 -7 -5Q-8 -12 0 -17Z",
    k.linear(
      "patch",
      [0, -16, 0, 14],
      [
        [0, FLAME.deep],
        [0.5, FLAME.mid],
        [1, FLAME.hot],
      ],
    ),
  ) +
  dot(0, 2.6, 8.6, 8.6, INK) +
  dot(0, 2.6, 7.2, 7.2, "#fffaf2") +
  group(flat(star(5.8), FLAME.deep), "translate(0 2.8)");
export const jacket = (k: Kit, dir: RedesignView) =>
  seat(k, dir, DENIM) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: LEATHER,
    ink: INK,
    sewnOn: (kit, on) =>
      flames(on, 17, INK) +
      flames(on, 14.6, FLAME.deep) +
      flames(on, 10.6, FLAME.mid) +
      flames(on, 6, FLAME.hot) +
      ribbing(on) +
      (dir === "up"
        ? sewn(backPatch(kit), on.spot(0, 131), 0.94)
        : opening(kit, on, dir)),
  }) +
  scarf(k, dir);
