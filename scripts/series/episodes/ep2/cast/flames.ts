/**
 * Cindrake's two flames shine by themselves, whatever the room's lamps do, and
 * light what is near: its own shoulders, the bench, the box.
 */
import type { Placed } from "../../../engine/stage";
import { RIG_TALL, type Studio } from "../../../engine/studio";
import type { Place } from "../kitchen/lens";
import type { Lit } from "../kitchen/surfaces";

const CREST_UP = 0.95;
/** The middle of the tail's flame over the tail's tip. */
const FIRE_UP = 0.07;
/** How far before the body they shine, for its own front to catch the light. */
const BEFORE = 0.22;
const GLOW = [1.25, 0.72, 0.3] as const;
const REACH = { crest: 1.5, tail: 0.75 } as const;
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
/** Both flames alone, to lay over it unlit by the room. */
export function drawFlames(studio: Studio, p: Placed) {
  const { c, tails } = studio,
    { tail: pose } = p;
  if (!tails || !pose) throw new Error(`${p.id}: no tail to put a flame on`);
  drawUncovered(studio, p, "tail", () => tails.drawFire(studio, p, pose));
  // The crest goes under: what it clears away is not the tail's.
  c.save();
  const tail = new OffscreenCanvas(c.canvas.width, c.canvas.height);
  tail.getContext("2d")!.drawImage(c.canvas, 0, 0);
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  drawUncovered(studio, p, "flame");
  c.drawImage(tail, 0, 0);
  c.restore();
}
/** What they give the room; `tall`: the crest's height against its own;
 *  the tail's is its pose's. */
export function flameLights(
  studio: Studio,
  p: Placed,
  at: Place,
  tall = 1,
): Lit[] {
  const { x, y } = studio.tails!.tipOf(studio, p, p.tail!),
    fire = p.tail!.fire ?? 1;
  const lit = (
    x: number,
    up: number,
    which: keyof typeof REACH,
    tall: number,
  ): Lit => ({
    at: { x: at.x + x, y: at.y + BEFORE, up: at.up + up },
    color: GLOW,
    reach: REACH[which] * Math.sqrt(tall),
    power: POWER[which] * Math.min(1.6, tall),
  });
  return [
    lit(0, CREST_UP, "crest", tall),
    lit(x / RIG_TALL, FIRE_UP - y / RIG_TALL, "tail", fire),
  ];
}
