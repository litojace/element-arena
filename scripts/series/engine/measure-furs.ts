/**
 * The body's fur round each shoulder and each sitter's hip, picked off the
 * champion's own drawing, beside what props/furs.ts says it is: for
 * check-paws.mts.
 */
import {
  DOWN_FROM_HIP,
  DOWN_THE_BODY,
  HIP_FURS,
  SHOULDER_FURS,
} from "../props/furs";
import { seated } from "./acting";
import { bendArm, type ArmPart, type Point } from "./arms";
import type { FigurePose } from "./figures";
import { bendLeg, legsOf } from "./legs";
import { RESTING, type Armed } from "./resting";
import type { Placed } from "./stage";
import { createStudio } from "./studio";

/** The strap of Pyranda's bag, on its torso (plush/pyranda.ts). */
const LEATHER = "#8f5a34";
const CAST = Object.keys(RESTING) as Armed[];
/** The place's units a rig unit, and where each stands. */
const SIZE = 10,
  FOOT = { x: 540, y: 1300 } as const;
/** How far behind a sitter's hip its fur is looked at: ahead is its belly. */
const BEHIND_HIP = 2.2;
/** Anything darker is a line, not fur; the sum of its three colors. */
const INK = 260;

const hexOf = (data: Uint8ClampedArray) =>
  `#${[...data.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;

interface Spot {
  who: Armed;
  where: string;
  /** How far the worst of its three colors is off, of 255. */
  off: number;
  /** The color its body has there. */
  own: string;
}
export async function measureFurs(): Promise<Spot[]> {
  const studio = await createStudio(CAST),
    { c, figures } = studio,
    seen: Spot[] = [];
  let t = 0;
  const settle = (facing: FigurePose["facing"], sits: boolean) => {
    for (let i = 0; i < 45; i++)
      figures.draw((t += 1 / 30), (id) => ({
        ...({ facing, mood: "normal", mouth: "own" } as const),
        act: (s) => void (sits && seated(s, id as Armed)),
      }));
  };
  const alone = (p: Placed) => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    figures.drawOnly(["body"]);
    studio.drawCell(p);
    figures.drawAgain();
  };
  /** Compares down the body from a joint, where there is fur. */
  const compare = (
    who: Armed,
    where: string,
    from: Point,
    down: readonly number[],
    furs: readonly string[],
  ) =>
    down.forEach((dy, i) => {
      const { data } = c.getImageData(
        Math.round(from.x),
        Math.round(from.y + dy * SIZE),
        ...([1, 1] as const),
      );
      const [r, g, b, alpha] = data;
      if (alpha < 255 || r + g + b < INK) return;
      const offFrom = (hex: string) =>
        Math.max(
          ...[1, 3, 5].map((at, k) =>
            Math.abs(parseInt(hex.slice(at, at + 2), 16) - data[k]),
          ),
        );
      if (offFrom(LEATHER) < 4) return;
      const off = offFrom(furs[i]);
      seen.push({ who, where: `${where}, ${dy} down`, off, own: hexOf(data) });
    });
  const views = [
    ["down", "armL", "left"],
    ["down", "armR", "right"],
  ] as const satisfies readonly (readonly [string, ArmPart, string])[];
  for (const [facing, arm, at] of views) {
    settle(facing, false);
    for (const id of CAST) {
      const p: Placed = { id, ...FOOT, tall: 85 * SIZE };
      alone(p);
      const { from } = bendArm(studio, p, {
        ...{ arm, bones: { upper: 0, fore: 0 } },
      });
      compare(
        id,
        `shoulder, ${at}`,
        from,
        DOWN_THE_BODY,
        SHOULDER_FURS[id][at],
      );
    }
  }
  settle("right", true);
  for (const id of CAST) {
    const p: Placed = { id, ...FOOT, tall: 85 * SIZE, sits: 1 };
    alone(p);
    const near = legsOf(p, "right").find((leg) => leg.near);
    if (!near) throw new Error(`${id} sits without a near leg`);
    const { from } = bendLeg(studio, p, near),
      behind = { x: from.x - BEHIND_HIP * SIZE, y: from.y };
    compare(id, "hip", behind, DOWN_FROM_HIP, HIP_FURS[id]);
  }
  return seen;
}
