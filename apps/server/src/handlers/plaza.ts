import { randomUUID } from "node:crypto";
import type { Server, Socket } from "socket.io";
import {
  characterSchema,
  type Reply,
} from "../../../../packages/shared/src/index.js";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import {
  PLAZA_GIFT,
  type PlazaRecord,
} from "../../../../packages/shared/src/plaza.js";
import { AccountError, type AccountProvider } from "../accounts.js";
import type { ChatHub } from "../chat.js";
import type { PortraitChoice } from "../fighter-appearance.js";
import type { PlayOfDayFeed } from "../play-of-day.js";
import type { Parties } from "../party.js";
import type { PlazaWorld } from "../plaza.js";
import type { PlazaSeats } from "../plaza-seats.js";
import { catchRecord } from "../plaza-catch.js";
import type { PlazaAppearance } from "../plaza-appearance.js";
import { registerPlazaNotesHandlers, type PlazaNotes } from "./plaza-notes.js";

/*
 * The Plaza (hub redesign phase 3): joining, moving, emotes, pair emotes,
 * gift boxes, the boba truck, the Photo Spot and fishing. The connection's
 * handlers, moved out of server.ts as they were (docs/code-health-plan.md,
 * step S7b). A connection's own state (a gift or a boba still being asked
 * for) moves with them: this runs once per connection.
 */
export interface PlazaContext {
  allowed: (limit?: number) => boolean;
  allowedStream: (name: string, limit: number) => boolean;
  requirePlayer: (cb: unknown) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply) => void;
  fail: (cb: unknown, error: string) => void;
  getSession: (socketId: string) => unknown;
  toPlaza: (copy: number, event: string, data: unknown) => void;
  recordPlaza: (key: string, event: Omit<PlazaRecord, "player">) => void;
  io: Server;
  plaza: PlazaWorld;
  plazaAppearance: PlazaAppearance;
  playOfDay: PlayOfDayFeed;
  portraitChoice: PortraitChoice;
  chat: ChatHub;
  parties: Parties;
  seats: PlazaSeats;
  accounts: AccountProvider;
  notes: PlazaNotes;
}

