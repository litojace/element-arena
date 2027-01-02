// The Storm Twins as two living umbrellas (boss-redesign/twins-umbrella/).
import { describe, expect, it } from "vitest";
import {
  eyesIn,
  eyesSpan,
  type PlacedEye,
} from "../../apps/client/src/boss-redesign/twins-umbrella/eyes";
import {
  TWIN_FLOAT,
  twinPlacements,
  twinPose,
  TWINS_SCALE,
  type TwinCue,
  type TwinPose,
} from "../../apps/client/src/boss-vector-twins";
import { bossRedesignOf } from "../../apps/client/src/boss-redesign/registry";
import { TWINS_UMBRELLA } from "../../apps/client/src/boss-redesign/twins-umbrella/design-umbrella";
import { FINALE } from "../../apps/client/src/boss-redesign/twins-umbrella/finale";
import { vec } from "../../apps/client/src/boss-redesign/kit/view";
import {
  EXPRESSIONS,
  FACE_VIEWS,
  MOUTHS,
  PLANS,
  type MouthName,
} from "../../apps/client/src/boss-redesign/twins-umbrella/face";
import { lowOf } from "../../apps/client/src/boss-redesign/twins-umbrella/mouth";
import { COLORS } from "../../apps/client/src/boss-redesign/twins-umbrella/palette";
import {
  CANOPIES,
  FRONT,
  hemAt,
  HOLDS,
  onCloth,
  onRig,
  reach,
  SIZE,
} from "../../apps/client/src/boss-redesign/twins-umbrella/shape";
import { footOf } from "../../apps/client/src/boss-redesign/twins-umbrella/stance";
import {
  APART,
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/twins-moves";

const { build } = TWINS_UMBRELLA;
const TWINS = [
  { twin: 0, pre: "fz", name: "Fizz" },
  { twin: 1, pre: "ck", name: "Crackle" },
] as const;
type Asked = Partial<TwinCue> & { gilded?: boolean };
/** A twin as it is placed at a moment, its temper settled; `set` as a comic sets its pose. */
function frame(asked: Asked, yaw = 0, set: Partial<TwinPose> = {}) {
  const cue: TwinCue = { ...AT_REST, clock: 1, lavish: true, yaw, ...asked },
    pose = { ...twinPose(cue), ...set };
  build.temper!.settle(pose, cue);
  return { pose, ...twinPlacements(pose, yaw, cue.twin, undefined, build) };
}
const besideIt = (twin: 0 | 1, far = APART * 2) => ({
  x: twin ? -far : far,
  y: 0,
});
/** Where a point fixed to its pole shows, from the floor under it. */
function shown(asked: Asked, { x, y }: { x: number; y: number }) {
  const { pose, head } = frame(asked),
    [c, s] = [Math.cos(pose.roll), Math.sin(pose.roll)];
  return { x: head.x + x * c - y * s, y: head.y + x * s + y * c };
}

describe("the twins as two umbrellas", () => {
  it("is what the game draws the twins in", () => {
    expect(bossRedesignOf("storm-twins")).toBe(TWINS_UMBRELLA);
  });

  it("paints every piece they move with, alone or side by side", () => {
    const painted = new Set(TWINS_UMBRELLA.pieces().map((p) => p.name)),
      missing = new Set<string>();
    for (const [name, move] of Object.entries(MOVES))
      for (const { twin } of TWINS)
        for (const phase of [1, 2, 3])
          for (let facing = 0; facing < 8; facing++)
            for (const gilded of [false, true])
              for (let t = 0; t < move.seconds; t += 0.17) {
                const cue = {
                  ...move.cue(t),
                  twin,
                  clock: t,
                  phase,
                  gilded,
                  partner: facing % 2 ? undefined : besideIt(twin),
                };
                for (const { piece } of frame(cue, (facing * Math.PI) / 4)
                  .placements)
                  if (!painted.has(piece)) missing.add(`${name}: ${piece}`);
              }
    expect([...missing]).toEqual([]);
  });

  it.each(TWINS)(
    "gives $name wires of one length, however it holds its cloth",
    ({ pre }) => {
      const long = HOLDS.map((hold) => {
        const { hem, crown, wide } = CANOPIES[pre][hold],
          STEPS = 200;
        let sum = 0;
        for (let i = 0; i < STEPS; i++)
          sum += Math.hypot(
            wide((i + 1) / STEPS) - wide(i / STEPS),
            (crown - hem) / STEPS,
          );
        return sum;
      });
      expect(
        (Math.max(...long) - Math.min(...long)) / Math.max(...long),
        long.map(Math.round).join(),
      ).toBeLessThan(0.08);
    },
  );

  it("keeps them clear of each other side by side at rest", () => {
    const KNOB = 5;
    const half = (pre: "fz" | "ck") =>
      (CANOPIES[pre].own.wide(0) + KNOB) * SIZE * TWINS_SCALE;
    expect(half("fz") + half("ck")).toBeLessThan(APART * 2 - 6);
  });

  it("stands Crackle on his crook whichever way he leans", () => {
    const foot = footOf(1);
    for (let clock = 0; clock < 6; clock += 0.13) {
      const at = shown({ twin: 1, clock }, foot);
      expect(at.x).toBeCloseTo(foot.x);
      expect(at.y).toBeCloseTo(0);
    }
  });

  it("never puts Fizz's crook through the floor as it hops", () => {
    const heights = Array.from(
      { length: 60 },
      (_, i) => -shown({ twin: 0, clock: i * 0.05 }, footOf(0)).y,
    );
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(-0.01);
    expect(Math.max(...heights)).toBeGreaterThan(5);
  });

  it("catches their crooks in each other for the link, if they are near", () => {
    const link = (twin: 0 | 1, far?: number) =>
      frame({
        twin,
        windKind: "link-beam",
        windup: 1,
        tied: 1,
        partner: besideIt(twin, far),
      }).pose;
    expect(link(0).umbrella!.hooked).toBe(1);
    expect(link(1).umbrella!.hooked).toBe(-1);
    // Their rods lean apart.
    expect(link(0).roll).toBeLessThan(-0.4);
    expect(link(1).roll).toBeGreaterThan(0.4);
    expect(Math.abs(link(0, 400).roll)).toBeLessThan(0.4);
  });

  it("leans their tips together if they are far, each crook held out to the other", () => {
    const link = (twin: 0 | 1) =>
      frame({ twin, tied: 1, partner: besideIt(twin, 400) }).pose;
    expect(link(0).roll).toBeGreaterThan(0.2);
    expect(link(1).roll).toBeLessThan(-0.2);
    for (const { twin } of TWINS) {
      const pose = link(twin),
        at = build.crook!(twin, pose, 1);
      expect(Math.sign(at.x)).toBe(twin ? -1 : 1);
      // Down by the floor, far under any face.
      expect(at.y).toBeGreaterThan(TWIN_FLOAT * 0.75);
    }
  });

  it("keeps each mouth on the cloth, however it is turned, held or squashed", () => {
    const off: string[] = [];
    for (const [name, move] of Object.entries(MOVES))
      for (const { twin, pre } of TWINS)
        for (const phase of [1, 2, 3])
          for (const yaw of [0, 0.5, 0.8, 1.4, -0.5, -0.8, -1.4])
            for (let t = 0; t < move.seconds; t += 0.11) {
              const { pose, head, placements } = frame(
                  { ...move.cue(t), twin, clock: t, phase },
                  yaw,
                ),
                mouth = placements.find((p) => p.key === "mouth"),
                hold = pose.umbrella!.hold,
                c = CANOPIES[pre][hold];
              if (!mouth || c.blown) continue;
              const [cos, sin] = [Math.cos(pose.roll), Math.sin(pose.roll)],
                [dx, dy] = [mouth.x - head.x, mouth.y - head.y],
                at = { x: dx * cos + dy * sin, y: -dx * sin + dy * cos },
                top = onRig(FRONT.at(vec(0, c.crown, 0))).y,
                looks = mouth.piece.split("_").at(-1) as MouthName,
                low = at.y + lowOf(MOUTHS[pre][looks]) * SIZE * mouth.sy;
              // The near hem right under it, as the cloth gives.
              const hem = Array.from({ length: 81 }, (_, i) => {
                  const a = ((i - 40) / 40) * (Math.PI / 2),
                    p = onRig(FRONT.at(onCloth(c, a, hemAt(c, a))));
                  return {
                    x: p.x * pose.squash,
                    y: top + (p.y - top) / pose.squash,
                  };
                }).reduce((a, b) =>
                  Math.abs(b.x - at.x) < Math.abs(a.x - at.x) ? b : a,
                ),
                over = low - hem.y;
              if (over > 0)
                off.push(
                  `${name} ${pre} ${hold} ${looks} by ${over.toFixed(1)}`,
                );
            }
    expect([...new Set(off)]).toEqual([]);
  });

  /** How far from the middle of its eyes its mouth may be, in the sheet's units:
   *  what the cloth is wider at its mouth, which is all it can slide further. */
  const MOUTH_ASIDE = 12;
  it("keeps both eyes and cheeks on the cloth, from every side", () => {
    for (const { twin, pre, name } of TWINS)
      for (const [move, { seconds, cue }] of Object.entries(MOVES))
        for (const yaw of [0, 0.5, 0.8, 1.4, -0.5, -0.8, -1.4])
          for (let t = 0; t < seconds; t += 0.11) {
            const { pose, head, placements } = frame(
                { ...cue(t), twin, clock: t },
                yaw,
              ),
              eyes = placements.find((p) => p.key === "eyes");
            if (!eyes) continue;
            const view = Number(eyes.piece.split("_").at(-2)),
              hold = pose.umbrella!.hold,
              [dx, dy] = [eyes.x - head.x, eyes.y - head.y],
              // Along the cloth, whichever way it leans, in the sheet's units.
              x =
                (dx * Math.cos(pose.roll) + dy * Math.sin(pose.roll)) /
                pose.squash /
                SIZE,
              { left, right } = eyesSpan(pre, view, PLANS[pre].own.eyes),
              wide = Math.abs(eyes.sx),
              [low, high] = eyes.sx > 0 ? [left, right] : [right, left],
              edge = reach(
                CANOPIES[pre][hold],
                PLANS[pre][hold].eyes,
                Math.PI / 2,
              ),
              where = `${name}, ${move}, ${hold}, turned ${yaw}`;
            expect(x + (high * wide) / pose.squash, where).toBeLessThan(edge);
            expect(x - (low * wide) / pose.squash, where).toBeGreaterThan(
              -edge,
            );
            // Its mouth under them, never off to one side of the face.
            const mouth = placements.find((p) => p.key === "mouth")!,
              aside =
                (mouth.x - eyes.x) * Math.cos(pose.roll) +
                (mouth.y - eyes.y) * Math.sin(pose.roll);
            expect(Math.abs(aside) / SIZE, where).toBeLessThan(MOUTH_ASIDE);
          }
  });

  it("keeps the far eye's socket in line with the near one's as it turns", () => {
    for (const { pre, name } of TWINS)
      for (const view of FACE_VIEWS.slice(1)) {
        const [near, far] = eyesIn(pre, view, PLANS[pre].own.eyes),
          corner = ({ on, w }: PlacedEye, end: number) => ({
            x: on.x + on.across.x * w * end,
            y: on.y + on.across.y * w * end,
          }),
          from = corner(near, 1),
          to = corner(far, -1),
          where = `${name}, view ${view}`;
        expect(far.far, where).toBe(true);
        // Its inner corner is where the near one's line comes to.
        expect(to.x, where).toBeGreaterThan(from.x);
        expect(to.x - from.x, where).toBeLessThan(8);
        expect(Math.abs(to.y - from.y), where).toBeLessThan(2.5);
        // Higher out there, round a cloth we look down on, and never a sliver.
        expect(near.on.y - far.on.y, where).toBeGreaterThan(3);
        expect(far.on.across.x, where).toBeGreaterThan(0.38);
        expect(far.on.across.x, where).toBeLessThan(near.on.across.x);
      }
  });

  it("leaves no strip of cloth beside a far eye that is at its edge", () => {
    const { pre } = TWINS[1],
      y = PLANS[pre].own.eyes,
      { placements, head } = frame({ twin: 1 }, Math.PI / 4),
      eyes = placements.find((p) => p.key === "eyes")!,
      { right } = eyesSpan(pre, 1, y);
    expect(
      reach(CANOPIES[pre].own, y, Math.PI / 2) -
        (eyes.x - head.x) / SIZE -
        right,
    ).toBeLessThan(5);
  });

  it("keeps red out of Crackle's mouth, and round pupils in every eye", () => {
    const { dark, deep, tongue, shine } = COLORS.ck.mouth;
    for (const color of [dark, deep, tongue, shine]) {
      const [r, , b] = [1, 3, 5].map((i) =>
        parseInt(color.slice(i, i + 2), 16),
      );
      expect(b, color).toBeGreaterThan(r);
    }
    for (const looks of Object.values(EXPRESSIONS))
      for (const [name, { eye }] of Object.entries(looks))
        expect(eye, name).not.toHaveProperty("lit");
  });

  it("darts tip first along its lane, shut, whichever way that runs", () => {
    for (const { twin } of TWINS)
      for (let lane = -3; lane < 3.1; lane += 0.5) {
        const { pose } = frame({
          twin,
          castKind: "twin-rush",
          castAge: 0.2,
          lane,
        });
        expect(pose.umbrella!.hold).toBe("folded");
        expect(Math.sin(pose.roll)).toBeCloseTo(Math.cos(lane));
        expect(-Math.cos(pose.roll)).toBeCloseTo(Math.sin(lane));
      }
  });

  it("is blown inside out by a gust, not from one frame to the next", () => {
    const at = (now: boolean, age: number) =>
      frame({ exposed: now, caught: { now, age } }).pose;
    expect(at(true, 0.05).umbrella!.hold).toBe("open");
    expect(at(true, 0.05).exposed).toBe(0);
    expect(at(true, 0.3).umbrella!.hold).toBe("blown");
    expect(at(true, 0.3).exposed).toBe(1);
    expect(at(true, 0.3).umbrella!.quiver).toBeGreaterThan(0.5);
    // It snaps back, shakes the drops off, and is itself again.
    expect(at(false, 0.05).umbrella!.hold).toBe("open");
    expect(at(false, 0.3).umbrella!.splash).toBeCloseTo(0.3);
    expect(at(false, 1.5).umbrella!.hold).toBe("own");
    expect(at(false, 1.5).umbrella!.quiver).toBe(0);
  });

  it("lights the bare ring in a slow pulse, on Low too, still under Reduce motion", () => {
    const glow = (more: Asked) =>
      Array.from(
        { length: 20 },
        (_, i) =>
          frame({
            exposed: true,
            caught: { now: true, age: 1 },
            clock: i * 0.05,
            ...more,
          }).placements.find((p) => p.key === "weakGlow")!.alpha!,
      );
    const swing = (all: number[]) => Math.max(...all) - Math.min(...all);
    expect(swing(glow({}))).toBeGreaterThan(0.4);
    expect(swing(glow({ lavish: false }))).toBeGreaterThan(0.4);
    expect(swing(glow({ reduced: true, lavish: false }))).toBe(0);
  });

  it("opens one and shuts the other while the raiders are marked", () => {
    const held = (twin: 0 | 1, marked: number) =>
      frame({ twin, marked }).pose.umbrella!.hold;
    for (const marked of [0.1, 3.9]) {
      expect(held(0, marked)).toBe("open");
      expect(held(1, marked)).toBe("folded");
    }
    for (const { twin } of TWINS) expect(held(twin, 4.1)).toBe("own");
  });

  it("only changes how it is held under Reduce motion", () => {
    for (const kind of ["twin-rush", "thunderclap", "chain-lightning"])
      expect(
        frame({ reduced: true, windKind: kind, windup: 1 }).pose.umbrella,
      ).toMatchObject({ hold: "own", dart: 0, quiver: 0 });
    expect(
      frame({ reduced: true, exposed: true, caught: { now: true, age: 0 } })
        .pose.umbrella!.hold,
    ).toBe("blown");
  });

  it("starts its current at the tip of its rod", () => {
    for (const { twin } of TWINS)
      expect(build.tip!(twin).y).toBeLessThan(-TWIN_FLOAT * 0.35);
  });
});

describe("beaten, they lean on each other", () => {
  const beaten = (twin: 0 | 1, deadAge: number, more: Asked = {}) =>
      ({
        ...AT_REST,
        twin,
        dead: true,
        deadAge,
        clock: deadAge,
        partner: besideIt(twin, 190),
        ...more,
      }) as TwinCue & { x: number; y: number },
    headAt = (cue: TwinCue & { x: number; y: number }) => {
      const { head } = frame(cue),
        floor = build.stands!(cue);
      return {
        x: head.x * TWINS_SCALE + floor.x,
        y: head.y * TWINS_SCALE + floor.y,
      };
    };

  it("brings Fizz beside Crackle, who stays, folded and buttoned", () => {
    expect(build.stands!(beaten(0, 0)).x).toBeCloseTo(0);
    const there = build.stands!(beaten(0, FINALE.comes)).x;
    expect(there).toBeGreaterThan(90);
    expect(there).toBeLessThan(130);
    expect(build.stands!(beaten(1, 9)).x).toBe(0);
    for (const { twin, pre } of TWINS)
      expect(frame(beaten(twin, 3)).placements.map((p) => p.piece)).toContain(
        `${pre}_strap`,
      );
  });

  it("leans them towards each other, whichever side Fizz comes from", () => {
    for (const side of [-1, 1]) {
      const roll = (twin: 0 | 1) =>
        frame(
          beaten(twin, 3, {
            partner: { x: side * (twin ? -1 : 1) * 190, y: 0 },
          }),
        ).pose.roll * side;
      expect(roll(0)).toBeGreaterThan(0.1);
      expect(roll(1)).toBeLessThan(-0.1);
    }
  });

  it("is in place at once under Reduce motion, and holds still", () => {
    const places = (age: number) =>
      frame(beaten(0, age, { reduced: true, clock: 2 })).placements.map(
        ({ key, x, y, rot }) => ({ key, x, y, rot }),
      );
    expect(places(0.4)).toEqual(places(5));
  });

  it("moves without a jump", () => {
    const STEP = 1 / 60;
    for (const { twin, name } of TWINS)
      for (let t = 0; t < 4; t += STEP) {
        const [a, b] = [
          headAt(beaten(twin, t)),
          headAt(beaten(twin, t + STEP)),
        ];
        expect(
          Math.hypot(a.x - b.x, a.y - b.y),
          `${name} at ${t.toFixed(2)} s`,
        ).toBeLessThan(16);
      }
  });
});

describe("in a comic", () => {
  it("takes no puddle, drops or hops up in the air", () => {
    const wet = (aloft: boolean) =>
      frame({ twin: 1 }, 0, { aloft }).placements.filter(
        ({ key }) => key === "puddle" || key.startsWith("drop"),
      ).length;
    expect(wet(false)).toBeGreaterThan(1);
    expect(wet(true)).toBe(0);
    const hop = (aloft: boolean) =>
      frame({ twin: 0, clock: 0.4 }, 0, { aloft }).pose.umbrella!.hop;
    expect(hop(false)).toBeGreaterThan(0);
    expect(hop(true)).toBe(0);
  });
});
