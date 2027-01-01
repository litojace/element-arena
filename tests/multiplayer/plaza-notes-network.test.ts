import { afterEach, expect, it } from "vitest";
import { PLAZA_SPAWN } from "../../packages/shared/src/plaza";
import {
  BY_FOUNTAIN,
  emit,
  FIRST_NOTE_STAGE,
  plazaNotesServer,
  settle,
} from "../helpers/plaza-notes-server";

// The Keepers' notes over real sockets (docs/keeper-notes.md): only who won
// a chapter's last stage may sound its note, and only by the fountain.
let opened: Awaited<ReturnType<typeof plazaNotesServer>> | undefined;
afterEach(async () => {
  await opened?.close();
  opened = undefined;
});
const open = async (storyOn?: boolean) =>
  (opened = await plazaNotesServer(storyOn));

it("a note sounds for everyone, only from who won it, only by the fountain", async () => {
  const f = await open();
  const ann = await f.connect(),
    ben = await f.connect();
  f.won.set(ann.id, [{ id: FIRST_NOTE_STAGE, stars: 1 }]);
  for (const p of [ann, ben])
    await emit(p.socket, "plaza-join", { character: "voltkit" });
  expect(await emit(ann.socket, "plaza-notes")).toEqual({
    ok: true,
    notes: ["do"],
  });
  expect(await emit(ben.socket, "plaza-notes")).toEqual({
    ok: true,
    notes: [],
  });

  f.stand(ann.socket, PLAZA_SPAWN);
  expect(await emit(ann.socket, "plaza-note", { note: "do" })).toEqual({
    ok: false,
    error: "Play your notes by the fountain.",
  });
  f.stand(ann.socket, BY_FOUNTAIN);
  f.stand(ben.socket, BY_FOUNTAIN);
  expect(await emit(ann.socket, "plaza-note", { note: "do" })).toEqual({
    ok: true,
  });
  // Not hers, not his, and not a note at all.
  for (const [who, note] of [
    [ann, "re"],
    [ben, "do"],
    [ben, "loud"],
    [ben, { id: "do" }],
  ] as const)
    expect(await emit(who.socket, "plaza-note", { note })).toEqual({
      ok: false,
      error: "You don't have that note yet.",
    });
  // Twice at once: the second waits.
  expect((await emit(ann.socket, "plaza-note", { note: "do" })).ok).toBe(false);
  await settle();
  const walker = f.server.plaza.whereIs(ann.socket.id!)!.id;
  for (const p of [ann, ben])
    expect(p.heard).toEqual([
      { by: walker, note: "do", ringing: [["do", 20_000]] },
    ]);
  // Taps on what isn't theirs don't each reach the database.
  expect(f.asked()).toBeLessThanOrEqual(3);
});

it("with story mode off nobody has a note, and the database isn't asked", async () => {
  const f = await open(false);
  const ann = await f.connect();
  f.won.set(ann.id, [{ id: FIRST_NOTE_STAGE, stars: 7 }]);
  await emit(ann.socket, "plaza-join", { character: "voltkit" });
  f.stand(ann.socket, BY_FOUNTAIN);
  expect((await emit(ann.socket, "plaza-notes")).notes).toEqual([]);
  expect((await emit(ann.socket, "plaza-note", { note: "do" })).ok).toBe(false);
  expect(f.asked()).toBe(0);
});