export function registerPlazaHandlers(
  socket: Socket,
  {
    allowed,
    allowedStream,
    requirePlayer,
    account,
    reply,
    fail,
    getSession,
    toPlaza,
    recordPlaza,
    io,
    plaza,
    plazaAppearance,
    playOfDay,
    portraitChoice,
    chat,
    parties,
    seats,
    accounts,
    notes,
  }: PlazaContext,
) {
  registerPlazaNotesHandlers(socket, {
    allowed,
    allowedStream,
    requirePlayer,
    account,
    reply,
    fail,
    send: (key, event, data) => io.sockets.sockets.get(key)?.emit(event, data),
    plaza,
    parties,
    chat,
    notes,
  });
  // ───────────── Plaza (hub redesign phase 3) ─────────────
  socket.on("plaza-join", (data: unknown, cb: unknown) => {
    if (!allowed(10) || !requirePlayer(cb)) return;
    if (getSession(socket.id))
      return fail(cb, "Leave your room before visiting the Plaza.");
    const parsed = characterSchema.safeParse(
      (data as { character?: unknown } | null)?.character,
    );
    if (!parsed.success) return fail(cb, "Choose a fighter first.");
    const me = account()!;
    const visitor = plaza.join(
      socket.id,
      me.id,
      {
        name: me.displayName,
        title: me.title ?? null,
        titleColor: me.titleColor ?? null,
        level: null,
        character: parsed.data,
        skin: null,
      },
      Date.now(),
      (data as { ball?: unknown }).ball,
      (data as { fish?: unknown }).fish,
      seats.seatFor(me.id),
    );
    reply(cb, { ok: true, plaza: visitor.plaza, me: visitor.profile.id });
    const orbs = plaza.orbsFor(socket.id);
    if (orbs) socket.emit("plaza-orbs", orbs);
    const token = socket.data.accessToken as string | undefined;
    if (token) void plazaAppearance.refresh(socket.id, token, true);
    const gifts = plaza.giftsFor(socket.id);
    if (gifts.length) socket.emit("plaza-gifts", gifts);
    if (accounts.playOfDay)
      void playOfDay.get().then((p) => {
        if (p) socket.emit("plaza-potd", p);
      });
    if (!me.guest)
      void portraitChoice.save(me.id, socket.data.accessToken, parsed.data);
  });
  socket.on("plaza-look", (data: unknown, cb: unknown) => {
    if (!allowed(10)) return;
    if (plaza.plazaOf(socket.id) === undefined)
      return fail(cb, "Not in the Plaza.");
    const parsed = characterSchema.safeParse(
      (data as { character?: unknown } | null)?.character,
    );
    if (!parsed.success) return fail(cb, "Choose a fighter first.");
    if (plaza.profileOf(socket.id)?.character !== parsed.data) {
      plaza.updateProfile(socket.id, { character: parsed.data, skin: null });
      const owner = account();
      if (owner && !owner.guest)
        void portraitChoice.save(
          owner.id,
          socket.data.accessToken,
          parsed.data,
        );
    }
    const token = socket.data.accessToken as string | undefined;
    if (token) void plazaAppearance.refresh(socket.id, token, false);
    reply(cb, { ok: true });
  });
  socket.on("plaza-input", (data: unknown) => {
    if (!allowedStream("plaza-input", 40)) return;
    const d = data as {
      dx?: unknown;
      dy?: unknown;
      s?: unknown;
      t?: unknown;
    } | null;
    plaza.input(socket.id, d?.dx, d?.dy, { s: d?.s, t: d?.t });
  });
  socket.on("plaza-jump", (data: unknown) => {
    if (!allowed(10)) return;
    const d = data as { s?: unknown; t?: unknown } | null;
    plaza.jump(socket.id, { s: d?.s, t: d?.t });
  });
  socket.on("plaza-dash", (data: unknown) => {
    if (!allowed(10)) return;
    const d = data as {
      dx?: unknown;
      dy?: unknown;
      s?: unknown;
      t?: unknown;
    } | null;
    plaza.dash(socket.id, d?.dx, d?.dy, { s: d?.s, t: d?.t });
  });
  // A KICK at the pitch, the way the browser shot (plaza-ball.ts).
  socket.on("plaza-kick", (data: unknown) => {
    if (!allowed(10)) return;
    const d = data as {
      dx?: unknown;
      dy?: unknown;
      s?: unknown;
      t?: unknown;
    } | null;
    plaza.kick(socket.id, d?.dx, d?.dy, { s: d?.s, t: d?.t });
  });
  // The browser tripped you over a hurdle (PLAZA_HURDLE): when, and the
  // stumbling still to go (`g`: in the step that starts then).
  socket.on("plaza-trip", (data: unknown) => {
    if (!allowed(10)) return;
    const d = data as {
      left?: unknown;
      s?: unknown;
      t?: unknown;
      g?: unknown;
    } | null;
    plaza.trip(socket.id, d?.left, { s: d?.s, t: d?.t }, d?.g === 1);
  });
  socket.on("plaza-emote", (data: unknown, cb: unknown) => {
    if (!allowed(10)) return;
    const ok = plaza.emote(
      socket.id,
      (data as { emote?: unknown } | null)?.emote,
      Date.now(),
    );
    reply(
      cb,
      ok ? { ok: true } : { ok: false, error: "Wait a moment between emotes." },
    );
  });
  // Pair emotes (a high five…): asked from a player's card, answered by
  // them. Requests between blocked players are never delivered.
  const pairBlocked = (a: string, b: string) => chat.blocks(a, b);
  socket.on("plaza-pair-ask", (data: unknown, cb: unknown) => {
    if (!allowed(10)) return;
    const d = data as { to?: unknown; kind?: unknown } | null;
    const r = plaza.pairAsk(socket.id, d?.to, d?.kind, Date.now(), pairBlocked);
    if (!r.ok) return fail(cb, r.error);
    // A townsperson answers on the server (no socket to ask).
    if (r.to) io.sockets.sockets.get(r.to)?.emit("plaza-pair-ask", r.ask);
    reply(cb, { ok: true });
  });
  socket.on("plaza-pair-answer", (data: unknown, cb: unknown) => {
    if (!allowed(10)) return;
    const d = data as { from?: unknown; yes?: unknown } | null;
    const r = plaza.pairAnswer(
      socket.id,
      d?.from,
      d?.yes === true,
      Date.now(),
      pairBlocked,
    );
    if (!r.ok) return fail(cb, r.error);
    if (r.declined)
      io.sockets.sockets
        .get(r.asker)
        ?.emit("plaza-pair-no", { name: plaza.profileOf(socket.id)?.name });
    else
      for (const key of r.keys)
        io.sockets.sockets.get(key)?.emit("plaza-pair", r.start);
    reply(cb, { ok: true });
  });
  // Gift boxes (PLAZA_GIFT): the database counts what is left today and
  // takes one; the Plaza tosses it, and its orbs are for the others nearby.
  let giftPending = false;
  socket.on("plaza-gift", async (_data: unknown, cb: unknown) => {
    if (!allowed(10)) return;
    const copy = plaza.plazaOf(socket.id);
    if (copy === undefined) return fail(cb, "Not in the Plaza.");
    const token = socket.data.accessToken as string | undefined;
    if (!token || giftPending) return fail(cb, "One moment…");
    if (!plaza.giftReady(socket.id, Date.now()))
      return fail(cb, "Wait a moment between gift boxes.");
    giftPending = true;
    try {
      // A fresh id per toss: a retry of this request can't take two boxes.
      const r = (await accounts.rpc(token, "arena_plaza_gift", {
        p_ref: randomUUID(),
      })) as { ok?: boolean; left?: number; error?: string } | null;
      if (!r?.ok) {
        plaza.giftRefused(socket.id);
        return reply(cb, {
          ok: false,
          error: r?.error ?? "No gift boxes left today.",
          gifts: r?.left ?? 0,
        });
      }
      // On the Plaza's own clock (its last step), as its orbs are. One
      // roll: rainbow (rare), else golden, else plain.
      const roll = Math.random(),
        rainbow = roll < PLAZA_GIFT.rainbowChance,
        thrown = plaza.throwGift(
          socket.id,
          !rainbow && roll < PLAZA_GIFT.rainbowChance + PLAZA_GIFT.goldenChance,
          undefined,
          rainbow,
        );
      if (thrown) {
        toPlaza(thrown.plaza, "plaza-gift", thrown.gift);
        // Engagement, for the owner: boxes tossed (orbs caught from them
        // are arena_plaza_days.gift_thanks).
        console.log(
          "plaza-gift",
          JSON.stringify({
            kind: thrown.gift.rainbow
              ? "rainbow"
              : thrown.gift.golden
                ? "golden"
                : "plain",
            lucky: !!thrown.gift.lucky,
            players: plaza.mates(socket.id).length,
          }),
        );
      }
      reply(cb, {
        ok: true,
        golden: !!thrown?.gift.golden,
        rainbow: !!thrown?.gift.rainbow,
        gifts: r.left ?? 0,
      });
    } catch (error) {
      plaza.giftRefused(socket.id);
      fail(
        cb,
        error instanceof AccountError
          ? error.message
          : "Gift boxes can't be tossed right now.",
      );
    } finally {
      giftPending = false;
    }
  });
  let bobaPending = false;
  socket.on("plaza-act", async (data: unknown, cb: unknown) => {
    if (!allowed(10)) return;
    const spot = (data as { spot?: unknown } | null)?.spot;
    if (plaza.plazaOf(socket.id) === undefined)
      return fail(cb, "Not in the Plaza.");
    if (spot === "photo") {
      if (!plaza.at(socket.id, "photo"))
        return fail(cb, "Stand on the Photo Spot first.");
      recordPlaza(socket.id, { kind: "photo" });
      return reply(cb, { ok: true });
    }
    if (spot !== "cafe") return fail(cb, "Nothing to do here.");
    if (!plaza.at(socket.id, "cafe"))
      return fail(cb, "Walk up to the Volt Boba truck first.");
    if (plaza.boosted(socket.id))
      return fail(cb, "Your boba boost is still active.");
    const token = socket.data.accessToken as string | undefined;
    if (!token || bobaPending) return fail(cb, "One moment…");
    bobaPending = true;
    try {
      // Free since 20261119190000_remove_farm_bistro_leaves; the database
      // still checks the player.
      const ok = (await accounts.rpc(token, "arena_plaza_boba", {
        p_ref: randomUUID(),
      })) as { ok?: boolean } | null;
      if (!ok?.ok)
        return reply(cb, {
          ok: false,
          error: "Volt Boba is closed right now.",
        });
      plaza.boost(socket.id);
      reply(cb, { ok: true });
    } catch (error) {
      fail(
        cb,
        error instanceof AccountError
          ? error.message
          : "Volt Boba is closed right now.",
      );
    } finally {
      bobaPending = false;
    }
  });
  // Fishing at the pond: the server picks the fish and the bite
  // (PlazaWorld.cast/reel); a catch is recorded like the other quests.
  socket.on("plaza-fish", (data: unknown, cb: unknown) => {
    if (!allowed(10)) return;
    const d = data as { act?: unknown; tz?: unknown } | null;
    if (plaza.plazaOf(socket.id) === undefined)
      return fail(cb, "Not in the Plaza.");
    const now = Date.now();
    if (d?.act === "cast") return reply(cb, plaza.cast(socket.id, now, d.tz));
    if (d?.act === "stop")
      return reply(cb, { ok: plaza.stopFishing(socket.id, now) });
    if (d?.act === "reel") return reply(cb, plaza.reel(socket.id, now));
    if (d?.act !== "land") return fail(cb, "Nothing to do here.");
    // The fight's end: the server runs it again from its seed (plaza-fight.ts).
    const r = plaza.land(socket.id, now, (d as { moves?: unknown }).moves);
    if (!r.ok) return reply(cb, r);
    const record = catchRecord(r, plaza.anglerOf(socket.id));
    recordPlaza(socket.id, record);
    // The receipt names this catch: the prize the database pays with it
    // comes with the progress (PlazaProgress.fishPrize).
    reply(cb, { ok: true, fish: r.fish, receipt: record.receipt });
  });
  socket.on("plaza-leave", (_data: unknown, cb: unknown) => {
    plaza.leave(socket.id);
    reply(cb, { ok: true });
  });
}
