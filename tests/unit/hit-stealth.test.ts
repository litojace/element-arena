import { describe, expect, it } from "vitest";
import { CHARACTERS, type Ability } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { playBeam, playHit } from "../../apps/client/src/skill-effects";
import { moveHits } from "../../apps/client/src/skill-fx";
import { fakeScene } from "./ultimate-scene";

/*
 * A blow that stays on whom it hit (dough, frost, a beam bent into them): once
 * they go into stealth it stays where this screen last saw them.
 */
const FROM = { x: 300, y: 300 },
  HIT = { x: 420, y: 300 };
const MOVES = Object.values(CHARACTERS).flatMap((c) =>
  [c.basic, ...c.skills].filter((a) => a.id in moveHits),
);

/** All that is drawn after they hid and went `way` (px on, and down the court). */
function drawnAfter(ability: Ability, way: number, hides = true) {
  const { scene, runHeld, outlines, lines, ellipses, arcs } = fakeScene({
      held: true,
    }),
    fx = fxFor(scene),
    place = { ...HIT },
    unseen = new Set<string>();
  fx.time = 1000;
  fx.setFighters(new Map([["foe", place]]), undefined, unseen);
  const at = fx.follow("foe");
  // Every screen that draws them asks where they are.
  at();
  playHit(scene, "", HIT.x, HIT.y, 0x88aaff, false, ability.id, at);
  if (ability.kind === "beam")
    playBeam(
      scene,
      ability,
      FROM.x,
      FROM.y,
      HIT.x - 24,
      HIT.y,
      0x88aaff,
      false,
    );
  if (hides) unseen.add("foe");
  // Along a beam as well as off it: it only stretches.
  place.x += way;
  place.y += way;
  for (const all of [outlines, lines, ellipses, arcs]) all.length = 0;
  runHeld();
  return structuredClone([...outlines, ...lines, ...ellipses, ...arcs]);
}

/** Those that go with whom they hit, while this screen shows them. */
const FOLLOWS = ["sticky-mochi", "third-eye-ray", "focus-shot"];

describe("a blow on an enemy who hides", () => {
  it.each(MOVES.map((a) => [a.id, a] as const))(
    "%s never tells which way they went",
    (_id, ability) =>
      expect(drawnAfter(ability, 90)).toEqual(drawnAfter(ability, -90)),
  );
  it.each(FOLLOWS)("%s goes with one who does not hide", (id) => {
    const move = MOVES.find((a) => a.id === id)!;
    expect(drawnAfter(move, 90, false)).not.toEqual(
      drawnAfter(move, -90, false),
    );
  });
});
