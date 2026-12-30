import { afterEach, beforeEach, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { AccountError } from "../../apps/server/src/accounts";
import { fakeAccounts } from "../helpers/accounts";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import {
  WEAR_MOST,
  wearSchema,
  type WearAnswer,
} from "../../packages/shared/src/wearing";
import { AVATAR_IDS } from "../../packages/shared/src/avatars";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { LOOK_ITEM_BY_ID } from "../../packages/shared/src/shop";
import { JOURNEY_ITEM_BY_ID } from "../../packages/shared/src/journey";

/**
 * POST /api/wear: many choices in one request. The routes for one piece
 * answer what they always did (apps 1.x: accounts, lobby-dens-routes and
 * raid-network tests).
 */
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  token: string,
  calls: string[],
  looks: Record<string, { skin: string; stage: number }>,
  loadout: Record<string, string | null>,
  refuse: (name: string, args: Record<string, unknown>) => void;
beforeEach(async () => {
  accounts = fakeAccounts();
  calls = [];
  looks = {};
  loadout = {};
  refuse = () => {};
  accounts.provider.rpc = async (_token, name, args) => {
    calls.push(name);
    refuse(name, args);
    if (name === "arena_equip_champion_skin") {
      const champion = String(args.p_champion);
      if (args.p_skin)
        looks[champion] = {
          skin: String(args.p_skin),
          stage: Number(args.p_stage),
        };
      else delete looks[champion];
      return { balance: 5, looks: { ...looks } };
    }
    if (name === "arena_equip_raid_slot") {
      loadout[String(args.p_slot)] = args.p_item as string | null;
      return {};
    }
    if (name === "arena_raid_progress") return { loadout, bosses: {} };
    if (name === "arena_pet_choose")
      return { active: args.p_species, wearing: {} };
    if (name === "arena_choose_den") return { den: args.p_den, owned: [] };
    if (name === "arena_set_avatar" || name === "arena_equip_title") return {};
    throw new AccountError(500, `unexpected ${name}`);
  };
  ({ token } = accounts.add(false));
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((r) => server.http.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.http.address() as { port: number }).port}`;
});
afterEach(() => server.close());
const wear = async (pieces: unknown[], login = token) => {
  const response = await fetch(`${url}/api/wear`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${login}`,
    },
    body: JSON.stringify({ pieces }),
  });
  return {
    status: response.status,
    answer: (await response.json()) as WearAnswer,
  };
};
const skin = (champion: string, name: string | null, stage = 1) => ({
  kind: "skin",
  champion,
  skin: name,
  stage,
});

it("puts a skin on every champion, and the rest, in one request", async () => {
  const { status, answer } = await wear([
    ...FIGHTER_IDS.map((id) => skin(id, `${id}-test`)),
    { kind: "look", slot: "aura", item: "mountain-aura" },
    { kind: "look", slot: "frame", item: null },
    { kind: "pet", species: null, skin: null },
    { kind: "avatar", avatar: AVATAR_IDS[0] },
    { kind: "title", titleId: null },
    { kind: "den", den: "dojo" },
  ]);
  expect(status).toBe(200);
  expect(answer).toMatchObject({
    ok: true,
    refused: [],
    progress: { loadout: { aura: "mountain-aura", frame: null } },
    pets: { active: null },
    dens: { den: "dojo" },
  });
  expect(Object.keys(answer.economy!.looks ?? {}).sort()).toEqual(
    [...FIGHTER_IDS].sort(),
  );
  // The appearance slots are read back once, after the last of them.
  expect(calls.filter((c) => c === "arena_raid_progress")).toHaveLength(1);
});

it("a piece the player doesn't own doesn't hold the others back", async () => {
  refuse = (name, args) => {
    if (args.p_skin === "tidefin-locked")
      throw new AccountError(400, "You don't own that skin.");
  };
  const { answer } = await wear([
    skin("voltkit", "voltkit-test"),
    skin("tidefin", "tidefin-locked"),
    skin("pyranda", "pyranda-test", 3),
    { kind: "look", slot: "aura", item: "no-such-thing" },
    { kind: "look", slot: "frame", item: "mountain-aura" },
  ]);
  expect(answer.ok).toBe(false);
  expect(answer.refused).toEqual([
    { at: 1, error: "You don't own that skin.", status: 400 },
    { at: 3, error: "Unknown item.", status: 400 },
    { at: 4, error: "That item belongs in another slot.", status: 400 },
  ]);
  expect(looks).toEqual({
    voltkit: { skin: "voltkit-test", stage: 1 },
    pyranda: { skin: "pyranda-test", stage: 3 },
  });
});

it("a database that doesn't answer is asked once for each kind, not for every piece", async () => {
  refuse = (name) => {
    if (name === "arena_equip_champion_skin")
      throw new AccountError(503, "Try again.", undefined, true);
  };
  const { answer } = await wear([
    ...FIGHTER_IDS.map((id) => skin(id, `${id}-test`)),
    { kind: "avatar", avatar: AVATAR_IDS[0] },
  ]);
  expect(answer.refused).toHaveLength(FIGHTER_IDS.length);
  expect(calls.sort()).toEqual([
    "arena_equip_champion_skin",
    "arena_set_avatar",
  ]);
});

it("needs a login, known places and a list that isn't too long", async () => {
  expect((await wear([skin("voltkit", null)], "nobody")).status).toBe(401);
  for (const pieces of [
    [],
    [{ kind: "hat", item: "x" }],
    [{ kind: "look", slot: "skin", item: "x" }],
    [{ kind: "avatar", avatar: "photo:11111111-1111-4111-8111-111111111111" }],
    Array.from({ length: WEAR_MOST + 1 }, () => skin("voltkit", null)),
  ])
    expect((await wear(pieces)).status).toBe(400);
  expect(calls).toEqual([]);
});

it("takes every look the game has", () => {
  const items = [
    ...Object.entries(RAID_COSMETICS),
    ...Object.entries(LOOK_ITEM_BY_ID),
    ...Object.entries(JOURNEY_ITEM_BY_ID),
  ].filter(([, item]) => item.slot !== "skin");
  expect(items.length).toBeGreaterThan(50);
  for (const [item, { slot }] of items)
    expect(
      wearSchema.safeParse({ pieces: [{ kind: "look", slot, item }] }).success,
      item,
    ).toBe(true);
});
