// First Tussle on the client (docs/story/finale.md, "T5"): what the eighth
// button shows, the input your own screen predicts, the look of each step
// and your champion's bump back; and the notes' colours are the elements'.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ULT_SLOT,
  blankInput,
  type Snapshot,
} from "../../packages/shared/src/index";
import type { TussleStep } from "../../packages/shared/src/story/first-tussle";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";
import { OCTAVE_NOTES } from "../../packages/shared/src/story/octave";
import { BUMP, bumpBack } from "../../apps/client/src/story/floor/bump-back";
import {
  eighthButton,
  floorInput,
} from "../../apps/client/src/story/floor/floor-rules";
import {
  EASE_IN,
  StepLine,
} from "../../apps/client/src/story/fawnfare/step-line";
import {
  GIGGLE_SECONDS,
  tussleLook,
} from "../../apps/client/src/story/fawnfare/tussle-look";
import { Knocks } from "../../apps/client/src/story/bodies/knocks";
import type { FawnAtlas } from "../../apps/client/src/story/fawnfare/atlas";
import {
  coatLight,
  layCoat,
  type Drawn,
} from "../../apps/client/src/story/fawnfare/fawnfare-rig";
import {
  drawnView,
  placeFawn,
} from "../../apps/client/src/story/fawnfare/placement";
import { fawnPose } from "../../apps/client/src/story/fawnfare/poses";
import {
  EIGHTH_COLOUR,
  NOTE_COLOURS,
  noteTone,
} from "../../apps/client/src/story/octave/note-colours";

const me = { id: "me", x: 800, y: 500 };
const fawn = { id: "fawnfare", body: "fawnfare", x: 844, y: 500 };
const room = (step: TussleStep, since = 10) =>
  ({
    story: { tussle: { step, since, misses: 0 } },
    players: [me, fawn],
  }) as unknown as Snapshot;
const pressed = {
  ...blankInput(),
  dx: 1,
  basic: true,
  dash: true,
  jump: true,
  skill: ULT_SLOT,
  ex: true,
  aimX: 0,
  aimY: 0,
};

describe("the eighth button and your input", () => {
  it("leaves every other fight alone", () => {
    const state = { players: [me] } as unknown as Snapshot;
    expect(eighthButton(state)).toBeUndefined();
    expect(eighthButton(undefined)).toBeUndefined();
    expect(floorInput(state, pressed)).toBe(pressed);
  });
  it("rests, asks and sounds with the room's step", () => {
    expect(eighthButton(room("trot"))).toBe("rests");
    expect(eighthButton(room("bonk"))).toBe("asks");
    expect(eighthButton(room("note"))).toBe("sounds");
  });
  it("rests the skills, and you still run, dodge and fire", () => {
    const played = floorInput(room("trot"), pressed);
    expect(played).toMatchObject({ skill: -1, dx: 1, basic: true, dash: true });
    expect(played.ex).toBeUndefined();
  });
  it("holds you eye to eye with Fawnfare once its hit has landed", () => {
    for (const step of ["bonk", "note"] as const)
      expect(floorInput(room(step), pressed)).toMatchObject({
        skill: -1,
        dx: 0,
        dy: 0,
        basic: false,
        dash: false,
        jump: false,
        aimX: fawn.x,
        aimY: fawn.y,
      });
  });
});

describe("your bump back", () => {
  const lean = (age: number, x = me.x) =>
    bumpBack(room("note"), { x }, 10 + age);
  it("is only for the note, and only your champion's", () => {
    expect(bumpBack(room("bonk"), me, 11)).toBeUndefined();
    expect(bumpBack(room("note"), fawn as never, 10.5)).toBeUndefined();
  });
  it("leans to Fawnfare's side and stands up again", () => {
    expect(lean(0)).toBeUndefined();
    expect(lean(0.5)).toEqual({ x: BUMP.over, y: BUMP.down, turn: BUMP.turn });
    expect(lean(0.5, 900)!.x).toBe(-BUMP.over);
    expect(lean(BUMP.lean + BUMP.hold + BUMP.back)).toBeUndefined();
  });
  it("never jumps between two frames", () => {
    let last = 0;
    for (let age = 0; age < 1.6; age += 1 / 60) {
      const x = lean(age)?.x ?? 0;
      expect(Math.abs(x - last)).toBeLessThan(2);
      last = x;
    }
  });
});

