import { describe, expect, it } from "vitest";
import { PET_SKINS, type PetSpecies } from "../../packages/shared/src/pets";
import {
  SPIRE_ITEMS,
  type SpireItem,
} from "../../packages/shared/src/spire-items";
import { spireEnd } from "../../apps/client/src/results/end/spire-end";
import { finishedClimb } from "../helpers/finished-rooms";
import {
  nextPrize,
  nextPrizeIn,
  prizePicture,
} from "../../apps/client/src/spire/prize/next";
import { prizeMoment } from "../../apps/client/src/spire/prize/moment";
import { wonOn, wonPrizes } from "../../apps/client/src/spire/prize/won";
import {
  spireModel,
  SPIRE_CATALOGUE,
} from "../../apps/client/src/screens/spire-model";
import { spireMarkup } from "../../apps/client/src/screens/spire-view";

/** Every prize as if its art were in the game. */
const DRAWN: SpireItem[] = SPIRE_ITEMS.map((i) => ({ ...i, drawn: true }));
const PET_LOOKS = SPIRE_ITEMS.filter((i) => i.floor === 20).map((i) => i.id);

describe("the next prize", () => {
  it("counts the floors still to clear, its own included", () => {
    expect(nextPrize(0, {}, DRAWN)).toMatchObject({
      floor: 10,
      away: "10 floors to go",
    });
    expect(nextPrize(9, {}, DRAWN)).toMatchObject({
      floor: 10,
      away: "1 floor to go",
    });
    expect(nextPrize(10, {}, DRAWN)?.floor).toBe(20);
    expect(nextPrize(70, {}, DRAWN)).toBeUndefined();
  });
  it("skips a prize with no art, and says nothing when none has", () => {
    const some = DRAWN.map((i) => ({ ...i, drawn: i.floor !== 10 }));
    expect(nextPrize(3, {}, some)?.floor).toBe(20);
    expect(
      nextPrize(
        3,
        {},
        DRAWN.map((i) => ({ ...i, drawn: false })),
      ),
    ).toBeUndefined();
  });
  const at = (startFloor: number, best: number, zone: number) => ({
    startFloor,
    best,
    zone,
  });
  it("counts a climb from where it stands, not from the record", () => {
    const inClimb = (climb: ReturnType<typeof at>, highest: number) =>
      nextPrizeIn(climb, { highest }, DRAWN);
    // "Floor 44 next" is not one floor from 50, whatever the record says.
    expect(inClimb(at(41, 43, 5), 49)).toMatchObject({
      floor: 50,
      away: "7 floors up",
    });
    expect(inClimb(at(46, 0, 5), 49)?.away).toBe("5 floors up");
    // Its floors count as they fall, before the record is read again.
    expect(inClimb(at(1, 9, 1), 6)?.away).toBe("1 floor up");
    expect(inClimb(at(1, 10, 1), 9)).toMatchObject({
      floor: 20,
      away: "10 floors up",
    });
    // A lower zone climbed again can't reach it: no number is true there.
    expect(inClimb(at(1, 8, 1), 34)).toMatchObject({ floor: 40, away: "" });
  });
  it("promises nothing where the record isn't known, nor in a floor set", () => {
    expect(nextPrizeIn(at(1, 3, 1), {}, DRAWN)).toBeUndefined();
    expect(
      nextPrizeIn({ ...at(1, 3, 1), set: {} as never }, { highest: 6 }, DRAWN),
    ).toBeUndefined();
  });
  it("is pictured on you: your avatar in the frame, your own pet's look", () => {
    const frame = nextPrize(3, { avatar: "ea-avatar-054" }, DRAWN)!;
    expect(prizePicture(frame, "t")).toContain("ea-avatar-054");
    expect(nextPrize(12, { pets: ["shellkin"] }, DRAWN)?.id).toBe(
      "pet-shellkin-tiny-climber",
    );
    expect(nextPrize(12, {}, DRAWN)?.id).toBe(PET_LOOKS[0]);
  });
});

