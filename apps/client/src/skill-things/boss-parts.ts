/** What more than one boss's attack tiles are made with. */
import type { RaidAttack } from "../../../../packages/shared/src/raid";
import { lin, path, type Point, solid, stroke } from "./paint";
import type { Element, Thing } from "./kit";

export type AttackTiles = Partial<Record<RaidAttack, Thing>>;

/** An attack's tile: its thing, in its place. */
export const attack = (
  el: Element,
  scene: () => string,
  draw: () => string,
  size?: number,
): Thing => ({ el, scene, draw, size });

/** Light, own tone, shade and outline of one material. */
export interface Matter {
  tones: readonly [string, string, string];
  edge: string;
}
/** A cut stone or gem: its outline, and the faces on it, each in its tone. */
export const cut = (
  outline: string,
  { tones, edge }: Matter,
  faces: readonly (readonly [string, string])[],
  w = 1.2,
) =>
  solid(outline, lin(tones), {
    edge,
    w,
    on: faces.map(([d, color]) => path(d, color)).join(""),
  });

/** A spot `far` from (x, y), `degrees` round from the right. */
export const spot = (
  x: number,
  y: number,
  far: number,
  degrees: number,
  flat = 1,
) => {
  const a = (degrees * Math.PI) / 180;
  return [
    Number((x + Math.cos(a) * far).toFixed(2)),
    Number((y + Math.sin(a) * far * flat).toFixed(2)),
  ] as const;
};
/** The points of a tapering line, `steps` of them, as `at` gives each. */
export const run = (steps: number, at: (t: number) => Point): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => at(i / steps));

/** A star with five soft points. */
export const starShape = (x: number, y: number, r: number, turn = 0) =>
  `M${Array.from({ length: 10 }, (_, i) =>
    spot(x, y, i % 2 ? r * 0.52 : r, turn - 90 + i * 36).join(" "),
  ).join("L")}Z`;

/** Short lines a thing leaves in the air as it moves. */
export const streaks = (d: string, color: string, width = 2) =>
  stroke(d, color, width, 'opacity=".8"');
