import { afterEach, expect, it } from "vitest";
import type { PartyState } from "../../packages/shared/src/accounts";
import { partyStateSchema } from "../../packages/shared/src/accounts";
import { NOTE_PACE } from "../../packages/shared/src/keeper-notes";
import { PLAZA } from "../../packages/shared/src/plaza";
import {
  BY_FOUNTAIN,
  emit,
  FIRST_NOTE_STAGE,
  plazaNotesServer,
  settle,
} from "../helpers/plaza-notes-server";

// A party at the Plaza over real sockets (docs/plaza-party.md): who hears
// its notes is the server's word, and it stands in one and the same copy.
type Fixture = Awaited<ReturnType<typeof plazaNotesServer>>;
type Player = Awaited<ReturnType<Fixture["connect"]>>;
let opened: Fixture | undefined;
afterEach(async () => {
  await opened?.close();
  opened = undefined;
});
const open = async () => (opened = await plazaNotesServer());

const join = (p: Player) =>
  emit(p.socket, "plaza-join", { character: "voltkit" });
const note = (p: Player, who?: unknown) =>
  emit(p.socket, "plaza-note", { note: "do", ...(who ? { who } : {}) });
/** `lead` invites each of the others, who accept. */
async function partyUp(lead: Player, ...others: Player[]) {
  for (const p of others) {
    const invited = new Promise<{ code: string }>((r) =>
      p.socket.once("room-invite", r),
    );
    expect(
      await emit(lead.socket, "party-invite", {
        playerId: p.id,
        character: "voltkit",
      }),
    ).toMatchObject({ ok: true });
    const { code } = await invited;
    expect(
      (await emit(p.socket, "party-accept", { code, character: "lumoth" })).ok,
    ).toBe(true);
  }
}
/** Ann, who has DO, and her party mate Ben by the fountain; Cy, a stranger. */
async function byFountain(f: Fixture, more?: (ids: string[]) => void) {
  const users = [0, 1, 2].map(() => f.accounts.add(false));
  const [ann, ben, cy] = users.map((u) => u.account.id);
  f.won.set(ann!, [{ id: FIRST_NOTE_STAGE, stars: 1 }]);
  // (Only friends are invited.)
  f.friends.set(ann!, [ben!]);
  f.friends.set(ben!, [ann!]);
  more?.([ann!, ben!, cy!]);
  const players = await Promise.all(users.map((u) => f.connect(u)));
  await settle();
  await partyUp(players[0]!, players[1]!);
  for (const p of players) {
    expect((await join(p)).ok).toBe(true);
    f.stand(p.socket, BY_FOUNTAIN);
  }
  return players as [Player, Player, Player];
}
const got = (...players: Player[]) =>
  players.map((p) => [p.heard.length, p.seen.length]);

it("for your party: they hear it, a stranger beside you only sees it", async () => {
  const f = await open();
  const [ann, ben, cy] = await byFountain(f);
  expect(await note(ann, "party")).toEqual({ ok: true });
  await settle();
  expect(got(ann, ben, cy)).toEqual([
    [1, 0],
    [1, 0],
    [0, 1],
  ]);
  const walker = f.server.plaza.whereIs(ann.socket.id!)!.id;
  const told = {
    by: walker,
    note: "do",
    party: true,
    ringing: [["do", 20000]],
  };
  expect(ben.heard).toEqual([told]);
  expect(cy.seen).toEqual([told]);
});

it("for the whole Plaza, and from an app that names nobody: everyone near", async () => {
  const f = await open();
  const [ann, ben, cy] = await byFountain(f);
  expect((await note(ann, "plaza")).ok).toBe(true);
  await settle();
  // 1.x sends no choice: as it always was, at its own slow pace.
  await new Promise((r) => setTimeout(r, NOTE_PACE.plaza.gapMs));
  expect((await note(ann)).ok).toBe(true);
  expect((await note(ann)).ok).toBe(false);
  await settle();
  expect(got(ann, ben, cy)).toEqual([
    [2, 0],
    [2, 0],
    [2, 0],
  ]);
  expect(cy.heard[1]).not.toHaveProperty("party");
});

