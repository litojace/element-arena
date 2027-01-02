import { describe, expect, it } from "vitest";
import { checkName, type Progress } from "../../packages/shared/src/accounts";
import type { RaidProgress } from "../../packages/shared/src/raid";
import {
  bestMastery,
  honorTag,
  profileMarkup,
  profileTiles,
  nameLockedFor,
  profileView,
  rankLine,
  type ProfileData,
} from "../../apps/client/src/screens/profile-view";
import type { AccountPurchases } from "../../packages/shared/src/account-purchases";
import { DELETE_WORD } from "../../apps/client/src/screens/delete-account-form";
import { cardSummary } from "../../apps/client/src/screens/profile-card";

// The player card and profile (UI remodel step 7). The old title picker's
// checks (tests/unit/title-picker.test.ts) moved here: one equipped title,
// "No title", each title's colour (bad colours never reach the style),
// escaping, and where titles come from when there are none.
const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
const titles = [
  {
    id: id(1),
    name: "Master",
    color: "#ffbc65",
    description: "Season rank.",
    active: true,
  },
  {
    id: id(2),
    name: "Mountain Conqueror",
    color: "#e8b06a",
    description: "Clear Grumblecrag.",
    active: true,
  },
  {
    id: id(3),
    name: "<b>Sneaky</b>",
    color: "nope",
    description: "",
    active: true,
  },
];
const progress: Progress = {
  matches: 31,
  wins: 20,
  achievements: [
    {
      id: "first-win",
      name: "First Victory",
      description: "Won a match.",
      earnedAt: "2026-10-01T00:00:00Z",
    },
    {
      id: "wins-10",
      name: "Seasoned Brawler",
      description: "Won 10 matches.",
      earnedAt: null,
    },
  ],
  fighters: {
    voltkit: { matches: 31, wins: 20 },
    cindrake: { matches: 6, wins: 2 },
  },
  season: { id: "2026-11", matches: 3, wins: 1 },
  rating: {
    rating: 1110,
    matches: 62,
    peak: 1140,
    rank: "Flare III",
    placementLeft: 0,
    next: { name: "Flare II", at: 1140 },
  },
};
const raids = {
  clears: 4,
  totalClears: 5,
  highestPeril: 3,
  bestSeconds: null,
  titles: [],
  cosmetics: [],
  bosses: {
    grumblecrag: { clears: 4, highestPeril: 3, bestSeconds: 90, runs: 6 },
    emberwing: { clears: 1, highestPeril: 3, bestSeconds: 200, runs: 2 },
  },
} as RaidProgress;
const data = (extra: Partial<ProfileData> = {}): ProfileData => ({
  name: "tester",
  title: "Mountain Conqueror",
  titleColor: "#e8b06a",
  titles,
  guest: false,
  role: "Player",
  email: "t@example.com",
  fighter: "voltkit",
  journey: {
    xp: 2600,
    recent: [],
    unlocked: [],
  } as unknown as ProfileData["journey"],
  progress,
  raids,
  nameStatus: null,
  canDelete: true,
  ...extra,
});
const html = (d = data(), v = profileView()) => profileMarkup(v, d);
/** Every tab's page, one after another (the card shows one at a time). */
const TABS = [
  "overview",
  "matches",
  "avatar",
  "titles",
  "mastery",
  "trophies",
] as const;
const every = (d = data(), v: Partial<ReturnType<typeof profileView>> = {}) =>
  TABS.map((tab) => html(d, { ...profileView(), ...v, tab })).join("");

describe("the numbers", () => {
  it("shows matches, wins, win rate and raid clears", () => {
    expect(
      profileTiles(progress, raids).map((t) => `${t.value} ${t.label}`),
    ).toEqual(["31 Matches", "20 Wins", "65% Win rate", "5 Raid clears"]);
    expect(
      profileTiles({ ...progress, matches: 0, wins: 0 }, null).map(
        (t) => t.value,
      ),
    ).toEqual(["0", "0", "0%", "–"]);
    expect(profileTiles(null, null).map((t) => t.value)).toEqual([
      "–",
      "–",
      "–",
      "–",
    ]);
  });
  it("names your best mastery and your rank", () => {
    expect(bestMastery(progress)).toEqual({
      id: "voltkit",
      text: "Gold Voltkit",
    });
    expect(
      bestMastery({
        ...progress,
        fighters: { voltkit: { matches: 2, wins: 0 } },
      }),
    ).toBeNull();
    expect(rankLine(progress)).toMatchObject({ text: "Flare III · 1,110" });
    expect(
      rankLine({
        ...progress,
        rating: {
          rating: 1012,
          matches: 2,
          rank: "Unranked",
          placementLeft: 3,
        },
      })?.text,
    ).toBe("Unranked · 1,012");
    expect(rankLine({ ...progress, rating: undefined })).toBeNull();
  });
});

