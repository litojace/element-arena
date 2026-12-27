// How he shows what the fight does to him: today's Inkpurr's temper, chapter
// by chapter, and the lantern in his belly. It burns alike in him and in
// every copy; only his shadow and his flickering moon tell him apart.
import type { InkCue, InkPose } from "../../boss-inkpurr";
import { temperOf, type InkTemper } from "../inkpurr/temper";
import { lerp, smooth } from "../kit/color";
import type { Pt } from "../kit/view";

/** 0 → 1 → 0 over `lasts` seconds after a cast. */
const after = (age: number, lasts: number) =>
  age < 0 || age > lasts ? 0 : Math.sin((age / lasts) * Math.PI);
/** Seconds the light takes to come back once a cast is out. */
const BACK = 0.7;

/** How brightly his belly burns: 0 out, 1 as it does at rest. */
export function belly(c: InkCue) {
  if (c.dead) return 1 - smooth(0.1, 1.4, c.reduced ? 3 : c.deadAge);
  const t = c.reduced ? 0 : c.clock;
  // Shaken loose, it gutters: slow enough never to blink.
  if (c.exposed || c.stagger)
    return c.reduced
      ? 1
      : 0.8 + 0.12 * Math.sin(t * 6.1) + 0.08 * Math.sin(t * 9.7);
  const rest = 0.92 + 0.08 * Math.sin(t * 1.8);
  // It gulps before it puts out a lantern of the yard's, then has two.
  if (c.windKind === "snuff") return lerp(rest, 0.25, smooth(0, 0.6, c.windup));
  if (c.castKind === "snuff" && c.castAge < BACK)
    return lerp(0.25, rest, smooth(0, BACK, c.castAge));
  // Gathering dims it a little; letting go flares it.
  const gathers = 0.3 * smooth(0, 0.8, c.windup);
  return Math.min(1, rest - gathers + 0.3 * after(c.castAge, 0.5));
}
/** On the move he waddles, his weight from one foot to the other. */
const WADDLE = { beat: 8.5, sway: 0.05, bounce: 0.035 };

export function lanternTemper(well: Pt[], beads: Pt[][]): InkTemper {
  const temper = temperOf(well, beads);
  return {
    ...temper,
    settle(P: InkPose, c: InkCue) {
      temper.settle(P, c);
      P.belly = belly(c);
      const pace = c.reduced || c.dead || c.stagger ? 0 : (c.pace ?? 0),
        step = P.t * WADDLE.beat;
      P.pace = pace;
      P.step = step;
      P.brot += Math.sin(step) * WADDLE.sway * pace;
      P.sy += (Math.abs(Math.cos(step)) - 0.5) * WADDLE.bounce * pace;
    },
  };
}
