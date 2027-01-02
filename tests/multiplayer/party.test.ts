import { afterEach, expect, it, vi } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";
import {
  partyStateSchema,
  roomInviteSchema,
  type PartyState,
  type RoomInvite,
} from "../../packages/shared/src/accounts";
import type { Reply } from "../../packages/shared/src/index";
import { Parties, PARTY_SIZE } from "../../apps/server/src/party";

// Hub redesign phase 2b: parties before a room. Friends gather on the Lobby,
// the leader's PLAY opens a room and the others follow it in.
let server: ReturnType<typeof createArenaServer> | undefined;
const sockets: Socket[] = [];
afterEach(async () => {
  sockets.splice(0).forEach((s) => s.disconnect());
  await server?.close();
  server = undefined;
});
const request = (s: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply>((resolve) => s.emit(event, data, resolve));
const settle = () => new Promise((r) => setTimeout(r, 20));

async function setup(
  options: {
    partyAwayMs?: number;
    readyCheckMs?: number;
    readyCheckShownMs?: number;
  } = {},
) {
  const accounts = fakeAccounts(),
    lead = accounts.add(false),
    pal = accounts.add(false),
    third = accounts.add(false),
    stranger = accounts.add(false);
  // Everyone is friends with the leader; the stranger is nobody's friend.
  accounts.provider.rpc = async (token, name) => {
    if (name !== "arena_friends") return {};
    const friendsOfLead = [pal, third].map((p) => ({
      id: p.account.id,
      name: p.account.displayName,
    }));
    return {
      code: "ABCDEF12",
      friends:
        token === lead.token
          ? friendsOfLead
          : [{ id: lead.account.id, name: lead.account.displayName }],
      incoming: [],
      outgoing: [],
    };
  };
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    partyAwayMs: options.partyAwayMs ?? 60,
    readyCheckMs: options.readyCheckMs,
    readyCheckShownMs: options.readyCheckShownMs,
  });
  await new Promise<void>((r) => server!.http.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${(server.http.address() as { port: number }).port}`;
  const connect = async (token: string) => {
    const s = io(url, {
      auth: { accessToken: token },
      transports: ["websocket"],
      reconnection: false,
    });
    sockets.push(s);
    // Listening before the connection opens, as the game does: the party
    // comes straight away to a returning member.
    const parties: PartyState[] = [],
      invites: RoomInvite[] = [],
      follows: unknown[] = [],
      declined: unknown[] = [];
    s.on("party", (d) => parties.push(partyStateSchema.parse(d)));
    s.on("room-invite", (d) => invites.push(roomInviteSchema.parse(d)));
    s.on("party-room", (d) => follows.push(d));
    s.on("invite-declined", (d) => declined.push(d));
    await new Promise<void>((r, reject) => {
      s.once("connect", r);
      s.once("connect_error", reject);
    });
    return { s, parties, invites, follows, declined };
  };
  return {
    accounts,
    url,
    connect,
    lead,
    pal,
    third,
    stranger,
    a: await connect(lead.token),
    b: await connect(pal.token),
    c: await connect(third.token),
    x: await connect(stranger.token),
  };
}

it("forms a party from a friend's invitation and shows everyone's fighter", async () => {
  const f = await setup();
  const sent = await request(f.a.s, "party-invite", {
    playerId: f.pal.account.id,
    character: "voltkit",
  });
  expect(sent.ok).toBe(true);
  await settle();
  const invite = f.b.invites.at(-1)!;
  expect(invite).toMatchObject({ mode: "party", fromId: f.lead.account.id });
  // The leader's party exists with just them until the friend accepts.
  expect(f.a.parties.at(-1)?.members.map((m) => m.id)).toEqual([
    f.lead.account.id,
  ]);
  expect(
    (
      await request(f.b.s, "party-accept", {
        code: invite.code,
        character: "tidefin",
      })
    ).ok,
  ).toBe(true);
  await settle();
  for (const who of [f.a, f.b]) {
    const party = who.parties.at(-1)!;
    expect(party.leader).toBe(f.lead.account.id);
    expect(party.members.map((m) => [m.id, m.character])).toEqual([
      [f.lead.account.id, "voltkit"],
      [f.pal.account.id, "tidefin"],
    ]);
  }
  // Changing fighter on the Lobby shows on the friend's stage.
  f.b.s.emit("party-character", { character: "lumoth" });
  await settle();
  expect(
    f.a.parties.at(-1)!.members.find((m) => m.id === f.pal.account.id)
      ?.character,
  ).toBe("lumoth");
  // Strangers get nothing.
  expect(f.x.invites).toEqual([]);
  expect(f.x.parties.filter(Boolean)).toEqual([]);
});

it("shows each member in the skin and look saved on their own account", async () => {
  const f = await setup();
  // What each account has saved: Shop skins by champion, and a raid look.
  const saved = new Map<string, { looks: unknown; progress: unknown }>([
    [
      f.lead.token,
      {
        looks: { voltkit: { skin: "voltkit-storm", stage: 2 } },
        progress: { loadout: { aura: "mountain-aura", frame: "ember-frame" } },
      },
    ],
    [
      f.pal.token,
      { looks: { lumoth: { skin: "lumoth-moon", stage: 1 } }, progress: {} },
    ],
  ]);
  const friends = f.accounts.provider.rpc;
  const reads: string[] = [];
  f.accounts.provider.rpc = async (token, name, args) => {
    if (name === "arena_my_looks" || name === "arena_raid_progress") {
      reads.push(`${name}:${token === f.lead.token ? "lead" : "pal"}`);
      const own = saved.get(token);
      return name === "arena_my_looks" ? own?.looks : own?.progress;
    }
    return friends(token, name, args);
  };
  // A look in the request is refused: only the account's own save counts.
  expect(
    (
      await request(f.a.s, "party-invite", {
        playerId: f.pal.account.id,
        character: "voltkit",
        skin: { skin: "forged", stage: 3 },
      })
    ).ok,
  ).toBe(false);
  await request(f.a.s, "party-invite", {
    playerId: f.pal.account.id,
    character: "voltkit",
  });
  await settle();
  await request(f.b.s, "party-accept", {
    code: f.b.invites.at(-1)!.code,
    character: "tidefin",
  });
  await settle();
  const member = (who: typeof f.a, id: string) =>
    who.parties.at(-1)!.members.find((m) => m.id === id);
  expect(member(f.b, f.lead.account.id)).toMatchObject({
    character: "voltkit",
    skin: { skin: "voltkit-storm", stage: 2 },
    look: { aura: "mountain-aura", frame: "ember-frame" },
  });
  // No skin saved on that champion: the original look.
  expect(member(f.a, f.pal.account.id)).toMatchObject({
    character: "tidefin",
    skin: null,
    look: {},
  });
  // Switching champion shows the skin saved on the new one.
  f.b.s.emit("party-character", { character: "lumoth" });
  await settle();
  expect(member(f.a, f.pal.account.id)?.skin).toEqual({
    skin: "lumoth-moon",
    stage: 1,
  });
  // After a new save, a ping reads it again from the account.
  saved.get(f.lead.token)!.looks = {
    voltkit: { skin: "voltkit-sun", stage: 1 },
  };
  f.a.s.emit("party-look", { skin: "ignored" });
  await settle();
  expect(member(f.b, f.lead.account.id)?.skin).toEqual({
    skin: "voltkit-sun",
    stage: 1,
  });
  // Someone outside a party reads nothing.
  const before = reads.length;
  f.x.s.emit("party-look", {});
  await settle();
  expect(reads.length).toBe(before);
});

it("shows the den each member chose, read from their own account", async () => {
  const f = await setup();
  // Dens (lobby-dens.ts): guests stand in the leader's den.
  const dens = new Map<string, unknown>([
    [f.lead.token, "roof"],
    [f.pal.token, "attic"], // not a den: dropped
  ]);
  const friends = f.accounts.provider.rpc;
  f.accounts.provider.rpc = async (token, name, args) =>
    name === "arena_my_den" ? dens.get(token) : friends(token, name, args);
  await request(f.a.s, "party-invite", {
    playerId: f.pal.account.id,
    character: "voltkit",
  });
  await settle();
  await request(f.b.s, "party-accept", {
    code: f.b.invites.at(-1)!.code,
    character: "tidefin",
  });
  await settle();
  const member = (who: typeof f.a, id: string) =>
    who.parties.at(-1)!.members.find((m) => m.id === id);
  expect(member(f.b, f.lead.account.id)?.den).toBe("roof");
  expect(member(f.a, f.pal.account.id)).not.toHaveProperty("den");
  // The leader chose another den: a ping reads it again from the account.
  dens.set(f.lead.token, "space");
  f.a.s.emit("party-look", { den: "club" });
  await settle();
  expect(member(f.b, f.lead.account.id)?.den).toBe("space");
});

it("shows the pet each member takes along, read from their own account", async () => {
  const f = await setup();
  // Pets (docs/pets.md, "In the Lobby"): each member's pet stands beside
  // them on every member's stage. Only its look leaves the server.
  const pets = new Map<string, unknown>([
    [
      f.lead.token,
      {
        species: "quillpup",
        skin: "pet-quillpup-cometking",
        power: true,
        until: "2099-01-01T00:00:00Z",
      },
    ],
    [f.pal.token, null], // takes none along
  ]);
  const friends = f.accounts.provider.rpc;
  f.accounts.provider.rpc = async (token, name, args) =>
    name === "arena_my_pet" ? pets.get(token) : friends(token, name, args);
  await request(f.a.s, "party-invite", {
    playerId: f.pal.account.id,
    character: "voltkit",
  });
  await settle();
  await request(f.b.s, "party-accept", {
    code: f.b.invites.at(-1)!.code,
    character: "tidefin",
  });
  await settle();
  const member = (who: typeof f.a, id: string) =>
    who.parties.at(-1)!.members.find((m) => m.id === id);
  expect(member(f.b, f.lead.account.id)?.pet).toEqual({
    species: "quillpup",
    skin: "pet-quillpup-cometking",
  });
  expect(member(f.a, f.pal.account.id)).not.toHaveProperty("pet");
  // Pal takes a pet along (a skin that isn't its own shows its classic).
  pets.set(f.pal.token, { species: "shellkin", skin: "pet-quillpup-dj" });
  f.b.s.emit("party-look");
  await settle();
  expect(member(f.a, f.pal.account.id)?.pet).toEqual({
    species: "shellkin",
    skin: "pet-shellkin-classic",
  });
  // The leader puts theirs away: it goes.
  pets.set(f.lead.token, null);
  f.a.s.emit("party-look");
  await settle();
  expect(member(f.b, f.lead.account.id)).not.toHaveProperty("pet");
});

it("shows each member's rank, and none while they are placing", async () => {
  const f = await setup();
  const ratings = new Map<string, unknown>([
    [
      f.lead.token,
      { rating: 1110, matches: 30, rank: "Flare III", placementLeft: 0 },
    ],
    [
      f.pal.token,
      { rating: 1040, matches: 3, rank: "Unranked", placementLeft: 2 },
    ],
  ]);
  const friends = f.accounts.provider.rpc;
  f.accounts.provider.rpc = async (token, name, args) => {
    if (name !== "arena_my_rating") return friends(token, name, args);
    const rating = ratings.get(token);
    if (!rating) throw new Error("The database is away");
    return rating;
  };
  await request(f.a.s, "party-invite", {
    playerId: f.pal.account.id,
    character: "voltkit",
  });
  await settle();
  await request(f.b.s, "party-accept", {
    code: f.b.invites.at(-1)!.code,
    character: "tidefin",
  });
  await settle();
  const member = (who: typeof f.a, id: string) =>
    who.parties.at(-1)!.members.find((m) => m.id === id);
  expect(member(f.b, f.lead.account.id)?.rank).toBe("Flare III");
  // Only the rank leaves the server, never the rating.
  expect(member(f.b, f.lead.account.id)).not.toHaveProperty("rating");
  expect(member(f.a, f.pal.account.id)).not.toHaveProperty("rank");
  // Their fifth match ends placement.
  ratings.set(f.pal.token, {
    rating: 1040,
    matches: 5,
    rank: "Spark II",
    placementLeft: 0,
  });
  f.b.s.emit("party-look");
  await settle();
  expect(member(f.a, f.pal.account.id)?.rank).toBe("Spark II");
  // A failed read keeps what the party already saw.
  ratings.delete(f.pal.token);
  f.b.s.emit("party-look");
  await settle();
  expect(member(f.a, f.pal.account.id)?.rank).toBe("Spark II");
});

it("shows each member's title, and the one they put on since", async () => {
  const f = await setup();
  const friends = f.accounts.provider.rpc;
  Object.assign(f.lead.account, { title: "Founder", titleColor: "#8c9bff" });
  // (The socket's account was read when it connected.)
  f.accounts.provider.rpc = async (token, name, args) =>
    name === "arena_friends" ? friends(token, name, args) : {};
  const wear = async () => {
    const answer = await fetch(`${f.url}/api/account/title`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${f.lead.token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ titleId: null }),
    });
    expect(answer.status).toBe(200);
    await settle();
  };
  await wear();
  await request(f.a.s, "party-invite", {
    playerId: f.pal.account.id,
    character: "voltkit",
  });
  await settle();
  await request(f.b.s, "party-accept", {
    code: f.b.invites.at(-1)!.code,
    character: "tidefin",
  });
  await settle();
  const seen = (id: string) => {
    const m = f.b.parties.at(-1)!.members.find((m) => m.id === id);
    return [m?.title, m?.titleColor];
  };
  expect(seen(f.lead.account.id)).toEqual(["Founder", "#8c9bff"]);
  expect(seen(f.pal.account.id)).toEqual([null, null]);
  // Another one put on while they stand together reaches everyone.
  Object.assign(f.lead.account, {
    title: "Cragbreaker",
    titleColor: "#d9b98a",
  });
  await wear();
  // (Changes close together are told together: player-changes.ts.)
  await expect
    .poll(() => seen(f.lead.account.id), { timeout: 5000 })
    .toEqual(["Cragbreaker", "#d9b98a"]);
});

it("refuses strangers, forged codes, unknown fighters and players already in a room", async () => {
  const f = await setup();
  expect(
    (
      await request(f.a.s, "party-invite", {
        playerId: f.stranger.account.id,
        character: "voltkit",
      })
    ).ok,
  ).toBe(false);
  expect(
    (
      await request(f.a.s, "party-invite", {
        playerId: f.pal.account.id,
        character: "missingno",
      })
    ).ok,
  ).toBe(false);
  expect(
    (
      await request(f.x.s, "party-accept", {
        code: "ZZZZZZ",
        character: "voltkit",
      })
    ).ok,
  ).toBe(false);
  // A friend who is in a room can't be invited.
  expect(
    (await request(f.b.s, "create", { name: "Pal", mode: "duel" })).ok,
  ).toBe(true);
  const busy = await request(f.a.s, "party-invite", {
    playerId: f.pal.account.id,
    character: "voltkit",
  });
  expect(busy).toMatchObject({
    ok: false,
    error: "Your friend is already in a room.",
  });
  // A stolen invitation code does not let someone else in.
  expect(
    (
      await request(f.a.s, "party-invite", {
        playerId: f.third.account.id,
        character: "voltkit",
      })
    ).ok,
  ).toBe(true);
  await settle();
  const code = f.c.invites.at(-1)!.code;
  expect(
    (await request(f.x.s, "party-accept", { code, character: "voltkit" })).ok,
  ).toBe(false);
  // The same invitation can't be repeated straight away.
  const again = await request(f.a.s, "party-invite", {
    playerId: f.third.account.id,
    character: "voltkit",
  });
  expect(again.ok).toBe(false);
});

it("sends the party into the leader's room, and only the leader can do that", async () => {
  const f = await setup();
  await request(f.a.s, "party-invite", {
    playerId: f.pal.account.id,
    character: "voltkit",
  });
  await settle();
  await request(f.b.s, "party-accept", {
    code: f.b.invites.at(-1)!.code,
    character: "tidefin",
  });
  await settle();
  expect((await request(f.b.s, "party-room")).ok).toBe(false);
  expect((await request(f.a.s, "party-room")).ok).toBe(false); // no room yet
  const room = await request(f.a.s, "create", { name: "Lead", mode: "teams" });
  expect(room.ok).toBe(true);
  expect((await request(f.a.s, "party-room")).ok).toBe(true);
  await settle();
  expect(f.b.follows.at(-1)).toEqual({ code: room.code, mode: "teams" });
  expect(f.a.follows).toEqual([]);
  // The follower joins with an ordinary join request.
  const joined = await request(f.b.s, "join", { name: "Pal", code: room.code });
  expect(joined.ok).toBe(true);
});

it("passes the lead on, ends a party of one, and drops members who go offline", async () => {
  const f = await setup();
  for (const [who, account] of [
    [f.b, f.pal],
    [f.c, f.third],
  ] as const) {
    await request(f.a.s, "party-invite", {
      playerId: account.account.id,
      character: "voltkit",
    });
    await settle();
    await request(who.s, "party-accept", {
      code: who.invites.at(-1)!.code,
      character: "voltkit",
    });
  }
  await settle();
  expect(f.a.parties.at(-1)!.members).toHaveLength(3);
  expect((await request(f.a.s, "party-leave")).ok).toBe(true);
  // Wait for the updates themselves, not a fixed time (a busy machine is slow).
  await vi.waitFor(() => {
    expect(f.a.parties.at(-1)).toBeNull();
    expect(f.b.parties.at(-1)!.leader).toBe(f.pal.account.id);
    expect(f.b.parties.at(-1)!.members).toHaveLength(2);
  });
  f.c.s.disconnect();
  // Gone offline: their place is kept a moment (shown as away)...
  await vi.waitFor(() =>
    expect(
      f.b.parties.at(-1)!.members.find((m) => m.id === f.third.account.id)
        ?.away,
    ).toBe(true),
  );
  // ...then, still gone, only the new leader is left: the party ends.
  await vi.waitFor(() => expect(f.b.parties.at(-1)).toBeNull());
});

async function pairUp(f: Awaited<ReturnType<typeof setup>>) {
  await request(f.a.s, "party-invite", {
    playerId: f.pal.account.id,
    character: "voltkit",
  });
  await settle();
  await request(f.b.s, "party-accept", {
    code: f.b.invites.at(-1)!.code,
    character: "tidefin",
  });
  await settle();
}

it("keeps a member's place through a short drop and shows them the party again", async () => {
  const f = await setup({ partyAwayMs: 5_000 });
  await pairUp(f);
  f.b.s.disconnect();
  await vi.waitFor(() =>
    expect(
      f.a.parties.at(-1)!.members.find((m) => m.id === f.pal.account.id),
    ).toMatchObject({ away: true }),
  );
  // Back (a phone unlocked): still in the party, and the new tab sees it.
  const again = await f.connect(f.pal.token);
  await vi.waitFor(() => {
    expect(again.parties.at(-1)?.members.map((m) => m.id)).toEqual([
      f.lead.account.id,
      f.pal.account.id,
    ]);
    expect(
      f.a.parties.at(-1)!.members.find((m) => m.id === f.pal.account.id)?.away,
    ).toBeUndefined();
  });
});

it("keeps the party's room: follow it, step out, and stay a party", async () => {
  const f = await setup();
  await pairUp(f);
  const room = await request(f.a.s, "create", { name: "Lead", mode: "duel" });
  expect((await request(f.a.s, "party-room")).ok).toBe(true);
  await vi.waitFor(() =>
    expect(f.b.parties.at(-1)?.room).toEqual({ code: room.code, mode: "duel" }),
  );
  const joined = await request(f.b.s, "join", { name: "Pal", code: room.code });
  expect(joined.ok).toBe(true);
  // The member steps out to the Lobby: still a party, and its room is open.
  expect((await request(f.b.s, "leave", {})).ok).toBe(true);
  await settle();
  expect(f.b.parties.at(-1)?.members).toHaveLength(2);
  expect(f.b.parties.at(-1)?.room?.code).toBe(room.code);
  // The leader leaves too: still a party, with no room until the next one.
  expect((await request(f.a.s, "leave", {})).ok).toBe(true);
  await vi.waitFor(() => {
    expect(f.b.parties.at(-1)?.members).toHaveLength(2);
    expect(f.b.parties.at(-1)?.room ?? null).toBeNull();
  });
});

it("makes a party of a room invitation, so the friends stay together after it", async () => {
  const f = await setup();
  const room = await request(f.a.s, "create", { name: "Lead", mode: "duel" });
  expect(room.ok).toBe(true);
  expect(
    (await request(f.a.s, "room-invite", { playerId: f.pal.account.id })).ok,
  ).toBe(true);
  await settle();
  expect(f.b.invites.at(-1)).toMatchObject({ code: room.code, mode: "duel" });
  expect(
    (await request(f.b.s, "join", { name: "Pal", code: room.code })).ok,
  ).toBe(true);
  await vi.waitFor(() => {
    const party = f.b.parties.at(-1)!;
    expect(party.leader).toBe(f.lead.account.id);
    expect(party.members.map((m) => m.id)).toEqual([
      f.lead.account.id,
      f.pal.account.id,
    ]);
    expect(party.room?.code).toBe(room.code);
  });
  // Joining by the code alone (no invitation) makes no party.
  const other = await request(f.c.s, "create", { name: "Third", mode: "duel" });
  expect(
    (await request(f.x.s, "join", { name: "X", code: other.code })).ok,
  ).toBe(true);
  await settle();
  expect(f.x.parties.filter(Boolean)).toEqual([]);
});

it("tells the sender about a Decline and lists the party's open invitations", async () => {
  const f = await setup();
  await request(f.a.s, "party-invite", {
    playerId: f.pal.account.id,
    character: "voltkit",
  });
  await vi.waitFor(() =>
    expect(f.a.parties.at(-1)?.invites?.map((i) => i.id)).toEqual([
      f.pal.account.id,
    ]),
  );
  await request(f.b.s, "party-decline", { code: f.b.invites.at(-1)!.code });
  await vi.waitFor(() => {
    expect(f.a.declined.at(-1)).toMatchObject({ playerId: f.pal.account.id });
    expect(f.a.parties.at(-1)?.invites).toEqual([]);
  });
  // A room invitation's Decline reaches the sender too, who may invite again.
  await request(f.a.s, "party-leave");
  await settle();
  await request(f.a.s, "create", { name: "Lead", mode: "duel" });
  expect(
    (await request(f.a.s, "room-invite", { playerId: f.third.account.id })).ok,
  ).toBe(true);
  await settle();
  await request(f.c.s, "room-invite-decline", { fromId: f.lead.account.id });
  await vi.waitFor(() =>
    expect(f.a.declined.at(-1)).toMatchObject({
      playerId: f.third.account.id,
    }),
  );
  expect(
    (await request(f.a.s, "room-invite", { playerId: f.third.account.id })).ok,
  ).toBe(true);
});

it("caps a party at four and lets an invitation expire", () => {
  const parties = new Parties();
  const member = (id: string) => ({ id, name: id, character: "voltkit" });
  let now = 1000;
  for (let i = 1; i < PARTY_SIZE; i++) {
    const sent = parties.invite(member("lead"), `p${i}`, now);
    expect(sent.ok).toBe(true);
    expect(
      parties.accept(member(`p${i}`), parties.of("lead")!.code, now).ok,
    ).toBe(true);
  }
  expect(parties.of("lead")!.members).toHaveLength(PARTY_SIZE);
  expect(parties.invite(member("lead"), "p9", now)).toMatchObject({
    ok: false,
  });
  const solo = new Parties();
  const sent = solo.invite(member("a"), "b", now);
  expect(sent.ok).toBe(true);
  now += 90_001;
  expect(solo.accept(member("b"), solo.of("a")!.code, now)).toMatchObject({
    ok: false,
    error: "This invitation has expired.",
  });
});

it("lets members invite their friends into the leader's party", async () => {
  const f = await setup();
  await pairUp(f);
  // The pal (a member) invites the third: the invitation names the leader.
  f.accounts.provider.rpc = ((rpc) => async (token, name, args) => {
    if (name === "arena_friends" && token === f.pal.token)
      return {
        code: "ABCDEF12",
        friends: [f.lead, f.third].map((p) => ({
          id: p.account.id,
          name: p.account.displayName,
        })),
        incoming: [],
        outgoing: [],
      };
    return rpc(token, name, args);
  })(f.accounts.provider.rpc);
  expect(
    (
      await request(f.b.s, "party-invite", {
        playerId: f.third.account.id,
        character: "tidefin",
      })
    ).ok,
  ).toBe(true);
  await settle();
  expect(f.c.invites.at(-1)).toMatchObject({
    mode: "party",
    fromId: f.pal.account.id,
    leader: f.lead.account.displayName,
  });
  expect(
    (
      await request(f.c.s, "party-accept", {
        code: f.c.invites.at(-1)!.code,
        character: "lumoth",
      })
    ).ok,
  ).toBe(true);
  await vi.waitFor(() => {
    const party = f.a.parties.at(-1)!;
    expect(party.leader).toBe(f.lead.account.id);
    expect(party.members).toHaveLength(3);
  });
});

it("lets only the leader remove a member, who is told", async () => {
  const f = await setup();
  await pairUp(f);
  const kicked: unknown[] = [];
  f.b.s.on("party-kicked", (d) => kicked.push(d));
  // A member can't remove the leader; the leader removes the member.
  expect(
    (await request(f.b.s, "party-kick", { playerId: f.lead.account.id })).ok,
  ).toBe(false);
  expect(
    (await request(f.a.s, "party-kick", { playerId: f.pal.account.id })).ok,
  ).toBe(true);
  await vi.waitFor(() => {
    expect(f.b.parties.at(-1)).toBeNull();
    expect(kicked.at(-1)).toEqual({ by: f.lead.account.displayName });
    // Only the leader was left: the party ended.
    expect(f.a.parties.at(-1)).toBeNull();
  });
});

it("keeps someone out of a party with a member they blocked", async () => {
  const f = await setup();
  await pairUp(f);
  // The third blocked the pal (a member): the leader's invite is refused,
  // without saying why.
  const rpc = f.accounts.provider.rpc;
  f.accounts.provider.rpc = async (token, name, args) =>
    name === "arena_blocked_players" && token === f.third.token
      ? [{ id: f.pal.account.id, name: f.pal.account.displayName }]
      : rpc(token, name, args);
  await f.connect(f.third.token);
  await settle();
  const sent = await request(f.a.s, "party-invite", {
    playerId: f.third.account.id,
    character: "voltkit",
  });
  expect(sent).toMatchObject({
    ok: false,
    error: "Your friend can't join this party.",
  });
});

// Nov 29: fixes and upgrades found by playing it through with simulated
// players (re-invite after Decline, a party that outlived its server, a
// notice for a party that filled, Promote and Ask to join).
async function trio(f: Awaited<ReturnType<typeof setup>>) {
  await pairUp(f);
  await request(f.a.s, "party-invite", {
    playerId: f.third.account.id,
    character: "voltkit",
  });
  await settle();
  await request(f.c.s, "party-accept", {
    code: f.c.invites.at(-1)!.code,
    character: "lumoth",
  });
  await settle();
}

it("lets the sender invite again right after a Decline", async () => {
  const f = await setup();
  const invite = () =>
    request(f.a.s, "party-invite", {
      playerId: f.pal.account.id,
      character: "voltkit",
    });
  expect((await invite()).ok).toBe(true);
  await settle();
  await request(f.b.s, "party-decline", { code: f.b.invites.at(-1)!.code });
  await settle();
  // The button reads Invite again, so pressing it must work...
  expect((await invite()).ok).toBe(true);
  // ...while a second press without a Decline still waits.
  expect(await invite()).toMatchObject({ ok: false });
});

it("tells a returning tab it has no party once its place lapsed", async () => {
  const f = await setup({ partyAwayMs: 40 });
  await pairUp(f);
  f.b.s.disconnect();
  await vi.waitFor(() => expect(f.a.parties.at(-1)).toBeNull());
  // The phone's old screen still shows the party; the new connection says
  // there is none (as after a server restart).
  const again = await f.connect(f.pal.token);
  await vi.waitFor(() => expect(again.parties).toEqual([null]));
});

it("withdraws invitations nobody can take once the party fills or ends", async () => {
  const f = await setup();
  const fourth = f.accounts.add(false);
  const fifth = f.accounts.add(false);
  const rpc = f.accounts.provider.rpc;
  const everyone = [f.lead, f.pal, f.third, fourth, fifth];
  f.accounts.provider.rpc = async (token, name, args) =>
    name === "arena_friends" && token === f.lead.token
      ? {
          code: "ABCDEF12",
          friends: everyone
            .filter((p) => p !== f.lead)
            .map((p) => ({ id: p.account.id, name: p.account.displayName })),
          incoming: [],
          outgoing: [],
        }
      : rpc(token, name, args);
  const d = await f.connect(fourth.token),
    e = await f.connect(fifth.token);
  const withdrawn: unknown[] = [];
  e.s.on("invite-withdrawn", (w) => withdrawn.push(w));
  for (const id of [f.pal, f.third, fourth, fifth].map((p) => p.account.id))
    expect(
      (
        await request(f.a.s, "party-invite", {
          playerId: id,
          character: "voltkit",
        })
      ).ok,
    ).toBe(true);
  await settle();
  for (const who of [f.b, f.c, d])
    await request(who.s, "party-accept", {
      code: who.invites.at(-1)!.code,
      character: "voltkit",
    });
  // Four in the party: the fifth's notice goes away, and the leader's
  // list of open invitations is empty.
  await vi.waitFor(() => {
    expect(withdrawn).toEqual([
      { code: e.invites.at(-1)!.code, fromId: f.lead.account.id },
    ]);
    expect(f.a.parties.at(-1)!.invites).toEqual([]);
  });
  // A party that ends takes its invitations back too.
  const solo = await setup();
  const gone: unknown[] = [];
  solo.b.s.on("invite-withdrawn", (w) => gone.push(w));
  await request(solo.a.s, "party-invite", {
    playerId: solo.pal.account.id,
    character: "voltkit",
  });
  await settle();
  await request(solo.a.s, "party-leave");
  await vi.waitFor(() => expect(gone).toHaveLength(1));
});

it("lets the leader hand the lead to a member, and only to one online", async () => {
  const f = await setup({ partyAwayMs: 5_000 });
  await trio(f);
  // A member can't promote; the leader can't promote a stranger.
  expect(
    (await request(f.b.s, "party-promote", { playerId: f.pal.account.id })).ok,
  ).toBe(false);
  expect(
    (await request(f.a.s, "party-promote", { playerId: f.stranger.account.id }))
      .ok,
  ).toBe(false);
  // The leader's room stays the party's only if the new leader sits in it.
  const room = await request(f.a.s, "create", { name: "Lead", mode: "teams" });
  expect((await request(f.a.s, "party-room")).ok).toBe(true);
  await vi.waitFor(() =>
    expect(f.b.parties.at(-1)?.room?.code).toBe(room.code),
  );
  expect(
    (await request(f.a.s, "party-promote", { playerId: f.pal.account.id })).ok,
  ).toBe(true);
  await vi.waitFor(() => {
    for (const who of [f.a, f.b, f.c]) {
      expect(who.parties.at(-1)!.leader).toBe(f.pal.account.id);
      expect(who.parties.at(-1)!.room).toBeNull();
    }
  });
  // The old leader is a member now: no more Kick.
  expect(
    (await request(f.a.s, "party-kick", { playerId: f.third.account.id })).ok,
  ).toBe(false);
  // Someone reconnecting can't be handed the lead.
  f.c.s.disconnect();
  await vi.waitFor(() =>
    expect(
      f.b.parties.at(-1)!.members.find((m) => m.id === f.third.account.id)
        ?.away,
    ).toBe(true),
  );
  expect(
    await request(f.b.s, "party-promote", { playerId: f.third.account.id }),
  ).toMatchObject({ ok: false });
  // The room stays when the new leader sits in it.
  await request(f.a.s, "leave", {});
  const own = await request(f.b.s, "create", { name: "Pal", mode: "duel" });
  expect((await request(f.b.s, "party-room")).ok).toBe(true);
  expect(
    (await request(f.a.s, "join", { name: "Lead", code: own.code })).ok,
  ).toBe(true);
  expect(
    (await request(f.b.s, "party-promote", { playerId: f.lead.account.id })).ok,
  ).toBe(true);
  await vi.waitFor(() => {
    expect(f.a.parties.at(-1)!.leader).toBe(f.lead.account.id);
    expect(f.a.parties.at(-1)!.room?.code).toBe(own.code);
  });
});

it("lets a friend ask to join a party, and the asked friend answer", async () => {
  const f = await setup();
  await pairUp(f);
  const asks: unknown[] = [],
    declined: unknown[] = [],
    accepted: unknown[] = [];
  f.b.s.on("party-ask", (d) => asks.push(d));
  f.c.s.on("party-ask-declined", (d) => declined.push(d));
  f.c.s.on("party-ask-accepted", (d) => accepted.push(d));
  // The third (friends with the leader, not the pal) can't ask the pal.
  expect(
    await request(f.c.s, "party-ask", {
      playerId: f.pal.account.id,
      character: "lumoth",
    }),
  ).toMatchObject({ ok: false });
  // Nobody asks themselves.
  expect(
    (
      await request(f.c.s, "party-ask", {
        playerId: f.third.account.id,
        character: "lumoth",
      })
    ).ok,
  ).toBe(false);
  // The third asks the leader; the pal (a member) is not asked.
  const leadAsks: { fromId: string; name: string }[] = [];
  f.a.s.on("party-ask", (d) => leadAsks.push(d));
  const ask = () =>
    request(f.c.s, "party-ask", {
      playerId: f.lead.account.id,
      character: "lumoth",
    });
  expect((await ask()).ok).toBe(true);
  await settle();
  expect(leadAsks.at(-1)).toMatchObject({
    fromId: f.third.account.id,
    name: f.third.account.displayName,
  });
  expect(asks).toEqual([]);
  // Asking again at once waits; a Decline lets them ask again.
  expect((await ask()).ok).toBe(false);
  expect(
    (
      await request(f.a.s, "party-ask-answer", {
        fromId: f.third.account.id,
        accept: false,
      })
    ).ok,
  ).toBe(true);
  await vi.waitFor(() =>
    expect(declined.at(-1)).toMatchObject({ playerId: f.lead.account.id }),
  );
  expect((await ask()).ok).toBe(true);
  await settle();
  expect(
    (
      await request(f.a.s, "party-ask-answer", {
        fromId: f.third.account.id,
        accept: true,
      })
    ).ok,
  ).toBe(true);
  await vi.waitFor(() => {
    expect(accepted.at(-1)).toMatchObject({ playerId: f.lead.account.id });
    const party = f.c.parties.at(-1)!;
    expect(party.leader).toBe(f.lead.account.id);
    expect(party.members.map((m) => [m.id, m.character])).toEqual([
      [f.lead.account.id, "voltkit"],
      [f.pal.account.id, "tidefin"],
      [f.third.account.id, "lumoth"],
    ]);
  });
  // An answered request can't be used twice.
  expect(
    (
      await request(f.a.s, "party-ask-answer", {
        fromId: f.third.account.id,
        accept: true,
      })
    ).ok,
  ).toBe(false);
});

it("starts a party when a friend alone accepts a request, and refuses a full one", async () => {
  const f = await setup();
  // Alone on the Lobby: the leader accepts the pal's request; the party is
  // the leader's.
  await request(f.b.s, "party-ask", {
    playerId: f.lead.account.id,
    character: "tidefin",
  });
  await settle();
  expect(
    (
      await request(f.a.s, "party-ask-answer", {
        fromId: f.pal.account.id,
        accept: true,
        character: "voltkit",
      })
    ).ok,
  ).toBe(true);
  await vi.waitFor(() => {
    const party = f.b.parties.at(-1)!;
    expect(party.leader).toBe(f.lead.account.id);
    expect(party.members.map((m) => [m.id, m.character])).toEqual([
      [f.lead.account.id, "voltkit"],
      [f.pal.account.id, "tidefin"],
    ]);
  });
  // An asker who opened a room meanwhile is not pulled out of it.
  await request(f.c.s, "party-ask", {
    playerId: f.lead.account.id,
    character: "lumoth",
  });
  await settle();
  await request(f.c.s, "create", { name: "Third", mode: "duel" });
  expect(
    await request(f.a.s, "party-ask-answer", {
      fromId: f.third.account.id,
      accept: true,
    }),
  ).toMatchObject({ ok: false });
  // Asking into a full party is refused at once.
  const parties = new Parties();
  const member = (id: string) => ({ id, name: id, character: "voltkit" });
  for (let i = 1; i < PARTY_SIZE; i++) {
    parties.invite(member("lead"), `p${i}`, 0);
    parties.accept(member(`p${i}`), parties.of("lead")!.code, 0);
  }
  expect(parties.ask(member("late"), "lead", 0)).toMatchObject({
    ok: false,
    error: "That party is full.",
  });
});

// Who can join (open / ask / invite-only) and the ready check.
it("lets the leader choose who can join: open, ask or invitations only", async () => {
  const f = await setup();
  await pairUp(f);
  // Only the leader sets it; the default is "ask".
  expect(f.a.parties.at(-1)!.privacy).toBe("ask");
  expect((await request(f.b.s, "party-privacy", { privacy: "open" })).ok).toBe(
    false,
  );
  expect(
    (await request(f.a.s, "party-privacy", { privacy: "public" })).ok,
  ).toBe(false);
  // Open: the third (the leader's friend) joins at once, nobody answers.
  expect((await request(f.a.s, "party-privacy", { privacy: "open" })).ok).toBe(
    true,
  );
  await vi.waitFor(() => expect(f.b.parties.at(-1)!.privacy).toBe("open"));
  const asked: unknown[] = [];
  f.a.s.on("party-ask", (d) => asked.push(d));
  const joined = await request(f.c.s, "party-ask", {
    playerId: f.lead.account.id,
    character: "lumoth",
  });
  expect(joined).toMatchObject({ ok: true, joined: true });
  await vi.waitFor(() =>
    expect(f.c.parties.at(-1)!.members.map((m) => m.id)).toEqual([
      f.lead.account.id,
      f.pal.account.id,
      f.third.account.id,
    ]),
  );
  expect(asked).toEqual([]);
  // Invitations only: nobody may ask; invitations still work.
  await request(f.a.s, "party-kick", { playerId: f.third.account.id });
  expect(
    (await request(f.a.s, "party-privacy", { privacy: "closed" })).ok,
  ).toBe(true);
  await settle();
  expect(
    await request(f.c.s, "party-ask", {
      playerId: f.lead.account.id,
      character: "lumoth",
    }),
  ).toMatchObject({ ok: false, error: "That party is invite-only." });
  expect(
    (
      await request(f.a.s, "party-invite", {
        playerId: f.third.account.id,
        character: "voltkit",
      })
    ).ok,
  ).toBe(true);
});

it("runs a ready check: everyone answers, or time runs out", async () => {
  const f = await setup({ readyCheckMs: 400, readyCheckShownMs: 150 });
  await trio(f);
  // Only the leader starts one, and only one at a time.
  expect((await request(f.b.s, "party-ready-check")).ok).toBe(false);
  expect((await request(f.a.s, "party-ready-check")).ok).toBe(true);
  expect((await request(f.a.s, "party-ready-check")).ok).toBe(false);
  await vi.waitFor(() =>
    expect(f.b.parties.at(-1)!.check).toMatchObject({
      answers: { [f.lead.account.id]: true },
      done: false,
    }),
  );
  expect((await request(f.b.s, "party-ready", { ready: true })).ok).toBe(true);
  expect((await request(f.c.s, "party-ready", { ready: false })).ok).toBe(true);
  // Everyone answered: done, with each answer, then off the stage.
  await vi.waitFor(() =>
    expect(f.a.parties.at(-1)!.check).toMatchObject({
      done: true,
      answers: {
        [f.lead.account.id]: true,
        [f.pal.account.id]: true,
        [f.third.account.id]: false,
      },
    }),
  );
  expect((await request(f.b.s, "party-ready", { ready: true })).ok).toBe(false);
  await vi.waitFor(() => expect(f.a.parties.at(-1)!.check).toBeUndefined());
  // A second where nobody answers: when time is up they count as not ready.
  expect((await request(f.a.s, "party-ready-check")).ok).toBe(true);
  await vi.waitFor(() =>
    expect(f.c.parties.at(-1)!.check).toMatchObject({
      done: true,
      answers: { [f.pal.account.id]: false, [f.third.account.id]: false },
    }),
  );
  await vi.waitFor(() => expect(f.a.parties.at(-1)!.check).toBeUndefined());
  // A third: the last one still to answer leaves, so the check is done.
  expect((await request(f.a.s, "party-ready-check")).ok).toBe(true);
  await request(f.b.s, "party-ready", { ready: true });
  await request(f.c.s, "party-leave");
  await vi.waitFor(() =>
    expect(f.a.parties.at(-1)!.check).toMatchObject({
      done: true,
      answers: { [f.pal.account.id]: true },
    }),
  );
});