it("alone, 'your party' is only you", async () => {
  const f = await open();
  const [ann, ben, cy] = await byFountain(f);
  await emit(ann.socket, "party-leave");
  expect((await note(ann, "party")).ok).toBe(true);
  await settle();
  expect(got(ann, ben, cy)).toEqual([
    [1, 0],
    [0, 1],
    [0, 1],
  ]);
});

it("nobody blocked, either way round, is ever sent the sound", async () => {
  for (const blocker of [0, 2]) {
    const f = await open();
    const [ann, ben, cy] = await byFountain(f, (ids) =>
      f.blocked.set(ids[blocker]!, [ids[2 - blocker]!]),
    );
    expect((await note(ann, "plaza")).ok).toBe(true);
    await settle();
    expect(got(ann, ben, cy)).toEqual([
      [1, 0],
      [1, 0],
      [0, 1],
    ]);
    await f.close();
    opened = undefined;
  }
});

it("a party mate somebody blocked doesn't hear them either", async () => {
  const f = await open();
  const [ann, ben] = await byFountain(f);
  await f.block(ben.token, ann.id);
  expect((await note(ann, "party")).ok).toBe(true);
  await settle();
  expect(got(ann, ben)).toEqual([
    [1, 0],
    [0, 1],
  ]);
});

it("a party's quick tune goes through, at its own cap; a stranger sees a little of it", async () => {
  const f = await open();
  const [ann, ben, cy] = await byFountain(f);
  const answers = [];
  for (let i = 0; i < 20; i++) {
    answers.push((await note(ann, "party")).ok);
    await new Promise((r) => setTimeout(r, 50));
  }
  expect(answers.every(Boolean)).toBe(true);
  await settle();
  expect(ben.heard).toHaveLength(20);
  expect(cy.heard).toEqual([]);
  expect(cy.seen.length).toBeGreaterThan(1);
  expect(cy.seen.length).toBeLessThan(8);
  // The two paces don't borrow from each other.
  expect((await note(ann, "plaza")).ok).toBe(true);
});

it("who is at the Plaza shows in the party, as they come and go", async () => {
  const f = await open();
  const [ann, ben] = await byFountain(f);
  let party: PartyState | undefined;
  ann.socket.on("party", (p: unknown) => {
    party = partyStateSchema.parse(p);
  });
  const there = () => party?.members.map((m) => !!m.plaza);
  await emit(ben.socket, "plaza-leave");
  await settle();
  expect(there()).toEqual([true, false]);
  await join(ben);
  await settle();
  expect(there()).toEqual([true, true]);
});

it("two of a party walking in at the same moment come to one copy", async () => {
  const f = await open();
  const users = [0, 1].map(() => f.accounts.add(false));
  const [ann, ben] = users.map((u) => u.account.id);
  f.friends.set(ann!, [ben!]);
  f.friends.set(ben!, [ann!]);
  const players = await Promise.all(users.map((u) => f.connect(u)));
  await settle();
  await partyUp(players[0]!, players[1]!);
  // One place left in the first: not enough for both.
  for (let i = 0; i < PLAZA.capacity - 1; i++)
    f.server.plaza.join(`crowd-${i}`, `crowd-${i}`, {
      name: "x",
      title: null,
      titleColor: null,
      level: 1,
      character: "voltkit",
      skin: null,
    });
  const copies = (await Promise.all(players.map(join))).map((r) => r.plaza);
  expect(copies).toEqual([2, 2]);
});

it("a party formed across two copies is brought together, and told", async () => {
  const f = await open();
  const users = [0, 1].map(() => f.accounts.add(false));
  const [ann, ben] = users.map((u) => u.account.id);
  f.friends.set(ann!, [ben!]);
  f.friends.set(ben!, [ann!]);
  const [a, b] = (await Promise.all(users.map((u) => f.connect(u)))) as [
    Player,
    Player,
  ];
  await settle();
  await join(a);
  await join(b);
  f.server.plaza.move(b.socket.id!, 2);
  const moved: unknown[] = [];
  for (const p of [a, b])
    p.socket.on("plaza-moved", (m) => moved.push([p.id, m]));
  await partyUp(a, b);
  await settle();
  const copy = (p: Player) => f.server.plaza.whereIs(p.socket.id!)!.plaza;
  expect(copy(a)).toBe(copy(b));
  expect(moved).toEqual([[b.id, { why: "party" }]]);
});
