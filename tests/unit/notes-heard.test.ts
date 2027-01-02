import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createFountainNotes,
  type FountainNotesOptions,
} from "../../apps/client/src/plaza/notes/fountain-notes";
import { pickHearers } from "../../apps/client/src/plaza/notes/hearers";
import { setOthersHeard } from "../../apps/client/src/plaza/notes/others-heard";
import { songRest } from "../../apps/client/src/plaza/notes/song-rest";
import {
  keeperNote,
  NOTE_IDS,
  NOTE_PACE,
  NOTE_RULES,
  type KeeperNote,
  type KeeperNoteId,
  type PlazaNoteHeard,
} from "../../packages/shared/src/keeper-notes";
import { PLAZA_FOUNTAIN } from "../../packages/shared/src/plaza";

// Who hears a note, on this device (docs/keeper-notes.md, "Who hears them"):
// what the server sends to hear sounds, what it sends to see is silent, and
// the Plaza's song makes room only for what you hear.
const keys = vi.hoisted(() => ({
  open: false,
  resting: false,
  press: (_note: unknown) => {},
}));
vi.mock("../../apps/client/src/plaza/notes/notes-bar", () => ({
  notesBar: (_host: unknown, on: { press(note: unknown): void }) => {
    keys.press = on.press;
    return {
      get open() {
        return keys.open;
      },
      show: () => void (keys.open = true),
      hide: () => void (keys.open = false),
      top: () => 200,
      ringing() {},
      resting: (on: boolean) => void (keys.resting = on),
      strike() {},
      close() {},
    };
  },
}));

const ME = 1,
  MATE = 2;
let now = 0,
  on: Map<string, (data: unknown) => void>,
  sent: { ev: string; data: any }[],
  sounds: number,
  song: boolean,
  blocked: Set<number>,
  notes: ReturnType<typeof createFountainNotes>;

const heard = (
  note: KeeperNoteId,
  more: Partial<PlazaNoteHeard> = {},
): PlazaNoteHeard => ({ by: MATE, note, ringing: [[note, 20000]], ...more });
const WHOLE = {
  party: true as const,
  ringing: NOTE_IDS.map((id): [KeeperNoteId, number] => [id, 20000]),
  answer: { notes: 8, crew: [MATE, 3] },
} as Partial<PlazaNoteHeard>;
/** Frames for `s` seconds, 20 a second. */
const run = (s: number) => {
  for (let i = 0; i < s * 20; i++) {
    now += 50;
    notes.step(true);
  }
};

