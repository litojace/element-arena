import { describe, expect, it } from "vitest";
import type { Friend } from "../../packages/shared/src/accounts";
import {
  RAID_ATTACKS,
  RAID_BOSSES,
  RAID_BOSS_ORDER,
  raidAttacksOf,
  type RaidProgress,
} from "../../packages/shared/src/raid";
import type { RaidDoorFacts } from "../../packages/shared/src/raid-doors";
import {
  bossTricks,
  hallBosses,
  shownAttack,
  raidMarkup,
  raidSeats,
  raidView,
  rewardCounts,
  startState,
  type RaidData,
} from "../../apps/client/src/screens/raid-hall-view";
import { esc } from "../../apps/client/src/ui/components";

// Raids (UI remodel step 5): the boss list and the boss pages. The reward
// checks come from the old Raid Hub's tests (raid-lobby.test.ts): what they
// checked stays, on the new markup.
const progress = (extra: Partial<RaidProgress> = {}): RaidProgress => ({
  clears: 0,
  highestPeril: 0,
  bestSeconds: 0,
  titles: [],
  cosmetics: [],
  ...extra,
});
/** A new player's doors: nothing open unless said. */
const doors = (extra: Partial<RaidDoorFacts> = {}) =>
  progress({
    doors: { level: 1, clears: {}, story: [], kept: [], ...extra },
  });
const data = (extra: Partial<RaidData> = {}): RaidData => ({
  progress: progress(),
  loading: false,
  problem: "",
  me: { name: "tester", character: "voltkit" },
  party: [],
  leader: true,
  friends: [],
  inRoom: false,
  ...extra,
});
const friend = (extra: Partial<Friend>): Friend => ({
  id: "f1",
  name: "Kai",
  online: true,
  activity: "lobby",
  fighter: "cindrake",
  ...extra,
});
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;
const rewards = (p: RaidProgress) =>
  raidMarkup(
    raidView("grumblecrag", { mode: "boss", tab: "rewards" }),
    data({ progress: p }),
  );

describe("the boss list", () => {
  it("shows only the seven bosses, each with what opens it", () => {
    const shut = data({ progress: doors() });
    const html = raidMarkup(raidView(), shut);
    expect(count(html, /data-raid-card="/g)).toBe(RAID_BOSS_ORDER.length);
    expect(html).not.toContain("data-raid-practice-card");
    // New players: every boss says how it opens. The Spire, the last tile,
    // is open to them up to floor 4 and says so.
    expect(count(html, /class="rh-card is-locked"/g)).toBe(
      RAID_BOSS_ORDER.length,
    );
    expect(html).toContain(">Reach Lv 6 to open<");
    expect(html).toContain("Clear Cragmuff&#39;s raid to open<");
    // While PLAY keeps it shut its tile is locked, in the same words.
    const waits = raidMarkup(raidView(), { ...shut, spireOpensAt: 3 });
    expect(waits).toContain('data-raid-spire="locked"');
    expect(waits).toContain(">Opens at Lv 3<");
    expect(waits).not.toContain("Floors 1–4");
    expect(html).not.toContain('data-raid-spire="locked"');
    // With the story, both doors.
    const told = raidMarkup(raidView(), {
      ...shut,
      storyDoor: () => ({ stage: "c1-t8", open: true }),
    });
    expect(told).toContain(">Beat Cragmuff in the story, or reach Lv 6<");
    expect(count(html, /Floors 1–4 are open to everyone/g)).toBe(1);
    const after = {
      ...doors({ kept: RAID_BOSS_ORDER }),
      bosses: { grumblecrag: { clears: 3, highestPeril: 3 } },
    };
    const open = raidMarkup(raidView(), data({ progress: after }));
    expect(open).not.toContain("is-locked");
    expect(open).toContain("3 clears");
    // The other bosses, and the Spire nobody has climbed yet.
    expect(count(open, />New</g)).toBe(RAID_BOSS_ORDER.length - 1 + 1);
  });
  it("filters by not cleared and by stars", () => {
    const p = progress({
      bosses: {
        grumblecrag: { clears: 2, highestPeril: 3 },
        emberwing: { clears: 1, highestPeril: 3 },
      },
    });
    expect(hallBosses("all", p)).toEqual(RAID_BOSS_ORDER);
    const open = hallBosses("open", p);
    expect(open).not.toContain("grumblecrag");
    expect(open).not.toContain("emberwing");
    expect(open.length).toBe(RAID_BOSS_ORDER.length - 2);
    for (const stars of [1, 2, 3] as const)
      expect(
        hallBosses(String(stars) as "1" | "2" | "3", p).every(
          (id) => RAID_BOSSES[id].stars === stars,
        ),
      ).toBe(true);
    // Nothing left: an empty state with a way back to every boss.
    const none = raidMarkup(
      raidView("grumblecrag", { filter: "open" }),
      data({
        progress: progress({
          bosses: Object.fromEntries(
            RAID_BOSS_ORDER.map((id) => [id, { clears: 1, highestPeril: 3 }]),
          ),
        }),
      }),
    );
    expect(none).toContain("You cleared every boss here!");
    expect(none).toContain('data-raid-filter="all"');
  });
  it("shows three fighters with a trick on each card, and the rewards earned", () => {
    for (const id of RAID_BOSS_ORDER) {
      expect(bossTricks(id).length).toBeGreaterThan(0);
      expect(rewardCounts(progress(), id).earned).toBe(0);
    }
    const html = raidMarkup(raidView(), data());
    const card = html
      .split('data-raid-card="grumblecrag"')[1]
      .split("</button>")[0];
    expect(count(card, /class="ui-avatar"/g)).toBe(
      Math.min(3, bossTricks("grumblecrag").length),
    );
    expect(card).toContain(
      `0 / ${rewardCounts(null, "grumblecrag").total} rewards`,
    );
  });
});

describe("fresh records patch the screen in place", () => {
  // ui/patch.ts rebuilds a box whose children change in number: loading
  // and loaded must have the same shape, or the cards (their pictures and
  // focus) are thrown away when the server answers.
  const shape = (html: string) =>
    [
      ...html.matchAll(
        /<(section|div|p|button|header|footer)\b[^>]*class="([^"]*)"/g,
      ),
    ]
      .map((m) => m[2].split(" ")[0])
      .filter((c) => /^(rh-body|rh-notes|ui-grid|rh-status)$/.test(c))
      .join(",");
  it("in the hall and on a boss page", () => {
    const loading = data({ progress: null, loading: true, friends: null });
    const loaded = data({ progress: progress({ clears: 2 }) });
    expect(shape(raidMarkup(raidView(), loading))).toBe(
      shape(raidMarkup(raidView(), loaded)),
    );
    const boss = raidView("grumblecrag", { mode: "boss" });
    expect(shape(raidMarkup(boss, loading))).toBe(
      shape(raidMarkup({ ...boss, status: "Refused." }, loaded)),
    );
  });
});