describe("Fawnfare's look", () => {
  const line = new StepLine<TussleStep>();
  line.hear({ step: "trot", since: 1, misses: 0 });
  line.hear({ step: "wobble", since: 3, misses: 0 });
  line.hear({ step: "headbutt", since: 3.6, misses: 0 });
  line.hear({ step: "bonk", since: 4.05, misses: 0 });
  line.hear({ step: "note", since: 6, misses: 0 });
  it("shows the step that was on at the moment drawn", () => {
    expect(tussleLook(line, 2).move).toBe("walk");
    expect(tussleLook(line, 3.3).move).toBe("stand");
    expect(tussleLook(line, 3.7).move).toBe("headbutt");
  });
  it("eases from move to move, and not into a pose it is already in", () => {
    expect(tussleLook(line, 3 + EASE_IN / 2).from).toMatchObject({
      move: "walk",
    });
    expect(tussleLook(line, 3 + EASE_IN).from).toBeUndefined();
    expect(tussleLook(line, 4.06).from).toBeUndefined();
  });
  it("holds the hit while it waits, then turns its coat over a second", () => {
    expect(tussleLook(line, 4.2).t).toBe(tussleLook(line, 5.9).t);
    expect(tussleLook(line, 5.9).coat).toBe(0);
    expect(tussleLook(line, 6.5).coat).toBeCloseTo(0.5);
    expect(tussleLook(line, 7).coat).toBe(1);
  });
  it("giggles on while your next hit is on its way", () => {
    const knocks = new Knocks(GIGGLE_SECONDS);
    const face = (newest: number, time: number) =>
      tussleLook(line, time, knocks.since(newest, time)).expression;
    expect(tussleLook(line, 1.5).expression).toBe("determined");
    expect(face(1.4, 1.5)).toBe("happy");
    expect(face(1.9, 1.75)).toBe("happy");
    expect(face(1.9, 2.7)).toBe("happy");
    expect(face(1.9, 1.95 + GIGGLE_SECONDS)).toBe("determined");
  });
  it("starts over in a new room", () => {
    line.hear({ step: "hello", since: 0, misses: 0 });
    expect(tussleLook(line, 0.5)).toMatchObject({ move: "stand", coat: 0 });
  });
});

describe("Fawnfare's coat turning", () => {
  it("covers each old piece before it goes: never see-through", () => {
    for (let mix = 0; mix <= 1.0001; mix += 0.01) {
      const { incoming, outgoing } = coatLight(mix);
      expect(Math.max(incoming, outgoing), `${mix}`).toBeCloseTo(1);
    }
    expect(coatLight(0)).toEqual({ incoming: 0, outgoing: 1 });
    expect(coatLight(1)).toEqual({ incoming: 1, outgoing: 0 });
  });
  it("lays every new piece right over its own old one, in every view", () => {
    for (const facing of ["down", "left", "right", "up"] as const) {
      const pose = fawnPose({
        stage: "newborn",
        move: "headbutt",
        t: 0.45,
        time: 0,
        view: drawnView(facing),
      });
      const growing = { from: "newborn", to: "tuned", mix: 0.4 } as const;
      const old = placeFawn("newborn", facing, pose, growing).pieces;
      const tuned = placeFawn("tuned", facing, pose, growing).pieces;
      const atlas = {} as FawnAtlas;
      const drawn: Drawn[] = old.map((piece) => ({ piece, atlas, alpha: 1 }));
      layCoat(drawn, { pieces: tuned, atlas, alpha: 0.5 });
      expect(drawn).toHaveLength(old.length + tuned.length);
      const parts = new Set(old.map((p) => p.part));
      drawn.forEach((d, i) => {
        if (d.alpha === 0.5 && parts.has(d.piece.part))
          expect(drawn[i - 1].piece.part, facing).toBe(d.piece.part);
      });
      // Each pair on one joint: a turning face never has two noses.
      drawn.forEach(({ piece, alpha }, i) => {
        if (alpha !== 0.5 || !parts.has(piece.part)) return;
        const under = drawn[i - 1].piece;
        const where = `${facing} ${piece.part}`;
        expect(piece.x, where).toBeCloseTo(under.x);
        expect(piece.y, where).toBeCloseTo(under.y);
        expect(piece.rot, where).toBeCloseTo(under.rot);
      });
    }
  });
});

describe("the notes' colours", () => {
  it("are their Keepers' elements' tokens, and the eighth's is Nature's", () => {
    const css = readFileSync("apps/client/src/ui/tokens.css", "utf8");
    OCTAVE_NOTES.forEach(({ name, keeper }, i) => {
      const element = RAID_BOSSES[keeper].element.toLowerCase(),
        tone = noteTone(i);
      expect(css, name).toContain(`--el-${element}: ${tone};`);
      expect(NOTE_COLOURS[i], name).toBe(Number.parseInt(tone.slice(1), 16));
    });
    expect(css).toContain(`--el-nature: ${noteTone(OCTAVE_NOTES.length)};`);
    expect(EIGHTH_COLOUR).toBe(0x7fcf6a);
  });
});
