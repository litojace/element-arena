import { CHARACTERS, type CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import { rigLooks } from "../../apps/client/src/animation/rig-drawings";
import { creatureLayers } from "../../apps/client/src/creature-design";

const IDS = Object.keys(CHARACTERS) as CharacterId[];
/** Every open eye's middle is within this of y = 93 on its head. */
const EYE = { y: 93, near: 8, rx: 9 };

/** The see-through ellipses of a drawing: tinted air, not a marking. */
const sheer = (svg: string) =>
  [...svg.matchAll(/<ellipse[^>]*>/g)]
    .map(([tag]) => {
      const of = (name: string) =>
        Number(tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1] ?? 1);
      return { cy: of("cy"), rx: of("rx"), ry: of("ry"), see: of("opacity") };
    })
    .filter((d) => d.see < 0.5);

// A shut eye (a blink, a smile) is the head showing where the eye was. A
// sheer disc behind the eye, wider than it, then shows as a plate of another
// color on the fur: Voltkit had one, in every look.
describe("a champion shuts its eyes on its own fur", () => {
  it.each(IDS)("%s, in every look", (id) => {
    const looks = rigLooks().filter((l) => l.id === id);
    const plates = looks.flatMap(({ key, look }) =>
      (["down", "left"] as const).flatMap((dir) =>
        sheer(creatureLayers(id, dir, "normal", look).layers.head)
          .filter((d) => d.rx > EYE.rx + 3 && d.ry > EYE.rx + 3)
          .filter((d) => Math.abs(d.cy - EYE.y) < EYE.near)
          .map(() => `${key} ${dir}`),
      ),
    );
    expect(plates).toEqual([]);
  });
});
