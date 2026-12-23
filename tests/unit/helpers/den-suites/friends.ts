// Friends come in while the eight live in a den (docs/den-keepers.md,
// "Friends come in"): whoever is behind them now comes out, and soon.
import { expect, it } from "vitest";
import {
  behindFighters,
  feetShow,
} from "../../../../apps/client/src/story/den-keepers/sight";
import type { BodyId } from "../../../../apps/client/src/story/den-keepers/who";
import { live, SIGHTS, worldIn, type Den } from "../den-lives";

/** More of one than this behind the fighters, as measured here, is out of sight. */
const HIDDEN = 0.65;
const COME_IN = 9000;
const SIZES = ["667x375", "844x390", "852x393", "1024x768", "1440x900"];

export function friendsComeIn(den: Den) {
  it(`${den}: whoever is behind the friends who come in is out in sight again`, () => {
    let hidden = 0,
      late = 0,
      never = 0,
      onAHead = 0;
    for (const size of SIZES)
      for (const fighters of [2, 3, 4])
        for (const seed of [7919, 15838, 23757]) {
          const world = worldIn(den, `${size}/1`, seed),
            sight = SIGHTS[`${size}/${fighters}`],
            unseen = () =>
              world
                .places()
                .filter(
                  ({ at, home, going }) =>
                    behindFighters(sight, (home ?? at).box) > HIDDEN || going,
                )
                .map((p) => p.id);
          const waiting = new Set<BodyId>();
          let soon = 0;
          live(
            world,
            99,
            (now) => {
              if (now < COME_IN) return;
              if (now === COME_IN) {
                for (const p of world.places())
                  if (behindFighters(sight, (p.home ?? p.at).box) > HIDDEN)
                    waiting.add(p.id);
                hidden += waiting.size;
              }
              const still = new Set(unseen());
              for (const id of [...waiting])
                if (!still.has(id)) waiting.delete(id);
              if (now === COME_IN + 30_000) soon = waiting.size;
            },
            0,
            undefined,
            { at: COME_IN, sight },
          );
          late += soon;
          never += waiting.size;
          onAHead += world
            .places()
            .filter(
              ({ at, going }) => !going && !feetShow(sight, at.feet),
            ).length;
        }
    expect(hidden).toBeGreaterThan(50);
    // Two at a time go, and the snail is slow.
    expect(late / hidden, "still behind them after 30 s").toBeLessThan(0.2);
    // On a tablet two heads leave a little less floor than four need.
    expect(never / hidden, "still behind them after 90 s").toBeLessThan(0.1);
    // Up on something with its feet behind a fighter, it stands on a head.
    expect(onAHead, "standing on a fighter's head after 90 s").toBeLessThan(4);
  });
}