describe("the card", () => {
  it("shows your fighter, title, name, level, rank and best mastery", () => {
    const page = every();
    expect(page).toContain('data-fighter="voltkit"');
    // The title, in its tier's lettering (title-tag.ts): Epic here.
    expect(page).toMatch(
      /<small class="pf-card-title"><span class="title-tag is-fit is-wrap" data-tier="epic"[^>]*><img class="title-badge"[^>]*><span>Mountain\nConqueror<\/span><img class="title-badge"[^>]*><\/span><\/small>/,
    );
    expect(page).toContain('<b class="pf-card-name">tester</b>');
    expect(page).toContain(">Lv 12<");
    expect(page).toContain("Flare III · 1,110");
    expect(page).toContain(">Gold Voltkit<");
  });
  it("shows honors received once there is one, the count only", () => {
    const at = (honors?: number) =>
      honorTag({
        rating: { rating: 1000, matches: 0, rank: "Unranked", honors },
      } as Progress);
    expect(at()).toBe("");
    expect(at(0)).toBe("");
    expect(honorTag(null)).toBe("");
    expect(at(1)).toContain('aria-label="1 honor"');
    expect(at(1234)).toMatch(
      /aria-label="1,234 honors"[^>]*>👏 1,234<\/span>$/,
    );
  });
  it("words the share message", () => {
    expect(cardSummary(data()).text).toBe(
      "tester, Mountain Conqueror · Level 12 · Flare III · 1,110 · Gold Voltkit in TussleTails.",
    );
    expect(
      cardSummary(data({ title: null, progress: null, journey: undefined }))
        .text,
    ).toBe("tester in TussleTails.");
  });
});

describe("titles", () => {
  it("are chips with No title first and only the worn one pressed", () => {
    const page = every();
    expect(page).toContain('data-profile-title=""');
    for (const t of titles)
      expect(page).toContain(`data-profile-title="${t.id}"`);
    expect(page.match(/pf-title-chip is-on/g)).toHaveLength(1);
    expect(page).toMatch(
      new RegExp(`aria-pressed="true" data-profile-title="${id(2)}"`),
    );
    expect(every(data({ title: null }))).toMatch(
      /aria-pressed="true" data-profile-title=""/,
    );
  });
  it("wear their colour; a bad colour never reaches the style", () => {
    const page = every();
    expect(page).toContain("--title:#ffbc65");
    expect(page).not.toContain("--title:nope");
  });
  it("escape names and descriptions", () => {
    const page = every();
    expect(page).not.toContain("<b>Sneaky</b>");
    expect(page).toContain("&lt;b&gt;Sneaky&lt;/b&gt;");
  });
  it("say where titles come from when there are none", () => {
    expect(every(data({ titles: [], title: null }))).toContain(
      "Titles from ranks",
    );
  });
  it("never wait for one another", () => {
    expect(every()).not.toMatch(/data-profile-title="[^"]*"[^>]* disabled/);
  });
});

