// The Plaza server, in the page: the real PlazaWorld with the player in it.
import {
  NOTE_AUDIENCES,
  NOTE_PACE,
  noteAudience,
  type KeeperNoteId,
  type NoteAudience,
} from "../../../packages/shared/src/keeper-notes";
import { FountainNotes, NotePace } from "../../../apps/server/src/plaza-notes";
import { PlazaWorld } from "../../../apps/server/src/plaza";
import { positionPlazaVisitor } from "./plaza-position";
import { holdBite, plazaClock, plazaTicker } from "./plaza-ticks";
import {
  PLAZA_EMOTES,
  PLAZA_FISH_TITLE,
  PLAZA_FISH_TITLES,
  PLAZA_FISHING,
  PLAZA_QUESTS,
  plazaFishGoalProgress,
} from "../../../packages/shared/src/plaza";
import { CHAT_LIMITS, quickText } from "../../../packages/shared/src/chat";

const w = window as unknown as Record<string, any>;
const world = new PlazaWorld();
const ME = "local";
/** Nearby lines said here, as the server's ChatHub keeps them. */
const placeLines: unknown[] = [];
w.__plazaWorld = world;
/** Move the player (tests). */
w.__plazaPosition = (x: number, y: number) => {
  positionPlazaVisitor(world, ME, x, y);
};
/** Today's quests and TOP DASH as the database would send them. */
w.__plazaProgress = {
  day: "2026-11-02",
  quests: Object.fromEntries(
    PLAZA_QUESTS.map((q) => [
      q.id,
      { n: q.id === "cheers" ? 6 : 0, done: q.id === "photo" },
    ]),
  ),
  orbsToday: 0,
  gifts: 3,
  bestLapMs: 7420,
  board: [
    { name: "Nova", ms: 6120 },
    { name: "tester", ms: 7420, me: true },
  ],
};
/** Tests: how long a new cast waits before its fish bites (ms), instead of
 * the server's random 2-6 s; unset keeps the server's. */
w.__plazaBiteAfter = 0;
/** Tests: a fish that has bitten waits for the tap instead of swimming off
 * after the window (off: the server's window). */
w.__plazaBiteHold = false;
/** Tests: the prize the next catch brings ({ kind, amount, champion }), as
 * the database would pay it, `__plazaPrizeAfter` ms after the catch. */
w.__plazaPrize = null;
w.__plazaPrizeAfter = 0;
let catches = 0;
/** Tests: the fish on the line bites at the next step. */
w.__plazaBiteNow = () => {
  const line = (world as any).visitors.get(ME)?.line;
  if (line) line.biteAt = 0;
};
/** Gift boxes left today (the database's count, PLAZA_GIFT), the boxes
 * tossed so far, and tests: the next box is golden. */
w.__plazaGifts = 3;
w.__plazaGiftsThrown = [] as boolean[];
w.__plazaGolden = false;
/** Tests: a gift box tossed by someone else (profile `by`, standing at
 * x0, y0), as the server would send it. */
w.__plazaOtherGift = (
  x0: number,
  y0: number,
  golden = false,
  rainbow = false,
) => {
  const other = world.join("gift-other", "acct-gift-other", {
    name: "Nova",
    title: null,
    titleColor: null,
    level: 9,
    character: "voltkit",
    skin: null,
  });
  Object.assign(world.bodyOf("gift-other")!, {
    x: x0,
    y: y0,
    lastX: 1,
    lastY: 0,
  });
  const t = world.throwGift("gift-other", golden, Date.now(), rainbow);
  if (t) w.__sock?.fire("plaza-gift", t.gift);
  return other.profile.id;
};
const fountain = new FountainNotes(),
  notePace = Object.fromEntries(
    NOTE_AUDIENCES.map((who) => [who, new NotePace(NOTE_PACE[who])]),
  ) as Record<NoteAudience, NotePace>;
/** `who` (a key in the world) sounds a note, as the server tells you: for
 * you to hear, or only to see (somebody else's party). */
