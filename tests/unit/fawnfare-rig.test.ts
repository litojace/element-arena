import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  CHAMPION_OUTLINE,
  OUTLINE_WEIGHT,
} from "../../apps/client/src/art-outline";
import {
  fawnLayers,
  type Stage,
} from "../../apps/client/src/story/fawnfare/anatomy";
import { drawingPrefix } from "../../apps/client/src/story/fawnfare/drawing";
import { chime } from "../../apps/client/src/story/fawnfare/dress";
import {
  EXPRESSIONS,
  FACES,
  mouthIn,
} from "../../apps/client/src/story/fawnfare/face";
import { jointOf, joints } from "../../apps/client/src/story/fawnfare/joints";
import { packCells } from "../../apps/client/src/story/fawnfare/pack";
import {
  FACE_PARTS,
  stageArt,
  STAGES_DRAWN,
  VIEWS,
} from "../../apps/client/src/story/fawnfare/pieces";
import {
  carriers,
  drawnView,
  placeFawn,
  type Facing,
  type Placement,
} from "../../apps/client/src/story/fawnfare/placement";
import { ACT_SECONDS } from "../../apps/client/src/story/fawnfare/acts";
import { BODY_PLANS } from "../../apps/client/src/story/fawnfare/body-plan";
import { gaitAt, hoofAt } from "../../apps/client/src/story/fawnfare/gait";
import {
  LEG_NAMES,
  legJoints,
} from "../../apps/client/src/story/fawnfare/legs";
import {
  blinking,
  BLINK_SECONDS,
  FAWN_MOVES,
  fawnPose,
  HEADBUTT_SECONDS,
  type FawnMove,
} from "../../apps/client/src/story/fawnfare/poses";

/**
 * The approved drawing, each view's pieces of each stage as the first 16 hex
 * digits of their SHA-256: the owner's "Chime" look (18 Dec 2026) on the body
 * they approved on 2 Jan 2027 ("Duyệt nai con mới"). A change to Fawnfare's
 * look needs the owner's approval first, then these again. The two "down"s
 * have one mend since, asked for in review: the small "o" mouth a little lower,
 * clear of the nose (it joined it into one black drop).
 */
const APPROVED: Record<string, string> = {
  "newborn/colors": "598a52e741646a87",
  "newborn/down": "634ab0670a008e8c",
  "newborn/left": "7f8f810401aca250",
  "newborn/up": "5fee45507dffaddd",
  "newborn/leg": "7b037b7718a0496a",
  "tuned/colors": "47d06a66a43eaf4b",
  "tuned/down": "2f28fd8fe3cc738c",
  "tuned/left": "e36cf4bb3d113c9e",
  "tuned/up": "96de417091b6bf4f",
  "tuned/leg": "029c07c2d93ceb33",
};

const sha = (s: string) =>
  createHash("sha256").update(s).digest("hex").slice(0, 16);
const FACINGS = ["down", "left", "right", "up"] as const;
/** Its pieces in a move, still but for the move itself. */
const at = (stage: Stage, facing: Facing, move: FawnMove, t: number) =>
  placeFawn(
    stage,
    facing,
    fawnPose({
      move,
      stage,
      view: drawnView(facing),
      t,
      time: 0,
      reduced: move === "stand",
    }),
  ).pieces;

/** Where a point of a piece's drawing is, from the ground under its middle. */
const seenAt = (p: Placement, [x, y]: [number, number]) => {
  const dx = (x - p.pivot[0]) * p.sx,
    dy = (y - p.pivot[1]) * p.sy;
  return {
    x: p.x + dx * Math.cos(p.rot) - dy * Math.sin(p.rot),
    y: p.y + dx * Math.sin(p.rot) + dy * Math.cos(p.rot),
  };
};

