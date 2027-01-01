import type { Socket } from "socket.io";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import type { Reply } from "../../../../packages/shared/src/index.js";
import {
  isNoteId,
  nearFountain,
  NOTE_AUDIENCES,
  NOTE_IDS,
  NOTE_PACE,
  noteAudience,
  type KeeperNoteId,
  type NoteAudience,
  type PlazaNoteHeard,
} from "../../../../packages/shared/src/keeper-notes.js";
import { OwnedMemory } from "../owned-memory.js";
import type { ChatHub } from "../chat.js";
import type { Parties } from "../party.js";
import type { PlazaWorld } from "../plaza.js";
import { FountainNotes, NotePace, SeenNotes } from "../plaza-notes.js";
import type { StoryService } from "../story/service.js";

/*
 * The Keepers' notes (docs/keeper-notes.md): `plaza-notes` tells you which
 * you have, `plaza-note` sounds one by the fountain. Who hears it is decided
 * here, never in an app: your party or everyone in your Plaza (`who`), and
 * nobody blocked either way. The others get `plaza-note-seen`: the note to
 * draw, without its sound. An app from before either never hears the event.
 */
export interface PlazaNotes {
  /** Each player's notes (OwnedMemory over their won story stages). */
  owned: OwnedMemory;
  /** Each audience has a pace of its own. */
  pace: Record<NoteAudience, NotePace>;
  seen: SeenNotes;
  /** Each Plaza copy's fountain. */
  fountains: Map<number, FountainNotes>;
}
/** One server's notes; a failed read goes to the log. */
export const plazaNotes = (
  story: Pick<StoryService, "notesOf">,
  log: (event: string, details: { error: string }) => void,
): PlazaNotes => ({
  owned: new OwnedMemory({
    ownedBy: (id) => story.notesOf(id),
    failed: (error) => log("keeper-notes-failed", { error }),
  }),
  pace: Object.fromEntries(
    NOTE_AUDIENCES.map((who) => [who, new NotePace(NOTE_PACE[who])]),
  ) as Record<NoteAudience, NotePace>,
  seen: new SeenNotes(),
  fountains: new Map(),
});

export interface PlazaNotesContext {
  allowed: (limit?: number) => boolean;
  allowedStream: (name: string, limit: number) => boolean;
  requirePlayer: (cb: unknown) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply & { notes?: KeeperNoteId[] }) => void;
  fail: (cb: unknown, error: string) => void;
  send: (key: string, event: string, data: PlazaNoteHeard) => void;
  plaza: PlazaWorld;
  parties: Pick<Parties, "of">;
  chat: Pick<ChatHub, "blocks">;
  notes: PlazaNotes;
}
/** A tune's notes in one second, and a stalled phone's all at once: more is
 * no tune. They have a count of their own, or a fast tune would use up the
 * second's allowance of every other command. */
const NOTES_A_SECOND = 24;

export function registerPlazaNotesHandlers(
  socket: Socket,
  {
    allowed,
    allowedStream,
    requirePlayer,
    account,
    reply,
    fail,
    send,
    plaza,
    parties,
    chat,
    notes,
  }: PlazaNotesContext,
) {
  socket.on("plaza-notes", async (_data: unknown, cb: unknown) => {
    if (!allowed(5) || !requirePlayer(cb)) return;
    const mine = await notes.owned.read(account()!.id);
    reply(cb, { ok: true, notes: NOTE_IDS.filter((id) => mine.has(id)) });
  });
  socket.on("plaza-note", async (data: unknown, cb: unknown) => {
    if (!allowedStream("plaza-note", NOTES_A_SECOND) || !requirePlayer(cb))
      return;
    const said = data as { note?: unknown; who?: unknown } | null,
      note = said?.note,
      audience = noteAudience(said?.who),
      me = account()!;
    if (!isNoteId(note) || !(await notes.owned.has(me.id, note)))
      return fail(cb, "You don't have that note yet.");
    // (Read after the wait: they may have walked off or left.)
    const at = plaza.whereIs(socket.id);
    if (!at || !nearFountain(at))
      return fail(cb, "Play your notes by the fountain.");
    const now = Date.now();
    if (!notes.pace[audience].take(me.id, now))
      return fail(cb, "Easy, maestro! Let the notes ring a moment.");
    let fountain = notes.fountains.get(at.plaza);
    if (!fountain)
      notes.fountains.set(at.plaza, (fountain = new FountainNotes()));
    const heard = fountain.sound(
      note,
      { account: me.id, walker: at.id },
      now,
      audience,
    );
    const party = new Set(parties.of(me.id)?.members.map((m) => m.id));
    const hears = (id: string) =>
      id === me.id ||
      ((audience === "plaza" || party.has(id)) && !chat.blocks(id, me.id));
    const shown = notes.seen.take(me.id, heard, now);
    for (const mate of plaza.mates(socket.id))
      if (hears(mate.accountId)) send(mate.key, "plaza-note", heard);
      else if (shown) send(mate.key, "plaza-note-seen", heard);
    reply(cb, { ok: true });
  });
}
