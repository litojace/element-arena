import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "../../packages/shared/src";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import type { Facing } from "../../apps/client/src/animation/controller";
import {
  redesignOf,
  type ArmPose,
} from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";
import "../../apps/client/src/skins/tailored";

/**
 * What a champion holds goes with the paw that has it (owner, 31 Dec: Pyranda's
 * chestnut stayed on its belly as both arms went out).
 */
const layersOf = (
  id: CharacterId,
  skin: string | null,
  dir: Facing,
  arms: ArmPose,
) =>
  creatureLayers(
    id,
    dir,
    "normal",
    skin ? { skin, stage: 1 } : null,
    false,
    arms,
  ).layers;
type Layers = ReturnType<typeof layersOf>;

/** What a layer holds, by name: the champion's own piece, or a costume's. */
const heldIn = (layer: string) =>
  [...layer.matchAll(/<g data-(held|prop)="([^"]*)"/g)].map(([, mark, name]) =>
    mark === "held" ? "its own" : name,
  );
/** A paw that holds something up never rises: it keeps its resting drawing. */
const risesWith = (layer: string) =>
  layer.includes("data-held-up") ? [] : heldIn(layer);
const inArms = ({ armL, armR }: Layers) => [...heldIn(armL), ...heldIn(armR)];

const LOOKS = (Object.keys(CHARACTERS) as CharacterId[]).flatMap((id) => [
  { look: `${id}, its own look`, id, skin: null },
  ...CHAMPION_SKINS.filter((s) => s.champion === id).map((s) => ({
    look: s.id,
    id,
    skin: s.id,
  })),
]);
const HUGGERS = LOOKS.filter(({ id }) => redesignOf(id)?.hugsHeld);

/**
 * Held in one paw and put away while that arm is up, by its own design: a
 * hatch, and what Astrabun strikes with (a mallet, a fan).
 */
const putsAway = ({ id, skin }: (typeof LOOKS)[number]) =>
  id === "astrabun" || skin === "pangrove-abyssal-expedition";
/** The belt of its blade is worn, not held. */
const WEARS_ITS_OWN: CharacterId[] = ["tidefin"];

describe("a thing in a paw", () => {
  it("is looked for on every champion that hugs one", () => {
    expect(new Set(HUGGERS.map(({ id }) => id))).toEqual(
      new Set(["pyranda", "sunbara"]),
    );
    const holding = HUGGERS.filter(
      ({ id, skin }) =>
        risesWith(layersOf(id, skin, "down", "rest").armL).length,
    );
    expect(holding.length).toBeGreaterThan(20);
  });

  it.each(HUGGERS)(
    "goes up with that paw alone, from every side: $look",
    ({ id, skin }) => {
      const hugged = risesWith(layersOf(id, skin, "down", "rest").armL);
      for (const dir of ["down", "left", "right"] as const) {
        const up = layersOf(id, skin, dir, "raised");
        for (const name of hugged) {
          const count = (names: string[]) =>
            names.filter((n) => n === name).length;
          expect(count(heldIn(up.body)), `${name} on the body, ${dir}`).toBe(0);
          expect(count(inArms(up)), `${name} in the paws, ${dir}`).toBe(1);
        }
      }
    },
  );

  it.each(LOOKS)("is never left on the belly from the front: $look", (look) => {
    const { id, skin } = look,
      rest = layersOf(id, skin, "down", "rest"),
      up = layersOf(id, skin, "down", "raised");
    if (!WEARS_ITS_OWN.includes(id))
      expect(heldIn(up.body)).not.toContain("its own");
    if (putsAway(look) || !redesignOf(id)?.raisedArms) return;
    for (const name of [...risesWith(rest.armL), ...risesWith(rest.armR)])
      expect(inArms(up)).toContain(name);
  });
});
