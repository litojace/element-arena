// What both versions of the Storm Twins' poster share: the storm and its
// lightning, the ring under it, and the spark that jumps from plug to outlet.
import type { OnBoss, Picture, Poster, See, Vec } from "../../poster";
import { boltJoints, type Bolt } from "./bolts";
import { rain } from "./rain";
import { LIT, SCENE } from "./scene";
import { spark } from "./spark";

/** A spot on a cutout: across and down it, 0 to 1. */
export type Spot = readonly [across: number, down: number];
export interface Meeting {
  pictures: Poster["pictures"];
  /** On its cutout: the end of each prong and the slot it goes in, on Fizz and on Crackle. */
  meets(picture: Picture): readonly [readonly Spot[], readonly Spot[]];
  /** How far the two storms bite into each other, 0 to 1. */
  bite: number;
  /** How brightly the ring's copper carries the current, 0 to 1. */
  live: number;
  /** Drawn over the scene, under the rain and the spark. */
  under?(
    c: CanvasRenderingContext2D,
    picture: Picture,
    see: See,
    on: OnBoss,
  ): void;
}
/** A conductor's ball, over its foot. */
const BALL = 8.05;
const ball = ([x, , z]: Vec): Vec => [x, BALL, z];

/** From the cloud to each conductor, gold on the left, blue on the right. */
function boltsOf({ places: p }: Picture): Bolt[] {
  const sky = ([x, , z]: Vec, over: number): Vec => [
    x + over,
    z > 10 ? 16.5 : 13.5,
    z + 1,
  ];
  return [
    {
      from: sky(p.pylon0, 1.4),
      to: ball(p.pylon0),
      side: 1,
      wide: 0.2,
      seed: 3,
      branches: 2,
    },
    {
      from: sky(p.pylon1, -1.2),
      to: ball(p.pylon1),
      side: -1,
      wide: 0.2,
      seed: 8,
      branches: 2,
    },
    {
      from: sky(p.pylon2, -2),
      to: ball(p.pylon2),
      side: 1,
      wide: 0.18,
      seed: 5,
      branches: 1,
    },
    {
      from: sky(p.pylon3, 2),
      to: ball(p.pylon3),
      side: -1,
      wide: 0.18,
      seed: 12,
      branches: 1,
    },
  ];
}
export const meeting = ({
  pictures,
  meets,
  bite,
  live,
  under,
}: Meeting): Poster => ({
  boss: "storm-twins",
  scene: SCENE,
  bossLight: LIT,
  uniforms(picture) {
    const { places } = picture,
      { joints, sides } = boltJoints(boltsOf(picture));
    return {
      uAir: 55,
      uGap: places.gap,
      uWheel: places.wheel,
      uPylons: [places.pylon0, places.pylon1, places.pylon2, places.pylon3],
      uJoints: joints,
      uSides: sides,
      uBite: bite,
      uLive: live,
    };
  },
  pictures,
  over(c, picture, see, on) {
    const [prongs, slots] = meets(picture);
    under?.(c, picture, see, on);
    rain(c, picture.size);
    spark(
      c,
      see,
      prongs.map((prong, i) => [on(0, ...prong), on(1, ...slots[i])]),
    );
  },
});
