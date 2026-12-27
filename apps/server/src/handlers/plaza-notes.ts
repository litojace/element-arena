import type { Socket } from "socket.io";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import type { Reply } from "../../../../packages/shared/src/index.js";
import {
  isNoteId,
  nearFountain,
  NOTE_IDS,
  type KeeperNoteId,
  type PlazaNoteHeard,
} from "../../../../packages/shared/src/keeper-notes.js";
import { OwnedMemory } from "../owned-memory.js";
import type { PlazaWorld } from "../plaza.js";
import { FountainNotes, NotePace } from "../plaza-notes.js";
import type { StoryService } from "../story/service.js";

/*
 * The Keepers' notes (docs/keeper-notes.md): `plaza-notes` tells you which
 * you have, `plaza-note` sounds one by the fountain for everyone in your
 * Plaza. An app from before them never hears the event.
 */
export interface PlazaNotes {
  /** Each player's notes (OwnedMemory over their won story stages). */
  owned: OwnedMemory;
  pace: NotePace;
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
  pace: new NotePace(),
  fountains: new Map(),
});

export interface PlazaNotesContext {
  allowed: (limit?: number) => boolean;
  requirePlayer: (cb: unknown) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply & { notes?: KeeperNoteId[] }) => void;
  fail: (cb: unknown, error: string) => void;
  toPlaza: (copy: number, event: string, data: PlazaNoteHeard) => void;
  plaza: PlazaWorld;
  notes: PlazaNotes;
}

export function registerPlazaNotesHandlers(
  socket: Socket,
  {
    allowed,
    requirePlayer,
    account,
    reply,
    fail,
    toPlaza,
    plaza,
    notes,
  }: PlazaNotesContext,
) {
  socket.on("plaza-notes", async (_data: unknown, cb: unknown) => {
    if (!allowed(5) || !requirePlayer(cb)) return;
    const mine = await notes.owned.read(account()!.id);
    reply(cb, { ok: true, notes: NOTE_IDS.filter((id) => mine.has(id)) });
  });
  socket.on("plaza-note", async (data: unknown, cb: unknown) => {
    if (!allowed(10) || !requirePlayer(cb)) return;
    const note = (data as { note?: unknown } | null)?.note,
      me = account()!;
    if (!isNoteId(note) || !(await notes.owned.has(me.id, note)))
      return fail(cb, "You don't have that note yet.");
    // (Read after the wait: they may have walked off or left.)
    const at = plaza.whereIs(socket.id);
    if (!at || !nearFountain(at))
      return fail(cb, "Play your notes by the fountain.");
    if (!notes.pace.take(me.id, Date.now()))
      return fail(cb, "Easy, maestro! Let the notes ring a moment.");
    let fountain = notes.fountains.get(at.plaza);
    if (!fountain)
      notes.fountains.set(at.plaza, (fountain = new FountainNotes()));
    toPlaza(
      at.plaza,
      "plaza-note",
      fountain.sound(note, { account: me.id, walker: at.id }, Date.now()),
    );
    reply(cb, { ok: true });
  });
}