const sayNote = (
  who: string,
  note: KeeperNoteId,
  audience: NoteAudience = "plaza",
  heardByYou = true,
) => {
  const heard = fountain.sound(
    note,
    { account: who, walker: world.whereIs(who)!.id },
    Date.now(),
    audience,
  );
  setTimeout(() =>
    w.__sock?.fire(heardByYou ? "plaza-note" : "plaza-note-seen", heard),
  );
};
w.__sayNote = sayNote;
const handle = (ev: string, data: any) => {
  if (ev === "plaza-join") {
    const me = world.join(
      ME,
      "acct-me",
      {
        name: "tester",
        title: null,
        titleColor: null,
        level: 12,
        character: data.character,
        skin: null,
      },
      Date.now(),
      data.ball,
      data.fish,
    );
    return { ok: true, plaza: me.plaza, me: me.profile.id };
  }
  if (ev === "plaza-gift") {
    if (!world.giftReady(ME, Date.now()))
      return { ok: false, error: "Wait a moment between gift boxes." };
    if (w.__plazaGifts < 1) {
      world.giftRefused(ME);
      return {
        ok: false,
        error:
          "No gift boxes left today. Plaza quests and rare fish earn more!",
        gifts: 0,
      };
    }
    w.__plazaGifts--;
    const golden = !!w.__plazaGolden;
    w.__plazaGiftsThrown.push(golden);
    const t = world.throwGift(ME, golden, Date.now());
    if (t) setTimeout(() => w.__sock?.fire("plaza-gift", t.gift), 0);
    return { ok: true, golden, gifts: w.__plazaGifts };
  }
  if (ev === "plaza-look") {
    world.updateProfile(ME, { character: data.character });
    return { ok: true };
  }
  if (ev === "plaza-leave") {
    world.leave(ME);
    return { ok: true };
  }
  // Pair emotes (server.ts): a request goes to the other player's socket,
  // kept here for tests; a yes starts it for both.
  if (ev === "plaza-pair-ask") {
    const r = world.pairAsk(ME, data?.to, data?.kind, Date.now());
    if (!r.ok) return r;
    // A townsperson (to: null) answers on its own, in the world's step.
    if (r.to) (w.__plazaPairAsks ??= []).push({ to: r.to, ...r.ask });
    return { ok: true };
  }
  if (ev === "plaza-pair-answer") {
    const r = world.pairAnswer(ME, data?.from, data?.yes === true, Date.now());
    if (!r.ok) return r;
    if (!r.declined) setTimeout(() => w.__sock?.fire("plaza-pair", r.start));
    return { ok: true };
  }
  // The Keepers' notes: the server's own rules (plaza-notes.ts), the notes
  // you hold given by the test (__keeperNotes).
  if (ev === "plaza-notes") return { ok: true, notes: w.__keeperNotes ?? [] };
  if (ev === "plaza-note") {
    const audience = noteAudience(data.who);
    w.__notesFor = audience;
    if (!notePace[audience].take(ME, Date.now()))
      return {
        ok: false,
        error: "Easy, maestro! Let the notes ring a moment.",
      };
    sayNote(ME, data.note, audience);
    return { ok: true };
  }
  if (ev === "plaza-emote")
    return { ok: world.emote(ME, data.emote, Date.now()) };
  // Chat's Nearby channel (server.ts): a quick line, and the Plaza's own
  // emote over your head when it has one.
  if (ev === "chat-send") {
    const text = data.quick ? quickText(data.quick) : null;
    if (!text) return { ok: false, error: "Here you can use quick chat." };
    if ((PLAZA_EMOTES as readonly string[]).includes(text))
      world.emote(ME, text, Date.now());
    w.__chatSerial = (w.__chatSerial ?? 0) + 1;
    const line = {
      id: w.__chatSerial,
      channel: "place",
      from: { id: "11111111-1111-4111-8111-111111111111", name: "tester" },
      at: Date.now(),
      quick: data.quick,
      ...(data.sticker ? { sticker: data.sticker } : {}),
    };
    placeLines.push(line);
    if (placeLines.length > CHAT_LIMITS.history) placeLines.shift();
    setTimeout(() => w.__sock?.fire("chat", line));
    return { ok: true };
  }
  // The Nearby lines the server keeps (the drawer reads them on opening).
  if (ev === "chat-history") return { ok: true, lines: [...placeLines] };
  // Fishing: the real PlazaWorld decides; a catch is recorded here as the
  // database would (arena_plaza_record), and the progress sent back.
  if (ev === "plaza-fish") {
    if (data?.act === "cast") {
      const r = world.cast(ME, Date.now(), data.tz);
      // Tests: a fish that bites only when told (__plazaBiteNow), so a slow
      // machine never sees it bite and swim off between two looks.
      const line = (world as any).visitors.get(ME)?.line;
      if (r.ok && line && w.__plazaBiteAfter)
        line.biteAt = Date.now() + w.__plazaBiteAfter;
      return r;
    }
    if (data?.act === "stop") return { ok: world.stopFishing(ME, Date.now()) };
    if (data?.act === "reel") {
      heldBite(Date.now());
      return world.reel(ME, Date.now());
    }
    const r = world.land(ME, Date.now(), data?.moves);
    if (r.ok) {
      const p = w.__plazaProgress;
      p.fishBook = { ...(p.fishBook ?? {}) };
      if ((p.fishToday ?? 0) < PLAZA_FISHING.perDay) {
        p.fishToday = (p.fishToday ?? 0) + 1;
        p.fishBook[r.fish] = (p.fishBook[r.fish] ?? 0) + 1;
        const q = p.quests.fish;
        const max = PLAZA_QUESTS.find((x) => x.id === "fish")!.max;
        q.n = Math.min(max, q.n + 1);
        q.done = q.n >= max;
      } else p.fishBook[r.fish] ??= 0;
      // The Fish book's titles (arena_plaza_record).
      p.fishTitles = PLAZA_FISH_TITLES.filter((x) => {
        const { n, max } = plazaFishGoalProgress(x.goal, p.fishBook);
        return (
          n >= max ||
          (x.goal.kind === "perfect" && r.perfect) ||
          p.fishTitles?.includes(x.name)
        );
      }).map((x) => x.name);
      p.fishTitle = p.fishTitles.includes(PLAZA_FISH_TITLE.name);
      // A prize goes out with this catch's progress only.
      const receipt = `catch-${++catches}`;
      if (w.__plazaPrize?.kind === "shard")
        p.fishShards = (p.fishShards ?? 0) + 1;
      const sent = structuredClone(p);
      if (w.__plazaPrize) sent.fishPrize = { receipt, ...w.__plazaPrize };
      w.__plazaPrize = null;
      setTimeout(
        () => w.__sock?.fire("plaza-progress", sent),
        w.__plazaPrizeAfter,
      );
      return { ok: true, fish: r.fish, receipt };
    }
    return r;
  }
  if (ev === "plaza-act") {
    if (data.spot === "cafe") {
      if (!world.at(ME, "cafe"))
        return { ok: false, error: "Walk up to the Volt Boba truck first." };
      world.boost(ME);
      return { ok: true };
    }
    return { ok: world.at(ME, data.spot) };
  }
  return undefined;
};
const before = { reply: w.__reply, emit: w.__emit };
w.__reply = (ev: string, data: any) =>
  ev.startsWith("plaza-") ||
  ((ev === "chat-send" || ev === "chat-history") && data?.channel === "place")
    ? handle(ev, data)
    : before.reply?.(ev, data);
