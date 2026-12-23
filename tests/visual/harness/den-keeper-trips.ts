/**
 * One small Keeper in the Lobby's den, sent where a test says, and how it is
 * drawn at any moment (../den-keeper-swaps.spec.ts). The puppet, its paths
 * and pictures are the game's own; only the mind that sends it is not here.
 */
import { HABITS } from "../../../apps/client/src/story/den-keepers/habits";
import type { KeeperHabit } from "../../../apps/client/src/story/den-keepers/habits/kit";
import { pathTo } from "../../../apps/client/src/story/den-keepers/moves/paths";
import { rideOf } from "../../../apps/client/src/story/den-keepers/moves/ride";
import { legOf } from "../../../apps/client/src/story/den-keepers/moves/paths";
import { visits } from "../../../apps/client/src/story/den-keepers/visits";
import { sheetReady } from "../../../apps/client/src/story/den-keepers/pictures";
import {
  createPuppet,
  type Puppet,
} from "../../../apps/client/src/story/den-keepers/puppet";
import { ROOMS } from "../../../apps/client/src/story/den-keepers/rooms";
import { bodyBox } from "../../../apps/client/src/story/den-keepers/rooms/fits";
import {
  slotsOf,
  type Slot,
} from "../../../apps/client/src/story/den-keepers/rooms/slots";
import type { BodyId } from "../../../apps/client/src/story/den-keepers/who";

/** A place at x on a surface; `track`: on the floor, but behind the row. */
export interface Place {
  on: string;
  x: number;
  track?: true;
}
/** How it is drawn now, in the page's px. */
export interface Drawn {
  view: string;
  /** Pictures of it on show at once. */
  pictures: number;
  box: [left: number, top: number, right: number, bottom: number];
  /** The front of the tub or the cloud it keeps, wherever it is itself. */
  seat?: [left: number, top: number, right: number, bottom: number];
}

const room = ROOMS.club;
let puppet: Puppet | undefined,
  at: Slot | undefined,
  arrived = true;

function slotAt(id: BodyId, { on, x, track }: Place): Slot {
  const slots = slotsOf(id, room).filter((s) => s.surface.id === on);
  if (!slots.length) throw new Error(`${id} has no place on ${on}`);
  const near = slots.reduce((a, b) =>
    Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a,
  );
  if (!track) return near;
  const y = near.surface.rows!.track;
  return { ...near, x, y, box: bodyBox(id, near.surface, x, y) };
}

/** Alone in the den, at a place. */
export async function put(id: BodyId, place: Place) {
  await sheetReady(id);
  puppet?.remove();
  const plane = document.querySelector<HTMLElement>("#lobby-keepers .dk-k")!;
  plane.parentElement!.parentElement!.dataset.den = "club";
  puppet = createPuppet(id, room, plane);
  at = slotAt(id, place);
  puppet.rest(at);
}
/** Off through these places; the last is where it stays. */
export function send(places: readonly Place[]) {
  const { id } = puppet!,
    slots = places.map((p) => slotAt(id, p)),
    legs = slots.flatMap((to, i) =>
      pathTo({ id, room, from: slots[i - 1] ?? at!, to }),
    );
  at = slots[slots.length - 1];
  arrived = false;
  void puppet!.travel(rideOf(id, legs), at).then((there) => {
    if (!there) throw new Error(`${id} never got there`);
    arrived = true;
  });
}
export const isThere = () => arrived;
/** Off through these places, and held on its way once it covers `spot`. */
export async function sendAndHoldOver(
  places: readonly Place[],
  spot: { x: number; y: number },
) {
  const mine = puppet!;
  send(places);
  for (;;) {
    const [l, t, r, b] = drawn().box;
    if (l < spot.x && spot.x < r && t < spot.y && spot.y < b) break;
    if (arrived)
      throw new Error(`${mine.id} never passed ${JSON.stringify(spot)}`);
    await new Promise(requestAnimationFrame);
  }
  mine.hold("test");
}

/** In the middle of what of a visit the stage changes. */
export type During = "on its way" | "as they turn" | "as it stays";
/**
 * Fizz calls on a friend, and the stage changes `during` that: its place in
 * the new one is the one it set out from. Where it is `after` ms later, and
 * whether it is still on the move then.
 */
