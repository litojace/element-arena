import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  achievementPlan,
  CATALOGUE,
} from "../../apps/server/src/achievements/plan";
import type { AchievementCard } from "../../packages/shared/src/achievements/types";
import {
  openAchievementsDb,
  type AchievementsDb,
} from "../helpers/achievements-db";

// A claim checks, pays and records in one transaction, once for each player
// and ref, whatever is asked twice, at once, late or from another catalogue.
const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [ana, bo] = [1, 2].map(id);
let db: AchievementsDb;

const card = (
  name: string,
  metric: string,
  steps: Partial<AchievementCard["steps"][number]>[],
): AchievementCard => ({
  id: name,
  section: "battle",
  metric,
  steps: steps.map((s) => ({ at: 1, tier: "common", coins: 50, ...s })),
});
const planOf = (
  cards: AchievementCard[],
  more: Partial<typeof CATALOGUE> = {},
) =>
  achievementPlan({
    cards,
    milestones: [],
    sections: [],
    secrets: [],
    ...more,
  });
const WINS = planOf([
  card("test-wins", "wins", [
    { at: 1 },
    { at: 2, coins: 150, gift: { titles: ["Shelf Starter"] } },
    { at: 50, coins: 600 },
  ]),
]);
const win = () =>
  db.play({
    players: [
      { id: ana, team: 0 },
      { id: bo, team: 1 },
    ],
    winner: 0,
  });
const outcomes = (a: { claims: { outcome: string }[] }) =>
  a.claims.map((c) => c.outcome);

beforeAll(async () => {
  db = await openAchievementsDb({ [ana]: "Ana", [bo]: "Bo" });
}, 60_000);
beforeEach(async () => {
  for (const t of [
    "achievement_claims",
    "player_counters",
    "match_pairs",
    "coin_ledger",
    "player_titles",
    "owned_items",
  ])
    await db.rows(`delete from public.arena_${t}`);
  await db.rows("delete from public.arena_matches");
  for (const who of [ana, bo])
    await db.rows(
      `insert into public.arena_wallets(player_id, balance) values ($1, 0)
       on conflict (player_id) do update set balance = 0`,
      [who],
    );
  await db.rows(
    "update public.arena_profiles set suspended = false, guest = false",
  );
});

describe("a claim", () => {
  it("pays what is reached, and says what isn't", async () => {
    await win();
    await win();
    const before = await db.balance(ana);
    const answer = await db.claim(
      ana,
      ["test-wins:1", "test-wins:2", "test-wins:50", "nothing:1"],
      WINS,
    );
    expect(answer.claims).toEqual([
      {
        ref: "test-wins:1",
        outcome: "paid",
        coins: 50,
        titles: [],
        items: [],
        owed: [],
      },
      {
        ref: "test-wins:2",
        outcome: "paid",
        coins: 150,
        titles: ["Shelf Starter"],
        items: [],
        owed: [],
      },
      {
        ref: "test-wins:50",
        outcome: "not-yet",
        coins: 0,
        titles: [],
        items: [],
        owed: [],
      },
      {
        ref: "nothing:1",
        outcome: "unknown",
        coins: 0,
        titles: [],
        items: [],
        owed: [],
      },
    ]);
    expect(answer.coins).toBe(200);
    expect(answer.balance).toBe(before + 200);
    expect(await db.balance(ana)).toBe(before + 200);
    expect(await db.titles(ana)).toContain("Shelf Starter");
    expect(answer.state).toEqual({
      counts: { wins: 2 },
      done: ["test-wins:1", "test-wins:2"],
      claimed: ["test-wins:1", "test-wins:2"],
      medals: 2,
    });
    expect(await db.standing(ana, WINS)).toEqual(answer.state);
  });

  it("gives nothing by itself: reading pays nothing", async () => {
    await win();
    await db.standing(ana, WINS);
    expect(await db.paid(ana, "achievement")).toBe(0);
  });

  it("asked again after a lost answer, tells what it gave and pays nothing", async () => {
    await win();
    await win();
    await db.claim(ana, ["test-wins:2"], WINS);
    const before = await db.balance(ana);
    const again = await db.claim(ana, ["test-wins:2"], WINS);
    expect(again.claims).toEqual([
      {
        ref: "test-wins:2",
        outcome: "already",
        coins: 150,
        titles: ["Shelf Starter"],
        items: [],
        owed: [],
      },
    ]);
    expect(again.coins).toBe(0);
    expect(await db.balance(ana)).toBe(before);
  });

  it("twice in one request, or twice at once, pays once", async () => {
    await win();
    await win();
    const twice = await db.claim(ana, ["test-wins:1", "test-wins:1"], WINS);
    expect(outcomes(twice)).toEqual(["paid", "already"]);
    expect(await db.paid(ana, "achievement")).toBe(50);
  });

  it("of everything pays only what wasn't claimed", async () => {
    await win();
    await db.claim(ana, ["test-wins:1"], WINS);
    await win();
    const all = await db.claim(ana, ["test-wins:1", "test-wins:2"], WINS);
    expect(outcomes(all)).toEqual(["already", "paid"]);
    expect(all.coins).toBe(150);
    expect(await db.paid(ana, "achievement")).toBe(200);
  });

  it("is each player's own", async () => {
    await win();
    await db.claim(ana, ["test-wins:1"], WINS);
    expect(outcomes(await db.claim(bo, ["test-wins:1"], WINS))).toEqual([
      "not-yet",
    ]);
  });
});

