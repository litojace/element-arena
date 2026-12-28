// Its marshmallow, on the end of a skewer that lies along x: golden on one
// side as it is turned; singed, blistered and sagging; or a black lump that is
// on fire. It is round, so its turning shows in what lies on it.
import { smooth, type Rgb } from "../kit/color";
import { cell, rough } from "../kit/noise";
import { blend, tones } from "../kit/solid";
import { vec, viewAt } from "../kit/view";
import type { Ctx } from "../kit/brush";
import type { Field } from "../own-kit/field";
import { added, finished, litIn } from "../own-kit/light";
import { paintField } from "../own-kit/march";

export const ROASTS = ["golden", "singed", "black"] as const;
export type Roast = (typeof ROASTS)[number];
/** How many drawings a full turn of it has. */
export const TURNS = 8;

const LONG = 19,
  ROUND = 16,
  SOFT = 9;
/** A soft drum along x; `sags`: how far a melting one droops; `lumpy`. */
const drum =
  (sags: number, lumpy: number): Field =>
  (x, y, z) => {
    const droop = y + sags * (1 - (x / LONG) ** 2 * 0.4) * (y < 0 ? 0.55 : 0.1),
      along = Math.abs(x) - (LONG - SOFT),
      out = Math.hypot(droop, z) - (ROUND - SOFT),
      lump =
        lumpy * (rough({ x: x * 0.13, y: y * 0.13, z: z * 0.13 }, 21) - 0.5);
    return (
      (Math.min(Math.max(along, out), 0) +
        Math.hypot(Math.max(along, 0), Math.max(out, 0)) -
        SOFT +
        lump) *
      0.85
    );
  };
const FORMS: Record<Roast, Field> = {
  golden: drum(0, 0),
  singed: drum(6, 4),
  black: drum(3, 11),
};
const VIEW = viewAt(0, 0, 0),
  lightOn = litIn(VIEW);
const WHITE = tones(["#b98a72", "#e8c6a6", "#fff0dc", "#fffaf0", "#ffffff"]),
  GOLD = tones(["#7a3a12", "#b5691f", "#e59b3c", "#ffc873", "#ffe6ae"]),
  BROWN = tones(["#3a160c", "#6e3012", "#a85a24", "#d58d48", "#f3c48a"]),
  BLACK = tones(["#120a0c", "#241519", "#40282a", "#6a4844", "#a48478"]);

/** How far round it is toasted: its least done side, and where it browns. */
const DONE = {
  golden: { from: -0.5, browns: 0.5 },
  singed: { from: 0.06, browns: 0.5 },
};

export function paintMallow(ctx: Ctx, roast: Roast, turned: number) {
  const form = FORMS[roast],
    spin = turned * Math.PI * 2;
  paintField(ctx, form, VIEW, (hit): Rgb => {
    const { x, y, z } = hit.p,
      lit = lightOn(hit),
      round = Math.atan2(y, z) + spin,
      // A place on it that goes round with it.
      own = vec(x * 0.12, Math.sin(round) * 1.9, Math.cos(round) * 1.9),
      mottled = rough(own, 7) - 0.5,
      soft = { soft: 0.35 };
    if (roast === "black") {
      const { gap } = cell({
          x: own.x * 0.62,
          y: own.y * 0.55,
          z: own.z * 0.55,
        }),
        crack = smooth(0.11, 0.02, gap),
        coal = finished(BLACK, lit, {
          soft: 0.6,
          rim: [255, 120, 40],
          back: 0.7,
        });
      return added(
        blend(coal, [255, 112, 24], crack),
        [255, 220, 110],
        crack * crack * 0.6,
      );
    }
    // Toasted all round, one side of it more than the other.
    const done = Math.cos(round) * 0.5 + 0.5 + mottled * 0.9,
      { from, browns } = DONE[roast],
      gold = smooth(from, from + 0.34, done),
      brown = smooth(browns, browns + 0.4, done),
      c = blend(finished(WHITE, lit, soft), finished(GOLD, lit, soft), gold);
    if (roast === "golden")
      return blend(c, finished(BROWN, lit, soft), brown * 0.55);
    // Singed: brown nearly all round, black in patches, with pale blisters.
    const { near, id } = cell({ x: own.x * 1.6, y: own.y, z: own.z }, 4),
      blister = id > 0.62 ? smooth(0.34, 0.2, near) : 0,
      black = smooth(0.72, 0.9, done);
    return blend(
      blend(
        blend(c, finished(BROWN, lit, soft), Math.max(gold * 0.6, brown)),
        finished(BLACK, lit, soft),
        black * 0.66,
      ),
      finished(GOLD, lit, soft),
      blister * (1 - black) * 0.7,
    );
  });
}
