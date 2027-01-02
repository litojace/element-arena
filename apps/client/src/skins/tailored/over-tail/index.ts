import type { CharacterId } from "@arena/shared";
import {
  edged,
  flat,
  inTheAir,
  mirrored,
  ribbon,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { sampled } from "../folds";
import type { Kit, Piece, TailoredLayer, TailoredLayers } from "../types";
import { withoutLights } from "../glow";
import { cutWhole } from "./cut-whole";
import { hung } from "./hung";
import { pulledPiece, type Pull } from "./warp";

/**
 * How a costume lies over the root of a tail, seen from behind (the owner,
 * 28 Dec: no hole and no ring; the cloth runs straight across, and only the
 * tail below it is seen). docs/tails-and-clothes.md has the rules.
 */
export interface HemOverTail {
  /** Where the garment's hem hangs as it is cut: at the sides, in the middle. */
  hem: readonly [sides: number, middle: number];
  /** How much lower it hangs in the middle of the back, down over the root. */
  longer?: number;
  /**
   * It hangs level across both legs, as a sweater does. For cloth over bare fur
   * or a close suit, where a hem that comes to a point reads as underwear.
   */
  level?: boolean;
  /** From where down the cloth gives: under the belt, the bow, the emblem. */
  from?: number;
  /** How much of the cloth over its hem rides on the tail with it. */
  rides?: number;
  /** Where the tail's upper side comes out, if the cloth hangs wider than the body. */
  out?: Pt;
  /** Its lights stay on the garment's own layer: a costume lights three at most. */
  unlit?: boolean;
  /** The layer that hangs lowest, if it is not the body's: a cape. */
  on?: "body" | "backpiece" | "scarf";
}
/** A piece that hangs from the body over the root; the tail swings under it. */
export interface FlapOverTail {
  flap: Piece;
  /** The part of the tail that is drawn, if some of it is under the clothes. */
  clear?: string;
}
export type OverTail =
  /** The garment runs whole over the root, and its hem rides on the tail. */
  HemOverTail | FlapOverTail;

/** Half the width over which a back is let down. */
const HALF = 32;
/** Half the widest line sewn along a hem: it goes along with its middle. */
const STITCHED = 3.4;
/** Below this the feet are; nothing is let down so far. */
const SOLES = 175;
const round = (x: number) =>
  Math.cos((Math.min(1, Math.abs(x - 100) / HALF) * Math.PI) / 2);
/** Whole across both legs, and gone at the sides. */
const flatAcross = (x: number) =>
  1 - Math.min(1, Math.abs(x - 100) / HALF) ** 5;
const between = (v: number, a: number, b: number) =>
  Math.max(0, Math.min(1, (v - a) / (b - a)));

/** Where the tail's upper side comes out from under the cloth, as the back is seen. */
const COMES_OUT: Partial<
  Record<CharacterId, { from: number; bend: Pt; out: Pt }>
> = {
  voltkit: { from: 106, bend: [88.6, 158], out: [80, 150] },
  pyranda: { from: 108, bend: [90.4, 163], out: [82.4, 157.7] },
  coilemur: { from: 104, bend: [85, 157], out: [75, 153.8] },
  auralynx: { from: 103, bend: [86, 163.4], out: [80, 160.2] },
  cindrake: { from: 109, bend: [87, 158], out: [72, 151.2] },
  tidefin: { from: 101, bend: [85, 157], out: [73, 150.4] },
  shadopus: { from: 106, bend: [85, 156.6], out: [69, 148] },
};
const same = (art: string) => art;
/** Far enough out to hold any tail. */
const FAR = 300;

function hemOverTail(
  id: CharacterId,
  {
    hem: [sides, middle],
    longer = 0,
    level = false,
    from = 142,
    rides = 9,
    out: cameOut,
    unlit = false,
    on = "body",
  }: HemOverTail,
  worn: TailoredLayer,
): TailoredLayers {
  const piece = worn.over,
    comesOut = COMES_OUT[id];
  if (!piece || !comesOut)
    throw new Error(
      `hemOverTail: ${id} has ${piece ? "no place its tail comes out" : `nothing on its ${on}`}`,
    );
  /** The hem as cut, and how the back is let down to hang longer. */
  const cutAt = (x: number) => sides + (middle - sides) * round(x);
  const dropAt = (x: number) =>
    level ? (middle + longer - cutAt(x)) * flatAcross(x) : longer * round(x);
  const letDown: Pull = (x, y) =>
    y <= from
      ? 0
      : dropAt(x) *
        (y < cutAt(x)
          ? between(y, from, cutAt(x)) ** 1.4
          : 1 - between(y, cutAt(x), SOLES));
  const hangsAt = (x: number) => cutAt(x) + dropAt(x);
  const { from: widest, bend, out: usual } = comesOut,
    out = cameOut ?? usual,
    // A level hem crosses the root nearer to the tail's side.
    start = level ? widest - 5 : widest,
    reach = start - bend[0];
  const edge: Pt[] = [
    [start, hangsAt(start)],
    [start - reach * 0.25, hangsAt(start - reach * 0.25)],
    [start - reach * 0.5, hangsAt(start - reach * 0.5) - 0.4],
    [bend[0], Math.min(bend[1], hangsAt(bend[0]) - 1)],
    out,
  ];
  const places = sampled(edge, 41);
  /** The edge's height at a place along it. */
  const edgeAt = (x: number) => {
    const i = places.findIndex(([px]) => px <= x);
    if (i < 0) return out[1];
    if (!i) return edge[0]![1];
    const [[ax, ay], [bx, by]] = [places[i - 1]!, places[i]!];
    return ay + ((by - ay) * (ax - x)) / (ax - bx || 1);
  };
  /** Past the tail's upper side the lift dies away, out of sight behind it. */
  const rises = (x: number) =>
    x >= start
      ? 0
      : x > out[0]
        ? edgeAt(x) - hangsAt(x)
        : (out[1] - hangsAt(out[0])) * between(x, out[0] - 16, out[0]) ** 0.7 +
          // Lower than the tail's own line there, or it shows above it.
          5 * between(out[0] - x, 0, 6);
  const lifted: Pull = (x, y) => {
    const down = letDown(x, y),
      hangs = hangsAt(x),
      up = rises(x);
    return down + up * between(y + down, from, hangs);
  };
  /** How much cloth goes with the tail at a place: less towards both ends. */
  const ridesAt = (x: number) =>
    0.6 +
    (rides - 0.6) *
      between(x, out[0], out[0] + 8) ** 0.6 *
      between(start - x, 0, 9) ** 0.8;
  /**
   * What lies under that cloth, for when the tail swings down from it: the
   * same, but its hem hangs on behind the tail, so none of it is seen twice.
   */
  const hangsOn: Pull = (x, y) => {
    const by = lifted(x, y),
      past = y + by - (edgeAt(x) - ridesAt(x) + STITCHED);
    return x >= start || past <= 0
      ? by
      : by + 2.4 * past * between(start - x, 5, 14);
  };
  const run = smooth(edge, false);
  const covered = `${run}L${out[0]} ${out[1] - ridesAt(out[0])}${smooth(
    places.map(([x, y]): Pt => [x, y - ridesAt(x)]).reverse(),
    false,
  ).replace("M", "L")}Z`;
  const lies = `${run}L${out[0] - 16} ${out[1]}V-${FAR}H${FAR}V${FAR}H${start}Z`;
  // The tail's layer is drawn turned round from behind: 200 - x.
  const seen = smooth(
    edge.map(([x, y]): Pt => [200 - x, y]),
    false,
  );
  /** The shade the edge throws on the tail, thin at both ends. */
  const shade = (drop: number, thick: number) => {
    const under = sampled(edge, 17).slice(8);
    return flat(
      ribbon(
        under.map(([x, y], i): [number, number, number] => [
          x - drop * 0.4,
          y + drop,
          (thick / 2) * Math.sin(((i + 0.3) / (under.length - 0.4)) * Math.PI),
        ]),
      ),
      "#1c1020",
      0.2,
    );
  };
  return {
    [on]: {
      ...worn,
      // Whole down to its own hem, for when the tail swings; over that as it
      // lies at rest.
      over: (k: Kit) =>
        pulledPiece(k, piece, letDown, "down") +
        cutWhole(k, pulledPiece(k, piece, hangsOn, "hangsOn"), lies),
    },
    tail: {
      keep: `${seen}L${200 - out[0]} ${-FAR}H${FAR}V${FAR}H${-FAR}V${edge[0]![1]}Z`,
      over: (k: Kit) =>
        mirrored(
          inTheAir(shade(2.6, 6.4) + shade(1.8, 3.6)) +
            cutWhole(
              k,
              (unlit ? withoutLights : same)(
                pulledPiece(k, piece, lifted, "lifted"),
              ),
              covered,
            ) +
            edged(run),
        ),
    },
  };
}

const joined = (a: Piece | undefined, b: Piece | undefined) =>
  a && b ? (k: Kit) => a(k) + b(k) : (a ?? b);

/** The layers of a costume from behind, with what lies over the tail. */
export function layOverTail(
  id: CharacterId,
  way: OverTail,
  worn: TailoredLayers,
): TailoredLayers {
  const laid: TailoredLayers =
    "flap" in way
      ? {
          shoulder: { over: worn.shoulder ? way.flap : hung(way.flap) },
          ...(way.clear && { tail: { keep: way.clear } }),
        }
      : hemOverTail(id, way, worn[way.on ?? "body"] ?? {});
  return {
    ...worn,
    ...laid,
    ...(worn.tail && {
      tail: {
        ...worn.tail,
        ...laid.tail,
        over: joined(worn.tail.over, laid.tail?.over),
      },
    }),
    ...(worn.shoulder && {
      shoulder: {
        ...worn.shoulder,
        over: joined(worn.shoulder.over, laid.shoulder?.over),
      },
    }),
  };
}
