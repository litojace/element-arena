/**
 * Flames that somebody carries shine by themselves, whatever the room's lamps
 * do, and light what is near: its own shoulders, the bench, the box. Cindrake
 * has two, on its head and on its tail; Pyranda has one, on its tail (episode 3
 * is lit by nothing else). Where a room is to be pitch dark, all three duck.
 */
import type { Placed } from "../../../engine/stage";
import { RIG_TALL, type Studio } from "../../../engine/studio";
import type { Place } from "../kitchen/lens";
import type { Lit } from "../kitchen/surfaces";
import { firesOf, type Fire } from "./who-burns";

const CREST_UP = 0.95;
/** The middle of the tail's flame over the tail's tip. */
const FIRE_UP = 0.07;
/** How far before the body they shine, for its own front to catch the light. */
const BEFORE = 0.22;
const GLOW = [1.25, 0.72, 0.3] as const;
const REACH = { crest: 1.5, tail: 0.75 } as const;
/** Even a tiny flame gives so much of a whole one's light. */
const SMALLEST = 0.45;
const POWER = { crest: 0.5, tail: 0.35 } as const;

/** What a picture shows of `part`, but not where what is over it lies. */
function drawUncovered(
  studio: Studio,
  p: Placed,
  part: "flame" | "tail",
  draw = () => studio.drawCell(p),
) {
  const { c, figures } = studio,
    order = figures.order(p.id);
  figures.drawOnly([part], { asPosed: true });
  draw();
  figures.drawOnly(order.slice(order.indexOf(part) + 1), { asPosed: true });
  c.globalCompositeOperation = "destination-out";
  studio.drawCell(p);
  c.globalCompositeOperation = "source-over";
  figures.drawAgain();
}
/** Its own flames alone, to lay over it unlit by the room. */
export function drawFlames(studio: Studio, p: Placed) {
  const { c, tails } = studio,
    { tail: pose } = p;
  if (!tails || !pose) throw new Error(`${p.id}: no tail to put a flame on`);
  drawUncovered(studio, p, "tail", () => tails.drawFire(studio, p, pose));
  if (!firesOf(p.id).includes("crest")) return;
  // The crest goes under: what it clears away is not the tail's.
  c.save();
  const tail = new OffscreenCanvas(c.canvas.width, c.canvas.height);
  tail.getContext("2d")!.drawImage(c.canvas, 0, 0);
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  drawUncovered(studio, p, "flame");
  c.drawImage(tail, 0, 0);
  c.restore();
}
/** Voltkit's tail bears a bead, which lights nothing: in the dark it is one more
 *  dull dot, as small as the ducked flames. */
const BEAD = 0.45;
export function drawDullBead(studio: Studio, p: Placed) {
  const { tails } = studio;
  if (!tails || !p.tail) throw new Error(`${p.id}: no tail to put a bead on`);
  tails.drawTipAlone(studio, p.id, tails.tipAt(studio, p, p.tail), BEAD);
}
/** A figure's sheet laid over in the picture: by so many degrees, clockwise,
 *  about what is so high over its feet, in heights. */
export interface SheetTurned {
  by: number;
  about: number;
}
/** Where a place on that sheet is then seen. */
function whereTurned(x: number, up: number, { by, about }: SheetTurned) {
  const turn = (by * Math.PI) / 180,
    over = up - about;
  return {
    x: x * Math.cos(turn) + over * Math.sin(turn),
    up: about + over * Math.cos(turn) - x * Math.sin(turn),
  };
}
/** What they give the room; `tall`: the crest's height against its own;
 *  the tail's is its pose's; `glows`: how bright they are. */
export function flameLights(
  studio: Studio,
  p: Placed,
  at: Place,
  tall = 1,
  glows = 1,
  turned: SheetTurned = { by: 0, about: 0 },
): Lit[] {
  const tip = studio.tails!.tipOf(studio, p, p.tail!),
    tail = whereTurned(tip.x / RIG_TALL, -tip.y / RIG_TALL, turned);
  const places: Record<Fire, { x: number; up: number; tall: number }> = {
    crest: { ...whereTurned(0, CREST_UP, turned), tall },
    // (The flame itself burns up, however its sheet lies.)
    tail: {
      ...{ x: tail.x, up: tail.up + FIRE_UP },
      tall: p.tail!.fire ?? 1,
    },
  };
  return firesOf(p.id).map((which) => {
    const { x, up, tall } = places[which];
    return {
      at: { x: at.x + x, y: at.y + BEFORE, up: at.up + up },
      color: GLOW,
      reach: REACH[which] * Math.max(0.8, Math.sqrt(tall)),
      power:
        POWER[which] * Math.min(1.6, SMALLEST + (1 - SMALLEST) * tall) * glows,
    };
  });
}
