/**
 * The upright picture's camera (README.md here): the previews' director
 * (../../app-store/preview/director.ts) framed for 9:16. record.spec.ts
 * steers the game's camera by it, and cast.ts scores a fight on what it
 * would show.
 */
import type { Spot } from "../../app-store/preview/battle-sim";
import { direct, type Shot } from "../../app-store/preview/director";
import { FPS, PART } from "./plan";
import type { Keep, Look, Scene, Span } from "./scene";
import { filmFrames } from "./slow-motion";

/** Room round the fighters in an upright picture, in world units. */
const ROOM = { side: 70, top: 230, bottom: 150 };

/** Each frame's camera, the warm-up's too, and past the game's own frames in
 * slow motion; `z` counts from the widest view. */
export function track(
  scene: Pick<Scene, "camera" | "warm"> & Partial<Pick<Scene, "slow">>,
  where: Spot[][],
): Shot[] {
  const { camera, warm, slow } = scene;
  if (slow && !camera.path)
    throw new Error("camera: only a path goes on in slow motion");
  if (camera.path) {
    const frames = slow
      ? warm + filmFrames({ seconds: 0, slow })
      : where.length;
    return along(camera.path, camera, frames, warm);
  }
  if (camera.keeps) return keeping(camera.keeps, camera, where, warm);
  if (camera.over) return pushIn(camera.over, camera, where.length);
  return party(camera, where);
}

/** How long (s) before and after a frame its path is evened out over. */
const EASE = 0.25;

/** From place to place, setting off and stopping softly. */
function along(
  path: Look[],
  { widest }: Scene["camera"],
  frames: number,
  warm: number,
): Shot[] {
  return Array.from({ length: frames }, (_, f) => {
    const [, x, y, high] = eased(path, (f - warm) / FPS);
    return { x, y, z: widest / high };
  });
}

/** Where a path (its second first, then what it steers) is at `seconds`. */
export function eased<P extends number[]>(path: P[], seconds: number): P {
  const reach = Math.round(EASE * FPS);
  let total = 0;
  const sum = path[0].map(() => 0);
  for (let near = -reach; near <= reach; near++) {
    const weight = 1 + Math.cos((Math.PI * near) / (reach + 1));
    const at = straight(path, seconds + near / FPS);
    at.forEach((v, i) => (sum[i] += weight * v));
    total += weight;
  }
  return sum.map((v) => v / total) as P;
}

/** Straight between the path's places; still before the first, past the last. */
function straight<P extends number[]>(path: P[], seconds: number): P {
  const next = path.findIndex(([at]) => at > seconds);
  if (next === 0) return path[0];
  if (next < 0) return path[path.length - 1];
  const [a, b] = [path[next - 1], path[next]];
  const share = (seconds - a[0]) / (b[0] - a[0]);
  return a.map((v, i) => v + (b[i] - v) * share) as P;
}

/** Room round those it keeps in the picture (world units): their names over
 * them, and the Reel's own words over those. */
const KEPT = { side: 60, top: 270, bottom: 130 };
/** Where the first of them always is, as shares of the picture: the viewer's eye
 * stays with it, clear of the words above and the app's buttons below. */
const LEADS = { x: [0.27, 0.73], y: [0.33, 0.7] } as const;
/** How long (s) before and after a frame it is evened out over: a fighter's
 * steps to and fro don't shake it. */
const CALM = 0.9;

/** Its first seat always in the picture, the others as far as the widest view
 * goes. */
function keeping(
  keeps: Keep[],
  { closest: nearest, widest }: Scene["camera"],
  where: Spot[][],
  warm: number,
): Shot[] {
  const wanted = where.map((now, f) => {
    const {
      who,
      closest = nearest,
      reach = KEPT.side,
      leads,
    } = keeps.filter(({ from }) => from <= (f - warm) / FPS).at(-1) ?? keeps[0];
    const at = who.map((seat) => now.find((s) => s.id === seat)!);
    const x = side(at, "x", KEPT.side, KEPT.side, leads?.x ?? LEADS.x, reach),
      y = side(at, "y", KEPT.top, KEPT.bottom, leads?.y ?? LEADS.y);
    const high = Math.min(
      widest,
      Math.max(closest, y.long, (x.long * PART.height) / PART.width),
    );
    return {
      x: x.middle((high * PART.width) / PART.height),
      y: y.middle(high),
      high,
    };
  });
  const reach = Math.round(CALM * FPS);
  return wanted.map((_, f) => {
    const calm = (k: "x" | "y" | "high") => {
      let sum = 0,
        total = 0;
      for (let near = -reach; near <= reach; near++) {
        const weight = 1 + Math.cos((Math.PI * near) / (reach + 1));
        const of = Math.min(wanted.length - 1, Math.max(0, f + near));
        sum += weight * wanted[of][k];
        total += weight;
      }
      return sum / total;
    };
    return { x: calm("x"), y: calm("y"), z: widest / calm("high") };
  });
}

/** One way across those it keeps: how long they are with their room (`reach`
 * beside the first), and the middle of a view of `sees` that holds them, or at
 * least its first one. */
function side(
  at: Spot[],
  k: "x" | "y",
  before: number,
  after: number,
  [least, most]: Span,
  reach = 0,
) {
  const [first] = at,
    from = Math.min(...at.map((s) => s[k] - before), first[k] - reach),
    to = Math.max(...at.map((s) => s[k] + after), first[k] + reach);
  return {
    long: to - from,
    middle: (sees: number) =>
      Math.min(
        at[0][k] + (0.5 - least) * sees,
        Math.max(at[0][k] + (0.5 - most) * sees, (from + to) / 2),
      ),
  };
}

/** Still over one spot, slowly closing in all the while. */
const pushIn = (
  [x, y]: [x: number, y: number],
  { closest, widest }: Scene["camera"],
  frames: number,
): Shot[] =>
  Array.from({ length: frames }, (_, f) => ({
    x,
    y,
    z: 1 + ((widest / closest - 1) * f) / Math.max(1, frames - 1),
  }));

/** Follows the whole party. */
const party = ({ closest, widest }: Scene["camera"], where: Spot[][]): Shot[] =>
  direct(where, {
    view: { width: (widest * PART.width) / PART.height, height: widest },
    maxZoom: widest / closest,
    wholeParty: true,
    margin: ROOM,
  });

/** Where a spot is in the picture, as shares of its width and height. */
export function inPicture(
  at: Pick<Spot, "x" | "y">,
  shot: Shot,
  { widest }: Scene["camera"],
) {
  const height = widest / shot.z;
  return {
    x: 0.5 + (at.x - shot.x) / ((height * PART.width) / PART.height),
    y: 0.5 + (at.y - shot.y) / height,
  };
}
