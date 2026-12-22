/**
 * Where each note stands at the Plaza's fountain (docs/keeper-notes.md, "What
 * you see"): along the basin's near side, DO on the left to the high DO on
 * the right, as far from one another as the curve allows. Pure geometry.
 */
import {
  NOTE_IDS,
  type KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { waterOf } from "../plaza-fountain-art";

export type Basin = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  wall: number;
};

/** How much of the near half the notes keep clear at each end (radians). */
const END = 0.12;

/**
 * `n` angles along the near half of an ellipse, left to right, the same
 * walk apart: by equal angles its ends would stand on one another.
 */
export function evenAngles(rx: number, ry: number, n: number): number[] {
  const STEPS = 240,
    from = Math.PI - END,
    span = Math.PI - 2 * END,
    walked = [0];
  const at = (i: number) => from - (i / STEPS) * span;
  for (let i = 1; i <= STEPS; i++) {
    const a = at(i - 1),
      b = at(i);
    walked.push(
      walked[i - 1]! +
        Math.hypot(
          rx * (Math.cos(b) - Math.cos(a)),
          ry * (Math.sin(b) - Math.sin(a)),
        ),
    );
  }
  return Array.from({ length: n }, (_, k) => {
    const want = (walked[STEPS]! * k) / (n - 1);
    return at(walked.findIndex((w) => w >= want - 1e-9));
  });
}

/**
 * How far (px of the Plaza) the camera looks up so that `top`, the highest
 * thing in a show, clears what covers the screen's top, without putting your
 * `feet` behind what covers its bottom: that comes first. `camera` is where
 * it would look, `view` how much of the Plaza the screen is tall.
 */
export function showLift(o: {
  camera: number;
  view: number;
  top: number;
  feet: number;
  /** Covered at the screen's top and bottom. */
  header: number;
  keys: number;
}): number {
  const edge = o.camera - o.view / 2,
    need = edge + o.header - o.top,
    room = edge + o.view - o.keys - o.feet;
  return Math.max(0, Math.min(need, room));
}

const angles = new Map<string, number[]>();

/** A note's place on the ground: `out` 1 is the water's edge. */
export function notePlace(F: Basin, id: KeeperNoteId, out: number) {
  const w = waterOf(F),
    key = `${w.rx}:${w.ry}`;
  let all = angles.get(key);
  if (!all) angles.set(key, (all = evenAngles(w.rx, w.ry, NOTE_IDS.length)));
  const a = all[NOTE_IDS.indexOf(id)]!;
  return {
    x: F.x + Math.cos(a) * w.rx * out,
    y: F.y + w.dy + Math.sin(a) * w.ry * out,
  };
}

/** How far across the water the jets spread, and how near its front they
 * stand (1: the water's edge). */
const JETS = { across: 0.88, near: 0.74 };

/**
 * Where a note's jet stands in the basin: even steps across the screen, so
 * two that rise side by side leave each other's names to be read.
 */
export function jetPlace(F: Basin, id: KeeperNoteId) {
  const w = waterOf(F),
    across =
      Math.cos(END) * ((2 * NOTE_IDS.indexOf(id)) / (NOTE_IDS.length - 1) - 1);
  return {
    x: F.x + across * w.rx * JETS.across,
    y: F.y + w.dy + Math.sqrt(1 - across * across) * w.ry * JETS.near,
  };
}
