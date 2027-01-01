/**
 * Chapter 2's sea and sand on the court (the phase "Nobody Leaves": docs/
 * story/chapter-2.md on claude/story-design, section 8): the seabed the
 * tide leaves dry (tidelotl-seabed.ts), the water's edge the king must not
 * cross (tidelotl-shore.ts), and the fifth island the mosaic becomes.
 * Painted once with the lagoon's other pieces when the arena is made
 * (raid-tidewyrm-art.ts, lagoonAtlas), in a story room only; each frame
 * only places and fades them.
 */
import type { Snapshot } from "@arena/shared";
import {
  NOBODY_LEAVES,
  seaLevel,
} from "../../../../../packages/shared/src/story/nobody-leaves";
import { FLOOD, islandPieces, lagoonName } from "../../raid-lagoon-pieces";
import type { Ctx, MapPiece, PiecePool } from "../../raid-map-atlas";
import { drawDuneFoot, drawSeabed } from "./tidelotl-seabed";
import { SHORE, shorePieces } from "./tidelotl-shore";

const { island, mosaic, reefY } = NOBODY_LEAVES;

const SEABED = "seabed";
const duneFoot = (R: number) => `duneFoot${R}`;

/** Which of the lagoon's hills the fifth island is: the low, broad one. */
const FIFTH = 2;
/** What chapter 2 adds to the lagoon's atlas, its islands of radius R. */
export const seabedPieces = (R: number): MapPiece[] => [
  {
    name: SEABED,
    w: FLOOD.w,
    h: FLOOD.h,
    draw: drawSeabed,
    ax: 0,
    ay: 0,
    res: 0.5,
  },
  ...shorePieces(),
  ...[R, island.radius].map((r) => ({
    name: duneFoot(r),
    w: 2 * (r + 44),
    h: 2 * (r + 44),
    draw: (c: Ctx) => drawDuneFoot(c, r),
    res: 0.5,
  })),
  ...islandPieces(island.radius, [FIFTH]),
];

/** An island standing as a dune: its foot on the sand, `a` of the way dry. */
export const putDuneFoot = (
  L: PiecePool,
  at: { x: number; y: number; radius: number },
  a: number,
) => L.put(duneFoot(at.radius), at.x, at.y, { a });

const smooth = (p: number) => {
  const q = Math.max(0, Math.min(1, p));
  return q * q * (3 - 2 * q);
};
/** The water over the floor at its deepest while the tide moves. */
const TIDE_ALPHA = 0.85;
/** The swell's rows, and how fast they walk out north (px, px/s). */
const ROWS = { every: 116, speed: 150 };

/**
 * The sea on its way out or in and the sand it leaves, under the islands.
 * Reduce motion: the two cross-fade, and nothing walks.
 */
export function drawSeabedFrame(
  L: PiecePool,
  state: Snapshot,
  reduced: boolean,
) {
  const rescue = state.raid?.story?.rescue;
  if (!rescue) return;
  const level = seaLevel(rescue, state.time);
  L.put(SEABED, FLOOD.x, FLOOD.y, { a: 1 - level });
  // Water shows only while it moves: none before it starts, none once it's done.
  const moving = 4 * level * (1 - level);
  if (reduced || moving <= 0) return;
  L.put("flood", FLOOD.x, FLOOD.y, { a: TIDE_ALPHA * moving });
  L.put("flood", FLOOD.x, FLOOD.y, { a: TIDE_ALPHA * moving });
  const walked =
    Math.max(0, state.time - rescue.sea.at) *
    ROWS.speed *
    (rescue.sea.out ? -1 : 1);
  const off = ((walked % ROWS.every) + ROWS.every) % ROWS.every;
  for (let j = 0; j < 7; j++) {
    // A row fades in and out at the court's two ends.
    const y = 20 + off + j * ROWS.every;
    const ends = Math.sin((Math.PI * (j + off / ROWS.every)) / 7);
    L.put("swell", 60 + ((j * 67) % 90) - 90, y, { a: 0.7 * moving * ends });
  }
}

/** The king this near the water's edge (px): it reddens. */
const NEAR = 190;
/** How far the edge breathes in and out (px), and how fast (radians a second). */
const BREATH = { by: 5, rate: 1.1 };

/**
 * The water's edge the bubbles must not cross: there while the sea is out,
 * redder the nearer the king drifts, and gone once it is home.
 */
export function drawReefLine(L: PiecePool, state: Snapshot, reduced: boolean) {
  const rescue = state.raid?.story?.rescue;
  if (!rescue) return;
  const { king, islandAt } = rescue;
  const over = islandAt === undefined ? 0 : (state.time - islandAt) / 0.6;
  const shown = (1 - seaLevel(rescue, state.time)) * (1 - smooth(over));
  const near = king ? smooth(1 - (king.y - reefY) / NEAR) : 0;
  const pulse = reduced ? 1 : 0.82 + 0.18 * Math.sin(state.time * 6);
  const breath = reduced ? 0 : Math.sin(state.time * BREATH.rate);
  const { x, y } = FLOOD;
  const edge = y + BREATH.by * breath;
  // The sand it wets stays wet; the film and the lace slide over it, and an
  // older lace, further out, slides the other way.
  L.put(SHORE.wet, x, y, { a: shown });
  L.put(SHORE.film, x, edge, { a: shown });
  L.put(SHORE.old, x, y - BREATH.by * breath, {
    a: shown * (0.62 - 0.2 * breath),
  });
  L.put(SHORE.lace, x, edge, { a: shown });
  L.put(SHORE.danger, x, edge, { a: shown * near * pulse });
}

/** The mosaic rising as a fifth island, growing till everyone fits. */
export function drawFifthIsland(
  L: PiecePool,
  state: Snapshot,
  reduced: boolean,
) {
  const since = state.raid?.story?.rescue?.islandAt;
  if (since === undefined) return;
  const p = smooth((state.time - since) / island.grows);
  if (p <= 0) return;
  const { x, y } = mosaic,
    R = island.radius,
    s = reduced ? 1 : 0.3 + 0.7 * p,
    // Foam and shallows only once there is water to make them.
    level = seaLevel(state.raid!.story!.rescue, state.time);
  L.put(duneFoot(R), x, y, { s, a: p * (1 - level) });
  L.put(lagoonName.base(R), x, y, { s, a: p * level });
  L.put(lagoonName.body(R, FIFTH), x, y, { s, a: Math.min(1, p * 2) });
  const lap = reduced ? 0 : Math.sin(state.time * 1.4) * 0.01;
  L.put(lagoonName.foamA(R), x, y, { s: s * (1 + lap), a: level });
  L.put(lagoonName.foamB(R), x, y, {
    s: s * (1 - lap),
    rot: 0.4,
    a: 0.6 * level,
  });
}
