/**
 * Pearlwater Shallows' pictures (docs/story-scenery.md; chapter 2's
 * backdrops, docs/story/chapter-2.md on claude/story-design), painted by
 * scripts/story-paint as the Vale's are, at the same frame:
 *
 * - `shallows-far`: the sky, the sea, the reef and Tidelotl's idol, opaque;
 * - `shallows-clouds`: the near cotton clouds, drifting over it;
 * - `shallows-wide`: the Flats at low tide, the Wreck, Driftdock with its
 *   boats on the roofs, the boardwalk the cast stands on;
 * - `shallows-ladder`: near, the ladder's head and its coil of rope.
 *
 * Composition (parts of the width): what panel 1 shows of the Wreck and
 * the first house lies inside a desktop panel's crop too; behind the cast
 * only what is low and far.
 */
import { FRAME, HORIZON } from "../vale-frame";
import type { Ctx } from "./brush";
import {
  DECK_TOP,
  boardwalk,
  flats,
  moorings,
  strandline,
} from "./shallows-flats";
import { DRIFTDOCK } from "./shallows-driftdock";
import { IDOL_FROM, IDOL_X, idol } from "./shallows-idol";
import { SHALLOWS } from "./shallows-palette";
import {
  idolReef,
  reefRock,
  shallowsClouds,
  shallowsSea,
  shallowsSky,
} from "./shallows-sea";
import {
  LADDER_SIZE,
  hangingWeed,
  ladderHead,
  stiltHouse,
} from "./shallows-village";
import { shipAnchor, wreck } from "./shallows-hull";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** The bay and the idol out in it, as big as it looks from `from`. */
function far(c: Ctx, from: keyof typeof IDOL_FROM) {
  const size = IDOL_FROM[from],
    k = size / IDOL_FROM.driftdock;
  shallowsSky(c);
  shallowsSea(c, HY + 130);
  // The rest lies under the middle layer.
  c.fillStyle = `rgb(${SHALLOWS.sand.join(",")})`;
  c.fillRect(0, HY + 128, W, H - HY - 128);
  // The reef's rocks, thinning with distance, then the idol on its own.
  for (const [k, dy, w, h, seed, haze] of [
    [0.06, 20, 150, 34, 11, 0.4],
    [0.2, 24, 110, 22, 12, 0.4],
    [0.4, 18, 120, 20, 13, 0.45],
    [0.45, 28, 80, 26, 14, 0.36],
    [0.62, 30, 130, 30, 15, 0.34],
    [0.68, 18, 90, 18, 16, 0.45],
    [0.9, 26, 170, 38, 17, 0.36],
  ] as const)
    reefRock(c, W * k, HY + dy, w, h, seed, haze);
  idolReef(c, W * IDOL_X, HY + 34 * k, 330 * k, 0.24);
  idol(c, W * IDOL_X, HY + 22 * k, size, 0.16);
}

function wide(c: Ctx) {
  flats(c);
  strandline(c, 201);
  wreck(c, W * 0.262, HY + 104, 470);
  shipAnchor(c, W * 0.352, HY + 128, 92);
  for (const house of DRIFTDOCK) stiltHouse(c, house);
  hangingWeed(c, W * 0.662, DECK_TOP - 315, 62, 212);
  boardwalk(c);
  moorings(
    c,
    [0.03, 0.105, 0.18, 0.31, 0.4, 0.49, 0.58, 0.67].map((k) => k * W),
  );
}

const sky = (from: keyof typeof IDOL_FROM) => ({
  w: W,
  h: H,
  opaque: true,
  scale: DEN_SCALE,
  paint: (c: Ctx) => far(c, from),
});

export const SHALLOWS_SET = {
  id: "shallows",
  pictures: {
    "shallows-far": sky("driftdock"),
    "shallows-far-wreck": sky("wreck"),
    "shallows-clouds": {
      w: W,
      h: Math.round(H * 0.5),
      scale: DEN_SCALE,
      paint: shallowsClouds,
    },
    "shallows-wide": { w: W, h: H, scale: DEN_SCALE, paint: wide },
    "shallows-ladder": { ...LADDER_SIZE, scale: DEN_SCALE, paint: ladderHead },
  },
  soft: {
    "shallows-far-soft": { from: "shallows-far", blur: 14 },
  },
} satisfies ScenerySet;