w.__emit = (ev: string, data: any) => {
  // Numbered and timed, as the game server takes them (PlazaTiming).
  const timing = { s: data?.s, t: data?.t };
  if (ev === "plaza-input") world.input(ME, data.dx, data.dy, timing);
  else if (ev === "plaza-jump") world.jump(ME, timing);
  else if (ev === "plaza-dash") world.dash(ME, data?.dx, data?.dy, timing);
  else if (ev === "plaza-kick") world.kick(ME, data?.dx, data?.dy, timing);
  else if (ev === "plaza-trip")
    world.trip(ME, data?.left, timing, data?.g === 1);
  else if (ev === "plaza-fish" && data?.act === "stop")
    world.stopFishing(ME, Date.now());
  else before.emit?.(ev, data);
};
/** What server.ts sends for a Plaza event (rewards are the database's). */
function fire(e: ReturnType<PlazaWorld["step"]>[number]) {
  if (e.type === "news") w.__sock?.fire("plaza-news", e.news);
  else if (e.type === "orbs") w.__sock?.fire("plaza-orbs", e.orbs);
  else if (e.type === "fish") w.__sock?.fire("plaza-fish", e.note);
  else if (e.type === "giftGone") w.__sock?.fire("plaza-gift-gone", e.gone);
  // A townsperson took your pair emote (only yours: ME plays here).
  else if (e.type === "pair" && e.key === ME)
    w.__sock?.fire("plaza-pair", e.start);
  // A gift orb caught: the database counts it toward the orbs quest.
  else if (e.type === "orb")
    w.__plazaOrbRefs = [...(w.__plazaOrbRefs ?? []), e.ref];
}
/** Tests: a bite that waits for the tap (__plazaBiteHold), so a slow
 * machine's tap still lands inside the window. */
function heldBite(at: number) {
  if (w.__plazaBiteHold) holdBite(world, ME, at);
}
/** The server's ticks, through the time a busy page held them back (plaza-ticks.ts). */
const tickTo = plazaTicker(world, fire, heldBite);
plazaClock((now, snapshot) => {
  tickTo(now);
  if (!snapshot) return;
  const v = w.__sock && world.view(ME);
  if (!v) return;
  if (v.profiles.length) w.__sock.fire("plaza-profiles", v.profiles);
  w.__sock.fire("plaza-state", v.state);
});