describe("Fawnfare's drawing", () => {
  it("is the one the owner approved, every stage and view", () => {
    const made: Record<string, string> = {};
    for (const stage of STAGES_DRAWN) {
      const { defs, pieces } = stageArt(stage);
      made[`${stage}/colors`] = sha(defs);
      for (const view of [...VIEWS, "leg"])
        made[`${stage}/${view}`] = sha(
          pieces
            .filter((p) => p.frame.startsWith(`${stage}/${view}/`))
            .map((p) => p.frame + p.svg)
            .join("\n"),
        );
    }
    expect(made).toEqual(APPROVED);
  });
});

describe("Fawnfare's faces", () => {
  it("keep a round mouth clear of the nose, from in front", () => {
    const svg = mouthIn(FACES.curious, 100, 0, 1.25, "#000");
    const [, cy, ry] = svg.match(/cy="([\d.]+)".*?ry="([\d.]+)"/)!.map(Number);
    // The nose's underside is 1.2 over the mouth's own line (anatomy.ts front).
    expect(cy - ry + 2.6 - (3.4 + 0.4)).toBeGreaterThan(1.2);
  });
});

describe("Fawnfare's pieces", () => {
  it("are drawn at the usual widths and thinned to the line weight once", () => {
    expect(OUTLINE_WEIGHT).toBe(0.8);
    for (const stage of STAGES_DRAWN) {
      const { pieces } = stageArt(stage);
      for (const p of pieces) {
        // Every piece carries the champions' outline at the weight...
        expect(p.svg).toContain(`stroke-width="${CHAMPION_OUTLINE}"`);
        // ...and no line at the drawn width of 2.1 is left unthinned.
        expect(p.svg, p.frame).not.toMatch(/stroke-width="2\.1"/);
      }
      // The drawing itself keeps the usual widths: the weight isn't baked in.
      const raw = fawnLayers(
        chime,
        stage,
        "down",
        drawingPrefix(stage, "down"),
      ).layers.join("");
      expect(raw).toMatch(/stroke-width="2\.1"/);
    }
  });

  it("are made once per stage, each drawing once", () => {
    for (const stage of STAGES_DRAWN) {
      const art = stageArt(stage);
      expect(stageArt(stage)).toBe(art);
      const frames = art.pieces.map((p) => p.frame);
      expect(new Set(frames).size).toBe(frames.length);
      const svgs = art.pieces.map((p) => p.svg);
      expect(new Set(svgs).size).toBe(svgs.length);
    }
  });

  it("give every part of every view and expression a piece", () => {
    for (const stage of STAGES_DRAWN) {
      const art = stageArt(stage);
      const frames = new Set(art.pieces.map((p) => p.frame));
      for (const view of VIEWS) {
        for (const part of art.order[view]) {
          // (A leg's pieces are its bones and hooves.)
          if (jointOf(part) === "leg") continue;
          if (FACE_PARTS[view].includes(part)) continue;
          expect(frames.has(art.frameOf(view, part, "calm")!), part).toBe(true);
        }
        for (const part of FACE_PARTS[view])
          for (const e of EXPRESSIONS) {
            const frame = art.frameOf(view, part, e);
            // Brows on a calm face draw nothing; every other face part does.
            if (part === "brows" && !frame) continue;
            expect(frames.has(frame!), `${view} ${part} ${e}`).toBe(true);
          }
      }
    }
  });
});

