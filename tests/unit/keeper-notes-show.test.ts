import { describe, expect, it } from "vitest";
import {
  jetRise,
  JET_S,
  LEAP,
  spoutsOf,
} from "../../apps/client/src/plaza/notes/note-jets";
import { riderAt } from "../../apps/client/src/plaza/notes/note-riders";
import {
  litNow,
  type NoteMark,
  ringAgain,
} from "../../apps/client/src/plaza/notes/notes-art";
import { nightLights } from "../../apps/client/src/plaza/notes/night-shine";
import {
  jetPlace,
  notePlace,
  notesLift,
  notesZoom,
  RIM,
  rimBoxes,
  rimClear,
  type NotesView,
} from "../../apps/client/src/plaza/notes/note-places";
import {
  magicMarkup,
  ORB_MAGIC,
} from "../../apps/client/src/plaza/notes/orb-magic";
import {
  restLeft,
  stillCounted,
} from "../../apps/client/src/plaza/notes/press-pace";
import {
  orbRadius,
  orbSvg,
  skySvg,
} from "../../apps/client/src/plaza/notes/star-orbs";
import {
  heardAt,
  playNote,
} from "../../apps/client/src/plaza/notes/note-sounds";
import {
  litNote,
  mistyNote,
  noteMarkSvg,
} from "../../apps/client/src/plaza/notes/note-mark";
import type { CoverRect } from "../../apps/client/src/plaza/plaza-hud-cover";
import { shadeOf } from "../../apps/client/src/plaza/notes/note-tones";
import {
  KEEPER_NOTES,
  NOTE_IDS,
  NOTE_PACE,
  keeperNote,
} from "../../packages/shared/src/keeper-notes";
import { PLAZA_FOUNTAIN } from "../../packages/shared/src/plaza";
import { SOUND_FILES } from "../../apps/client/src/sounds/sound-files";
import type { SoundCall } from "../../apps/client/src/battle-sounds";

// The fountain's answer (docs/keeper-notes.md): water that leaps and falls
// as water does, notes that stand apart, a camera that shows both the jets
// and you.
describe("the notes' jets", () => {
  const all = LEAP.up + LEAP.hold + LEAP.down;

  it("leap from the water, hold, and fall back into it without a jump", () => {
    expect(jetRise(0)).toBe(0);
    expect(jetRise(LEAP.up + LEAP.hold / 2)).toBe(1);
    expect(jetRise(all)).toBe(0);
    let last = 0;
    for (let age = 0; age <= all + 0.1; age += 1 / 60) {
      const now = jetRise(age);
      expect(Math.abs(now - last), `at ${age.toFixed(2)} s`).toBeLessThan(0.08);
      last = now;
    }
  });

  it("slow down as they rise and speed up as they fall, as water does", () => {
    const early = jetRise(0.1) - jetRise(0),
      late = jetRise(LEAP.up) - jetRise(LEAP.up - 0.1);
    expect(early).toBeGreaterThan(late * 3);
    const drop = LEAP.up + LEAP.hold;
    expect(jetRise(drop) - jetRise(drop + 0.1)).toBeLessThan(
      jetRise(all - 0.1) - jetRise(all),
    );
    expect(JET_S).toBeGreaterThan(all);
  });
});

describe("a note's sound", () => {
  const sounded = (id: (typeof NOTE_IDS)[number], volume: number) => {
    const plays: { call: SoundCall; level: number }[] = [];
    playNote(
      {
        sfx: (call, sound) =>
          plays.push({
            call: call!,
            level: call!.volume * SOUND_FILES[sound!].gain,
          }),
        holdMusic: () => {},
        prepareSounds: async () => {},
      },
      id,
      volume,
    );
    return plays;
  };

  it("rings over the Plaza's song as loud as the owner approved, every note", () => {
    // The clip's own gains (2 Jan), each file's set for a phone's speaker.
    const clip = [0.282, 0.291, 0.278, 0.265, 0.29, 0.276, 0.273, 0.273];
    NOTE_IDS.forEach((id, i) =>
      expect(sounded(id, 1)[0]!.level, id).toBeCloseTo(clip[i]!, 3),
    );
  });

  it("never holds another note back, and is silent out of hearing", () => {
    const keys = NOTE_IDS.map((id) => sounded(id, 1)[0]!.call.key);
    expect(new Set(keys).size).toBe(NOTE_IDS.length);
    expect(sounded("do", heardAt(1300))).toEqual([]);
  });
});

