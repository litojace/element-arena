// Dream Bubbles: a little piece of night in each, and a sheep to count. A
// popped one lets its sheep go.
import {
  SOMNARA,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { drawTornFilm } from "../kit/film";
import type { Landing } from "../kit/landings";
import { easeOut, hash, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Gone, Thing } from "../kit/vanished";
import { drawPoof, type OnBody, trunkOf } from "./clouds";
import { DREAM } from "./palette";

export const BLOW_LIFE = 0.6,
  POP_LIFE = 0.8;
/** The radius it is painted at (scripts/boss-skills/paint/dream-things.ts). */
const PAINTED = 24;
/** How high it floats (px). */
const FLOATS = 14;

function bubble(
  stage: Stage,
  { x, ground, up, body }: Omit<OnBody, "body"> & { body?: OnBody["body"] },
  radius: number,
  alpha: number,
  seed: number,
) {
  const swing = stage.sway * 3.6 + seed,
    size = radius / PAINTED;
  stage.put(
    `dream-${Math.floor(stage.sway * 4 + hash(seed) * 3) % 3}`,
    x,
    ground,
    up,
    {
      scale: size * (1 + 0.025 * Math.sin(swing)),
      tall: 1 - 0.05 * Math.sin(swing),
      alpha,
      clear: true,
      body,
    },
  );
  // It leaps from one side of its bubble to the other, and back.
  const leap = (stage.sway * 0.9 + hash(seed + 2)) % 2,
    u = leap % 1,
    back = leap >= 1;
  stage.put(
    u > 0.12 && u < 0.62 ? "sheep-0" : "sheep-1",
    x + (back ? -1 : 1) * (easeOut(Math.min(1, u / 0.7)) - 0.5) * 13 * size,
    ground + 0.4,
    up - 6 * size + 12 * size * Math.sin(Math.min(1, u / 0.7) * Math.PI),
    { scale: 0.86 * size, flip: back, alpha, clear: true, body },
  );
}
/** One swells at the end of its trunk. */
export function blowWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w);
  bubble(stage, trunkOf(stage), 5 + 21 * smooth(u), smooth(u * 5), w.id);
}
/** It is blown off: a burst of cloud where it hung. */
export function drawBlow(stage: Stage, { age }: Landing) {
  const { x, ground, up, body } = trunkOf(stage);
  drawPoof(stage, x, ground, 46, age / BLOW_LIFE, { alpha: 0.9, up, body });
}
export const dreamsNow = (stage: Stage): Thing[] =>
  (stage.state.raid!.dreamBubbles ?? []).map((b) => ({
    key: `dream-${b.id}`,
    kind: "dream",
    x: b.x,
    y: b.y,
    radius: SOMNARA.bubbles.radius,
  }));
export function drawDreams(stage: Stage, now: readonly Thing[]) {
  for (const b of now) {
    // Its shadow, so the eye knows how high it floats.
    stage.fx.floorSolid
      .fillStyle(DREAM.night[0], 0.3)
      .fillEllipse(
        b.x,
        b.y + b.radius + FLOATS,
        b.radius * 1.4,
        b.radius * 0.5,
      );
    bubble(
      stage,
      { x: b.x, ground: b.y, up: 0 },
      b.radius + 1,
      1,
      Number(b.key.slice(6)),
    );
  }
}
/** The skin tears, a wisp of cloud is left, and the sheep bounds off. */
export function drawPop(stage: Stage, g: Gone) {
  drawTornFilm(
    stage,
    g.x,
    g.y,
    g.radius,
    g.age,
    { arcs: 6, width: 3.6, colors: [DREAM.night[2], DREAM.rose] },
    g.seed,
  );
  drawPoof(stage, g.x, g.y + g.radius * 0.6, 32, g.age / 0.5);
  const u = g.age / POP_LIFE,
    way = hash(g.seed) > 0.5 ? 1 : -1;
  if (u < 1)
    stage.put(
      u < 0.7 ? "sheep-0" : "sheep-1",
      g.x + way * 46 * u,
      g.y + g.radius + FLOATS,
      g.radius + 58 * 4 * u * (1 - u) * (1 - 0.4 * u),
      {
        scale: 1.15,
        flip: way < 0,
        alpha: smooth((1 - u) / 0.35),
        clear: true,
      },
    );
}
