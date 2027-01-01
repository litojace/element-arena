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
import { NOTE_REACH } from "./note-mark";
import { STAND_REACH } from "./note-stand";

export type Basin = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  wall: number;
};

/**
 * Where the notes stand round the basin (radians from its right end, toward
 * us). The two DOs take its ends, the other six share the front between RE
 * and TI, so far along that no note's star touches the foot of the one
 * beside it, which stands higher up the screen.
 */
const ENDS = { do: 0.02, next: 0.7 };

/** `n` angles along an ellipse from `from` to `to`, the same walk apart. */
export function evenAngles(
  rx: number,
  ry: number,
  n: number,
  from: number,
  to: number,
): number[] {
  const STEPS = 240,
    walked = [0];
  const at = (i: number) => from + (i / STEPS) * (to - from);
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
  if (!all)
    angles.set(
      key,
      (all = [
        Math.PI - ENDS.do,
        ...evenAngles(
          w.rx,
          w.ry,
          NOTE_IDS.length - 2,
          Math.PI - ENDS.next,
          ENDS.next,
        ),
        ENDS.do,
      ]),
    );
  const a = all[NOTE_IDS.indexOf(id)]!;
  return {
    x: F.x + Math.cos(a) * w.rx * out,
    y: F.y + w.dy + Math.sin(a) * w.ry * out,
  };
}

/** How far out the notes stand on the rim: the middle of its stone. */
export const RIM = 1.0676;
/** A note's head over its foot there; ringing, it floats `up` more and bobs
 * (px). */
export const RIM_HEAD = 19;
export const RIM_FLOAT = { up: 2, bob: 1.2 };
/** Where a name is, from its note's foot: under it, and at the basin's ends
 * a little outside, clear of the next note's flag. */
const RIM_NAME = { under: 15, aside: 8 };
/** Half the widest name, and half its height with its edge. */
const NAME_BOX = { half: 12, tall: 6.5 };
/** The middle of a note's name on the rim. */
export function rimName(F: Basin, id: KeeperNoteId) {
  const { x, y } = notePlace(F, id, RIM),
    // (0 in front, 1 at the ends.)
    side = ((x - F.x) / (waterOf(F).rx * RIM)) ** 5;
  return { x: x + side * RIM_NAME.aside, y: y + RIM_NAME.under };
}
/** …and the room it takes. */
export function rimNameBox(F: Basin, id: KeeperNoteId) {
  const { x, y } = rimName(F, id);
  return {
    x0: x - NAME_BOX.half,
    x1: x + NAME_BOX.half,
    y0: y - NAME_BOX.tall,
    y1: y + NAME_BOX.tall,
  };
}
/** Under the names of the rim's nearest notes. */
export const rimFront = (F: Basin) =>
  Math.max(...NOTE_IDS.map((id) => rimNameBox(F, id).y1));

/** How far across the water the jets spread, and how near its front they
 * stand (1: the water's edge); `tip`: the end ones, just short of its ends. */
const JETS = { across: 0.88, near: 0.74, tip: Math.cos(0.12) };

/** How far a note and its name reach under its head's middle, and its star
 * over it (px). */
export const NOTE_FOOT = 27;
export const NOTE_HEAD = NOTE_REACH.up;
/** A note's shape in boxes, round its head's middle: left, right and top. Its
 * head, its flag and star, its name; on the rim, the foot it stands on. */
const HEAD_BOX = { from: -NOTE_REACH.left, to: 12.2, top: -12.2 },
  FLAG_BOX = { from: 5.6, to: NOTE_REACH.right, top: -NOTE_HEAD },
  NAME = { from: -17, to: 17 },
  STAND_BOX = {
    from: -STAND_REACH.side,
    to: STAND_REACH.side,
    top: RIM_HEAD - STAND_REACH.up,
  };
const RIM_BOXES = [HEAD_BOX, FLAG_BOX, STAND_BOX];
/** How far a jet's crest swings to each side, at most. */
const SWING = 5;

/** How far over its jet's place in the water the foot of a note must be to
 * lie on none of the rim's notes. */
export function rimClear(F: Basin, id: KeeperNoteId) {
  const jet = jetPlace(F, id),
    from = Math.min(HEAD_BOX.from, NAME.from) - SWING,
    to = Math.max(FLAG_BOX.to, NAME.to) + SWING;
  return Math.max(
    0,
    ...NOTE_IDS.flatMap((other) => {
      const at = notePlace(F, other, RIM),
        middle = at.y - RIM_HEAD - RIM_FLOAT.up - RIM_FLOAT.bob,
        name = rimNameBox(F, other);
      return [
        ...RIM_BOXES.map((b) => ({
          from: at.x + b.from,
          to: at.x + b.to,
          top: middle + b.top,
        })),
        { from: name.x0, to: name.x1, top: name.y0 },
      ]
        .filter((b) => b.from < jet.x + to && b.to > jet.x + from)
        .map((b) => jet.y - b.top);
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
      JETS.tip * ((2 * NOTE_IDS.indexOf(id)) / (NOTE_IDS.length - 1) - 1);
  return {
    x: F.x + across * w.rx * JETS.across,
    y: F.y + w.dy + Math.sqrt(1 - across * across) * w.ry * JETS.near,
  };
}