describe("the notes round the rim", () => {
  const at = NOTE_IDS.map((id) => ({
    id,
    ...notePlace(PLAZA_FOUNTAIN, id, RIM),
  }));
  it("run DO to DO, left to right, the scale's ends level", () => {
    for (let i = 1; i < at.length; i++)
      expect(at[i]!.x).toBeGreaterThan(at[i - 1]!.x);
    expect(at[0]!.y).toBeCloseTo(at.at(-1)!.y);
  });

  it("never touch one another, in any part: a pixel of air at least", () => {
    const near = (p: CoverRect, q: CoverRect) =>
      p.x1 + 1 > q.x0 && q.x1 + 1 > p.x0 && p.y1 + 1 > q.y0 && q.y1 + 1 > p.y0;
    const room = at.map(({ id }) => ({
      id,
      boxes: rimBoxes(PLAZA_FOUNTAIN, id),
    }));
    for (const a of room)
      for (const b of room)
        if (a !== b)
          expect(
            a.boxes.filter((p) => b.boxes.some((q) => near(p, q))),
            `${a.id} on ${b.id}`,
          ).toEqual([]);
  });

  it("stand on the rim's stone, not in the water nor off its edge", () => {
    const { x, y, rx, ry } = PLAZA_FOUNTAIN;
    for (const n of at) {
      const out = Math.hypot((n.x - x) / rx, (n.y - y) / ry);
      expect(out, n.id).toBeGreaterThan(0.88);
      expect(out, n.id).toBeLessThan(1);
    }
  });
});

describe("a ringing note's mark", () => {
  it("lights up from where it is when its note sounds again: no blink", () => {
    const first = ringAgain(undefined, 10, 30);
    expect(litNow(first, 10)).toBe(0);
    expect(litNow(first, 10.25)).toBe(1);
    // Full, halfway out, and while still lighting up.
    for (const now of [15, 28, 10.1]) {
      const again = ringAgain(first, now, now + 20);
      expect(litNow(again, now), `at ${now}`).toBeCloseTo(litNow(first, now));
      expect(litNow(again, now + 0.25), `after ${now}`).toBe(1);
    }
  });
});

describe("the jets in the basin", () => {
  it("rise clear of one another's names, whatever their heights", () => {
    const at = NOTE_IDS.map((id) => jetPlace(PLAZA_FOUNTAIN, id));
    for (let i = 1; i < at.length; i++)
      // Half a neighbour's head with its edge (13.3), half a name (11), and air.
      expect(
        at[i]!.x - at[i - 1]!.x,
        `${NOTE_IDS[i - 1]} to ${NOTE_IDS[i]}`,
      ).toBeGreaterThanOrEqual(27.7);
  });

  it("stand in the water", () => {
    const { x, y, rx, ry } = PLAZA_FOUNTAIN;
    for (const id of NOTE_IDS) {
      const at = jetPlace(PLAZA_FOUNTAIN, id);
      expect(Math.hypot((at.x - x) / (rx - 15), (at.y - y) / (ry - 11)), id)
        // Room for the foam at their feet.
        .toBeLessThan(0.92);
    }
  });
});

