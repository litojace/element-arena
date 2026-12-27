/** The slow night: Voltkit paces the table, Pyranda hugs the chestnuts,
 *  Mossloth sits and says nothing. */
import {
  alive,
  blinks,
  effort,
  seated,
  speaking,
  stride,
  type Speaks,
} from "../../engine/acting";
import type { FigurePose } from "../../engine/figures";
import { playedBy } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, clamp, ease, jolt, mix } from "../../engine/time";
import { openTreehouse, tallAt } from "../../places/treehouse";
import { TABLE } from "../../props/furniture";
import { SLOW } from "./slow-day";

const FEET = 612;
/** Voltkit's way along the table: from, to, and the x they go to. */
const PACES = [
  { from: 0.2, to: 2.1, x: 624 },
  { from: 2.6, to: 4.5, x: 570 },
  { from: 5.9, to: 7.3, x: 598 },
  { from: 10.2, to: 11.8, x: 572 },
  { from: 12.2, to: 13.6, x: 606 },
] as const;
const START_X = 572;
function paceAt(t: number) {
  let x: number = START_X;
  for (const p of PACES) {
    if (t < p.from) break;
    const k = clamp((t - p.from) / (p.to - p.from));
    if (k < 1)
      return { x: mix(x, p.x, k), way: Math.sign(p.x - x), walks: true };
    x = p.x;
  }
  return { x, way: 0, walks: false };
}

const placedAt = (t: number): Placed[] => [
  {
    id: "voltkit",
    x: paceAt(t).x,
    y: TABLE.top + 5,
    tall: tallAt(592),
    before: true,
    shadow: true,
  },
  {
    id: "mossloth",
    x: 486,
    y: FEET,
    tall: tallAt(FEET),
    before: true,
    shadow: true,
  },
  {
    id: "pyranda",
    x: 736,
    y: FEET,
    tall: tallAt(FEET),
    before: true,
    shadow: true,
    holds: { what: "chestnuts", x: 0, y: -25, under: ["armL", "armR"] },
  },
];
/** All three stop breathing at the knock. */
const held = (t: number) => ease(t, SLOW.knock, SLOW.knock + 0.2);

function voltkit(t: number, speaks: Speaks): FigurePose {
  const { way, walks } = paceAt(t);
  const toPyranda = t > 7.2 && t < 10.1;
  return {
    facing: walks ? (way > 0 ? "right" : "left") : toPyranda ? "right" : "down",
    mood: "normal",
    mouth: speaks(t, "voltkit") ?? (t > SLOW.knock ? "eek" : "shut"),
    act(s) {
      alive(s, t, 3.1, 1 - held(t));
      if (walks) stride(s, t, 2.6, 0.36);
      const says = effort(speaks, t, "voltkit");
      s.p.head.y -= 1.2 * says;
      s.p.tail.rotation = Math.sin(t * 3.6) * 0.14 * (1 - held(t));
      if (!walks) {
        s.p.armL.rotation += 0.12 + 0.35 * says;
        s.p.armR.rotation -= 0.12 + 0.35 * says;
      }
      s.shut(blinks(t, [1.2, 5.2, 8.9, 12.1]));
      const start = jolt(t, SLOW.knock, 30, 7);
      s.move(0, -7 * Math.max(0, start));
      s.squash(1 - 0.06 * start, 1 + 0.09 * start);
      s.p.ears.rotation += 0.12 * held(t);
    },
  };
}
function pyranda(t: number, speaks: Speaks): FigurePose {
  return {
    facing: "down",
    mood: "normal",
    mouth: speaks(t, "pyranda") ?? (t > SLOW.knock ? "eek" : "shut"),
    act(s) {
      alive(s, t, 2.7, 0.9 * (1 - held(t)));
      // Both arms round the bag; tighter after "you ate the sandwich".
      const guilty = ease(t, 9.4, 10.2) * (1 - ease(t, 13.2, 14));
      s.p.armL.rotation = -0.55 - 0.12 * guilty;
      s.p.armR.rotation = 0.55 + 0.12 * guilty;
      s.p.armL.x += 3;
      s.p.armR.x -= 3;
      const looks = ease(t, 2.4, 3) * (1 - ease(t, 9.3, 9.8));
      s.p.head.rotation += -0.07 * looks + 0.12 * guilty;
      s.p.head.y += 2.2 * guilty;
      s.p.ears.rotation =
        0.05 * Math.sin(t * 2) + 0.14 * guilty + 0.15 * held(t);
      s.p.tail.rotation = Math.sin(t * 1.8) * 0.07;
      s.shut(blinks(t, [1.9, 4.8, 8.1, 10.3, 12.7]));
      const start = jolt(t, SLOW.knock + 0.03, 32, 7);
      s.move(0, -5 * Math.max(0, start));
      s.squash(1 - 0.05 * start, 1 + 0.07 * start);
    },
  };
}
function mossloth(t: number): FigurePose {
  return {
    facing: "right",
    mood: "normal",
    mouth: "own",
    act(s) {
      seated(s, "mossloth");
      alive(s, t, 1.3, 1 - held(t));
      // Follows the pacing with its head, half a second late.
      s.p.head.rotation += ((paceAt(t - 0.5).x - 600) / 100) * 0.05;
      s.p.head.rotation += 0.05 * bump(t, SLOW.knock + 0.5, SLOW.knock + 2);
      s.shut(blinks(t, [2.7, 6.4, 9.8, 13.1], 0.42));
    },
  };
}
/** The knock shakes the lamp: it dips twice, softly, and steadies. */
const lampAt = (t: number) => ({
  power:
    1 -
    0.04 * Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 1.9)) -
    0.42 * bump(t, SLOW.knock + 0.1, SLOW.knock + 0.75) -
    0.26 * bump(t, SLOW.knock + 1, SLOW.knock + 1.6),
  swing:
    0.025 * Math.sin(t * 1.5) +
    0.05 *
      (t > SLOW.knock ? Math.exp(-(t - SLOW.knock) * 0.7) : 0) *
      Math.sin((t - SLOW.knock) * 4),
});

export const slowDayFilm = (script: SceneScript): SceneFilm => ({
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
      boxAt: () => undefined,
      lampAt,
    }),
});
