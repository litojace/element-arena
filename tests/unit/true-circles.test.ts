import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  type Ability,
  type CharacterId,
  type Zone,
} from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { effectKit } from "../../apps/client/src/skill-effects";
import { drawLeafStorm } from "../../apps/client/src/ultimate-fx/leaf-storm";
import { fakeScene } from "./ultimate-scene";
import { AT, LOOKS, shotAt } from "./skill-stage";

/*
 * Fights hit in true circles, so a mark that is flatter than it is wide leaves
 * out people straight above and below who are hit all the same (26 Dec: by up
 * to 56 px). Every champion's move is drawn here, and each round as wide as
 * something it hits has to be as high too.
 */
/** Every distance at which this move hits, pulls, shoves or helps, round it. */
const reachesOf = (a: Ability) =>
  [
    a.radius,
    a.explosion,
    a.pop?.radius,
    a.burst?.radius,
    a.turret?.range,
    a.seed && a.seed.trigger + 24,
  ]
    // Smaller than this it is a shot's own size, not a place on the floor.
    .filter((r): r is number => !!r && r >= 50);

/** All it draws, from its warning to its end, thrown at AT from its left. */
function drawnOf(id: CharacterId, a: Ability, look: object) {
  const { scene, graphics, rounds, runFrame } = fakeScene({ held: true }),
    { color } = CHARACTERS[id],
    fx = Object.assign(fxFor(scene), look),
    shot = shotAt(0.04, 0.15, 0.3, 0.6),
    from = { x: AT.x - 180, y: AT.y },
    // A storm's zones are its bolts.
    hits = a.kind === "storm" ? a.explosion : a.radius,
    zone = {
      ...{ id: 9, owner: "me", ability: a, ...AT, radius: hits, color },
      ...{ until: a.duration, born: 0, nextTick: 0 },
    } as unknown as Zone;
  for (const k of [0.3, 0.7, 1])
    effectKit.windup[a.id]?.(
      ...([graphics(), a, from.x, from.y, 0, AT.x, AT.y, color, k] as const),
      1000,
    );
  effectKit.cast[a.id]?.(scene, a, AT.x, AT.y, 0, color, shot);
  effectKit.impact[a.id]?.(scene, a, AT.x, AT.y, color, shot);
  for (const k of [0.1, 0.4, 0.7, 0.95]) {
    fx.time += 300;
    effectKit.zone[a.id]?.(graphics(), zone, k, fx.time);
    runFrame(60);
    if (a.kind === "cyclone")
      drawLeafStorm(scene, "me", AT.x, AT.y, [], a, 0.3, !!fx.reduced);
  }
  return rounds;
}

/** The rounds of these that mark a reach of `r`. */
const marksAt = (rounds: { wide: number; high: number }[], r: number) =>
  rounds.filter((o) => Math.abs(o.wide - r * 2) < 2);

const MOVES = (Object.keys(CHARACTERS) as CharacterId[]).flatMap((id) =>
  [CHARACTERS[id].basic, ...CHARACTERS[id].skills].map((a) => ({
    id,
    a,
    name: a.name,
    reaches: reachesOf(a),
  })),
);

describe.each(Object.entries(LOOKS))("with %s", (_name, look) => {
  it.each(MOVES.filter((m) => m.reaches.length))(
    "$name marks what it hits with a true circle",
    ({ id, a, reaches }) => {
      const rounds = drawnOf(id, a, look);
      for (const r of reaches)
        for (const { wide, high } of marksAt(rounds, r))
          expect(high, `${r} px out`).toBeCloseTo(wide, 1);
    },
  );
});

it("sees every such mark: a move whose ring it missed would always pass", () => {
  const unseen = MOVES.filter(({ id, a, reaches }) => {
    const rounds = drawnOf(id, a, {});
    return reaches.length && !reaches.some((r) => marksAt(rounds, r).length);
  });
  expect(unseen.map((m) => m.a.id).sort()).toEqual(
    [
      // Marked by a cord, a wave, leaves: no ring round them.
      ...["gill-siphon", "live-wire", "riptide-wave", "lazy-swap"],
      // Its shore of stones, which stands out past the water's ring.
      "warm-spring",
    ].sort(),
  );
});
