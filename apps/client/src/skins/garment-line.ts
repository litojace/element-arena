import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { redesignOf } from "../champion-redesign/registry";
import type { Armhole } from "./armholes";

/** Where an arm that hangs from under the torso leaves it (soft.ts, openTorso). */
export const ARMPIT = 135;

type Pt = readonly [x: number, y: number];
/** A piece of a cut: a curve, or a straight line without its `by`. */
export interface Piece {
  from: Pt;
  by?: Pt;
  to: Pt;
}
const spot = ([x, y]: Pt) => `${+x.toFixed(2)} ${+y.toFixed(2)}`;
export const drawn = (pieces: readonly Piece[]) =>
  pieces.length
    ? `M${spot(pieces[0].from)}${pieces.map(({ by, to }) => (by ? `Q${spot(by)} ${spot(to)}` : `L${spot(to)}`)).join("")}`
    : "";

/** A cut's pieces (M, L, Q and Z, absolute). */
export function piecesOf(cut: string): Piece[] {
  const pieces: Piece[] = [];
  let at: Pt = [0, 0];
  for (const [, command, rest] of cut.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = (rest.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (command === "Z") continue;
    if (!"MLQ".includes(command))
      throw new Error(`garment-line.ts: no "${command}" in a cut: ${cut}`);
    const to: Pt = command === "Q" ? [n[2], n[3]] : [n[0], n[1]];
    if (command !== "M")
      pieces.push({
        from: at,
        by: command === "Q" ? [n[0], n[1]] : undefined,
        to,
      });
    at = to;
  }
  return pieces;
}

const between = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
/** A piece in two, where it crosses the armpit's height. */
export function parted(
  { from, by, to }: Piece,
  armpit = ARMPIT,
): [Piece, Piece] {
  const mid = by ?? between(from, to, 0.5);
  const at = (t: number) =>
    between(between(from, mid, t), between(mid, to, t), t);
  let [low, high] = [0, 1];
  for (let i = 0; i < 20; i++) {
    const t = (low + high) / 2;
    if (at(t)[1] < armpit === from[1] < armpit) low = t;
    else high = t;
  }
  const middle = at(low);
  return [
    { from, by: by && between(from, mid, low), to: middle },
    { from: middle, by: by && between(mid, to, low), to },
  ];
}

/**
 * A cut's line from one armpit round the hem to the other, and its two
 * armholes, from the armpits up to the shoulders. The collar between them lies
 * under the chin.
 */
export function openAtArmpits(cut: string) {
  const pieces = piecesOf(cut);
  const crosses = ({ from, to }: Piece) => from[1] < ARMPIT !== to[1] < ARMPIT;
  const first = pieces.findIndex(crosses),
    last = pieces.map(crosses).lastIndexOf(true);
  if (first === last) return { line: cut, armholes: "" };
  const [above, below] = parted(pieces[first]),
    [under, over] = parted(pieces[last]);
  return {
    line: drawn([below, ...pieces.slice(first + 1, last), under]),
    armholes: drawn([above]) + drawn([over]),
  };
}

/**
 * What is drawn round a garment. A sleeve that comes out from under it is one
 * piece of clothing with it (the owner, 25 Dec), as shoulder and neck are on the
 * bare body: so its outline and its trim stop at the armpits, and only a seam
 * goes on up the armhole.
 */
export function garmentLine(
  id: CharacterId,
  dir: Facing,
  cut: string,
  armhole: Armhole,
) {
  const under = redesignOf(id)?.armsUnder,
    sleeved =
      armhole !== "bare" &&
      (dir === "up" ? !!under : dir === "down" && under === true);
  if (!sleeved) return { line: cut, seam: "" };
  const { line, armholes } = openAtArmpits(cut);
  return { line, seam: armhole === "sewn" ? armholes : "" };
}
/** A seam: a stitch in the garment's own darker cloth, never the ink. */
export const seamed = (seam: string) =>
  seam &&
  `<path d="${seam}" fill="none" stroke="#000000" stroke-opacity=".28" stroke-width="1.1" stroke-linecap="round"/>`;