describe("the notes the jets carry", () => {
  const FRAME = 1 / 60,
    height = 72;
  /** One leap of `id`'s jet, frame by frame. */
  const ride = (id: (typeof NOTE_IDS)[number]) =>
    Array.from({ length: Math.floor(JET_S / FRAME) }, (_, i) => {
      const age = (i + 1) * FRAME,
        [spout] = spoutsOf(PLAZA_FOUNTAIN, [{ note: id, age, height }]);
      return spout ? riderAt(PLAZA_FOUNTAIN, spout, age) : { seen: 0 };
    }) as (ReturnType<typeof riderAt> | { seen: 0 })[];

  it("are seen only clear over the notes on the rim", () => {
    for (const id of NOTE_IDS) {
      const seen = ride(id).filter((r) => r.seen > 0),
        water = jetPlace(PLAZA_FOUNTAIN, id).y;
      expect(seen.length, id).toBeGreaterThan(30);
      for (const r of seen)
        expect("foot" in r && water - r.foot, id).toBeGreaterThanOrEqual(
          rimClear(PLAZA_FOUNTAIN, id) - 1e-6,
        );
    }
  });

  it("fade in and out, never in one frame, and are plain at the top", () => {
    for (const id of NOTE_IDS) {
      const all = ride(id).map((r) => r.seen);
      expect(Math.max(...all), id).toBe(1);
      expect(all[0], id).toBe(0);
      expect(all.at(-1), id).toBe(0);
      for (let i = 1; i < all.length; i++)
        expect(Math.abs(all[i]! - all[i - 1]!), id).toBeLessThan(0.25);
    }
  });
});

describe("the camera while the notes are played", () => {
  // Looking at 1000 it sees 780 to 1220, of it 840 to 1090 clear of the tabs
  // and the keys.
  const air = { height: 440, from: 60, to: 310 },
    lift = (view: NotesView) => notesLift(view, air, 1000);

  it("stays where it is when all of it is in view", () => {
    const view = { you: { head: 900, feet: 980 }, rim: 1090 };
    expect(lift(view)).toBe(0);
    expect(notesZoom(view, air, 1)).toBe(1);
  });

  it("looks down for the names on the rim, up for the jets", () => {
    const you = { head: 930, feet: 1010 };
    expect(lift({ you, rim: 1120 })).toBe(-30);
    expect(lift({ you, rim: 1050, jets: 815 })).toBe(25);
  });

  it("gives up the jets for the rim, the rim for your head", () => {
    const you = { head: 860, feet: 940 };
    expect(lift({ you, rim: 1080, jets: 740 })).toBe(10);
    expect(lift({ you, rim: 1200 })).toBe(-20);
  });

  it("never puts your feet behind the keys", () => {
    expect(lift({ you: { head: 1000, feet: 1100 }, jets: 700 })).toBe(-10);
  });

  it("steps back just as far as you and the rim need, and no further", () => {
    // Behind the fountain: 312.5 px of the Plaza in 250 px of screen.
    const view = { you: { head: 760, feet: 850 }, rim: 1072.5 };
    expect(notesZoom(view, air, 1)).toBeCloseTo(0.8);
    expect(notesZoom({ ...view, jets: 200 }, air, 1)).toBe(0.7);
  });

  it("steps further back for the rim's names than it does for the jets", () => {
    // The smallest phone, with who hears you over the keys.
    const view = { you: { head: 760, feet: 850 }, rim: 1160 };
    expect(notesZoom(view, air, 1)).toBeCloseTo(0.625);
    expect(notesZoom({ ...view, jets: 200 }, air, 1)).toBeCloseTo(0.625);
    expect(notesZoom({ ...view, rim: 1400 }, air, 1)).toBe(0.6);
  });
});

describe("the keys: orbs under a night sky", () => {
  it("makes an orb smaller the higher its note", () => {
    const sizes = KEEPER_NOTES.map((_, step) => orbRadius(step));
    for (let i = 1; i < sizes.length; i++)
      expect(sizes[i], NOTE_IDS[i]).toBeLessThan(sizes[i - 1]!);
  });

  it("tells each orb by its own picture, not its color alone", () => {
    expect(new Set(NOTE_IDS.map(magicMarkup)).size).toBe(8);
    NOTE_IDS.forEach((id, step) =>
      expect(orbSvg(id, step, true)).toContain(magicMarkup(id)),
    );
  });

  it("clouds an orb until its note is won: no magic, no rays", () => {
    const locked = orbSvg("fa", 3, false);
    expect(locked).toContain("or-fog");
    expect(locked).not.toMatch(/or-magic|or-rays/);
    // Someone else's note still shows on it.
    expect(locked).toContain("or-orbit");
  });

  it("joins only the notes you have side by side", () => {
    const joined = (mine: string[]) =>
      skySvg(KEEPER_NOTES, new Set(mine)).match(/is-joined/g)?.length ?? 0;
    expect(joined([])).toBe(0);
    expect(joined(["do", "mi"])).toBe(0);
    expect(joined(["do", "re", "sol"])).toBe(1);
    expect(joined([...NOTE_IDS])).toBe(7);
  });
});

