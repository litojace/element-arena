import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { warmFighterPictures } from "../../apps/client/src/art/fighter-pictures-warm";
import {
  fighterArt,
  fighterCardPicture,
  fighterPortrait,
} from "../../apps/client/src/fighter-art";
import { AVATAR_VIEWBOX } from "../../apps/client/src/creature-design";

/*
 * The Fighters screen shows a card, and the Wardrobe a portrait, of all
 * eighteen fighters. Drawn on the tap that opened them, they were most of its
 * wait (24 Dec 2026): they are drawn behind the loading screen instead.
 */
const FIGHTERS = Object.keys(CHARACTERS) as CharacterId[];
/** A skin of the fighter's own, at a stage no other test uses. */
const dressed = (id: CharacterId, stage: number) => ({
  skin: CHAMPION_SKINS.find((s) => s.champion === id)!.id,
  stage,
});
const made: Blob[] = [];
const always = () => true;

beforeEach(() => {
  made.length = 0;
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
    made.push(blob as Blob);
    return `blob:picture-${made.length}`;
  });
});
afterEach(() => vi.restoreAllMocks());

describe("the fighters' pictures, drawn behind the loading screen", () => {
  it("leaves nothing to draw when a screen shows them, in the skins worn", async () => {
    const looks = { cindrake: dressed("cindrake", 2) };
    await warmFighterPictures(looks, always);
    expect(made).toHaveLength(FIGHTERS.length * 2);
    for (const id of FIGHTERS) {
      const look = id === "cindrake" ? looks.cindrake : undefined;
      fighterCardPicture(id, look);
      fighterPortrait(id, look);
    }
    expect(made).toHaveLength(FIGHTERS.length * 2);
  });

  it("draws the same pictures a screen would", async () => {
    // A look of its own: pictures are kept for good once drawn.
    const look = dressed("cindrake", 1);
    await warmFighterPictures({ cindrake: look }, always);
    expect(await Promise.all(made.map((b) => b.text()))).toEqual([
      fighterArt("cindrake", undefined, look),
      fighterArt("cindrake", AVATAR_VIEWBOX, look),
    ]);
  });

  it("stops once nobody waits for them (another player, a battle)", async () => {
    let asked = 0;
    await warmFighterPictures(
      Object.fromEntries(FIGHTERS.map((id) => [id, dressed(id, 3)])),
      () => asked++ < 2,
    );
    expect(made).toHaveLength(4);
  });
});