export async function visitCutShort(during: During, after: number) {
  const mine = puppet!,
    own = at!,
    [from, to] = [
      [own.x, own.y],
      [own.x - 260, own.y + 40],
    ] as const,
    calls = {
      id: mine.id,
      there: legOf(mine.id, "fly", from, to),
      back: legOf(mine.id, "fly", to, from),
    },
    pause = (ms: number) => new Promise<void>((over) => setTimeout(over, ms));
  let changed: () => void;
  const change = new Promise<void>((is) => (changed = is)),
    changesIn = async (ms: number) => {
      await pause(ms);
      void mine.reseat(own, undefined, false);
      changed();
    };
  if (during === "on its way") void changesIn(calls.there.ms / 2);
  const isHome = visits(mine, {
    call: calls,
    home: () => ({ at: own }),
    greets: async () => {
      if (during === "as they turn") void changesIn(200);
      // Two that turn to each other take so long.
      await pause(400);
      if (during === "as it stays") void changesIn(200);
    },
    stays: 600,
  });
  await change;
  await pause(after);
  const { e: x, f: y } = new DOMMatrix(getComputedStyle(mine.el).transform);
  return {
    off: Math.round(Math.hypot(x - own.x, y - own.y)),
    going: mine.el.classList.contains("is-going"),
    isHome: await isHome,
  };
}

/** Which way it looks. */
const looksNow = () =>
  puppet!.el
    .querySelector<HTMLElement>(".dk-view.is-on")!
    .style.transform.includes("scaleX(-1)")
    ? -1
    : 1;
/** It turns round, and is put back as its other side has just come out. */
export async function turnCutShort() {
  const { x } = at!,
    over = puppet!.face(x - 200, x);
  while (looksNow() > 0) await new Promise(requestAnimationFrame);
  puppet!.rest(at!);
  await over;
}

/**
 * A friend comes in on its left as it begins to turn there, with less motion
 * by a fade, and it is to go on looking to the right where it is. Which way
 * it looks in the end.
 */
export async function turnOverruled(calm: boolean) {
  const { x } = at!,
    over = calm ? puppet!.fadeRound(-1) : puppet!.face(x - 200, x);
  await new Promise(requestAnimationFrame);
  if (looksNow() < 0) throw new Error("it had turned already");
  await puppet!.reseat(at!, 1, false);
  await over;
  return looksNow();
}

let ends = 0;
/** The same, begun only: the test steps it on (stepped-motion.ts). */
export function beginTurnOverruled() {
  const { x } = at!;
  ends = 0;
  void puppet!.face(x - 200, x);
  void puppet!.reseat({ ...at!, id: "elsewhere" }, 1, false).then(() => {
    ends = looksNow();
  });
}
/** Which way it looks in the end; 0 until then. */
export const turnOverruledEnds = () => ends;

const boxOf = (parts: readonly Element[]): Drawn["box"] => {
  const rects = parts
    .filter((p) => Number(getComputedStyle(p).opacity) > 0.5)
    .map((p) => p.getBoundingClientRect())
    .filter((r) => r.width > 0);
  return [
    Math.min(...rects.map((r) => r.left)),
    Math.min(...rects.map((r) => r.top)),
    Math.max(...rects.map((r) => r.right)),
    Math.max(...rects.map((r) => r.bottom)),
  ];
};
export function drawn(): Drawn {
  const { el, id } = puppet!,
    { seat } = HABITS[id] as KeeperHabit,
    on = Array.from(el.querySelectorAll<HTMLElement>(".dk-view.is-on")),
    view = on[0]?.dataset.view ?? "none",
    parts = on.flatMap((v) =>
      Array.from(v.querySelectorAll<HTMLElement>(".dk-part")),
    ),
    // In the place it keeps, only what is itself.
    itself =
      seat && view === "rest"
        ? parts.filter((p) => !seat.stays.includes(p.dataset.part!))
        : parts,
    front = document.querySelector(
      '#lobby-keepers :is(.dk-view, .dk-seat).is-on [data-part="front"]',
    );
  return {
    view,
    pictures: on.length,
    box: boxOf(itself),
    ...(front && { seat: boxOf([front]) }),
  };
}
