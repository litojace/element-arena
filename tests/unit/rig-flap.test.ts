import { expect, it, vi } from "vitest";
import {
  hungOverTail,
  rigAssets,
  rigKey,
} from "../../apps/client/src/animation/assets";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { RigImage } from "./rig-stage";

vi.mock("phaser", () => ({ default: {} }));

/**
 * The flap a costume hangs over its tail's root (nudgeFlap) gives a few
 * degrees. Its turn stayed in the pose the next frame started from, so it
 * added up: further the faster the screen, and even with time standing still.
 */
const SKIN = { skin: "voltkit-goldmend", stage: 3 };
/** nudgeFlap's most, in radians. */
const MOST = 0.0451;

/** Its layers draw nothing: only where the flap hangs matters here. */
const layer: any = new Proxy({}, { get: () => () => layer });

function fromBehind() {
  const assets = rigAssets("voltkit", SKIN, ["down", "up"]);
  hungOverTail.add(rigKey("voltkit", "up", "shoulder", assets.suffix));
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: () => new RigImage(),
      graphics: () => layer,
      image: (x: number, y: number, key: string) =>
        new RigImage().setPosition(x, y).setTexture(key),
    },
  };
  const rig = new FighterRig(scene as any, "voltkit", assets);
  /** The flap's turn in the frame at `now`. */
  return (now: number) => {
    rig.render(
      {
        hp: 100,
        speed: 0,
        angle: -Math.PI / 2,
        dash: false,
        jump: false,
        skin: SKIN,
        look: {},
        ambient: false,
      },
      200,
      200,
      now,
    );
    return rig.picture("shoulder")!.rotation;
  };
}

it.each([60, 120])("gives a few degrees and no more at %i fps", (fps) => {
  const flap = fromBehind();
  const turns = Array.from({ length: fps * 6 }, (_, i) =>
    Math.abs(flap(16 + (i * 1000) / fps)),
  );
  expect(Math.max(...turns)).toBeGreaterThan(0.005);
  expect(Math.max(...turns)).toBeLessThan(MOST);
});

it("holds still while time does", () => {
  const flap = fromBehind();
  for (let now = 16; now < 1500; now += 16) flap(now);
  const held = flap(1500);
  for (let again = 0; again < 5; again++)
    expect(flap(1500)).toBeCloseTo(held, 9);
});
