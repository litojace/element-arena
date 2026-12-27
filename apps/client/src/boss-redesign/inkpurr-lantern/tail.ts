// His tail: ink running the wrong way. It leaves him thick, swings out and
// back, thins to a thread and pours up into the crescent.
import type { Ctx } from "../kit/brush";
import { smooth } from "../kit/color";
import { blend, tones } from "../kit/solid";
import { VIEWS } from "../kit/view";
import type { Ramp } from "../kit/color";
import { paintCrescent } from "./crescent";
import { paintDrop } from "./drop";
import { curve, tube } from "./field";
import { lampLight } from "./body";
import { paintField } from "./march";
import { BODY, tailIn } from "./solids";
import { fromBehind } from "./seat";
import { wetInk } from "./wet-ink";

/** The crescent's radius, and how it hangs: its horns up and in. */
export const MOON = { r: 26, turn: -0.64 };
/** How far along him the gold of a gilded one starts, and has filled it. */
const GILT = [0.3, 0.72] as const;

/** `gold`: what the ink turns to along a gilded one's tail. */
export function paintTail(ctx: Ctx, view: number, gold?: Ramp) {
  const { stream, moon, rising } = tailIn(view),
    // It swells and thins on its way, as a poured thread does.
    thread = tube(
      curve(stream, 24).map((p, i) => ({
        ...p,
        r: p.r * (1 + 0.05 * Math.sin(i * 0.27)),
      })),
    ),
    molten = gold && tones(gold),
    glow = lampLight(view, 1),
    V = VIEWS[view];
  paintField(
    ctx,
    thread.field,
    V,
    (hit) => {
      // Two bright currents climb it, twisting round.
      const { way, across } = thread.place(hit.p),
        current = (at: number, wide: number) =>
          Math.max(0, 1 - Math.abs(across - at) / wide),
        lift =
          0.3 *
          (current(0.5 * Math.sin(way * 9 + 0.5), 0.24) +
            0.7 * current(0.55 * Math.sin(way * 9 + 2.4), 0.15)),
        ink = wetInk(hit, glow, { lift });
      return molten
        ? blend(
            ink,
            wetInk(hit, undefined, { lift: lift + 0.25, tint: molten }),
            smooth(
              GILT[0],
              GILT[1],
              way + 0.12 * Math.sin(across * 3 + way * 20),
            ),
          )
        : ink;
    },
    {
      feel: 2.2,
      // From behind it grows out of his back: what is still in him is his.
      shows: ({ p }) =>
        fromBehind(view) ? smooth(0.15, 2.2, BODY(p.x, p.y, p.z)) : 1,
    },
  );
  paintCrescent(ctx, V.at(moon), MOON.r, MOON.turn);
  for (const { at, r } of rising) paintDrop(ctx, V.at(at), r, 1.3, true);
}