beforeEach(() => {
  now = 1000;
  on = new Map();
  sent = [];
  sounds = 0;
  song = true;
  blocked = new Set();
  keys.open = keys.resting = false;
  vi.spyOn(performance, "now").mockImplementation(() => now);
  const classList = { toggle() {}, add() {}, remove() {} };
  vi.stubGlobal("document", { body: { classList }, documentElement: {} });
  const emit = (ev: string, data: unknown, reply?: (...a: any[]) => void) => {
    sent.push({ ev, data });
    if (ev === "plaza-notes") reply?.(null, { ok: true, notes: NOTE_IDS });
  };
  notes = createFountainNotes({
    socket: {
      on: (ev: string, f: (data: unknown) => void) => on.set(ev, f),
      off: (ev: string) => on.delete(ev),
      timeout: () => ({ emit }),
    },
    hud: { classList, querySelector: () => null },
    audio: {
      sfx: () => void sounds++,
      holdMusic: (held: boolean) => void (song = !held),
      prepareSounds() {},
    },
    playable: true,
    inParty: () => true,
    me: () => ({ x: PLAZA_FOUNTAIN.x, y: PLAZA_FOUNTAIN.y + 130, id: ME }),
    walker: () => ({ x: PLAZA_FOUNTAIN.x, y: PLAZA_FOUNTAIN.y, name: "Miko" }),
    blocked: (id: number) => blocked.has(id),
    plates: () => [],
    onScreen: () => true,
    low: () => false,
    reduced: false,
    toast() {},
  } as unknown as FountainNotesOptions);
});
afterEach(() => {
  notes.close();
  setOthersHeard(true);
  pickHearers("party");
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("a note somebody plays", () => {
  it("sounds when it is yours to hear, and is silent when only to see", () => {
    on.get("plaza-note-seen")!(heard("mi", { party: true }));
    run(0.2);
    expect([sounds, song]).toEqual([0, true]);
    on.get("plaza-note")!(heard("mi"));
    expect(sounds).toBe(1);
  });

  it("is silent from a player you blocked, and with others' notes off", () => {
    blocked.add(MATE);
    on.get("plaza-note")!(heard("mi", { party: true }));
    blocked.clear();
    setOthersHeard(false);
    on.get("plaza-note")!(heard("mi", { party: true }));
    run(0.2);
    expect([sounds, song]).toEqual([0, true]);
  });
});

describe("your own note", () => {
  it("says who you picked, and sounds even with others' notes off", () => {
    setOthersHeard(false);
    const mi = keeperNote("mi") as KeeperNote;
    keys.press(mi);
    pickHearers("plaza");
    now += 1000;
    keys.press(mi);
    expect(
      sent.filter((s) => s.ev === "plaza-note").map((s) => s.data.who),
    ).toEqual(["party", "plaza"]);
    expect(sounds).toBe(2);
  });
});

describe("the fountain's answer to a party", () => {
  it("waits for the end of the tune, then plays for who may hear it", () => {
    on.get("plaza-note")!(heard("high-do", WHOLE));
    const before = sounds;
    run(NOTE_RULES.tuneEndsMs / 1000 - 0.3);
    // The tune goes on: the wait starts again.
    on.get("plaza-note")!(heard("mi", { party: true, ringing: [] }));
    run(NOTE_RULES.tuneEndsMs / 1000 - 0.3);
    expect(sounds).toBe(before + 1);
    run(1);
    expect(sounds).toBeGreaterThan(before + 1);
  });

  it("is seen in silence by everybody else, the song playing on", () => {
    on.get("plaza-note-seen")!(heard("high-do", WHOLE));
    for (let i = 0; i < 20; i++) {
      run(1);
      expect(song, `the song after ${i + 1} s`).toBe(true);
    }
    expect(sounds).toBe(0);
  });

  it("isn't played late to someone back from the Lobby", () => {
    on.get("plaza-note")!(heard("high-do", WHOLE));
    const before = sounds;
    notes.rest();
    now += 30000;
    run(3);
    expect(sounds).toBe(before);
  });
});

describe("your keys", () => {
  it("rest after as many notes as the server lets through, then wake", () => {
    const { most, withinMs } = NOTE_PACE.party;
    notes.spot.act!();
    for (let i = 0; i < most; i++) {
      expect(keys.resting, `after ${i} of ${most}`).toBe(false);
      keys.press(keeperNote("mi"));
      run(0.05);
    }
    expect(keys.resting).toBe(true);
    run(withinMs / 1000);
    expect(keys.resting).toBe(false);
  });
});

describe("the Plaza's song", () => {
  it("rests while your keys are open, and comes back as they close", () => {
    notes.spot.act!();
    run(0.1);
    expect(song).toBe(false);
    notes.key("escape");
    run(0.1);
    expect(song).toBe(true);
  });

  it("rests while a party plays for you, over the breaths in a tune", () => {
    const calls: boolean[] = [],
      rest = songRest({ holdMusic: (held) => void calls.push(held) });
    for (const at of [0, 3, 6]) {
      rest.heard(at);
      rest.step(at, false);
    }
    rest.step(9, false);
    expect(calls).toEqual([true]);
    rest.step(10.1, false);
    expect(calls).toEqual([true, false]);
    rest.heard(11);
    rest.step(11, false);
    rest.end();
    expect(calls).toEqual([true, false, true, false]);
  });
});