describe("Fawnfare's poses", () => {
  it("puts every piece of its body and head where it is drawn, at rest", () => {
    for (const stage of STAGES_DRAWN)
      for (const view of VIEWS) {
        const pieces = at(stage, view, "stand", 0);
        expect(pieces.length).toBeGreaterThan(8);
        for (const p of pieces.filter((p) => !p.part.startsWith("leg"))) {
          const by = Math.hypot(
            p.x - (p.pivot[0] - 100),
            p.y - (p.pivot[1] - 169),
          );
          // (From the side its ruff lies a little under the top of its neck.)
          const most = view === "left" && p.part === "coat" ? 2.5 : 1e-9;
          expect(by, `${stage} ${view} ${p.part}`).toBeLessThan(most);
          [p.rot, p.sx - 1, p.sy - 1].forEach((v) =>
            expect(v, `${view} ${p.part}`).toBeCloseTo(0, 9),
          );
        }
      }
  });

  it("moves every move away from its rest, in every view", () => {
    for (const stage of STAGES_DRAWN)
      for (const facing of FACINGS) {
        const still = JSON.stringify(at(stage, facing, "stand", 0));
        for (const move of FAWN_MOVES) {
          if (move === "stand") continue;
          const t = move === "headbutt" ? HEADBUTT_SECONDS * 0.6 : 0.15;
          expect(
            JSON.stringify(at(stage, facing, move, t)),
            `${facing} ${move}`,
          ).not.toBe(still);
        }
      }
  });

  it("hums with its head up and all four hooves on the ground", () => {
    for (const stage of STAGES_DRAWN)
      for (const view of ["down", "left"] as const) {
        const y = (pieces: Placement[], part: string) =>
          pieces.find((p) => p.part === part)!.y;
        const hums = at(stage, view, "hum", 0.3),
          stands = at(stage, view, "stand", 0);
        expect(y(hums, "head")).toBeLessThan(y(stands, "head"));
        const pose = fawnPose({ move: "hum", stage, view, t: 0.3, time: 0 });
        for (const leg of LEG_NAMES) expect(pose.legs[leg].h, leg).toBe(0);
        expect(hums.find((p) => p.part === "eyes")!.frame).toBe(
          stageArt(stage).frameOf(view, "eyes", "humming"),
        );
      }
  });

  it("gets up hind end first, as cattle are known to", () => {
    for (const stage of STAGES_DRAWN) {
      const up = (t: number) => {
        const pose = fawnPose({
          move: "getUp",
          stage,
          view: "left",
          t,
          time: 0,
        });
        const { withBody } = carriers(joints(stage, "left"), pose);
        const plan = BODY_PLANS[stage];
        return {
          hind: withBody(plan.hind.top).h / plan.hind.top.h,
          fore: withBody(plan.fore.top).h / plan.fore.top.h,
        };
      };
      // Halfway its hind end is nearly up, and its forelegs still kneel.
      const half = up(ACT_SECONDS.getUp * 0.45);
      expect(half.hind).toBeGreaterThan(0.8);
      expect(half.fore).toBeLessThan(0.7);
      expect(up(ACT_SECONDS.getUp).fore).toBeCloseTo(1, 1);
    }
  });

  it("keeps every leg its own length, in every move and at every pace", () => {
    // (A leg may be drawn out to 1.1 times its length at most: CLAUDE.md,
    // "Anatomy first".) It ran at 1.36 before its reach was held.
    const paces = [60, 100, 170, 230, 300, 360, 400, 440, 520, 700];
    for (const stage of STAGES_DRAWN) {
      const runs = [
        ...FAWN_MOVES.map((move) => ({ move, pace: 0 })),
        ...paces.map((pace) => ({ move: "walk" as const, pace })),
      ];
      for (const { move, pace } of runs)
        for (let t = 0; t <= 2; t += 1 / 30) {
          const going = pace ? { rounds: t / 2, pace } : undefined;
          const pose = fawnPose({
            move,
            stage,
            view: "left",
            t,
            time: 0,
            going,
          });
          const { withBody } = carriers(joints(stage, "left"), pose);
          for (const leg of LEG_NAMES) {
            const { f, h } = pose.legs[leg];
            const asked = {
              ...pose.legs[leg],
              f: f + pose.root.f,
              h: h + pose.root.h,
            };
            const { stretch } = legJoints(
              BODY_PLANS[stage],
              leg,
              "left",
              asked,
              withBody,
            );
            expect(
              stretch,
              `${stage} ${move} ${pace} ${leg} at ${t.toFixed(2)} s`,
            ).toBeLessThanOrEqual(1.1);
          }
        }
    }
  });

  it("steps as far as it goes: a planted hoof stays on its spot", () => {
    for (const stage of STAGES_DRAWN)
      for (const pace of [50, 120, 250, 380, 600]) {
        const gait = gaitAt(stage, pace);
        const from = gait.beat.hindL + 0.1 * gait.duty,
          by = 0.5 * gait.duty;
        const a = hoofAt(gait, "hindL", from),
          b = hoofAt(gait, "hindL", from + by);
        expect([a.h, b.h]).toEqual([0, 0]);
        expect(a.f - b.f, `${stage} ${pace}`).toBeCloseTo(by * gait.stride, 6);
      }
  });

  it("keeps the foot of its neck under its back as its head goes down", () => {
    // Its corner stood up through the coat behind its head.
    const neck = at("newborn", "left", "startle", ACT_SECONDS.startle).find(
      (p) => p.part === "neck",
    )!;
    expect(neck.sx).toBeLessThan(0.8);
  });

  it("lays its ruff round a bowed neck, never upright over its back", () => {
    for (const stage of STAGES_DRAWN)
      for (const [move, t] of [
        ["bump", 1],
        ["headbutt", 0.42],
        ["sniff", 0.3],
      ] as const) {
        const ruff = at(stage, "left", move, t).find((p) => p.part === "coat")!;
        const slant = (-ruff.rot * 180) / Math.PI;
        expect(slant, `${stage} ${move}`).toBeGreaterThan(8);
        expect(slant, `${stage} ${move}`).toBeLessThan(36);
      }
  });

  it("lays its chin on the ground, hiding and asleep, its shadow under it", () => {
    // Its chin hung in the air, the head outside the shadow.
    for (const stage of STAGES_DRAWN)
      for (const view of VIEWS)
        for (const [move, t] of [
          ["hide", 1],
          ["sleep", 1],
          ["startle", ACT_SECONDS.startle],
        ] as const) {
          const said = `${stage} ${view} ${move}`;
          const pose = fawnPose({
            move,
            stage,
            view,
            t,
            time: 0,
            reduced: true,
          });
          const { pieces, shadow } = placeFawn(stage, view, pose);
          const head = pieces.find((p) => p.part === "head")!;
          const on = (p: [number, number]) => seenAt(head, p);
          const chinUp = -on(joints(stage, view).chin).y;
          // Within a line's width or two of the ground its hooves stand on.
          if (view === "left") expect(Math.abs(chinUp), said).toBeLessThan(4);
          // From in front on its knees, which show under it: flat on the ground
          // its head hid all the rest, a head with no body.
          if (view === "down") {
            expect(chinUp, said).toBeGreaterThan(8);
            expect(chinUp, said).toBeLessThan(14);
            expect(
              pieces.filter((p) => p.part.endsWith("-knee")),
              said,
            ).toHaveLength(2);
          }
          const chin = on(joints(stage, view).chin).x;
          expect(shadow.left, said).toBeLessThan(chin);
          expect(shadow.right, said).toBeGreaterThan(chin);
          if (view === "left")
            expect(shadow.left, said).toBeCloseTo(
              on(joints(stage, view).mouth).x,
              0,
            );
        }
  });

  it("casts a smaller, fainter shadow in the air of a bound", () => {
    const shadows = Array.from({ length: 40 }, (_, i) => {
      const going = { rounds: i / 40, pace: 600 };
      const pose = fawnPose({
        move: "walk",
        stage: "newborn",
        view: "left",
        t: i / 40,
        time: 0,
        going,
      });
      return placeFawn("newborn", "left", pose).shadow;
    });
    const darkest = Math.max(...shadows.map((s) => s.strength)),
      faintest = Math.min(...shadows.map((s) => s.strength));
    expect(darkest).toBe(1);
    expect(faintest).toBeLessThan(0.9);
    expect(faintest).toBeGreaterThan(0.5);
  });

  it("lunges the way it faces in the headbutt", () => {
    const dx = (facing: "left" | "right") => {
      const pose = fawnPose({
        move: "headbutt",
        stage: "newborn",
        view: "left",
        t: HEADBUTT_SECONDS * 0.6,
        time: 0,
      });
      const body = placeFawn("newborn", facing, pose).pieces.find(
        (p) => p.part === "body",
      )!;
      const rest = placeFawn(
        "newborn",
        facing,
        fawnPose({
          move: "stand",
          stage: "newborn",
          view: "left",
          t: 0,
          time: 0,
          reduced: true,
        }),
      ).pieces.find((p) => p.part === "body")!;
      return body.x - rest.x;
    };
    expect(dx("left")).toBeLessThan(-8);
    expect(dx("right")).toBeGreaterThan(8);
  });

  it("shows the right view as the left one mirrored", () => {
    const pose = fawnPose({
      move: "walk",
      stage: "tuned",
      view: "left",
      t: 0.2,
      time: 1.3,
    });
    const left = placeFawn("tuned", "left", pose).pieces;
    const right = placeFawn("tuned", "right", pose).pieces;
    right.forEach((p, i) => {
      expect(p.frame).toBe(left[i].frame);
      expect(p.x).toBeCloseTo(-left[i].x, 9);
      expect(p.y).toBeCloseTo(left[i].y, 9);
      expect(p.rot).toBeCloseTo(-left[i].rot, 9);
      expect(p.sx).toBeCloseTo(-left[i].sx, 9);
    });
  });

  it("blinks for a tenth of a second, 3 to 5 seconds apart", () => {
    const starts: number[] = [];
    let was = false;
    for (let t = 0; t < 120; t += 0.01) {
      const now = blinking(t);
      if (now && !was) starts.push(t);
      was = now;
    }
    expect(starts.length).toBeGreaterThan(20);
    for (let i = 1; i < starts.length; i++) {
      const gap = starts[i] - starts[i - 1];
      expect(gap).toBeGreaterThanOrEqual(3 - 0.02);
      expect(gap).toBeLessThanOrEqual(5 + 0.02);
    }
    expect(BLINK_SECONDS).toBe(0.1);
  });

  it("neither breathes nor blinks with Reduce motion on", () => {
    for (let time = 0; time < 30; time += 0.05) {
      const pose = fawnPose({
        move: "stand",
        stage: "newborn",
        view: "down",
        t: 0,
        time,
        reduced: true,
      });
      expect(pose.eyes).toBe("calm");
      expect([pose.body.sx, pose.body.sy, pose.head.dy]).toEqual([1, 1, 0]);
    }
  });
});

