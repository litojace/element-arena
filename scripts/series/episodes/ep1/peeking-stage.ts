/** By the ember: one eye out of the tail, one ear on the box. */
import {
  alive,
  blinks,
  effort,
  speaking,
  type Speaks,
} from "../../engine/acting";
import type { FigurePose } from "../../engine/figures";
import { playedBy } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, ease } from "../../engine/time";
import { openTreehouse, tallAt } from "../../places/treehouse";
import { TABLE } from "../../props/furniture";

const FEET = 612;
const placedAt = (): Placed[] => [
  {
    id: "voltkit",
    x: 578,
    y: TABLE.top - 27,
    tall: tallAt(578),
    shadow: false,
  },
  {
    id: "mossloth",
    x: 482,
    y: FEET,
    tall: tallAt(FEET),
    before: true,
    shadow: true,
  },
  {
    id: "pyranda",
    x: 712,
    y: FEET,
    tall: tallAt(FEET),
    wound: true,
    before: true,
    shadow: true,
  },
];
function voltkit(t: number, speaks: Speaks): FigurePose {
  const caught = ease(t, 12.3, 12.6);
  return {
    facing: "down",
    mood: "normal",
    mouth: speaks(t, "voltkit") ?? "shut",
    act(s) {
      alive(s, t, 2.6, 0.7);
      const says = effort(speaks, t, "voltkit");
      // Its ear flat on the lid, from first to last.
      s.spin(0.13);
      s.p.head.rotation += 0.55 + 0.05 * Math.sin(t * 1.3);
      s.p.head.x += 5;
      s.p.head.y += 3 - 0.8 * says;
      s.p.armR.rotation = -0.9;
      s.p.armL.rotation = 0.3 + 0.5 * says * (1 - caught);
      s.p.ears.rotation = 0.04 * Math.sin(t * 5);
      // "Don't peek": eyes shut with great dignity.
      const proud = ease(t, 7, 7.3) * (1 - ease(t, 8.8, 9.2));
      s.shut(Math.max(proud, blinks(t, [5.6, 10.6, 12.4, 12.75, 15.6])));
    },
  };
}
const pyranda = (t: number, speaks: Speaks): FigurePose => ({
  facing: "down",
  mood: "normal",
  mouth: "own",
  only: ["earFar", "legL", "legR"],
  act(s) {
    const says = effort(speaks, t, "pyranda");
    s.p.ears.rotation = Math.sin(t * 2.2) * 0.05 + 0.08 * says;
    s.p.head.y = -1 - 1.4 * says;
  },
});
const mossloth = (t: number): FigurePose => ({
  facing: "right",
  mood: "normal",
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
      poseAt: playedBy(
        script.name,
        { voltkit, pyranda, mossloth },
        speaking(script),
      ),
      boxAt: () => ({ hop: 0, tip: 0, lid: 0 }),
      lampAt: (t) => ({ power: 0, swing: 0.02 * Math.sin(t * 1.5) }),
      emberAt: (t) =>
        1.06 + 0.05 * Math.sin(t * 3.1) + 0.03 * Math.sin(t * 7.7),
      peekAt: (t) => ease(t, 0.5, 1.1),
    }),
});
