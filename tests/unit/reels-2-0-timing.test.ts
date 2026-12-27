import { describe, expect, it } from "vitest";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { CHAMPION_REELS } from "../../scripts/instagram/reels-2-0/champion-reels";
import { WARM_UP } from "../../scripts/instagram/reels-2-0/scene";
import { REELS } from "../../scripts/instagram/reels-2-0/reels";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";
import {
  END,
  FADE_FRAMES,
  cutsOf,
  framesOf,
} from "../../scripts/instagram/reels-2-0/timing";

/** The seconds a Reel may run, where not 18: seven bosses need more, and so
 * do a champion's whole kit and the five corners of the Plaza. A real round
 * ends when it ends. */
const LONGEST: Record<string, number> = {
  "1-roster": 18.5,
  "2-raid-bosses": 25,
  "3-pyranda": 22,
  "4-plaza": 22.5,
  "5-terradon": 22,
  "6-sunbara": 22,
};

describe.each(Object.entries(REELS))("Reel %s", (name, reel) => {
  const cuts = cutsOf(reel);

  it("runs 10 seconds to its longest and ends on its end card", () => {
    const seconds = framesOf(cuts) / FPS;
    expect(seconds).toBeGreaterThanOrEqual(10);
    expect(seconds).toBeLessThanOrEqual(LONGEST[name] ?? 18);
    expect(cuts.at(-1)!.film).toBe(END);
  });

  it("joins its shots with no gap, overlapping only by a crossfade", () => {
    expect(cuts[0]).toMatchObject({ start: 0, fade: 0 });
    cuts.slice(1).forEach((cut, i) => {
      expect(cut.start + cut.fade).toBe(cuts[i].start + cuts[i].frames);
      expect([0, FADE_FRAMES]).toContain(cut.fade);
    });
  });

  it("puts each game sound inside its shot", () => {
    for (const { shot, at, what } of reel.hits) {
      const cut = cuts.at(shot);
      expect(cut, what).toBeDefined();
      expect(at, what).toBeGreaterThanOrEqual(0);
      expect(at, what).toBeLessThan(cut!.frames);
    }
  });

  it("writes each line over shots it has", () => {
    for (const { on } of reel.lines) {
      expect(on[0]).toBeLessThanOrEqual(on[1]);
      expect(on[1]).toBeLessThan(reel.shots.length);
    }
  });
});

it("films each fight for as long as its Reel shows it", () => {
  for (const reel of Object.values(REELS))
    for (const { film, from, frames } of cutsOf(reel))
      if (SCENES[film])
        expect(
          Math.round(SCENES[film].seconds * FPS),
          film,
        ).toBeGreaterThanOrEqual(from + frames);
});

describe("the 2.0 Reels' fights", () => {
  it("are played long enough before their film for the client to show them", () => {
    for (const [name, { warm }] of Object.entries(SCENES))
      expect(warm, name).toBeGreaterThanOrEqual(WARM_UP);
  });

  it("show a champion's face: it stands above its foes, who are below", () => {
    const films = Object.values(CHAMPION_REELS).flatMap(({ shots }) =>
      shots.map(({ film }) => film).filter((film) => SCENES[film]),
    );
    for (const name of films) {
      const { battle } = SCENES[name];
      const [[, own], ...others] = battle.starts!;
      others.forEach(([, y], i) => {
        if (battle.sides![i + 1] !== battle.sides![0])
          expect(y, name).toBeGreaterThan(own);
      });
    }
  });
});