describe("the rest of the profile", () => {
  it("has every fighter's mastery, both summaries, every boss and the achievements", () => {
    const page = every();
    expect(page.match(/class="ms-tile"/g)).toHaveLength(18);
    expect(page).toContain("Voltkit: Gold mastery, 31 played, 20 won");
    expect(page).toContain('data-profile-go="journey"');
    expect(page).toContain("Tier ");
    expect(page).toContain("30 more for Flare II");
    expect(page.match(/data-profile-boss=/g)).toHaveLength(7);
    expect(page).toContain("Cragmuff: 4 clears");
    expect(page).toContain("Lumiwick: 1 clear.");
    expect(page).toContain("1 / 2 · each one gives its title");
    expect(page).toContain('class="is-earned"><b>First Victory');
    // The Ranked and Journey tiles open those; the trophies open a boss's
    // rewards. No second row of the same links.
    for (const go of ["ranks", "journey"])
      expect(page).toContain(`data-profile-go="${go}"`);
    expect(page).not.toContain('data-profile-go="raids"');
    expect(page).not.toContain("pf-links");
    expect(page).toContain("Player · t@example.com");
  });
  it("is tabs on every screen, one shown at a time", () => {
    const tabsOf = (page: string) =>
      [...page.matchAll(/data-ui-profile-tab="([a-z]+)"/g)].map((m) => m[1]);
    // A desktop too: no long column holding everything.
    const phone = data();
    const overview = html(phone);
    expect(tabsOf(overview)).toEqual([
      "overview",
      "avatar",
      "titles",
      "mastery",
      "trophies",
    ]);
    expect(overview).toContain('data-tab="overview"');
    expect(overview).toContain('class="pf-tile');
    expect(overview).not.toContain("ms-tile");
    expect(overview).toContain("pf-card-name");
    const mastery = html(phone, { ...profileView(), tab: "mastery" });
    expect(mastery.match(/class="ms-tile"/g)).toHaveLength(18);
    // Mastery takes the whole panel: the card is on the other tabs.
    expect(mastery).not.toContain("pf-card-name");
    expect(mastery).not.toContain("data-profile-boss=");
    const trophies = html(phone, { ...profileView(), tab: "trophies" });
    expect(trophies.match(/data-profile-boss=/g)).toHaveLength(7);
    expect(html(phone, { ...profileView(), tab: "titles" })).toContain(
      "pf-title-chip",
    );
    // The avatar library, on one page; nobody met in the story, no Comic.
    const avatars = html(phone, { ...profileView(), tab: "avatar" });
    expect(avatars.match(/data-profile-avatar="/g)).toHaveLength(25);
  });
  it("marks one avatar as worn, for a retired one the same character's", () => {
    const page = html(data({ avatar: "ea-avatar-030" }), {
      ...profileView(),
      tab: "avatar",
    });
    const worn = page.match(/<button[^>]*aria-pressed="true"[^>]*>/g)!;
    expect(worn.filter((b) => b.includes("data-profile-avatar="))).toEqual([
      expect.stringContaining('data-profile-avatar="ea-avatar-056"'),
    ]);
  });
  it("calls a boss's avatar what 2.0 calls the boss", () => {
    const page = html(data(), {
      ...profileView(),
      tab: "avatar",
    });
    const tile = page.match(/<button[^>]*"ea-avatar-072"/)![0];
    expect(tile).toContain('title="Crabalot"');
    expect(tile).not.toContain("Tidelotl");
  });
  it("shows no Comic avatars until the story has introduced someone", () => {
    for (const friends of [undefined, new Map<string, number>()])
      expect(
        html(data({ friends }), { ...profileView(), tab: "avatar" }),
      ).not.toContain('data-avatar-shelf="comic"');
  });
  it("locks a friend's portrait until its second heart, and shows only who you've met", () => {
    const page = html(
      data({
        friends: new Map([
          ["wombolder", 1],
          ["terradon", 2],
        ]),
      }),
      { ...profileView(), tab: "avatar" },
    );
    expect(page).toContain('data-avatar-shelf="comic"');
    const comic = page.slice(page.indexOf('data-avatar-shelf="comic"'));
    expect(comic.match(/data-profile-avatar(-locked)?="[^"]+"/g)).toEqual([
      'data-profile-avatar="ea-avatar-084"',
      'data-profile-avatar-locked="ea-avatar-092"',
    ]);
    expect(page).toContain("Wombolder saves this one for friends: 1 of 2");
  });
  it("asks a guest to save their account, and nobody else", () => {
    expect(html(data({ guest: true, role: "Guest" }))).toContain(
      "data-profile-save",
    );
    expect(html()).not.toContain("data-profile-save");
  });
  it("loads, and says why with a retry when the records can't load", () => {
    expect(html(data({ progress: null }))).toContain("Loading…");
    const page = html(data({ progress: null, progressProblem: "Down." }));
    expect(page).toContain("data-profile-retry");
    expect(page).toContain("Down.");
  });
});

describe("your name", () => {
  it("is cleaned and checked like the database does", () => {
    expect(checkName("  Nova   Star ", "tester")).toEqual({
      name: "Nova Star",
      problem: "",
    });
    expect(checkName("Bénédicte", "tester").problem).toBe("");
    expect(checkName("", "tester").problem).toBe(
      "A name is 1 to 20 characters.",
    );
    expect(checkName("   ", "tester").problem).toBe(
      "A name is 1 to 20 characters.",
    );
    expect(checkName("A".repeat(21), "tester").problem).toBe(
      "A name is 1 to 20 characters.",
    );
    expect(checkName("A".repeat(20), "tester").problem).toBe("");
    expect(checkName("Ben\u200bny", "tester").problem).toBe(
      "That name has characters that can't be shown.",
    );
    expect(checkName("Ben\nny", "tester").problem).toBe(
      "That name has characters that can't be shown.",
    );
    expect(checkName("!!! ...", "tester").problem).toBe(
      "Use at least one letter or number.",
    );
    expect(checkName(" tester ", "tester").problem).toBe(
      "That is already your name.",
    );
    expect(checkName("Sh1t Happens", "tester").problem).toBe(
      "That name isn't allowed. Please choose another.",
    );
    expect(checkName("Badminton Ace", "tester").problem).toBe("");
  });
  it("is locked until the server says, counted on the server's clock", () => {
    const now = Date.parse("2026-11-06T12:00:00Z");
    const status = (nextAt: string | null) => ({
      changedAt: null,
      nextAt,
      now: "",
      days: 14,
    });
    expect(nameLockedFor(null, now)).toBeNull();
    expect(nameLockedFor(status(null), now)).toBeNull();
    expect(nameLockedFor(status("2026-11-06T11:00:00Z"), now)).toBeNull();
    expect(nameLockedFor(status("2026-11-16T12:00:00Z"), now)).toBe(
      10 * 86_400_000,
    );
  });
  it("shows Change name, or when you can next", () => {
    // What it costs, once known: nothing the first time, then coins.
    expect(html()).not.toMatch(/once every|change is free/);
    const last = (changedAt: string | null) =>
      html(
        data({ nameStatus: { changedAt, nextAt: null, now: "", days: 14 } }),
      );
    const open = last(null);
    expect(open).toContain("This change is free");
    expect(last("2026-11-06T12:00:00Z")).toContain(
      "1,000 coins, once every 14 days",
    );
    expect(open).toMatch(
      /<button type="button" class="ui-btn is-s" data-profile-rename>/,
    );
    // The form is in the markup, hidden, with your name in it.
    expect(open).toContain(
      'data-profile-name-form hidden><input name="name" maxlength="20"',
    );
    expect(open).toContain('value="tester"');
    const later = new Date(
      Date.now() + 3 * 86_400_000 + 3_600_000,
    ).toISOString();
    const locked = html(
      data({
        nameStatus: { changedAt: null, nextAt: later, now: "", days: 14 },
      }),
    );
    expect(locked).toMatch(/You can change it again in 3 d (0|1) h/);
    expect(locked).toMatch(/class="ui-btn is-s" disabled data-profile-rename/);
  });
});

describe("deleting your account", () => {
  it("is offered to players and guests, never to administrators", () => {
    expect(html()).toContain("data-profile-delete>");
    expect(html(data({ guest: true, role: "Guest" }))).toContain(
      "data-profile-delete>",
    );
    expect(
      html(data({ canDelete: false, role: "Administrator" })),
    ).not.toContain("data-profile-delete");
  });
  it("can still be reached when the records can't load", () => {
    const page = html(data({ progress: null, progressProblem: "Down." }));
    expect(page).toContain("data-profile-retry");
    expect(page).toContain("data-profile-delete>");
  });
  it("names what was bought for real money, and nothing that wasn't", () => {
    const form = (purchases?: AccountPurchases) =>
      html(data({ purchases }), { ...profileView(), deleting: true });
    const pack = /Your Founder pack goes too/;
    const coins = /Coins you bought are deleted with your account/;
    for (const none of [form(), form({ founder: false, coins: false })]) {
      expect(none).not.toMatch(pack);
      expect(none).not.toMatch(coins);
    }
    expect(form({ founder: true, coins: false })).not.toMatch(coins);
    const both = form({ founder: true, coins: true });
    expect(both).toMatch(pack);
    expect(both).toMatch(coins);
    expect(form({ founder: false, coins: true })).not.toMatch(pack);
  });
  it("asks you to type DELETE, says what goes, and waits while it's deleting", () => {
    const closed = html();
    expect(closed).toContain("data-profile-delete-form hidden>");
    const v = { ...profileView(), deleting: true };
    const open = html(data(), v);
    expect(open).not.toContain("data-profile-delete-form hidden");
    expect(open).not.toContain("data-profile-delete>");
    expect(open).toContain(`Type <b>${DELETE_WORD}</b> to confirm`);
    expect(open).toMatch(/can(&#39;|&#039;|')t be undone/);
    expect(html(data({ guest: true }), v)).toContain("Your guest pass");
    const busy = html(data(), {
      ...v,
      deleteBusy: true,
      deleteMessage: "Deleting your account…",
    });
    expect(busy).toMatch(
      /class="ui-btn is-s is-danger" disabled aria-busy="true"><svg[^]*?<\/svg><span>Delete forever/,
    );
    expect(busy).toContain("Deleting your account…");
  });
});
