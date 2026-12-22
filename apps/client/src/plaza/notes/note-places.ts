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

/** The furthest the camera steps back: fighters still read. */
const LEAST_ZOOM = 0.7;
/** How far back (1: not at all) all of it fits in the open air at `zoom`. */
export function notesZoom(
  { you, rim, jets }: NotesView,
  air: OpenAir,
  zoom: number,
) {
  const top = Math.min(you.head, jets ?? Infinity),
    bottom = Math.max(you.feet, rim ?? -Infinity),
    fits = (air.to - air.from) / (bottom - top) / zoom;
  return Math.min(1, Math.max(LEAST_ZOOM, fits));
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
/** The ground line of the rim's nearest notes. */
export const rimFront = (F: Basin) =>
  Math.max(...NOTE_IDS.map((id) => notePlace(F, id, RIM).y));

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
