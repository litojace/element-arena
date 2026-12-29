/** In the page: each of the cast on its way in the film's clothes, for three
 *  seconds. For draw-bent.mts. */
import { alive, onItsWay } from "../../../engine/acting";
import { strides } from "../../../engine/arm-poses";
import type { FigurePose } from "../../../engine/figures";
import { gaitAt, runOver } from "../../../engine/gait";
import type { Placed } from "../../../engine/stage";
import { RIG_TALL } from "../../../engine/studio";
import { swung } from "../../../engine/tail-moves";
import type { Who } from "./dressed";
import { openDressed, strip } from "./dressed-studio";

const GROUND = "#8296a9",
  MARKS = "#5d7185";
const WALK = { seconds: 3, fps: 8 } as const;
/** In the picture: its foot's line, its height, and how far it gets in a
 *  second. */
const AT = { y: 620, tall: 460, from: 250, goes: 118 } as const;
/** A walk's steps, in rig units: a foot is down for more than half its way. */
const STEPS = { step: 9.6, reach: 5.7, rises: 0.9 } as const;
/** What the strip has of the picture, about whoever walks. */
const CUT = { wide: 460, over: 560, high: 640 } as const;
const COLUMNS = 6;
const TAIL_SWINGS = 7;

export async function drawWalk(who: Who) {
  const { studio, draw } = await openDressed(who),
    { c, canvas } = studio,
    size = AT.tall / RIG_TALL,
    xAt = (t: number) => AT.from + AT.goes * t,
    way = runOver({ from: xAt(-2), to: xAt(WALK.seconds + 1), size, ...STEPS });
  const gaitOf = (t: number) =>
    gaitAt(way, { x: xAt(t), y: AT.y, size }, "right");
  const poseAt = (t: number): FigurePose => ({
    ...({ facing: "right", mood: "normal", mouth: "shut" } as const),
    empty: true,
    act(s) {
      alive(s, t, 1.6, 0.7);
      onItsWay(s, gaitOf(t));
    },
  });
  const placedAt = (t: number): Placed => {
    const { legs, swing } = gaitOf(t),
      own = studio.tails?.ownBends(who, "right");
    return {
      ...{ id: who, x: xAt(t), y: AT.y, tall: AT.tall, legs },
      arms: strides(who, swing),
      tail: own && swung({ bends: own }, TAIL_SWINGS * swing),
    };
  };
  const frames = WALK.seconds * WALK.fps,
    sheet = strip(frames, COLUMNS, CUT.wide, CUT.high);
  for (let i = 0; i < frames; i++) {
    const t = i / WALK.fps,
      x = xAt(t);
    draw(t, poseAt, placedAt, () => {
      c.fillStyle = GROUND;
      c.fillRect(0, AT.y + 6, canvas.width, canvas.height);
      // (Marks on the ground, so that a foot that slides would show.)
      c.fillStyle = MARKS;
      for (let mark = 0; mark < canvas.width; mark += 50)
        c.fillRect(mark, AT.y + 14, 4, 22);
      studio.contactShadow(x, AT.y + 8, 80, 0.4);
    });
    sheet.add(i, canvas, x - CUT.wide / 2, AT.y - CUT.over);
  }
  return sheet.url();
}
