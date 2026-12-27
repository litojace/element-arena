import { afterAll, beforeAll, expect, it } from "vitest";
import {
  CHARACTERS,
  ULT_SLOT,
  type CharacterId,
  type Zone,
} from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import { setStillCutter } from "../../apps/client/src/graphics-list/stills";
import { shotOn } from "../../apps/client/src/fx-kits";
import { stickyMochi } from "../../apps/client/src/skill-fx/astrabun/sticky-mochi";
import { wingCloak } from "../../apps/client/src/skill-fx/mystowl/wing-cloak";
import { CHESTNUT_STORM } from "../../apps/client/src/ultimate-fx/chestnut-storm";
import { CRYSTAL_CAGE } from "../../apps/client/src/ultimate-fx/crystal-cage";
import { electromagnet } from "../../apps/client/src/ultimate-fx/electromagnet";
import { inkPool } from "../../apps/client/src/ultimate-fx/ink-pool";
import { drawMountain } from "../../apps/client/src/ultimate-fx/mountain-wake";
import { THUNDERSTORM } from "../../apps/client/src/ultimate-fx/thunderstorm";
import { phaserLib } from "./phaser-pipeline";
import { fakeScene } from "./ultimate-scene";

/*
 * What a move leaves lying on the floor only fades, and what it has folded or
 * set down keeps its shape. It is drawn once and
 * then placed: drawn anew every frame, a raid's floor grew to 59,764 commands
 * a frame (#320).
 */
beforeAll(() => setStillCutter(phaserLib, commandDrawer(phaserLib)));
afterAll(() => setStillCutter(phaserLib));

const FRAME = 16;
const zoneOf = (champion: CharacterId): Zone => ({
  id: 7,
  owner: "me",
  x: 500,
  y: 400,
  radius: 120,
  born: 0,
  until: 4,
  nextTick: 0,
  ability: CHARACTERS[champion].skills[ULT_SLOT],
  color: 0xffd02e,
});
const HERE = { x: 500, y: 400 },
  at = Object.assign(() => HERE, { id: "me", part: () => HERE });
/** Sets it down in `scene`; returns what draws it each frame, if not a tween. */
type Leaves = (scene: any, g: any) => void | (() => void);
const LEFT: {
  what: string;
  leave: Leaves;
  /** From when to when all of it lies still (ms). */
  from: number;
  to: number;
  /** The most shapes and points a frame may draw then. */
  most: number;
}[] = [
  {
    what: "Thunderstorm's burn",
    leave: (_, g) => THUNDERSTORM.zone(g, zoneOf("voltkit"), 1),
    from: 700,
    to: 1100,
    most: 1,
  },
  {
    what: "Chestnut Storm's husks and nut",
    leave: (_, g) => CHESTNUT_STORM.zone(g, zoneOf("pyranda"), 1, 4000),
    from: 950,
    to: 1090,
    most: 8,
  },
  {
    what: "Crystal Cage's broken pieces",
    leave: (_, g) => CRYSTAL_CAGE.zone(g, zoneOf("auralynx"), 0.5, 2000),
    from: 900,
    to: 1000,
    most: 170,
  },
  {
    what: "Mountain Wake's fallen slabs",
    leave: (scene) =>
      drawMountain(scene, {
        id: "me",
        x: 500,
        ...{ middle: 379, feetY: 400 },
        size: 1,
        age: 5,
        standing: false,
        stood: 0,
        walking: false,
        alpha: 1,
      }),
    from: 400,
    to: 1200,
    most: 10,
  },
  {
    what: "Kraken Grasp's ink",
    leave: (scene) => () =>
      inkPool(
        fxFor(scene),
        { x: 500, y: 400, r: 200, angle: 0, half: 1, reach: 1, seed: 3 },
        0.8,
      ),
    from: 100,
    to: 400,
    most: 25,
  },
  {
    what: "Electromagnet's field",
    leave: (scene, g) => () => electromagnet(g, zoneOf("coilemur")),
    from: 1200,
    to: 1500,
    // Only its loops lie still: the scrap and filings move.
    most: 1400,
  },
  {
    what: "Wing Cloak's folded wings",
    leave: (scene) => () =>
      wingCloak.lasting!(scene, { id: "me", ...HERE, color: 0xb69cff, at }),
    from: 500,
    to: 1200,
    most: 2,
  },
  {
    what: "Sticky Mochi's splat",
    leave: (scene) =>
      void stickyMochi.hit!(scene, HERE.x, HERE.y, 0xffd9ec, shotOn(scene), at),
    from: 200,
    to: 700,
    // Its strings and the lump on it still give and wobble.
    most: 100,
  },
];

for (const { what, leave, from, to, most } of LEFT)
  it(`draws ${what} once, and then only places it`, () => {
    const { scene, graphics, runFrame, written } = fakeScene({
        held: true,
        webgl: true,
      }),
      fx = fxFor(scene),
      again = leave(scene, graphics());
    const each: number[] = [];
    for (let ms = 0; ms <= to; ms += FRAME) {
      fx.time += FRAME;
      runFrame(FRAME);
      again?.();
      const shapes = written();
      if (ms >= from) each.push(shapes);
    }
    expect(Math.max(...each)).toBeLessThanOrEqual(most);
  });
