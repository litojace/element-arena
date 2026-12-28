/**
 * Holds the paws and feet the film draws itself to the game's own:
 *   npx tsx scripts/series/check-paws.mts
 * For each of the three, a leg and an arm of the film's (props/soft-arm.ts, props/leg.ts)
 * are drawn alone, hanging straight, and measured against the same part of
 * the champion's own drawing: how long the foot is, how thick the arm. Fails
 * if one is another size, if a foot is as small as a paw, if a paw or a foot
 * has no creases, or if one of Mossloth's arms has no claws, in the rig's
 * copy (engine/closed-paws.ts) or in the film's own.
 */
import type * as Measure from "./engine/measure-paws";
import { moduleUrl, withFilmPage, withServer } from "./page";

/** As far as a size may be off the game's. */
const OFF = 0.08;
/** A foot is at least this many times as long as a paw is wide. */
const FOOT_TO_PAW = 1.6;
/** Points of ink in a paw or a foot that has its creases, of pale horn at a
 *  paw that has its claws, at least. */
const LEAST_INK = 60,
  LEAST_HORN = 200;

const measured = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(async (module) => {
      const { measurePaws } = (await import(
        /* @vite-ignore */ module
      )) as typeof Measure;
      return measurePaws();
    }, moduleUrl("scripts/series/engine/measure-paws.ts")),
  ),
);

let wrong = 0;
const tell = (good: boolean, what: string) => {
  if (!good) wrong++;
  console.log(`${good ? "ok   " : "WRONG"} ${what}`);
};
const same = (film: number, own: number) => Math.abs(film / own - 1) <= OFF;
for (const it of measured) {
  const { who, foot, ownFoot, paw, ownPaw } = it,
    n = (value: number) => value.toFixed(1);
  tell(
    same(foot, ownFoot),
    `${who}'s foot: ${n(foot)} long, the game's ${n(ownFoot)}`,
  );
  tell(
    same(paw, ownPaw),
    `${who}'s paw: ${n(paw)} thick, the game's ${n(ownPaw)}`,
  );
  tell(
    foot / paw >= FOOT_TO_PAW,
    `${who}'s foot is ${(foot / paw).toFixed(2)} paws long, the game's ${(ownFoot / ownPaw).toFixed(2)}`,
  );
  tell(it.footInk > LEAST_INK, `${who}'s toes (${it.footInk} points of ink)`);
  tell(it.ownMarks.foot, `${who}'s toes on the rig`);
  if (who === "mossloth") {
    tell(it.horn > LEAST_HORN, `${who}'s claws (${it.horn} points of horn)`);
    tell(it.ownMarks.claws, `${who}'s claws on the rig`);
  } else
    tell(
      it.pawInk > LEAST_INK,
      `${who}'s fingers (${it.pawInk} points of ink)`,
    );
}
console.log(`${wrong} wrong`);
if (wrong) process.exitCode = 1;