describe("claim all", () => {
  it("pays everything that waits and nothing else, once", async () => {
    await win();
    await db.claim(ana, ["test-wins:1"], WINS);
    await win();
    const all = await db.claim(ana, null, WINS);
    expect(all.claims.map((c) => [c.ref, c.outcome])).toEqual([
      ["test-wins:2", "paid"],
    ]);
    const again = await db.claim(ana, null, WINS);
    expect(again).toMatchObject({ claims: [], coins: 0 });
    expect(again.state).toEqual(all.state);
    expect(await db.paid(ana, "achievement")).toBe(200);
  });
  it("includes a milestone the same medals reach", async () => {
    await win();
    const plan = planOf([card("one", "wins", [{ at: 1 }])], {
      milestones: [
        { medals: 1, tier: "common", title: "Shelf Starter", coins: 200 },
      ],
    });
    const all = await db.claim(ana, null, plan);
    expect(all.coins).toBe(250);
    expect(all.state.claimed.sort()).toEqual(["medals:1", "one:1"]);
  });
});

describe("milestones and sections", () => {
  const plan = planOf(
    [
      card("one", "wins", [{ at: 1 }, { at: 2 }]),
      card("two", "raid-wins", [{ at: 1 }]),
    ],
    {
      milestones: [
        { medals: 2, tier: "common", title: "Shelf Starter", coins: 200 },
        {
          medals: 2,
          key: "b",
          tier: "common",
          title: "Medal Magnet",
          coins: 300,
          needs: ["two"],
        },
      ],
      sections: [{ section: "battle", tier: "rare", coins: 100 }],
    },
  );
  it("count medals reached, claimed or not, in the same request", async () => {
    await win();
    await win();
    const a = await db.claim(ana, ["medals:2", "one:1"], plan);
    expect(outcomes(a)).toEqual(["paid", "paid"]);
  });
  it("wait for the cards they name, and a section for all of its cards", async () => {
    await win();
    await win();
    const a = await db.claim(ana, ["medals:b", "section:battle"], plan);
    expect(outcomes(a)).toEqual(["not-yet", "not-yet"]);
    await db.rows(
      `insert into public.arena_player_counters(player_id, name, value, day)
       values ($1, 'raid-wins', 1, '2027-01-02')`,
      [ana],
    );
    const b = await db.claim(ana, ["medals:b", "section:battle"], plan);
    expect(outcomes(b)).toEqual(["paid", "paid"]);
  });
  it("never open on a card the catalogue doesn't have", async () => {
    const broken = planOf([card("one", "wins", [{ at: 1 }])], {
      milestones: [
        {
          medals: 0,
          tier: "common",
          title: "Shelf Starter",
          coins: 200,
          needs: ["gone"],
        },
      ],
    });
    expect((await db.standing(ana, broken)).done).toEqual([]);
  });
});