describe("a boss page", () => {
  it("has the four tabs, no practice, and shows the picked attack large", () => {
    const view = raidView("grumblecrag", { mode: "boss" });
    const html = raidMarkup(view, data());
    for (const tab of ["party", "attacks", "rewards", "guide"])
      expect(html).toContain(`data-ui-raid-tab="${tab}"`);
    expect(html).not.toContain("data-raid-practice");
    expect(html).not.toMatch(/practi[cs]e/i);
    expect(shownAttack(view)).toBe(raidAttacksOf("grumblecrag")[0]);
    view.attack = raidAttacksOf("grumblecrag")[2];
    expect(shownAttack(view)).toBe(raidAttacksOf("grumblecrag")[2]);
    // An attack of another boss falls back to this boss's first.
    view.attack = raidAttacksOf("tidewyrm")[0];
    expect(shownAttack(view)).toBe(raidAttacksOf("grumblecrag")[0]);
    view.tab = "attacks";
    view.attack = raidAttacksOf("grumblecrag")[1];
    const attacks = raidMarkup(view, data());
    expect(count(attacks, /data-raid-attack="/g)).toBe(
      raidAttacksOf("grumblecrag").length,
    );
    // The big card: its art, what it does and how to beat it.
    const pick = raidAttacksOf("grumblecrag")[1];
    expect(attacks).toContain(`class="rh-attack-big"`);
    expect(attacks).toContain(`data-attack-art="${pick}"`);
    expect(attacks).toContain(esc(RAID_ATTACKS[pick].tip));
    expect(attacks).not.toMatch(/practi[cs]e/i);
  });
  it("draws every boss attack as its own illustrated icon", () => {
    for (const boss of RAID_BOSS_ORDER) {
      const view = raidView(boss, { mode: "boss", tab: "attacks" });
      const html = raidMarkup(view, data());
      for (const a of raidAttacksOf(boss)) {
        expect(html, a).toContain(`data-attack-art="${a}"`);
      }
    }
  });
  it("seats you and your party, with no invite seats (friends are invited from PLAY)", () => {
    const alone = raidSeats(data());
    expect(alone).toHaveLength(1);
    expect(alone[0].me).toBe(true);
    const party = data({
      party: [
        {
          id: "a",
          name: "Kai",
          character: "cindrake",
          leader: true,
          me: false,
        },
        {
          id: "me",
          name: "tester",
          character: "tidefin",
          leader: false,
          me: true,
        },
      ],
      leader: false,
    });
    const seats = raidSeats(party);
    // You first, wearing the fighter you have picked now.
    expect(seats.map((s) => s.name)).toEqual(["tester", "Kai"]);
    expect(seats[0].character).toBe("voltkit");
    const html = raidMarkup(raidView("grumblecrag", { mode: "boss" }), party);
    expect(count(html, /data-raid-open-seat=/g)).toBe(0);
    // In a party the page says Party: the seats and the party's rules.
    expect(html).toContain('data-raid-how="party"');
    expect(html).toContain("2 of 4 raiders");
  });
  it("Solo or Party follows the switch, with the rules that differ and no invite list", () => {
    const d = data({
      friends: [friend({}), friend({ id: "f2", name: "Mina" })],
    });
    const solo = raidMarkup(raidView("grumblecrag", { mode: "boss" }), d);
    expect(solo).toContain('data-raid-how="solo"');
    expect(solo).toContain("One self-revive if you&#39;re knocked out.");
    expect(solo).not.toContain("data-raid-invite");
    expect(solo).not.toContain("Mina");
    const party = raidMarkup(
      raidView("grumblecrag", { mode: "boss", play: "party" }),
      d,
    );
    expect(party).toContain('data-raid-how="party"');
    expect(party).toContain("stand close to revive them");
    // A ★★★ boss alone: no self-revive, said as a warning.
    const hard = raidMarkup(
      raidView("prismatail", { mode: "boss" }),
      data({ progress: { ...data().progress!, clears: 1 } as never }),
    );
    expect(hard).toContain('class="is-warning"');
  });
  it("says why a raid can't start, and what Solo and With party do", () => {
    const v = raidView("tidewyrm", { mode: "boss" });
    const shut = data({ progress: doors() });
    expect(startState(v, shut).reason).toBe("Clear Cragmuff's raid to open");
    expect(startState(v, shut).storyStage).toBeUndefined();
    // The story, open to them, is the way there; before its level, words.
    for (const open of [true, false]) {
      const s = startState(v, {
        ...shut,
        storyDoor: () => ({ stage: "c2-t8", open }),
      });
      expect(s).toMatchObject({
        ok: false,
        reason: "Beat Crabalot in the story, or clear Cragmuff's raid",
        storyStage: open ? "c2-t8" : undefined,
      });
    }
    // Not known yet: nothing is said to be locked.
    expect(startState(v, data()).ok).toBe(true);
    const g = raidView("grumblecrag", { mode: "boss" });
    expect(startState(g, data()).ok).toBe(true);
    expect(startState(g, data()).play).toBe("solo");
    expect(startState(g, data({ inRoom: true })).reason).toBe(
      "Leave your current room first.",
    );
    const member = data({
      party: [
        {
          id: "a",
          name: "Kai",
          character: "cindrake",
          leader: true,
          me: false,
        },
        {
          id: "me",
          name: "tester",
          character: "voltkit",
          leader: false,
          me: true,
        },
      ],
      leader: false,
    });
    expect(startState(g, member).reason).toBe(
      "Your party leader starts the raid.",
    );
    // A leader with a party raids with it: Solo is off.
    const lead = { ...member, leader: true };
    expect(startState(g, lead)).toMatchObject({
      ok: true,
      play: "party",
      soloLocked: true,
    });
    const html = raidMarkup(g, lead);
    expect(html).toContain('data-raid-start="party"');
    expect(html).toMatch(/data-ui-raid-play="solo"[^>]*disabled/);
  });
});

describe("a boss's rewards", () => {
  it("marks earned rewards and shows the next ones", () => {
    const html = rewards(
      progress({
        clears: 1,
        highestPeril: 1,
        bestSeconds: 60,
        titles: ["Cragbreaker"],
      }),
    );
    // The first clear earns the title and (one difficulty) the entrance.
    expect(count(html, /class="rh-reward is-done"/g)).toBe(2);
    expect(html).toContain("1/5 clears");
    // Before migration 008 the lifetime titles say when they start counting.
    expect(html).toContain("Counts from the next raid update");
  });
  it("shows exact title progress", () => {
    const html = rewards(
      progress({
        clears: 10,
        highestPeril: 3,
        bestSeconds: 60,
        cosmetics: [
          "cragbound",
          "cragstone",
          "mountain-aura",
          "mountainborn",
          "conqueror",
        ],
        pillars: 7,
        revives: 25,
        runs: 14,
      }),
    );
    expect(html).toContain("7/25 pillars baited");
    expect(html).toContain("20/20 revives");
    // What you earn is worn from the Wardrobe.
    expect(html).toContain("data-raid-wardrobe");
  });
  it("asks you to log in to see progress", () => {
    const html = raidMarkup(
      raidView("grumblecrag", { mode: "boss", tab: "rewards" }),
      data({ progress: null }),
    );
    expect(html).toContain("Log in to see your progress.");
  });
});
