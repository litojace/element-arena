import { expect, test } from "@playwright/test";
import { FIGHTER_IDS, type CharacterId } from "../../packages/shared/src/index";
import { SEAT_LIFTS } from "../../apps/client/src/animation/seat-lifts";
import {
  costumesOf,
  measureGrounds,
  openGrounds,
  VIEWS,
} from "../../scripts/story-poses/measure-grounds";

/**
 * Whoever sits rests on one ground line, seat, heels and tail (owner, 31 Dec:
 * never a tail lower than the feet), read off the pictures a comic paints over
 * a whole swing of the tail: nothing goes into the ground, a tail that lies
 * there doesn't hang over it, and a breath moves neither seat nor heel
 * (docs/figures-on-ground.md). Rig units: a champion is about 80 tall.
 */
/** An outline's softness, and the 2 a champion's body rounds by. */
const UNDER = 1.1;
/** How much of a costume may: cloth's edge, a bead. */
const COSTUME_UNDER = 2.5;
/** Over the near heel, with the far one's height between. */
const TAIL_OVER = 2;
const STILL = 0.35;
/** Whose tail is held up. */
const HELD_UP: readonly CharacterId[] = [
  "astrabun",
  "duskveil",
  "shadopus",
  "mystowl",
  "halcyra",
];
const ON_THE_GROUND = /^(leg|body)/;

interface Part {
  part: string;
  low: number;
  moves: number;
}
/** The line of its heels; its body's, where it has no legs. */
function groundLine(parts: readonly Part[]) {
  const legs = parts.filter(({ part }) => part.startsWith("leg")),
    rests = legs.length ? legs : parts.filter(({ part }) => part === "body");
  return Math.max(...rests.map(({ low }) => low));
}
const under = (parts: readonly Part[], most: number) =>
  parts
    .filter(({ low }) => low - groundLine(parts) > most)
    .map(({ part, low }) => `${part} ${(low - groundLine(parts)).toFixed(1)}`);

test("everybody sits on one ground line, tail and all", async ({ page }) => {
  await openGrounds(page);
  const wrong: string[] = [];
  for (const who of FIGHTER_IDS)
    for (const view of VIEWS) {
      const { parts } = await measureGrounds(page, {
          who,
          skin: null,
          does: "sit",
          view,
        }),
        say = (what: string) => wrong.push(`${who}, ${view}: ${what}`),
        tail = parts.find(({ part }) => part === "tail");
      for (const low of under(parts, UNDER)) say(`${low} under the ground`);
      const over = tail ? groundLine(parts) - tail.low : 0;
      if (over < 0) say(`its tail ${(-over).toFixed(1)} under its heels`);
      if (over > TAIL_OVER && !HELD_UP.includes(who))
        say(`its tail ${over.toFixed(1)} over the ground`);
      for (const { part, moves } of parts)
        if (ON_THE_GROUND.test(part) && moves > STILL)
          say(`${part} moves ${moves.toFixed(1)} in a breath`);
    }
  expect(wrong).toEqual([]);
});

test("what a costume holds stays out of the ground as it sits", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await openGrounds(page);
  const wrong: string[] = [];
  for (const who of FIGHTER_IDS)
    for (const skin of costumesOf(who).filter((s) => SEAT_LIFTS[s.skin]))
      for (const view of ["left", "up"] as const) {
        const ask = { who, skin, does: "sit", view } as const,
          { parts } = await measureGrounds(page, ask);
        for (const low of under(parts, COSTUME_UNDER))
          wrong.push(`${skin.skin}, ${view}: ${low} under the ground`);
      }
  expect(wrong).toEqual([]);
});
