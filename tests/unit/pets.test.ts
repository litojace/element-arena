import { describe, expect, it } from "vitest";
import {
  PETS,
  PET_ACCESSORIES,
  PET_CLASSIC_SKINS,
  PET_MAX_DAYS,
  PET_PLANS,
  PET_POWERS,
  FIRST_NOTE,
  PET_SKINS,
  PET_SKIN_BY_ID,
  PET_SKIN_PRICES,
  PET_SPECIES_IDS,
  classicPetSkin,
  petLoadoutOf,
  petPowerLeft,
  petSkinPrice,
  petStateOf,
  petTimeLeft,
} from "../../packages/shared/src/pets";
import { CHAMPION_SKINS, LOOK_ITEMS } from "../../packages/shared/src/shop";
import {
  ownsPetSkin,
  petFollowsLine,
  petPlanCheck,
  petSkinOf,
  petsBody,
  petsFoot,
  petStageMarkup,
  petsManageView,
} from "../../apps/client/src/screens/pets-view";
import {
  petShadowShape,
  petShadowSpan,
  petSvg,
} from "../../apps/client/src/pets/pet-art";
import { SHELL } from "../../apps/client/src/pet-redesign/shellkin-place";

// The pet catalogue (packages/shared/src/pets.ts, docs/pets.md): 20 skins a
// pet across every rarity, each rarity adding what it promises, and the
// Shop's Pets tab drawn from it.
describe("the catalogue", () => {
  it("has 20 skins a pet, every rarity, plus a free Classic", () => {
    for (const species of PET_SPECIES_IDS) {
      const skins = PET_SKINS.filter((s) => s.species === species);
      expect(skins, species).toHaveLength(20);
      const count = (r: string) => skins.filter((s) => s.rarity === r).length;
      expect(
        ["common", "rare", "epic", "legendary", "mythical"].map(count),
        species,
      ).toEqual([6, 5, 4, 3, 2]);
      expect(PET_CLASSIC_SKINS[species].species).toBe(species);
      expect(petSkinPrice(PET_CLASSIC_SKINS[species].id)).toBe(0);
    }
  });
  it("gives each rarity what it promises", () => {
    for (const s of PET_SKINS) {
      const rank = ["common", "rare", "epic", "legendary", "mythical"].indexOf(
        s.rarity,
      );
      // A Mythical with its own body parts, or a Legendary with its own
      // piece, may wear them instead (docs/pets/mythic.md, legendary.md).
      expect(
        !!s.accessory || !!s.mythic || !!s.legend,
        `${s.id} accessory`,
      ).toBe(rank >= 1);
      expect(!!s.effect, `${s.id} effect`).toBe(rank >= 2);
      expect(!!s.glow && !!s.trail, `${s.id} glow and trail`).toBe(rank >= 3);
      expect(!!s.shimmer, `${s.id} shimmer`).toBe(rank >= 4);
      expect(petSkinPrice(s.id)).toBe(PET_SKIN_PRICES[s.rarity]);
    }
  });
  it("only dresses a pet in its own accessories", () => {
    for (const s of PET_SKINS)
      if (s.accessory)
        expect(
          (PET_ACCESSORIES[s.species] as readonly string[]).includes(
            s.accessory,
          ),
          s.id,
        ).toBe(true);
  });
  it("has ids, names and colours a shop can trust", () => {
    const shopIds = new Set([
      ...CHAMPION_SKINS.map((s) => s.id),
      ...LOOK_ITEMS.map((s) => s.id),
    ]);
    const all = [...PET_SKINS, ...Object.values(PET_CLASSIC_SKINS)];
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length);
    for (const s of all) {
      expect(s.id).toMatch(new RegExp(`^pet-${s.species}-[a-z0-9-]+$`));
      expect(shopIds.has(s.id), s.id).toBe(false);
      expect(PET_SKIN_BY_ID[s.id]).toBe(s);
      // Read in full on the stage and in a tile.
      expect(s.name.length, s.id).toBeLessThanOrEqual(19);
      expect(s.description.length, s.id).toBeLessThanOrEqual(80);
      for (const c of Object.values(s.colors))
        if (c) expect(c, s.id).toMatch(/^#[0-9a-f]{6}$/i);
    }
    // Names don't repeat within a pet.
    for (const species of PET_SPECIES_IDS) {
      const names = all.filter((s) => s.species === species).map((s) => s.name);
      expect(new Set(names).size, species).toBe(names.length);
    }
  });
  it("draws every skin", () => {
    for (const s of [...PET_SKINS, ...Object.values(PET_CLASSIC_SKINS)]) {
      const svg = petSvg(s, { scope: "t", fx: true, shadow: true });
      expect(svg, s.id).toMatch(/^<svg [^>]*data-pet-skin="/);
      expect(svg, s.id).not.toMatch(/undefined|NaN|\[object/);
    }
  });
  it("prices plans so longer ones are cheaper a day", () => {
    const perDay = PET_PLANS.map((p) => p.price / p.days);
    expect([...perDay].sort((a, b) => b - a)).toEqual(perDay);
    expect(Math.max(...PET_PLANS.map((p) => p.days))).toBeLessThan(
      PET_MAX_DAYS,
    );
    for (const species of PET_SPECIES_IDS)
      expect(PET_POWERS[PETS[species].power]).toBeTruthy();
  });
});

describe("reading what the server sends", () => {
  it("keeps only what it knows", () => {
    const s = petStateOf({
      pets: { quillpup: { adopted: true, trialUsed: true, powerUntil: 5 } },
      skins: ["pet-quillpup-dj", 7],
      active: "dragon",
      wearing: { quillpup: "pet-quillpup-dj", dragon: "x", shellkin: 3 },
      balance: "lots",
    });
    expect(s.pets.quillpup).toEqual({
      adopted: true,
      trialUsed: true,
      powerUntil: null,
    });
    expect(s.pets.shellkin.adopted).toBe(false);
    expect(s.skins).toEqual(["pet-quillpup-dj"]);
    expect(s.active).toBeNull();
    expect(s.wearing).toEqual({ quillpup: "pet-quillpup-dj" });
    expect(s.balance).toBe(0);
    expect(petStateOf(null).skins).toEqual([]);
  });
  it("reads a loadout or nothing", () => {
    expect(petLoadoutOf(null)).toBeUndefined();
    expect(petLoadoutOf({ species: "dragon", skin: "x" })).toBeUndefined();
    const l = petLoadoutOf({
      species: "shellkin",
      skin: "pet-shellkin-nebula",
      power: true,
      until: "2026-12-04T00:00:00Z",
    });
    expect(l).toMatchObject({ species: "shellkin", power: true });
    expect(l?.until).toBe(Date.parse("2026-12-04T00:00:00Z"));
  });
  it("counts power down on the server's clock", () => {
    const owned = {
      adopted: true,
      trialUsed: true,
      powerUntil: "2026-12-10T00:00:00Z",
    };
    expect(petPowerLeft(owned, "2026-12-03T00:00:00Z")).toBe(7 * 86_400_000);
    expect(petPowerLeft(owned, "2026-12-03T00:00:00Z", 86_400_000)).toBe(
      6 * 86_400_000,
    );
    expect(petPowerLeft(owned, "2026-12-11T00:00:00Z")).toBe(0);
    expect(petTimeLeft(6 * 86_400_000 + 23 * 3_600_000)).toBe("6d 23h");
    expect(petTimeLeft(5 * 3_600_000 + 12 * 60_000)).toBe("5h 12m");
    expect(petTimeLeft(30_000)).toBe("<1m");
  });
});

describe("the Pets tab", () => {
  const state = (extra: object = {}) =>
    petStateOf({
      pets: {
        quillpup: {
          adopted: true,
          trialUsed: true,
          powerUntil: new Date(Date.now() + 100 * 86_400_000).toISOString(),
        },
      },
      skins: ["pet-quillpup-dj"],
      active: "quillpup",
      wearing: { quillpup: "pet-quillpup-dj" },
      now: new Date().toISOString(),
      balance: 700,
      ...extra,
    });
  const data = (pets = state()) => ({
    pets,
    petsAt: Date.now(),
    economy: null,
  });
  it("shows the pet following you, in what it wears", () => {
    const d = data();
    expect(petSkinOf({}, d).id).toBe("pet-quillpup-dj");
    // Picking a skin of another pet's never shows on this one.
    expect(petSkinOf({ petSkin: "pet-shellkin-nebula" }, d).id).toBe(
      "pet-quillpup-dj",
    );
    expect(ownsPetSkin("pet-quillpup-classic", d)).toBe(true);
    expect(ownsPetSkin("pet-quillpup-cometking", d)).toBe(false);
  });
  it("greys out a plan past the 120-day limit and counts coins", () => {
    const d = data();
    expect(petPlanCheck("month", "quillpup", d).tooLong).toBe(true);
    expect(petPlanCheck("week", "quillpup", d).tooLong).toBe(false);
    expect(petPlanCheck("week", "quillpup", d).after).toBe(100);
    expect(petPlanCheck("month", "shellkin", d).short).toBe(1100);
    expect(petsBody({}, d, "mine")).toMatch(
      /data-pet-rent="month"[^>]*disabled|disabled[^>]*data-pet-rent="month"/,
    );
  });
  it("offers each action once, where it belongs", () => {
    const d = data();
    // My Pets, wearing it: Put away.
    expect(petsFoot({}, d, "mine")).toContain("data-pet-hide");
    // Owned, not worn, the pet out: Wear (gold).
    const wear = petsFoot({ petSkin: "pet-quillpup-classic" }, d, "mine");
    expect(wear).toContain('data-pet-wear="pet-quillpup-classic"');
    expect(wear).toContain("is-primary");
    // The Shop, on what you have: only the way to My Pets (one place to
    // manage), no second Wear, Put away or plans.
    for (const petSkin of ["pet-quillpup-dj", "pet-quillpup-classic"]) {
      const shop = petsFoot({ petSkin }, d);
      expect(shop).toContain(`data-fit-pets="${petSkin}"`);
      expect(shop).not.toMatch(/data-pet-(hide|wear)/);
    }
    expect(petsBody({}, d)).not.toContain("data-pet-rent");
    expect(petsBody({}, d, "mine")).toContain("data-pet-rent");
    // Not owned: Buy, and Earn coins when short.
    const foot = petsFoot({ petSkin: "pet-quillpup-cometking" }, d);
    expect(foot).toContain('data-pet-buy="pet-quillpup-cometking"');
    expect(foot).toContain("data-fit-missions");
    // Not adopted: the free day is in the power panel only.
    const sprout = { petSpecies: "sproutling" as const };
    expect(petsBody(sprout, d).match(/data-pet-try/g)).toHaveLength(1);
    expect(petsFoot(sprout, d)).not.toContain("data-pet-try");
  });
  it("My Pets shows what you have, and the Shop for the rest", () => {
    const d = data();
    // A Shop pick of a pet or skin you don't have gives way.
    expect(petsManageView({ petSpecies: "sproutling" }, d)).toEqual({
      petSpecies: "quillpup",
      petSkin: undefined,
    });
    expect(
      petsManageView(
        { petSpecies: "quillpup", petSkin: "pet-quillpup-cometking" },
        d,
      ),
    ).toEqual({ petSpecies: "quillpup", petSkin: undefined });
    const body = petsBody({}, d, "mine");
    // One pet card, and one to adopt the two others in the Shop.
    expect(body.match(/data-pet-species=/g)).toHaveLength(1);
    expect(body).toContain(
      'class="pet-card pet-card-more" data-fit-more="pets"',
    );
    // Owned skins only (Classic and DJ), then the Shop's tile for 19 more.
    expect(body.match(/data-ui-item="pet-/g)).toHaveLength(2);
    expect(body).toContain('data-fit-more="pets:quillpup"');
    expect(body).not.toContain("data-pet-buy");
    // No pet yet: one gold way to the Shop, and no action bar buttons.
    const none = data(
      state({ pets: {}, active: null, wearing: {}, skins: [] }),
    );
    expect(petsBody({}, none, "mine")).toContain('data-fit-more="pets"');
    expect(petsFoot({}, none, "mine")).toContain("data-idle");
  });
  it("shows a look only Story mode gives once you have it, never for sale", () => {
    const tile = `data-ui-item="${FIRST_NOTE.id}"`;
    const sprout = { petSpecies: "sproutling" as const };
    const d = data(state({ skins: [FIRST_NOTE.id] }));
    for (const place of ["shop", "mine"] as const)
      expect(petsBody(sprout, data(), place)).not.toContain(tile);
    expect(petsBody(sprout, d)).toContain(tile);
    const foot = petsFoot({ ...sprout, petSkin: FIRST_NOTE.id }, d);
    expect(foot).not.toContain("data-pet-buy");
  });
  it("draws every state without holes", () => {
    for (const d of [
      data(),
      data(state({ active: null, wearing: {}, skins: [] })),
      { pets: null, economy: null, loading: true },
      { pets: null, economy: null, problem: "Down" },
    ])
      for (const petSpecies of PET_SPECIES_IDS) {
        const html =
          petStageMarkup({ petSpecies }, d) +
          petsBody({ petSpecies }, d) +
          petsFoot({ petSpecies }, d) +
          petsBody({ petSpecies }, d, "mine") +
          petsFoot({ petSpecies }, d, "mine");
        expect(html).not.toMatch(/undefined|NaN|\[object/);
      }
  });
});

// Owner, 5 Dec: the Lobby's Shellkin shadow ("B4") everywhere, "dùng chung
// cho tiện": 4:1 against the others' 5:1, feet inside it and its front edge
// just past them. Version 1's was 90 of 100 wide; the 2.0 shell is narrower,
// and its shadow by as much.
describe("a Shellkin's shadow is the Lobby's B4 everywhere", () => {
  const shellkin = PET_SKINS.find((s) => s.species === "shellkin")!;
  const other = PET_SKINS.find((s) => s.species !== "shellkin")!;
  it("a fifth wider than its shell from the front, deeper than the others', reaching past its feet", () => {
    const span = petShadowSpan(shellkin, "front")!;
    expect(span.rx / SHELL.front.half).toBeCloseTo(1.21, 2);
    expect(span.rx / span.ry).toBe(4);
    expect(span.front).toBeGreaterThan(0);
    expect(petShadowSpan(other, "front")).toBeNull();
    const svg = petSvg(shellkin, { scope: "t", shadow: true });
    const [, cy, rx, ry] = svg
      .match(
        /class="pet-shadow" cx="[\d.]+" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)"/,
      )!
      .map(Number);
    expect(rx).toBeCloseTo(span.rx, 1);
    // Its front edge 5 units past the ground (92), its feet inside it.
    expect(cy + ry).toBeCloseTo(97, 0);
    expect(cy - ry).toBeLessThan(91);
    // 4 wide to 1 deep, as the Lobby's.
    expect(rx / ry).toBeCloseTo(4, 1);
  });
  it("as wide as its shell in every view, never narrower", () => {
    for (const [view, shell] of [
      ["front", SHELL.front],
      ["front3q", SHELL.turned],
      ["side", SHELL.side],
      ["back3q", SHELL.turned],
      ["back", SHELL.front],
    ] as const)
      expect(petShadowSpan(shellkin, view)!.rx, view).toBeGreaterThanOrEqual(
        shell.half,
      );
  });
});

describe("the Take along toast", () => {
  it("names the look only when it isn't the pet's own Classic", () => {
    const classic = PET_SKIN_BY_ID[classicPetSkin("quillpup")];
    // Its Classic look is named after the pet: "in Quillpup" read oddly.
    expect(classic.name).toBe(PETS.quillpup.name);
    expect(petFollowsLine(classic)).toBe("Quillpup tags along.");
    expect(petFollowsLine(PET_SKIN_BY_ID["pet-quillpup-dj"])).toMatch(
      /^Quillpup tags along, in .+\.$/,
    );
  });
});

// Owner, 22 Dec: the turtle and its shadow sat too high on the lit floor of
// the Shop's and My Pets' stage, which was centred on its front feet.
describe("the stage's lit floor", () => {
  it("shares its middle and flatness with the pet's shadow", () => {
    for (const petSpecies of PET_SPECIES_IDS) {
      const skin = PET_SKIN_BY_ID[classicPetSkin(petSpecies)]!;
      const { cy, rx, ry } = petShadowShape(skin);
      const html = petStageMarkup(
        { petSpecies },
        { pets: null, economy: null },
      );
      const y = Number(/--pet-floor-y:([\d.]+)%/.exec(html)![1]);
      const h = Number(/--pet-floor-h:([\d.]+)%/.exec(html)![1]);
      expect(y, petSpecies).toBe(cy);
      // The floor is 124% of the pet's box wide (pets.css).
      expect(h / 124, petSpecies).toBeCloseTo(ry / rx, 1);
      // The shadow lies wholly on it.
      expect(h / 2, petSpecies).toBeGreaterThan(ry);
    }
  });
});
