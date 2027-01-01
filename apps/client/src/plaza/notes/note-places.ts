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

/** What the camera keeps in view while the notes are played (px of the
 * Plaza, down it). */
export interface NotesView {
  you: { head: number; feet: number };
  /** Under the names on the rim's nearest notes; none: not asked for. */
  rim?: number;
  /** The top of the highest jet; none: the fountain isn't answering. */
  jets?: number;
}
/** The part of the screen that nothing covers, down it, and its height; in
 * its own pixels for `notesZoom`, in the Plaza's for `notesLift`. */
export interface OpenAir {
  height: number;
  from: number;
  to: number;
}

/** The furthest the camera steps back: for the names on the rim, over the
 * keys and who hears them, on the smallest phone from behind the fountain;
 * and for the jets, which would make fighters small the whole show long. */
const LEAST_ZOOM = { rim: 0.6, jets: 0.7 };
/** How far back (1: not at all) all of it fits in the open air at `zoom`. */
export function notesZoom(
  { you, rim, jets }: NotesView,
  air: OpenAir,
  zoom: number,
) {
  const bottom = Math.max(you.feet, rim ?? -Infinity),
    fits = (top: number, least: number) =>
      Math.max(least, (air.to - air.from) / (bottom - top) / zoom);
  return Math.min(
    1,
    fits(you.head, LEAST_ZOOM.rim),
    fits(Math.min(you.head, jets ?? Infinity), LEAST_ZOOM.jets),
  );
}

/**
 * How far the camera, looking at `camera`, looks up (below 0: down) so that
 * what matters is in the open air. Where not all of it fits, your feet come
 * first, then your head, then the names on the rim, then the jets.
 */
export function notesLift(
  { you, rim, jets }: NotesView,
  air: OpenAir,
  camera: number,
) {
  const top = camera - air.height / 2 + air.from,
    bottom = camera - air.height / 2 + air.to;
  let up = 0;
  if (jets !== undefined) up = Math.max(up, top - jets);
  if (rim !== undefined) up = Math.min(up, bottom - rim);
  up = Math.max(up, top - you.head);
  return Math.min(up, bottom - you.feet);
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

/** How far out the notes stand on the rim: the middle of its stone. */
export const RIM = 1.13;
/** A ringing note floats this far over its place there, and bobs (px). */
export const RIM_FLOAT = { up: 4, bob: 1.5 };
/** Half the widest name, and where its capitals reach (px, from the head's
 * middle). */
const NAME_BOX = { half: 12, top: 13, foot: 26 };
/** Where a ringing note's name is on the rim, all through its bob. */
export function rimNameBox(F: Basin, id: KeeperNoteId) {
  const { x, y } = notePlace(F, id, RIM),
    middle = y - RIM_FLOAT.up;
  return {
    x0: x - NAME_BOX.half,
    x1: x + NAME_BOX.half,
    y0: middle - RIM_FLOAT.bob + NAME_BOX.top,
    // (Cut into the stone, it stands lower: at the note's own place.)
    y1: y + NAME_BOX.foot,
  };
}
/** The ground line of the rim's nearest notes. */
export const rimFront = (F: Basin) =>
  Math.max(...NOTE_IDS.map((id) => notePlace(F, id, RIM).y));

/** How far across the water the jets spread, and how near its front they
 * stand (1: the water's edge). */
const JETS = { across: 0.88, near: 0.74 };

/** How far a note and its name reach under its head's middle, and its stem
 * over it (px). */
export const NOTE_FOOT = 27;
export const NOTE_HEAD = 41;
/** Its shape in boxes, round the head's middle: left, right and top. */
const NOTE_BOXES = [
  { from: -13.2, to: 13.2, top: -13.2 },
  { from: 9, to: 22, top: -NOTE_HEAD },
  { from: -17, to: 17, top: 13 },
] as const;
/** How far a jet's crest swings to each side, at most. */
const SWING = 5;

/** How far over its jet's place in the water the foot of a note must be to
 * lie on none of the rim's notes. */
export function rimClear(F: Basin, id: KeeperNoteId) {
  const jet = jetPlace(F, id),
    from = Math.min(...NOTE_BOXES.map((b) => b.from)) - SWING,
    to = Math.max(...NOTE_BOXES.map((b) => b.to)) + SWING;
  return Math.max(
    0,
    ...NOTE_IDS.flatMap((other) => {
      const at = notePlace(F, other, RIM),
        middle = at.y - RIM_FLOAT.up - RIM_FLOAT.bob;
      return NOTE_BOXES.filter(
        (b) => at.x + b.from < jet.x + to && at.x + b.to > jet.x + from,
      ).map((b) => jet.y - middle - b.top);
    }),
  );
}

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
