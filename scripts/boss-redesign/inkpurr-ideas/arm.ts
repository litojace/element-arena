// An arm that grows out of a body: the two are painted as one solid, and the
// arm's piece keeps only what rises over the body's own skin.
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { smooth } from "../../../apps/client/src/boss-redesign/kit/color";
import type {
  Vec,
  View,
} from "../../../apps/client/src/boss-redesign/kit/view";
import { flow, type Field } from "./field";
import { paintField } from "./march";
import { outlined } from "./piece";
import { wetInk, type Glow } from "./wet-ink";

export function paintArm(
  ctx: Ctx,
  view: View,
  body: Field,
  arm: Field,
  shoulder: Vec,
  reach: number,
  glow?: Glow,
) {
  const both = flow([
    [body, 0.1],
    [arm, 15],
  ]);
  outlined(
    ctx,
    2.4,
    (c) =>
      paintField(
        c,
        both,
        view,
        (hit) => {
          const over = body(hit.p.x, hit.p.y, hit.p.z);
          // Solid ink in front of the light, as clear as the body at its root.
          return wetInk(hit, glow, {
            body: both,
            clear: 1 - smooth(0.5, 11, over),
            // The glint sits on the paw, not on the slope of the shoulder.
            gloss: smooth(13, 21, over),
          });
        },
        { shows: ({ p }) => smooth(0.15, 2.2, body(p.x, p.y, p.z)) },
      ),
    { ...view.at(shoulder), r: reach },
  );
}
