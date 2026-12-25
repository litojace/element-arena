import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { CHARACTERS, FIGHTER_IDS } from "@arena/shared";
import { installGraphicsRenderer } from "../../apps/client/src/graphics-render";
import { CommandList } from "../../apps/client/src/graphics-list/command-list";
import { EffectRehearsal } from "../../apps/client/src/rehearsal/effect-rehearsal";
import { installRecordingDocument } from "./canvas-recorder";
import { gameTextures } from "./game-textures";
import { layerOf, PhaserGraphics } from "./phaser-graphics";
import { phaserLib } from "./phaser-pipeline";
import { fakeScene } from "./ultimate-scene";
import { battle, unseenPhaser } from "./unseen-phaser";

/**
 * A battle's layers write into a list of the game's own (command-list.ts),
 * which must hold what Phaser's array would. A quad's last number was once
 * left out of it, and Riptide's wave ran off the top of the screen (25 Dec 2026).
 */

/** How many lists have been held to their arrays. */
let compared = 0;
/** The game's list, and beside it the plain array it stands in for. */
class ListAndArray extends CommandList {
  private readonly plain: number[] = [];
  override push(...numbers: number[]) {
    this.plain.push(...numbers);
    return super.push(...(numbers as [number]));
  }
  override get length() {
    return super.length;
  }
  override set length(length: number) {
    this.compare();
    super.length = length;
    this.plain.length = length;
  }
  compare() {
    const { plain, numbers } = this;
    compared++;
    if (numbers.length !== plain.length)
      throw new Error(`it holds ${numbers.length} of ${plain.length} numbers`);
    for (let i = 0; i < plain.length; i++)
      if (!Object.is(numbers[i], plain[i]) || !Number.isFinite(plain[i]))
        throw new Error(
          `number ${i} is ${numbers[i]}, was pushed as ${plain[i]}, after ${plain.slice(Math.max(0, i - 12), i)}`,
        );
  }
}

const { graphics } = fakeScene({ held: true });
const library = unseenPhaser(graphics, (scene) =>
  Object.assign(layerOf(2), {
    commandBuffer: new ListAndArray(),
    scene,
    // What a layer has besides its drawing calls.
    ...Object.fromEntries(
      [
        "setAlpha",
        "setBlendMode",
        "setDepth",
        "setPosition",
        "setScale",
        "setScrollFactor",
        "setVisible",
      ].map((name) => [name, () => undefined]),
    ),
  }),
);
vi.mock("../../apps/client/src/phaser-runtime", () => ({
  phaser: () => library,
}));

let undo: () => void;
afterAll(() => undo());
afterEach(() => vi.restoreAllMocks());
beforeAll(() => {
  undo = installRecordingDocument([]);
  installGraphicsRenderer({
    ...phaserLib,
    GameObjects: { ...phaserLib.GameObjects, Graphics: PhaserGraphics },
  });
});

describe("the list a battle's layer writes into", () => {
  it.each(FIGHTER_IDS)(
    "holds every number %s's moves push, as an array would",
    (champion) => {
      const failed = vi.spyOn(console, "error").mockReturnValue(),
        rehearsal = new EffectRehearsal(battle(2, gameTextures()).scene),
        cast = [{ champion, color: CHARACTERS[champion].color }];
      compared = 0;
      while (!rehearsal.ready(cast, { particles: 1 })) rehearsal.step(1000);
      expect(
        failed.mock.calls.map(([, error]) => (error as Error).stack),
      ).toEqual([]);
      expect(compared).toBeGreaterThan(20);
    },
  );
});