describe("a gift the database can't give", () => {
  const plan = planOf([
    card("odd", "wins", [{ at: 1, gift: { titles: ["No Such Title"] } }]),
    card("fine", "wins", [{ at: 1 }]),
  ]);
  it("pays and records nothing, and stops no other claim", async () => {
    await win();
    const a = await db.claim(ana, ["odd:1", "fine:1"], plan);
    expect(outcomes(a)).toEqual(["unavailable", "paid"]);
    expect(a.coins).toBe(50);
    expect(await db.paid(ana, "achievement")).toBe(50);
    expect(a.state.claimed).toEqual(["fine:1"]);
    expect(
      await db.rows(
        "select 1 from public.arena_achievement_claims where card = 'odd'",
      ),
    ).toEqual([]);
  });
  it("more coins than one claim may pay is refused the same way", async () => {
    await win();
    const a = await db.claim(
      ana,
      ["big:1"],
      planOf([card("big", "wins", [{ at: 1, coins: 5000 }])]),
    );
    expect(outcomes(a)).toEqual(["unavailable"]);
    expect(await db.paid(ana, "achievement")).toBe(0);
  });
});

describe("an item that isn't in the game yet", () => {
  const plan = planOf([
    card("shelf", "wins", [
      {
        at: 1,
        gift: { titles: ["Shelf Starter"], items: ["later-frame", "aura-old"] },
      },
    ]),
  ]);
  const addItem = (id: string) =>
    db.rows(
      `insert into public.arena_shop_items(id, kind, slot, name, rarity, price, active)
       values ($1, 'look', 'frame', 'Test', 'rare', 0, false)`,
      [id],
    );
  const open = async (id: string) =>
    (
      await db.rows<{ n: number }>(
        "select public.arena_achievement_open_item($1) as n",
        [id],
      )
    )[0].n;
  it("is owed, and given to whoever claimed once it is, one time", async () => {
    await addItem("aura-old");
    await win();
    const a = await db.claim(ana, ["shelf:1"], plan);
    expect(a.claims).toMatchObject([
      {
        outcome: "paid",
        coins: 50,
        items: ["aura-old"],
        owed: ["later-frame"],
      },
    ]);
    expect(await db.titles(ana)).toContain("Shelf Starter");
    await expect(open("later-frame")).rejects.toThrow(/no row yet/);
    await addItem("later-frame");
    expect(await open("later-frame")).toBe(1);
    expect(await db.owned(ana)).toEqual(
      expect.arrayContaining(["aura-old", "later-frame"]),
    );
    expect(await db.owned(bo)).not.toContain("later-frame");
    expect(await open("later-frame")).toBe(0);
    const again = await db.claim(ana, ["shelf:1"], plan);
    expect(again.claims).toMatchObject([
      { outcome: "already", items: ["aura-old", "later-frame"], owed: [] },
    ]);
  });
});

describe("a later catalogue", () => {
  it("keeps a claimed step done under its key when it asks for more", async () => {
    await win();
    await db.claim(ana, ["test-wins:1"], WINS);
    const harder = planOf([
      card("test-wins", "wins", [{ at: 10, key: "1", coins: 900 }]),
    ]);
    const state = await db.standing(ana, harder);
    expect(state).toMatchObject({ done: ["test-wins:1"], medals: 1 });
    expect(outcomes(await db.claim(ana, ["test-wins:1"], harder))).toEqual([
      "already",
    ]);
  });
  it("without a card forgets it in the tab, and pays it again never", async () => {
    await win();
    await db.claim(ana, ["test-wins:1"], WINS);
    const without = planOf([card("other", "wins", [{ at: 1 }])]);
    const state = await db.standing(ana, without);
    expect(state.claimed).toEqual([]);
    expect(state.medals).toBe(1);
    expect(outcomes(await db.claim(ana, ["test-wins:1"], without))).toEqual([
      "unknown",
    ]);
    expect(outcomes(await db.claim(ana, ["test-wins:1"], WINS))).toEqual([
      "already",
    ]);
  });
});