describe("Fawnfare's atlas cells", () => {
  it("hold each piece's box with room for its lines, none overlapping", () => {
    const boxes = stageArt("newborn").pieces.map((p, i) => ({
      frame: p.frame,
      box: [i % 7, -3 + (i % 5), 10 + (i % 13), 8 + (i % 9)] as [
        number,
        number,
        number,
        number,
      ],
    }));
    const { cells, width, height } = packCells(boxes, 2, 256);
    cells.forEach((c, i) => {
      const b = boxes[i].box;
      expect(c.box[0]).toBeLessThanOrEqual(b[0] - 5);
      expect(c.box[1]).toBeLessThanOrEqual(b[1] - 5);
      expect(c.box[0] + c.box[2]).toBeGreaterThanOrEqual(b[0] + b[2] + 5);
      expect(c.box[1] + c.box[3]).toBeGreaterThanOrEqual(b[1] + b[3] + 5);
      expect(c.px + c.w).toBeLessThanOrEqual(width);
      expect(c.py + c.h).toBeLessThanOrEqual(height);
      for (const d of cells.slice(i + 1))
        expect(
          c.px + c.w <= d.px ||
            d.px + d.w <= c.px ||
            c.py + c.h <= d.py ||
            d.py + d.h <= c.py,
        ).toBe(true);
    });
  });
});
