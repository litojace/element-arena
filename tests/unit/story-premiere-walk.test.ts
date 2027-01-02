// The premiere's last picture (story/premiere/film.ts): you walk off down the
// lane, and your feet, the ground and the sound of your steps agree (owner,
// 1 Jan 2027: the walk slid along the road).
import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { Walk } from "../../apps/client/src/animation/walk";
import { gaitOf } from "../../apps/client/src/animation/walk-legs";
import { HOVERING } from "../../apps/client/src/creature-design";
import { farAt } from "../../apps/client/src/story/comic/comic-timing";
import {
  FOOTFALLS,
  OFF_YOU_GO,
} from "../../apps/client/src/story/premiere/film";

const you = OFF_YOU_GO.actors!.find((a) => a.who === "you")!,
  { at, ms, stepMs } = you.goesFar!;
const ON_FEET = (Object.keys(CHARACTERS) as CharacterId[]).filter(
  (id) => !HOVERING.includes(id),
);
const FPS = 60;

/** When each foot of `id` lands, and how far a foot that is down slides over
 *  the ground, rig units; `tall`: how tall it is drawn, with its ears. */
function walked(id: CharacterId, tall: number) {
  const walk = new Walk(gaitOf(id)),
    lands: number[] = [];
  let gone = 0,
    slides = 0,
    was = [
      { y: 0, down: true },
      { y: 0, down: true },
    ];
  for (let t = 0; t < at + ms; t += 1000 / FPS) {
    const dy = -(farAt(you, t).gone * tall - gone);
    gone -= dy;
    const stride = walk.step(1 / FPS, {
      dx: 0,
      dy,
      walks: t >= at,
      onFeet: true,
      stands: [-8, 8],
      lateral: false,
      every: stepMs / 1000,
    });
    if (!stride) continue;
    stride.feet.forEach((foot, i) => {
      if (foot.down && !was[i].down) lands.push(t);
      // (Under the body a planted foot goes back as the body goes on.)
      if (foot.down && was[i].down && t > at + 2 * stepMs)
        slides = Math.max(slides, Math.abs(foot.y - was[i].y + dy));
    });
    was = stride.feet.map(({ y, down }) => ({ y, down }));
  }
  return { lands, slides };
}

describe("you, off down the lane", () => {
  it("are heard to step as a foot comes down, whoever you are", () => {
    for (const id of ON_FEET)
      for (const tall of [75, 95]) {
        const { lands } = walked(id, tall);
        FOOTFALLS.forEach((heard, i) =>
          expect(
            Math.abs(lands[i] - heard),
            `${id}, ${tall} tall, step ${i + 1}`,
          ).toBeLessThan(40),
        );
      }
  });

  it("keep a foot on the ground where it was put down", () => {
    for (const id of ON_FEET)
      expect(walked(id, 85).slides, id).toBeLessThan(0.15);
  });

  it("go through the gate in the picture's time", () => {
    // (The wall's foot: sheep-road's floor, backdrops/premiere-places.ts.)
    expect(farAt(you, 3500).bottom).toBeGreaterThan(19);
  });
});
