/** By the ember: one eye out of the tail, one ear on the box. */
import { alive, blinks, effort, type Speaks } from "../../engine/acting";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, ease } from "../../engine/time";
import { openTreehouse, tallAt } from "../../places/treehouse";
import { PEEK } from "./peeking";

const FEET = 612;
/** The lid's top, where the ear lies on it. */
const LID = { x: 607, y: 496 } as const;
/** How far the body leans over to it, in radians. */
const LEANS = 0.5;
const placedAt = (t: number): Placed[] => [
  {
    id: "voltkit",
    // Bent over the lid: its neck comes out right behind the chin.
    x: 587,
    y: 519,
    turn: LEANS,
    tall: tallAt(578),
    shadow: false,
    listens: {
      ...LID,
      turn: 1.78 + 0.02 * Math.sin(t * 1.3),
      lift: 0.5 + 0.5 * Math.sin(t * 2.6),
    },
  },
  {
    id: "mossloth",
    // (Between those two shots nobody's nose is in the picture.)
    x: t >= PEEK.back && t < PEEK.close ? 432 : 405,
    y: FEET,
    tall: tallAt(FEET),
    before: true,
    shadow: true,
  },
  {
    id: "pyranda",
    x: 719,
    y: FEET,
    tall: tallAt(FEET),
    wound: true,
    before: true,
    shadow: true,
  },
];
function voltkit(t: number, speaks: Speaks): Acting {
  const caught = ease(t, 12.3, 12.6);
  return {
    facing: "down",
    mouth: speaks(t, "voltkit") ?? "shut",
    act(s) {
      // Its head stays on the lid, from first to last (`listens` above).
      s.p.body.y += 0.4 * Math.sin(t * 2.6);
      const says = effort(speaks, t, "voltkit");
      // Its shoulder is low on its chest, bent as it is; the paw is on the lid.
      s.p.armL.x += 4;
      s.p.armL.y += 3;
      s.p.armL.rotation = -LEANS - 1.05 + 0.1 * says * (1 - caught);
      s.p.tail.rotation = 0.1 * Math.sin(t * 1.9);
      // "Don't peek": eyes shut with great dignity.
      const proud = ease(t, 7, 7.3) * (1 - ease(t, 8.8, 9.2));
      s.shut(Math.max(proud, blinks(t, [5.6, 10.6, 12.4, 12.75, 15.6])));
    },
  };
}
const pyranda = (t: number, speaks: Speaks): Acting => ({
  facing: "down",
  mouth: "own",
  only: ["earFar", "legL", "legR"],
  act(s) {
    const says = effort(speaks, t, "pyranda");
    s.p.ears.rotation = Math.sin(t * 2.2) * 0.05 + 0.08 * says;
    s.p.head.y = -1 - 1.4 * says;
  },
});
const mossloth = (t: number): Acting => ({
  facing: "right",
  mouth: "own",
  act(s) {
    alive(s, t, 1.3, 1.1);
    s.p.head.rotation += 0.05 * bump(t, 9.8, 13);
    s.shut(blinks(t, [2.1, 6, 11.2, 15], 0.42));
  },
});

export const peekingFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openTreehouse(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: () => ({ hop: 0, tip: 0, lid: 0 }),
      lampAt: (t) => ({ power: 0, swing: 0.02 * Math.sin(t * 1.5) }),
      emberAt: (t) =>
        1.06 + 0.05 * Math.sin(t * 3.1) + 0.03 * Math.sin(t * 7.7),
      peekAt: (t) => ease(t, 0.5, 1.1),
    }),
});
