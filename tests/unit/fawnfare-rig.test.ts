import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  CHAMPION_OUTLINE,
  OUTLINE_WEIGHT,
} from "../../apps/client/src/art-outline";
import { fawnLayers } from "../../apps/client/src/story/fawnfare/anatomy";
import {
  drawingPrefix,
  fawnPictureSvg,
} from "../../apps/client/src/story/fawnfare/drawing";
import { chime } from "../../apps/client/src/story/fawnfare/dress";
import { EXPRESSIONS } from "../../apps/client/src/story/fawnfare/face";
import { jointOf } from "../../apps/client/src/story/fawnfare/joints";
import { packCells } from "../../apps/client/src/story/fawnfare/pack";
import {
  FACE_PARTS,
  folded,
  RAISED_LEGS,
  raised,
  stageArt,
  STAGES_DRAWN,
  VIEWS,
} from "../../apps/client/src/story/fawnfare/pieces";
import { placeFawn } from "../../apps/client/src/story/fawnfare/placement";
import {
  blinking,
  BLINK_SECONDS,
  FAWN_MOVES,
  fawnPose,
  HEADBUTT_SECONDS,
  type FawnMove,
} from "../../apps/client/src/story/fawnfare/poses";

/**
 * The approved design's pictures (claude/story-fawnfare at 92fa758,
 * scripts/story/fawnfare/fawnfare.ts `fawnSvg("chime", stage, view,
 * { expression })`), each as the first 16 hex digits of its SHA-256. The
 * rig's drawing must make the very same SVG, so it draws what the owner
 * approved. A change to Fawnfare's look needs the owner's approval first,
 * then these again.
 */
const APPROVED: Record<string, string> = {
  "newborn/down/calm": "cd6e1215e78d25c7",
  "newborn/down/curious": "410bb63880c7c492",
  "newborn/down/scared": "70021699d5dc336c",
  "newborn/down/happy": "965e498f5aeee0f3",
  "newborn/down/determined": "b774346076bc97e4",
  "newborn/down/humming": "c12fad567d0256d7",
  "newborn/down/blink": "32a42c3e6f7da783",
  "newborn/left/calm": "8d800fab4aaaba29",
  "newborn/left/curious": "a303c16d776c0bf3",
  "newborn/left/scared": "b4a9da2aafb37018",
  "newborn/left/happy": "37c44919f6d795c7",
  "newborn/left/determined": "a9ab44dccbd3acce",
  "newborn/left/humming": "9c630e34facfdf03",
  "newborn/left/blink": "e3bff9399cab4800",
  "newborn/up/calm": "426dcd3ced0c5baf",
  "newborn/up/curious": "53c7311955b580b7",
  "newborn/up/scared": "988f56d7b8d57333",
  "newborn/up/happy": "37f4ed69b3b5b742",
  "newborn/up/determined": "d60698e61ece5746",
  "newborn/up/humming": "29f282b9b6ee59f4",
  "newborn/up/blink": "426dcd3ced0c5baf",
  "tuned/down/calm": "b2be82724e810d02",
  "tuned/down/curious": "30679e00e551fc95",
  "tuned/down/scared": "2b3bc2ce75d7afdb",
  "tuned/down/happy": "0bf861109a9b0085",
  "tuned/down/determined": "68709f34c56f78ed",
  "tuned/down/humming": "1f2a928250dcd333",
  "tuned/down/blink": "ee57b0e4f065c9dc",
  "tuned/left/calm": "abb6339e890f2231",
  "tuned/left/curious": "0a2589a2dee9c4b6",
  "tuned/left/scared": "268e10ac6609af97",
  "tuned/left/happy": "9c27c794500d387f",
  "tuned/left/determined": "150be274c18d16d2",
  "tuned/left/humming": "33ef3f9788541da2",
  "tuned/left/blink": "15fdbfaf98361060",
  "tuned/up/calm": "eb57cc55aa9eccc1",
  "tuned/up/curious": "092c9a459c4f9a48",
  "tuned/up/scared": "b7c2d359633cee73",
  "tuned/up/happy": "676815d70a3e62d5",
  "tuned/up/determined": "5c08434221e79467",
  "tuned/up/humming": "e794a7a228776025",
  "tuned/up/blink": "eb57cc55aa9eccc1",
};

const sha = (s: string) =>
  createHash("sha256").update(s).digest("hex").slice(0, 16);
const POSE_MOVES: FawnMove[] = ["walk", "hum", "headbutt", "sit"];
const FACINGS = ["down", "left", "right", "up"] as const;

