// How he shows what the fight does to him: today's Inkpurr's temper, chapter
// by chapter, and what he does with his pot. The same in him and in every
// copy: only his shadow and his flickering moon tell him apart.
import type { InkCue, InkPose } from "../../boss-inkpurr";
import { temperOf, type InkTemper } from "../inkpurr/temper";
import { smooth } from "../kit/color";
import type { Pt } from "../kit/view";

/** 0 to 1 to 0 over `lasts` seconds after a cast. */
const after = (age: number, lasts: number) =>
  age < 0 || age > lasts ? 0 : Math.sin((age / lasts) * Math.PI);
/** On the move the pot hops, rocking from side to side, and he sloshes in it. */
const HOP = { beat: 7.5, high: 9, rock: 0.05, slosh: 0.06 };
/** Seconds he takes to pop up out of his pot once he has divided. */
const POPS = 0.5;

/** How far he has poured himself down into his pot: 1, and the lid is on. */
export function tuckOf(c: InkCue) {
  if (c.dead) return smooth(0.2, 1.3, c.reduced ? 3 : c.deadAge);
  if (c.reduced) return 0;
  // A shell game: they all duck before he divides, and pop up together.
  if (c.windKind === "split") return 0.8 * smooth(0.55, 1, c.windup);
  if (c.castKind === "split") return 0.8 * (1 - smooth(0, POPS, c.castAge));
  // He crouches for a lunge.
  return c.windKind === "lunge" ? 0.16 * smooth(0, 0.7, c.windup) : 0;
}
export function potTemper(well: Pt[], beads: Pt[][]): InkTemper {
  const temper = temperOf(well, beads);
  return {
    ...temper,
    settle(P: InkPose, c: InkCue) {
      temper.settle(P, c);
      P.tuck = tuckOf(c);
      // Knocked open, the pot leans over its break.
      P.tilt = c.dead ? 0 : c.stagger ? 0.1 : c.exposed ? 0.06 : 0;
      // What he has gulped smokes out from under his lid.
      P.smoke = c.castKind === "snuff" && !c.dead ? after(c.castAge, 1) : 0;
      const pace = c.reduced || c.dead || c.stagger ? 0 : (c.pace ?? 0),
        step = P.t * HOP.beat,
        up = Math.abs(Math.sin(step));
      P.hop = up * HOP.high * pace;
      P.tilt += Math.sin(step) * HOP.rock * pace;
      P.sy += (up - 0.5) * HOP.slosh * pace;
      P.sx -= (up - 0.5) * HOP.slosh * 0.6 * pace;
    },
  };
}