describe("the keys' rest", () => {
  const { most, withinMs } = NOTE_PACE.plaza;
  const quick = Array.from({ length: most }, (_, i) => 10 + i * 0.3);

  it("lasts until the oldest note leaves the server's window", () => {
    const now = quick.at(-1)!;
    expect(restLeft(quick.slice(1), now, "plaza")).toBe(0);
    expect(restLeft(quick, now, "plaza")).toBeCloseTo(
      withinMs / 1000 - (now - 10),
    );
    expect(restLeft(quick, 10 + withinMs / 1000, "plaza")).toBe(0);
  });

  it("leaves a party's own, larger room", () => {
    expect(restLeft(quick, quick.at(-1)!, "party")).toBe(0);
  });

  it("forgets what no longer counts for anyone", () => {
    expect(stillCounted(quick, 10 + withinMs / 1000)).toEqual(quick.slice(1));
  });
});

describe("a note's shaded side", () => {
  const { color: sol } = keeperNote("sol");
  it("deepens a pale note in its own hue, and leaves the rest as they are", () => {
    for (const { id, color } of KEEPER_NOTES)
      if (id !== "sol") expect(shadeOf(color, 0), id).toBe(color);
    const [r, g, b] = [1, 3, 5].map((i) =>
      Number.parseInt(shadeOf(sol, 0).slice(i, i + 2), 16),
    );
    expect(r! > g! && g! > b!, "still a yellow").toBe(true);
  });

  it("keeps SOL's ring clear of the Plaza's paving", () => {
    // Its shoulders once came within a shade of the stone (22 Dec 2026).
    const [stone, edge] = ["#ddceaf", shadeOf(sol, 0.22)].map((c) =>
      Number.parseInt(c.slice(5), 16),
    );
    expect(stone! - edge!).toBeGreaterThan(60);
  });
});

describe("the note's mark", () => {
  const shapes = (parts: readonly { d: string }[]) => parts.map((p) => p.d);

  it("is one drawing, on the canvas and on a page", () => {
    for (const id of NOTE_IDS) {
      const svg = noteMarkSvg(id);
      for (const d of shapes(litNote(id))) expect(svg, id).toContain(d);
    }
  });

  it("tells two notes apart by the element in it, ringing or not", () => {
    for (const drawn of [litNote, mistyNote])
      for (const id of NOTE_IDS) {
        const held = ORB_MAGIC[id].map((p) => p.d);
        expect(shapes(drawn(id)), id).toEqual(expect.arrayContaining(held));
      }
  });

  it("never shares a color with another on one page", () => {
    const lights = (svg: string) =>
      [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!);
    const all = NOTE_IDS.flatMap((id) => lights(noteMarkSvg(id)));
    expect(all.length).toBeGreaterThan(NOTE_IDS.length);
    expect(new Set(all).size).toBe(all.length);
    // …and every light it asks for is its own.
    const svg = noteMarkSvg("sol"),
      asked = [...svg.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]!);
    expect(lights(svg)).toEqual(asked);
  });
});

describe("the notes after dark (night-shine.ts)", () => {
  const F = PLAZA_FOUNTAIN;
  const mark = (bob: number, alpha = 1): NoteMark => ({
    id: "la",
    x: 10,
    y: 100 - bob,
    alpha,
    size: 1,
    rim: { name: { x: 10, y: 140 }, foot: notePlace(F, "la", RIM) },
  });

  it("stands still while the note bobs: the night's map isn't painted anew", () => {
    expect(nightLights([mark(0)])).toEqual(nightLights([mark(1.2)]));
  });
  it("comes and goes with the note, never a blink", () => {
    for (const on of [0, 0.02, 0.5, 1])
      expect(nightLights([mark(0, on)])[0]!.k).toBe(on);
  });
});
