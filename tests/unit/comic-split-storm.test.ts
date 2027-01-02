import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type {
  Backdrop,
  ScenePiece,
} from "../../apps/client/src/story/comic/backdrops/backdrop";

/** Each storm sky over Coilworks and the forks of lightning in front of it. */
const FORKS: Readonly<Record<string, string>> = {
  "coilworks-sky": "coilworks-sky-fork",
  "coilworks-sky-out": "coilworks-sky-fork",
  "coilworks-far": "coilworks-fork",
};
const SOFT = "-soft";

/** The storm sky this layer starts with, in or out of focus. */
function stormOf(far: readonly ScenePiece[]) {
  const sky = far[0]?.picture ?? "";
  const soft = sky.endsWith(SOFT) ? SOFT : "";
  const fork = FORKS[soft ? sky.slice(0, -SOFT.length) : sky];
  return fork && [`${fork}-west${soft}`, `${fork}-east${soft}`];
}

const storms = Object.entries<Backdrop>(BACKDROPS).flatMap(([id, backdrop]) => {
  const far = backdrop.layers.far ?? [];
  const forks = stormOf(far);
  return forks ? [{ id, far, forks }] : [];
});

describe("the storm that is two storms (chapter 7)", () => {
  it("is over the town, its yards and the Ring, near and far", () => {
    expect(storms.map((storm) => storm.id)).toEqual(
      expect.arrayContaining([
        "coilworks-street",
        "coilworks-stop",
        "neon-roof",
        "neon-roof-close",
        "switchyard",
        "magnet-yard",
        "ring-storm",
      ]),
    );
  });

  it.each(storms)("shows both its bolts in $id", ({ far, forks }) => {
    expect(far.map((piece) => piece.picture)).toEqual(
      expect.arrayContaining(forks),
    );
    // A fork is a small picture: without its own box it would fill the frame.
    for (const piece of far.filter((p) => forks.includes(p.picture)))
      expect(piece.box).toMatchObject({ w: 420, h: 420 });
  });

  it.each(storms)("keeps them in a small phone's panel in $id", (storm) => {
    // At 667x375 a resting panel shows about 650 to 2950 of the frame's 3600.
    for (const { picture, box } of storm.far)
      if (storm.forks.includes(picture) && box)
        expect(
          Math.min(box.x + box.w, 2950) - Math.max(box.x, 650),
          picture,
        ).toBeGreaterThanOrEqual(300);
  });
});