describe("the Spire's page", () => {
  const data = (highestFloor: number) =>
    ({
      progress: null,
      spire: {
        season: 0,
        highestFloor,
        checkpoint: 1,
        attempts: 1,
        claimed: [],
        clears: { grumblecrag: 1 },
      },
      loading: false,
      me: { name: "Kai", character: "voltkit" },
      party: [],
      leader: true,
      inRoom: false,
    }) as Parameters<typeof spireModel>[1];
  const catalogue = { ...SPIRE_CATALOGUE, items: DRAWN };
  const view = { play: "solo", status: "" } as const;
  it("shows the prize on the climb's tab, and on its floor's row", () => {
    const climb = spireMarkup(view, data(7), catalogue);
    expect(climb).toContain("data-spire-prize");
    expect(climb).toContain("3 floors to go");
    const floors = spireMarkup(
      { ...view, spireTab: "floors" },
      data(7),
      catalogue,
    );
    expect(floors.match(/Stairwell frame/g)).toHaveLength(1);
    // Three pets' looks are one prize.
    expect(floors.match(/Tiny Climber/g)).toHaveLength(1);
  });
  it("has no empty row once every prize is won", () => {
    expect(spireMarkup(view, data(70), catalogue)).not.toContain(
      "data-spire-prize",
    );
  });
});

describe("a climb the boss ended", () => {
  const held = (bossLeft?: number) => {
    const s = finishedClimb(false, 10, 9);
    s.raid!.spire!.bossLeft = bossLeft;
    return spireEnd({ state: s, myId: "me", viewer: { highest: 9 } });
  };
  it("says how much of it was left, a sliver never as none", () => {
    expect(held(0.234).line).toBe("Ascendant Cragmuff had 23% left");
    expect(held(0.004).line).toBe("Ascendant Cragmuff had 1% left");
  });
  it("says the time where no boss was fought, or an older server sent none", () => {
    expect(held().line).toMatch(/^Climb time/);
  });
  it("says where the next climb starts, over the button that starts it", () => {
    const v = held(0.5);
    expect(v.ready).toMatch(/From floor \d+$/);
    expect(v.main?.id).toBe("raid-retry");
  });
});

describe("what a climb won", () => {
  const saves = (status: "saving" | "saved") => ({
    saves: [
      {
        floor: 10,
        status,
        claims: [
          { playerId: "me", coins: 150, titles: [], items: ["mine"] },
          { playerId: "p2", coins: 150, titles: [], items: ["theirs"] },
        ],
      },
    ],
  });
  it("is yours alone, and waits for the saving to end", () => {
    expect(wonOn(saves("saving"), "me")).toEqual([]);
    expect(wonOn(saves("saved"), "me")).toEqual(["mine"]);
  });
  it("is one popup for a look three pets get: the pet that follows you", () => {
    const won = wonPrizes(PET_LOOKS, ["shellkin", "sproutling"], DRAWN);
    expect(won.map((i) => i.id)).toEqual(["pet-shellkin-tiny-climber"]);
  });
  // Its own skin comes with its art: here the pet's first one stands in.
  const moment = (pets: PetSpecies[]) =>
    prizeMoment(
      {
        ...DRAWN.find((i) => i.slot === "pet-look")!,
        id: PET_SKINS.find((s) => s.species === "sproutling")!.id,
      } as SpireItem,
      { champion: "voltkit", pets, worn: { economy: null, look: {} } },
    );
  it("goes on from its popup, which names the floor it came from", () => {
    const pet = moment(["sproutling"]);
    expect(pet.wear).toBeTruthy();
    expect(pet.note).toBe("The Spire · floor 20");
  });
  it("says how to wear it where no pet is awake, with no button for it", () => {
    const pet = moment([]);
    expect(pet.wear).toBeUndefined();
    expect(pet.note).toContain("Wake Sproutling");
  });
  it("leaves out an id this build has no art for", () => {
    expect(wonPrizes(["spire-floor-80-hat"], [], DRAWN)).toEqual([]);
  });
});