describe("whose account", () => {
  it("suspended: neither reads nor claims, and loses nothing", async () => {
    await win();
    await db.rows(
      "update public.arena_profiles set suspended = true where id = $1",
      [ana],
    );
    await expect(db.standing(ana, WINS)).rejects.toThrow(/Login required/);
    await expect(db.claim(ana, ["test-wins:1"], WINS)).rejects.toThrow(
      /Login required/,
    );
    await db.rows(
      "update public.arena_profiles set suspended = false where id = $1",
      [ana],
    );
    expect(outcomes(await db.claim(ana, ["test-wins:1"], WINS))).toEqual([
      "paid",
    ]);
  });
  it("a guest's claims stay theirs when the account is saved", async () => {
    await db.rows(
      "update public.arena_profiles set guest = true where id = $1",
      [ana],
    );
    await win();
    expect(outcomes(await db.claim(ana, ["test-wins:1"], WINS))).toEqual([
      "paid",
    ]);
    await db.rows(
      "update public.arena_profiles set guest = false where id = $1",
      [ana],
    );
    expect(outcomes(await db.claim(ana, ["test-wins:1"], WINS))).toEqual([
      "already",
    ]);
  });
  it("deleted: every row about them goes", async () => {
    const gone = id(60);
    await db.rows("insert into auth.users values ($1, $2)", [
      gone,
      JSON.stringify({ display_name: "Gone" }),
    ]);
    await db.as(gone);
    await db.db.query("select public.arena_me()");
    await db.play({
      players: [
        { id: gone, team: 0 },
        { id: bo, team: 1 },
      ],
      winner: 0,
    });
    await db.claim(gone, ["test-wins:1"], WINS);
    await db.rows("select public.arena_forget_player($1)", [gone]);
    await db.rows("delete from public.arena_profiles where id = $1", [gone]);
    for (const [table, where] of [
      ["arena_achievement_claims", "player_id = $1"],
      ["arena_player_counters", "player_id = $1"],
      ["arena_match_pairs", "$1 in (player_id, rival)"],
    ])
      expect(
        await db.rows(`select 1 from public.${table} where ${where}`, [gone]),
      ).toEqual([]);
    await expect(db.claim(gone, ["test-wins:1"], WINS)).rejects.toThrow(
      /Login required/,
    );
  });
});

describe("only the game server", () => {
  const FUNCTIONS = `select p.oid::regprocedure::text as f,
      has_function_privilege('anon', p.oid, 'execute') as anon,
      has_function_privilege('authenticated', p.oid, 'execute') as player,
      has_function_privilege('service_role', p.oid, 'execute') as server
    from pg_proc p where p.pronamespace = 'public'::regnamespace
     and (p.proname ~ '^arena_(achievement|claim_achievement|count_|match_counts|player_facts|add_counts)')
   order by 1`;
  it("may call the three doors, and nobody the rest", async () => {
    const all = await db.rows<{
      f: string;
      anon: boolean;
      player: boolean;
      server: boolean;
    }>(FUNCTIONS);
    expect(all.length).toBeGreaterThanOrEqual(14);
    expect(all.filter((f) => f.anon || f.player)).toEqual([]);
    expect(
      all.filter((f) => f.server).map((f) => f.f.replace(/\(.*/, "")),
    ).toEqual([
      "arena_achievements",
      "arena_claim_achievements",
      "arena_count_deeds",
    ]);
  });
  it("sees the tables: a player's own login reads and writes none", async () => {
    for (const t of [
      "achievement_claims",
      "player_counters",
      "match_pairs",
      "counted_deeds",
    ]) {
      await db.as(ana);
      await expect(
        db.db.query(`select * from public.arena_${t}`),
      ).rejects.toThrow(/permission denied/);
    }
    await db.owner();
  });
});
