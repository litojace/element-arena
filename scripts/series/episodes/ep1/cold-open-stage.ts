/** Three heads round the box on the floor: they lean in, then jump back. */
import { alive, blinks } from "../../engine/acting";
import type { FigurePose } from "../../engine/figures";
import { playedBy } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, ease, jolt } from "../../engine/time";
import { openTreehouse, tallAt } from "../../places/treehouse";
import { COLD } from "./cold-open";

/** 0 while they lean in, 1 once the knock has thrown them back. */
const thrown = (t: number) => ease(t, COLD.knock + 0.03, COLD.knock + 0.24);
const placedAt = (t: number): Placed[] => {
  const back = thrown(t);
  return [
    {
      id: "voltkit",
      x: 606,
      y: 572 - 4 * back,
      tall: tallAt(592),
      shadow: true,
    },
    {
      id: "mossloth",
      x: 505 - 9 * back,
      y: 606,
      tall: tallAt(606),
      shadow: true,
    },
    {
      id: "pyranda",
      x: 706 + 15 * back,
      y: 606,
      tall: tallAt(606),
      shadow: true,
    },
  ];
};
const leaning =
  (facing: FigurePose["facing"], seed: number) =>
  (t: number): FigurePose => ({
    facing,
    mood: "normal",
    mouth: t > COLD.knock ? "eek" : "shut",
    act(s) {
      alive(s, t + seed, 3.2, 0.8);
      const back = thrown(t),
        start = jolt(t, COLD.knock + 0.03, 28, 6);
      const to = facing === "left" ? -1 : facing === "right" ? 1 : 0;
      s.spin(to * (0.12 - 0.24 * back));
      s.p.head.y += 5 * (1 - back) - 3 * back;
      s.p.head.rotation += to * 0.1 * (1 - back);
      s.p.ears.rotation += 0.12 * back;
      s.p.armL.rotation += 0.5 * back * (to || 1);
      s.p.armR.rotation -= 0.5 * back * (to || 1);
      s.move(0, -6 * Math.max(0, start));
      s.squash(1 - 0.05 * start, 1 + 0.08 * start);
      s.shut(blinks(t, [1.7 + seed * 0.05]));
    },
  });

export const coldOpenFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openTreehouse(studio, script, {
      boxNumber: 10,
      noTable: true,
      placedAt,
      poseAt: playedBy(
        script.name,
        {
          voltkit: leaning("down", 1),
          pyranda: leaning("left", 2),
          mossloth: leaning("right", 3),
        },
        () => undefined,
      ),
      boxAt: (t) => ({
        x: 606,
        y: 634,
        hop: 6 * bump(t, COLD.knock, COLD.knock + 0.15),
        tip:
          0.04 * jolt(t, COLD.knock, 46, 10) * (t > COLD.knock + 0.02 ? 1 : 0),
        lid: 5 * bump(t, COLD.knock, COLD.knock + 0.12),
      }),
      lampAt: (t) => ({ power: 0.86, swing: 0.02 * Math.sin(t * 1.5) }),
    }),
});