describe("Fawnfare's drawing", () => {
  it("is the owner's approved design, every stage, view and expression", () => {
    const made: Record<string, string> = {};
    for (const stage of STAGES_DRAWN)
      for (const view of VIEWS)
        for (const e of EXPRESSIONS)
          made[`${stage}/${view}/${e}`] = sha(fawnPictureSvg(stage, view, e));
    expect(made).toEqual(APPROVED);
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

  it("give every part of every view and expression a piece, and the raised legs theirs", () => {
    for (const stage of STAGES_DRAWN) {
      const art = stageArt(stage);
      const frames = new Set(art.pieces.map((p) => p.frame));
      for (const view of VIEWS) {
        for (const part of art.order[view]) {
          jointOf(part);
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
        for (const part of RAISED_LEGS[view])
          expect(frames.has(art.frameOf(view, raised(part), "calm")!)).toBe(
            true,
          );
      }
    }
  });
});

describe("Fawnfare's poses", () => {
  it("has its four poses, its rest, a headbutt landed, and the three of a shy one", () => {
    expect([...FAWN_MOVES].sort()).toEqual(
      [
        "headbutt",
        "bump",
        "hum",
        "sit",
        "stand",
        "walk",
        "hush",
        "scoot",
        "offer",
        "peek",
      ].sort(),
    );
  });

  it("puts every piece where the approved drawing has it at rest", () => {
    for (const stage of STAGES_DRAWN)
      for (const view of VIEWS) {
        const pose = fawnPose({
          move: "stand",
          stage,
          view,
          t: 0,
          time: 0,
          reduced: true,
        });
        const { pieces } = placeFawn(stage, view, pose);
        expect(pieces.length).toBeGreaterThan(8);
        for (const p of pieces) {
          expect(p.x, `${view} ${p.part}`).toBeCloseTo(p.pivot[0] - 100, 9);
          expect(p.y, `${view} ${p.part}`).toBeCloseTo(p.pivot[1] - 169, 9);
          expect([p.rot, p.sx, p.sy], `${view} ${p.part}`).toEqual([0, 1, 1]);
        }
      }
  });

  it("moves every pose away from its rest, in every view", () => {
    for (const stage of STAGES_DRAWN)
      for (const facing of FACINGS) {
        const view = facing === "right" ? "left" : facing;
        const at = (move: FawnMove, t: number) =>
          placeFawn(
            stage,
            facing,
            fawnPose({ move, stage, view, t, time: 0, reduced: true }),
          ).pieces;
        const still = JSON.stringify(at("stand", 0));
        for (const move of POSE_MOVES) {
          const t = move === "headbutt" ? HEADBUTT_SECONDS * 0.6 : 0.15;
          expect(JSON.stringify(at(move, t)), `${facing} ${move}`).not.toBe(
            still,
          );
        }
      }
  });

  it("raises its forelegs to its mouth in the hum, in front of its head", () => {
    for (const stage of STAGES_DRAWN)
      for (const view of ["down", "left"] as const) {
        const { pieces } = placeFawn(
          stage,
          view,
          fawnPose({ move: "hum", stage, view, t: 0, time: 0 }),
        );
        const last = pieces.slice(-2).map((p) => p.frame);
        expect(last).toEqual(
          RAISED_LEGS[view].map((part) => `${stage}/${view}/${raised(part)}`),
        );
        // The eyes are shut in the hum.
        const eyes = pieces.find((p) => p.part === "eyes")!;
        expect(eyes.frame).toBe(
          stageArt(stage).frameOf(view, "eyes", "humming"),
        );
      }
  });

  it("keeps its hind hooves flat on the ground as it sits or hums, in every view", () => {
    for (const stage of STAGES_DRAWN)
      for (const move of ["sit", "hum"] as const)
        for (const view of VIEWS) {
          const { pieces } = placeFawn(
            stage,
            view,
            fawnPose({ move, stage, view, t: 0.2, time: 0, reduced: true }),
          );
          const hind = pieces.filter((p) => /Hind/.test(p.part));
          expect(hind.length, `${move} ${view}`).toBe(2);
          for (const p of hind) {
            // Seen from the side, folded: its own bent piece, never tipped.
            if (view === "left") {
              expect(p.frame).toBe(
                stageArt(stage).frameOf(view, folded(p.part), "calm"),
              );
              expect(p.rot).toBe(0);
            } else
              // Planted, it leans so little that its hoof stays level.
              expect(
                Math.abs(p.rot),
                `${stage} ${move} ${view} ${p.part}`,
              ).toBeLessThan((view === "up" ? 8 : 20) * (Math.PI / 180));
            // It still reaches the ground: not squashed to a nub.
            expect(p.sy, `${stage} ${move} ${view} ${p.part}`).toBeGreaterThan(
              0.6,
            );
          }
        }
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
