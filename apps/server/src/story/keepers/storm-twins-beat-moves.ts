/**
 * How the raiders move in chapter 7's phase, "One Beat"
 * (storm-twins-beat.ts): Coilemur on Crackle, striking on the beat; Voltkit
 * on Coilemur's tail, counting; and a bot in the player's seat, for the
 * balance runs. Each jumps the ribbon as it comes.
 */
import {
  blankInput,
  normalize,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import {
  stormSegmentDistance,
  type StormPoint,
} from "../../../../../packages/shared/src/raid-storm-twins.js";
import type { OneBeatState } from "../../../../../packages/shared/src/story/one-beat.js";
import type { StormTwinsArena } from "../../raid-storm-twins.js";
import { walkTo } from "./ally-moves.js";

/** From a twin's middle: Coilemur's place, and Voltkit's behind it, their names clear of each other (px). */
const PLACE = { striker: 108, tail: 125 };
/** Coilemur's swipe lands on the tick after it is asked for (s). */
const SWIPE_LEAD = 0.05;

/** On the far side of `twin` from the other, `out` px from its middle. */
function beyond(room: StormTwinsArena, twin: Fighter, out: number): StormPoint {
  const other = room.twins().find((t) => t !== twin)!;
  const d = normalize(twin.x - other.x || 1, twin.y - other.y);
  return { x: twin.x + d.x * out, y: twin.y + d.y * out };
}

/** The ribbon is about to touch this raider: jump it. */
const jumps = (room: StormTwinsArena, bot: Fighter) => {
  const points = room.raid.stormBeam?.points;
  return !!points
    ?.slice(1)
    .some((p, i) => stormSegmentDistance(bot, points[i], p) < 95);
};

/** Coilemur stays on Crackle, and strikes it as the ribbon is at its fullest. */
export function strikeCrackle(
  room: StormTwinsArena,
  bot: Fighter,
  beat: OneBeatState,
): Input {
  const [, crackle] = room.twins();
  const still = { ...blankInput(), aimX: crackle.x, aimY: crackle.y };
  const due = beat.at - SWIPE_LEAD;
  return {
    ...walkTo(bot, still, beyond(room, crackle, PLACE.striker)),
    jump: jumps(room, bot),
    basic: room.time >= due && room.time < beat.at + 0.15,
  };
}

/** Voltkit, on Coilemur's tail: it watches, and counts. */
export function keepTail(
  room: StormTwinsArena,
  bot: Fighter,
  beat: OneBeatState,
): Input {
  const twin = room.twins()[1];
  const still = { ...blankInput(), aimX: twin.x, aimY: twin.y };
  if (beat.rangAt !== undefined) return still;
  return {
    ...walkTo(bot, still, beyond(room, twin, PLACE.striker + PLACE.tail)),
    jump: jumps(room, bot),
  };
}

/**
 * A bot in the player's seat (the balance runs), as a person would play it:
 * near Fizz, out of the lane, over the ribbon, one strike a beat, off by up
 * to `off` seconds.
 */
const SEAT_BOT = { off: 0.6, near: 0.7, far: 300 };
export function playerSeat(room: StormTwinsArena) {
  const early = () => (room.random() * 2 - 1) * SEAT_BOT.off;
  let off = early();
  let struck = false;
  return {
    nextBeat() {
      off = early();
      struck = false;
    },
    play(bot: Fighter, beat: OneBeatState): Input {
      const [fizz] = room.twins();
      const { basic } = room.kit(bot);
      const gap = Math.hypot(fizz.x - bot.x, fizz.y - bot.y);
      const flies = basic.speed ? Math.max(0, gap - 56) / basic.speed : 0;
      const still: Input = {
        ...blankInput(),
        aimX: fizz.x,
        aimY: fizz.y,
        jump: jumps(room, bot),
      };
      if (!struck && room.time >= beat.at + off - flies) {
        struck = true;
        still.basic = true;
      }
      const lane = room.raid.warnings.find(
        (w) =>
          w.kind === "twin-rush" &&
          stormSegmentDistance(bot, w, { x: w.tx, y: w.ty }) <
            w.radius + room.hitRadius(bot) + 20,
      );
      if (lane) {
        const d = normalize(lane.tx - lane.x, lane.ty - lane.y);
        return { ...still, dx: -d.y, dy: d.x };
      }
      const out = Math.min(SEAT_BOT.far, basic.range * SEAT_BOT.near);
      return walkTo(bot, still, beyond(room, fizz, Math.max(100, out)));
    },
  };
}
