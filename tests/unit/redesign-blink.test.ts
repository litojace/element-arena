import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));
const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

/** The eyes' texture and height through one blink, frame by frame. */
function blink(id: CharacterId) {
  const { rig, part, frame } = fakeRig(id);
  vi.spyOn(rig as any, "drawEffects").mockImplementation(() => {});
  // On screen already: a blink due before it was drawn is not owed (rig.ts).
  frame(49_984);
  (rig as any).blinkAt = 50_100;
  const eyes = part(/-eyes(-|$)/);
  return Array.from({ length: 24 }, (_, at) => {
    frame(50_000 + at * 16);
    return { key: eyes.texture.key as string, tall: eyes.scaleY as number };
  });
}

describe("a redesigned champion's blink", () => {
  it.each(IDS)(
    "%s: shows one closed lid, never its eye squashed flat",
    (id) => {
      const today = blink(id);
      expect(today.some((f) => f.tall < 0.1)).toBe(true);
      useRedesign(id, POLISHED[id]!);
      const frames = blink(id);
      const shut = frames.filter((f) => f.tall !== 0.5);
      expect(shut.length).toBe(today.filter((f) => f.tall !== 0.5).length);
      // The happy eyes' arc, turned over: a picture every rig already has.
      for (const f of shut) {
        expect(f.tall).toBe(-0.5);
        expect(f.key).toMatch(/-eyes-happy$/);
      }
      // Open again after it.
      expect(frames.at(-1)).toEqual(frames[0]);
    },
  );

  // A see-through disc behind an open eye is a bare disc once it shuts: the
  // lid showed in another color than the fur round it (Voltkit). A mask is a
  // drawn marking, never a disc of this kind.
  it.each(IDS)("%s: shuts its eye on its own fur", (id) => {
    useRedesign(id, POLISHED[id]!);
    for (const dir of ["down", "left"] as const) {
      const { head } = creatureLayers(id, dir, "normal").layers;
      const shades = [...head.matchAll(/<ellipse[^>]*>/g)]
        .map(([tag]) => {
          const of = (name: string) =>
            Number(tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1] ?? 1);
          return {
            cy: of("cy"),
            rx: of("rx"),
            ry: of("ry"),
            see: of("opacity"),
          };
        })
        .filter((d) => d.see < 0.5 && d.rx > 12 && d.ry > 12)
        .filter((d) => Math.abs(d.cy - 93) < 8);
      expect(shades, `${id} ${dir}`).toEqual([]);
    }
  });
});
