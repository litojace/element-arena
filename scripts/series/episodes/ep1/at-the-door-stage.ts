/** At the door: nobody, then the three of them round the box. */
import { alive, blinks, effort, type Speaks } from "../../engine/acting";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, clamp, ease } from "../../engine/time";
import { openDoorway, tallAt } from "../../places/doorway";
import { AT_DOOR } from "./at-the-door";

const BOX = { x: 630, y: 567 } as const;

function placedAt(t: number): Placed[] {
  if (t < AT_DOOR.together) return [];
  const comes = 1 - ease(t, AT_DOOR.together - 0.1, AT_DOOR.together + 0.55);
  // The other two leave the reader room while the tag is read.
  const apart = t >= AT_DOOR.toTag && t < AT_DOOR.back ? 78 : 0;
  return [
    // Over the box in one bound, out on the step behind it.
    {
      id: "voltkit",
      x: 631,
      y: 552 - 26 * bump(t, AT_DOOR.together, AT_DOOR.together + 0.45),
      tall: tallAt(592),
      shadow: true,
    },
    {
      id: "mossloth",
      x: 508 - 40 * comes - apart,
      y: 628,
      tall: tallAt(622),
      before: true,
      shadow: true,
    },
    {
      id: "pyranda",
      x: 744 + 30 * comes + apart,
      y: 628,
      tall: tallAt(622),
      before: true,
      shadow: true,
    },
  ];
}
function voltkit(t: number, speaks: Speaks): Acting {
  const joy = 1 - ease(t, 12.8, 13.5);
  return {
    facing: "down",
    mouth: speaks(t, "voltkit") ?? "shut",
    act(s) {
      alive(s, t, 3.3, 1);
      const says = effort(speaks, t, "voltkit");
      // Fluffed up with joy: arms high, bouncing on the spot.
      const hop = Math.abs(Math.sin((t - AT_DOOR.together) * 6.4)) * joy;
      s.move(0, -6 * hop);
      s.squash(1 + 0.05 * joy - 0.03 * hop, 1 + 0.04 * hop);
      s.p.armL.rotation = 0.14 + 1.5 * joy + 0.2 * says;
      s.p.armR.rotation = -0.14 - 1.5 * joy - 0.2 * says;
      s.p.ears.rotation = Math.sin(t * 8) * 0.06 * joy;
      s.p.tail.rotation = Math.sin(t * 7) * 0.2 * joy;
      // Bends over the box to read it out, then looks to Mossloth.
      const reads = ease(t, 14.8, 15.3) * (1 - ease(t, 19.6, 20.1));
      const turns = ease(t, 20.3, 20.8);
      s.p.head.y += 1.5 * reads;
      s.p.head.rotation -= 0.09 * turns;
      s.shut(blinks(t, [14.1, 19.8, 21.3, 23.2]));
    },
  };
}
function pyranda(t: number, speaks: Speaks): Acting {
  return {
    facing: "left",
    mouth: speaks(t, "pyranda") ?? "own",
    act(s) {
      alive(s, t, 3, 0.9);
      const reads = ease(t, 12.7, 13.4) * (1 - ease(t, 15.2, 16));
      s.spin(-0.1 * reads + 0.03);
      s.p.head.y += 1.6 * reads;
      s.p.ears.rotation = 0.06 + 0.04 * Math.sin(t * 2.2);
      s.p.armL.rotation += 0.35 * reads;
      s.p.tail.rotation = Math.sin(t * 1.9) * 0.08;
      s.shut(blinks(t, [12.2, 14.9, 20.6, 22.7]));
    },
  };
}
function mossloth(t: number, speaks: Speaks): Acting {
  return {
    facing: "right",
    mouth: speaks(t, "mossloth") ?? "own",
    act(s) {
      alive(s, t, 1.35, 1.1);
      s.p.head.rotation += 0.05 * bump(t, 19.7, 22);
      s.p.head.y += 0.9 * effort(speaks, t, "mossloth");
      s.shut(blinks(t, [11.8, 14.5, 22.6], 0.42));
    },
  };
}
/** One flash: it swells in a tenth of a second and is a second dying. */
const lightningAt = (t: number) => {
  const age = t - AT_DOOR.lightning;
  return age < 0
    ? 0
    : clamp(age / 0.1) * Math.exp(-Math.max(0, age - 0.25) * 2.6);
};

/** How much further the door drifts, as a share of its swing. */
const DRIFTS = 0.12;

export const atTheDoorFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openDoorway(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: () => ({ ...BOX, hop: 0, tip: 0, lid: 0 }),
      doorAt: (t) => ({
        // It drifts on while the box is looked at: with all three in the
        // picture, no half of a knob is left at its edge.
        open:
          ease(t, ...AT_DOOR.opens) +
          DRIFTS * ease(t, AT_DOOR.toBox, AT_DOOR.together),
        // Turned, let go of once the door swings, and back with a spring.
        knob:
          1.25 * ease(t, ...AT_DOOR.turns) * (1 - ease(t, ...AT_DOOR.lets)) -
          0.16 * bump(t, AT_DOOR.lets[1] - 0.1, AT_DOOR.lets[1] + 0.3) +
          0.05 * Math.sin(t * 23) * bump(t, ...AT_DOOR.turns),
      }),
      lampAt: (t) =>
        (t < AT_DOOR.toBox || t >= AT_DOOR.together ? 0.92 : 0.5) -
        0.05 * Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 1.9)),
      lightningAt,
    }),
});
