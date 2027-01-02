// Canned answers for the account REST API (see apps/server/src/accounts.ts).
import {
  ACCOUNT_PURCHASES_API,
  NO_PURCHASES,
  purchasesCode,
  type AccountPurchases,
} from "../../../packages/shared/src/account-purchases";
import { rankAt } from "../../../packages/shared/src/accounts";
import { MYTHIC_SHARDS } from "../../../packages/shared/src/shop";
import { routeFor } from "../../../apps/client/src/wearing/send-pieces";
import type { WearPiece } from "../../../packages/shared/src/wearing";
import { termsAnswer } from "./terms-fake";
const U = "11111111-1111-4111-8111-111111111111";
const today = new Date().toISOString().slice(0, 10);
const title = (n: number, name: string, color: string) => ({
  id: `22222222-2222-4222-8222-22222222222${n}`,
  name,
  description: "",
  color,
  active: true,
});
const API: Record<string, unknown> = {
  // The tiers administrators gave the titles they made: none here.
  "/api/title-tiers": {},
  "/api/account": {
    id: U,
    displayName: "tester",
    isAdmin: false,
    suspended: false,
    title: "Cragbreaker",
    titleColor: "#d9b98a",
    ownedTitles: [title(1, "Cragbreaker", "#d9b98a")],
    guest: false,
  },
  // Pets (docs/pets.md): none woken yet, so the Pets tab shows its full
  // catalogue (tests/visual/shop-server.ts plays its calls).
  "/api/pets": {
    pets: Object.fromEntries(
      ["sproutling", "quillpup", "shellkin"].map((s) => [
        s,
        { adopted: false, trialUsed: false, powerUntil: null },
      ]),
    ),
    skins: [],
    active: null,
    wearing: {},
    now: new Date().toISOString(),
    balance: 2340,
  },
  "/api/economy": {
    journey: {
      xp: 2600,
      recent: [],
      season: {
        id: "2026-10",
        xp: 0,
        week: "2026-W43",
        goals: {},
        completed: [],
      },
      unlocked: [],
    },
    balance: 2340,
    owned: ["voltkit-midnight", "voltkit-stormcrown"],
    picks: {
      day: today,
      items: [
        "cindrake-blue-flame",
        "lumoth-starweaver",
        "mystowl-scholar",
        "galaxy-aura",
      ],
      deal: "cindrake-blue-flame",
    },
    // Version 2.0's prices have started (shop-price-start.spec.ts: before).
    newPricesFrom: "2026-01-01T00:00:00.000Z",
    trialWins: { voltkit: 30 },
    // Void Shards (MYTHIC_SHARDS): Lumoth ready to unlock, Cindrake on the way.
    shards: { lumoth: MYTHIC_SHARDS.need, cindrake: 120 },
    shardsToday: { raid: 18, pvp: 4 },
    awakening: { "voltkit-stormcrown": { wins: 31, peril3: false, stage: 2 } },
    // A skin is worn on purpose: the fighter select must still show one fighter.
    looks: { voltkit: { skin: "voltkit-stormcrown", stage: 2 } },
    missions: [],
    rerolled: false,
    streak: 1,
    today: { raidClears: 0, pvpMatches: 0 },
  },
  "/api/progress": {
    matches: 31,
    wins: 20,
    fighters: { voltkit: { matches: 31, wins: 20 } },
    achievements: [],
    season: { id: "2026-10", matches: 0, wins: 0 },
    rating: {
      rating: 1000,
      matches: 0,
      peak: 1000,
      rank: "Unranked",
      placementLeft: 5,
      next: { name: "Spark II", at: 1035 },
      shield: false,
    },
  },
  "/api/friends": { code: "a1b2c3d4", friends: [], incoming: [], outgoing: [] },
  // Ranks (step 6): the top 20 (as the server sends), Mae placing, you at #23.
  "/api/leaderboard": {
    season: today.slice(0, 7),
    rows: [
      "Aria",
      "Bram",
      "Cleo",
      "Dax",
      "Esme",
      "Finn",
      "Gus",
      "Hana",
      "Ivo",
      "Jude",
      "Koa",
      "Lior",
      "Nico",
      "Odile",
      "Pax",
      "Quill",
      "Rhea",
      "Sol",
      "Tam",
      "Uma",
    ].map((name, i) => ({
      rank: i + 1,
      name,
      title: null,
      titleColor: null,
      rating: 1620 - i * 18,
      rankName: rankAt(1620 - i * 18).name,
      wins: 60 - i * 2,
      matches: 80 - i * 2,
      me: false,
    })),
    unranked: [{ name: "Mae", left: 2 }],
    me: { rank: 23, wins: 36, matches: 62 },
    rating: {
      rating: 1110,
      matches: 62,
      peak: 1140,
      rank: "Flare III",
      placementLeft: 0,
      next: { name: "Flare II", at: 1140 },
      shield: false,
    },
  },
  // The other rankings' counts (rankings-2-0.md): yours and two friends'.
  "/api/rankings": {
    me: {
      spire: 24,
      fishing: 12,
      together: 9,
      kindness: 4,
      wins: { voltkit: 23, cindrake: 11, astrabun: 4 },
      mastery: { voltkit: 34, cindrake: 17, astrabun: 6, mystowl: 2 },
    },
    friends: [
      {
        id: "f-kai",
        name: "Kai",
        avatar: null,
        rank: "Tempest II",
        spire: 31,
        fishing: 12,
        together: 15,
        wins: { voltkit: 25 },
      },
      {
        id: "f-mae",
        name: "Mae",
        avatar: null,
        rank: null,
        spire: 7,
        fishing: 3,
        together: 2,
        wins: {},
      },
    ],
  },
  "/api/leaderboard/friends": {
    season: today.slice(0, 7),
    rows: [
      {
        id: "f-kai",
        place: 1,
        name: "Kai",
        rating: 1388,
        rankName: "Prism II",
        placementLeft: 0,
        wins: 14,
        matches: 22,
        me: false,
      },
      {
        id: U,
        place: 2,
        name: "tester",
        rating: 1110,
        rankName: "Flare III",
        placementLeft: 0,
        wins: 36,
        matches: 62,
        me: true,
      },
      {
        id: "f-mina",
        place: 3,
        name: "Mina",
        rating: 1046,
        rankName: "Spark II",
        placementLeft: 0,
        wins: 8,
        matches: 15,
        me: false,
      },
      {
        id: "f-rae",
        place: null,
        name: "Rae",
        rating: 1020,
        rankName: "Unranked",
        placementLeft: 3,
        wins: 2,
        matches: 2,
        me: false,
      },
    ],
    rating: {
      rating: 1110,
      matches: 62,
      peak: 1140,
      rank: "Flare III",
      placementLeft: 0,
      next: { name: "Flare II", at: 1140 },
      shield: false,
    },
  },
  // Your name: never changed, so it can change now (migration 066).
  "/api/account/name": {
    changedAt: null,
    nextAt: null,
    now: new Date().toISOString(),
    days: 14,
  },
  "/api/friends/recent": {
    players: [
      {
        id: "33333333-3333-4333-8333-333333333331",
        name: "Kai",
        fighter: "cindrake",
        lastPlayed: new Date(Date.now() - 2 * 3600e3).toISOString(),
        matches: 3,
        together: 0,
        wins: 2,
        losses: 1,
        relation: "friend",
        online: true,
      },
      {
        id: "33333333-3333-4333-8333-333333333332",
        name: "Wren",
        fighter: "tidefin",
        lastPlayed: new Date(Date.now() - 5 * 3600e3).toISOString(),
        matches: 1,
        together: 1,
        wins: 0,
        losses: 0,
        relation: "none",
        online: false,
      },
      {
        id: "33333333-3333-4333-8333-333333333333",
        name: "Oskar",
        fighter: "mystowl",
        lastPlayed: new Date(Date.now() - 30 * 3600e3).toISOString(),
        matches: 2,
        together: 0,
        wins: 0,
        losses: 2,
        relation: "sent",
        online: false,
      },
    ],
  },
};
async function wearAll({ pieces }: { pieces: WearPiece[] }) {
  const answer: Record<string, unknown> = { ok: true };
  const refused: unknown[] = [];
  for (const [at, piece] of pieces.entries()) {
    const [path, body] = routeFor(piece);
    const response = await window.fetch(path, {
      method: "POST",
      body: JSON.stringify(body),
    });
    const said = await response.json();
    if (!response.ok)
      refused.push({ at, status: response.status, error: said.error });
    else if (piece.kind === "den") answer.dens = said;
    else Object.assign(answer, said);
  }
  return { ...answer, refused };
}
const realFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const url = new URL(
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url,
    location.href,
  );
  if (url.pathname.startsWith("/api/")) {
    if (url.pathname === "/api/health") return Response.json({ ok: true });
    // The story's state (GET /api/story?content=n): window.__story is what
    // the server answers, and each ask's query is pushed to
    // window.__storyAsks. Without it the route is missing (404), as while
    // the server's switch is off (apps/server/src/story/routes.ts).
    if (url.pathname === "/api/story") {
      const s = window as unknown as {
        __story?: unknown;
        __storyAsks?: string[];
      };
      (s.__storyAsks ??= []).push(url.search);
      return s.__story
        ? Response.json(s.__story)
        : Response.json({ error: "Not found" }, { status: 404 });
    }
    // The chapter stamps on a card (GET /api/story/stamps?player=<id>):
    // window.__stamps, by player ("me": your own). Missing (404) without it.
    if (url.pathname === "/api/story/stamps") {
      const all = (window as { __stamps?: Record<string, unknown[]> }).__stamps;
      return all
        ? Response.json({
            stamps: all[url.searchParams.get("player") ?? "me"] ?? [],
          })
        : Response.json({ error: "Not found" }, { status: 404 });
    }
    // The fighter kept with the account (migration 108): window.__savedFighter
    // is what the account has; each save is pushed to window.__fighterSaves.
    if (url.pathname === "/api/account/fighter") {
      const f = window as unknown as {
        __savedFighter?: string | null;
        __fighterSaves?: string[];
      };
      if (init?.method === "POST") {
        const { fighter } = JSON.parse(String(init.body));
        f.__savedFighter = fighter;
        (f.__fighterSaves ??= []).push(fighter);
        return Response.json({ ok: true });
      }
      return Response.json({ fighter: f.__savedFighter ?? null });
    }
    // How the Lobby tour ended, kept with the account (migration
    // 20261121090000): window.__tour is what the account has; each ending
    // the client sends is pushed to window.__tourEnds.
    if (url.pathname === "/api/account/terms") return termsAnswer(init);
    // Whether the first battle is the training match (training-room.ts):
    // window.__training is what the account has. Nobody's, unless a spec asks.
    if (url.pathname === "/api/account/training")
      return Response.json(
        (window as unknown as { __training?: unknown }).__training ?? {
          result: null,
          due: false,
        },
      );
    if (url.pathname === "/api/account/tour") {
      const f = window as unknown as {
        __tour?: string | null;
        __tourEnds?: unknown[];
      };
      if (init?.method === "POST") {
        const end = JSON.parse(String(init.body));
        f.__tour = end.result;
        (f.__tourEnds ??= []).push(end);
        return Response.json({ ok: true });
      }
      return Response.json({ tour: f.__tour ?? null });
    }
    // The library avatar (migration 20261119100000): window.__avatar is
    // what the account wears; each choice is pushed to window.__avatarSaves.
    if (url.pathname === "/api/account/avatar") {
      const f = window as unknown as {
        __avatar?: string | null;
        __avatarSaves?: string[];
      };
      if (init?.method === "POST") {
        const { avatar } = JSON.parse(String(init.body));
        f.__avatar = avatar;
        (f.__avatarSaves ??= []).push(avatar);
        return Response.json({ ok: true, avatar });
      }
      return Response.json({ avatar: f.__avatar ?? null });
    }
    // The title worn (window.__accountPatch has it from then on).
    if (url.pathname === "/api/account/title" && init?.method === "POST") {
      const { titleId } = JSON.parse(String(init.body));
      const patch = ((window as any).__accountPatch ??= {});
      const owned =
        patch.ownedTitles ?? (API["/api/account"] as any).ownedTitles;
      const worn = owned.find((t: { id: string }) => t.id === titleId);
      patch.title = worn?.name ?? null;
      patch.titleColor = worn?.color ?? null;
      return Response.json({ ok: true });
    }
    // Many things put on in one request: each goes to its own route, as
    // the game asks a server without this one, so a spec that stands in for
    // those (shop-server.ts) stands in for this too.
    if (url.pathname === "/api/wear")
      return Response.json(await wearAll(JSON.parse(String(init?.body))));
    // A suspended account (window.__suspended): every request is refused, but
    // for its deletion, which asks first when the account bought something
    // the form didn't name (`owns`) and is pushed to `deletes`
    // (apps/server/src/iap/account-purchases.ts).
    const suspended = (window as any).__suspended as
      { owns?: AccountPurchases; deletes: unknown[] } | undefined;
    if (suspended) {
      const refuse = (status: number, error: string, code?: string) =>
        Response.json({ error, code }, { status });
      if (url.pathname !== "/api/account/delete")
        return refuse(403, "This game account is suspended.", "suspended");
      const asked = JSON.parse(String(init?.body ?? "{}"));
      suspended.deletes.push(asked);
      const { owns } = suspended;
      if (
        (owns?.founder && !asked.purchasesLost) ||
        (owns?.coins && asked.coinsLost === false)
      )
        return refuse(409, "Not told of a purchase.", purchasesCode(owns));
      return Response.json({ ok: true, appleRevoked: false });
    }
    // Your dens (docs/lobby-dens.md, migration 20261205120000):
    // window.__dens is what the account has ({ den, owned }, the default
    // den and none bought unless a test sets it); choosing one moves you to
    // it, buying adds it (the client checks the level and price, the fake
    // does not), and every choice or purchase is pushed to window.__denCalls.
    if (url.pathname.startsWith("/api/account/den")) {
      const f = window as unknown as {
        __dens?: { den: string; owned: string[] };
        __denCalls?: string[];
      };
      const dens = (f.__dens ??= { den: "club", owned: [] });
      if (init?.method === "POST") {
        const { den } = JSON.parse(String(init.body));
        (f.__denCalls ??= []).push(`${url.pathname}:${den}`);
        if (url.pathname === "/api/account/den/buy") {
          if (!dens.owned.includes(den)) dens.owned = [...dens.owned, den];
          return Response.json({ ...dens, balance: 840 });
        }
        dens.den = den;
      }
      return Response.json(dens);
    }
    // Match history (docs/match-history.md): window.__history maps a player
    // id ("me" for you) to their matches, newest first; the fake pages and
    // filters them as the server does. window.__historyProblem refuses
    // (a stranger), window.__historyDelay holds each answer (ms), and every
    // ask is pushed to window.__historyCalls.
    if (url.pathname === "/api/matches/history") {
      const h = window as unknown as {
        __history?: Record<
          string,
          {
            bot: string | null;
            playedAt: string;
            id: string;
            result: string;
            character: string;
          }[]
        >;
        __historyTotals?: Record<string, unknown>;
        __historyRating?: unknown;
        __historyProblem?: string;
        __historyDelay?: number;
        __historyCalls?: string[];
      };
      (h.__historyCalls ??= []).push(url.search);
      if (h.__historyDelay)
        await new Promise((r) => setTimeout(r, h.__historyDelay));
      if (h.__historyProblem)
        return Response.json({ error: h.__historyProblem }, { status: 403 });
      const player = url.searchParams.get("player") ?? "me";
      const kind = url.searchParams.get("kind") ?? "all";
      const at = url.searchParams.get("at");
      const id = url.searchParams.get("id");
      const all = (h.__history?.[player] ?? []).filter(
        (m) => kind === "all" || (kind === "bot") === (m.bot !== null),
      );
      const from = at ? all.findIndex((m) => m.id === id) + 1 : 0;
      const page = all.slice(from, from + 10);
      const more = from + 10 < all.length;
      const last = page.at(-1);
      const mine = h.__history?.[player] ?? [];
      return Response.json({
        matches: page,
        next: more && last ? { at: last.playedAt, id: last.id } : null,
        totals: at
          ? null
          : (h.__historyTotals?.[player] ?? {
              matches: mine.length,
              wins: mine.filter((m) => m.result === "win").length,
              fighters: {},
            }),
        rating: at ? null : (h.__historyRating ?? null),
      });
    }
    // Tests can set window.__missions (before load, or then refresh the
    // economy) to give the player today's missions, and window.__friends to
    // give them friends and requests, and window.__raids for their raid
    // progress (its loadout is the equipped raid look); window.__board,
    // __friendsBoard, __rankings and __recent replace Ranks' boards, its
    // counts and Recent players;
    // __spire the Spire climb (GET /api/spire);
    // __accountPatch changes the account (title, titles, guest),
    // __economyPatch the economy (a new player's journey, say) and
    // __progress the records (the profile, step 7); __nameStatus when the
    // name can next change.
    const w = window as unknown as {
      __missions?: unknown[];
      __plazaProgress?: unknown;
      __friends?: unknown;
      __raids?: unknown;
      __spire?: unknown;
      /** Wins with friends (GET /api/party-wins); the route is missing
       *  without it, as on a server before its migration. */
      __party?: unknown;
      __board?: unknown;
      __friendsBoard?: unknown;
      __rankings?: unknown;
      __recent?: unknown;
      __accountPatch?: object;
      /** The tiers administrators gave their titles: { name: tier }. */
      __titleTiers?: object;
      __economyPatch?: object;
      __progress?: unknown;
      __nameStatus?: unknown;
      __serverTime?: number;
    };
    const missions = w.__missions;
    const body =
      url.pathname === "/api/economy" && (missions || w.__economyPatch)
        ? {
            ...(API[url.pathname] as object),
            ...(missions ? { missions } : {}),
            ...w.__economyPatch,
          }
        : url.pathname === "/api/plaza"
          ? w.__plazaProgress
          : url.pathname === "/api/friends" && w.__friends
            ? w.__friends
            : url.pathname === "/api/raids" && w.__raids
              ? w.__raids
              : url.pathname === "/api/spire" && w.__spire
                ? w.__spire
                : url.pathname === "/api/party-wins" && w.__party
                  ? w.__party
                  : url.pathname === "/api/title-tiers" && w.__titleTiers
                    ? w.__titleTiers
                    : url.pathname === "/api/account/name" && w.__nameStatus
                      ? w.__nameStatus
                      : url.pathname === "/api/account" && w.__accountPatch
                        ? {
                            ...(API[url.pathname] as object),
                            ...w.__accountPatch,
                          }
                        : url.pathname === "/api/progress" && w.__progress
                          ? w.__progress
                          : url.pathname === "/api/leaderboard" && w.__board
                            ? w.__board
                            : url.pathname === "/api/rankings" && w.__rankings
                              ? w.__rankings
                              : url.pathname === "/api/leaderboard/friends" &&
                                  w.__friendsBoard
                                ? w.__friendsBoard
                                : url.pathname === "/api/friends/recent" &&
                                    w.__recent
                                  ? w.__recent
                                  : API[url.pathname];
    // What the server counted for the achievements (window.__achievements);
    // nothing yet without it.
    if (url.pathname === "/api/achievements")
      return Response.json(
        (window as { __achievements?: unknown }).__achievements ?? {
          counts: {},
          done: [],
          claimed: [],
          medals: 0,
          secrets: { total: 0, found: [], hidden: [] },
        },
      );
    // A claim pays 150 coins and gives the title window.__claimGives names
    // for it; window.__claimOutcome: another answer than `paid`.
    if (url.pathname === "/api/achievements/claim") {
      const win = window as any,
        [ref] = JSON.parse(String(init?.body)).refs as string[],
        outcome = win.__claimOutcome ?? "paid",
        paid = outcome === "paid",
        given = win.__claimGives?.[ref!];
      if (paid) {
        win.__achievements.claimed.push(ref);
        win.__accountPatch.ownedTitles = [
          ...win.__accountPatch.ownedTitles,
          given,
        ];
      }
      return Response.json({
        claims: [
          {
            ref,
            outcome,
            coins: paid ? 150 : 0,
            titles: paid ? [given.name] : [],
            items: [],
            owed: [],
          },
        ],
        coins: paid ? 150 : 0,
        balance: 2340 + (paid ? 150 : 0),
        state: win.__achievements,
      });
    }
    // window.__serverTime: the server's clock, sent as the real server does
    // (X-Server-Time); otherwise no header, so the device clock is used.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (w.__serverTime) headers["X-Server-Time"] = String(w.__serverTime);
    // What the account bought for real money (window.__purchases); nothing
    // unless a spec says so.
    if (url.pathname === ACCOUNT_PURCHASES_API)
      return new Response(
        JSON.stringify((window as any).__purchases ?? NO_PURCHASES),
        { status: 200, headers },
      );
    // The Founder pack (window.__founder: what GET /api/founder answers; a
    // receipt sent to /api/founder/apple|google grants it, or gets
    // window.__founderReply when a spec sets one: { status, body }, such as
    // the 409 for a purchase of another game account). Without it the route
    // is missing, as on a server before the pack.
    const founder = (window as any).__founder as
      | { owned: boolean; canBuy: boolean; accountToken: string | null }
      | undefined;
    if (founder && url.pathname === "/api/founder")
      return new Response(JSON.stringify(founder), { status: 200, headers });
    // The Founder top-up's thank-you (window.__founderGift: its coins, until
    // the app says it was seen).
    if (url.pathname.startsWith("/api/founder/gift")) {
      const w = window as { __founderGift?: number };
      const coins = w.__founderGift ?? 0;
      if (url.pathname.endsWith("/seen")) w.__founderGift = 0;
      return new Response(JSON.stringify({ coins }), { status: 200, headers });
    }
    const founderReply = (window as any).__founderReply as
      { status: number; body: unknown } | undefined;
    if (
      founder &&
      founderReply &&
      /^\/api\/founder\/(apple|google)$/.test(url.pathname)
    )
      return new Response(JSON.stringify(founderReply.body), {
        status: founderReply.status,
        headers,
      });
    if (founder && /^\/api\/founder\/(apple|google)$/.test(url.pathname)) {
      Object.assign(founder, {
        owned: true,
        canBuy: false,
        accountToken: null,
      });
      return new Response(
        JSON.stringify({ owned: true, duplicate: false, balance: 7340 }),
        { status: 200, headers },
      );
    }
    // The coin packs (window.__coinPacks: what GET /api/coin-packs answers; a
    // receipt sent to its /apple or /google gets window.__coinReply, a
    // CoinCredit). Without it the route is missing, as before the packs.
    const coinPacks = (window as any).__coinPacks as unknown;
    if (coinPacks && url.pathname === "/api/coin-packs")
      return new Response(JSON.stringify(coinPacks), { status: 200, headers });
    if (coinPacks && /^\/api\/coin-packs\/(apple|google)$/.test(url.pathname)) {
      const reply = (window as any).__coinReply as {
        status: number;
        body: { outcome?: string; coins?: number };
      };
      if (reply.body.outcome === "credited" && (window as any).__shop)
        (window as any).__shop.balance += reply.body.coins ?? 0;
      return new Response(JSON.stringify(reply.body), {
        status: reply.status,
        headers,
      });
    }
    // The daily gift (window.__gift: the calendar as /api/gift gives it; a
    // claim takes today's and answers with window.__giftGiven). Without
    // __gift the routes are missing, as on a server before its migration.
    const g = (window as any).__gift as
      { claimed: boolean; day: number; weeks: number } | undefined;
    if (g && url.pathname === "/api/gift")
      return new Response(JSON.stringify(g), { status: 200, headers });
    if (g && url.pathname === "/api/gift/claim") {
      (window as any).__giftClaims = ((window as any).__giftClaims ?? 0) + 1;
      if (g.claimed)
        return new Response(
          JSON.stringify({
            error: "Today's gift is already yours. Come back tomorrow.",
          }),
          { status: 400, headers },
        );
      const after = {
        ...g,
        claimed: true,
        weeks: g.weeks + (g.day === 7 ? 1 : 0),
        ...((window as any).__giftAfter ?? {}),
      };
      (window as any).__gift = after;
      return new Response(
        JSON.stringify({ ...after, given: (window as any).__giftGiven }),
        { status: 200, headers },
      );
    }
    return new Response(
      JSON.stringify(body ?? { error: "Not in the offline harness." }),
      {
        status: body === undefined ? 404 : 200,
        headers,
      },
    );
  }
  return realFetch(input, init);
};
