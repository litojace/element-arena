/** A Reel's opening shows its first film and hands over without a jump
 * (openings.ts, opened.ts). */
import { describe, expect, it } from "vitest";
import {
  OPENINGS,
  OPENING_FRAMES,
  openingFilm,
} from "../../scripts/instagram/reels-2-0/openings";
import { SONGS, beatFrames } from "../../scripts/instagram/reels-2-0/beats";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { PLAZA_SCENES } from "../../scripts/instagram/reels-2-0/plaza-scenes";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";
import {
  openedEarly,
  type Fight,
} from "../../scripts/instagram/reels-2-0/scripted";
import { opened as putInFront } from "../../scripts/instagram/reels-2-0/opened";
import { cutsOf } from "../../scripts/instagram/reels-2-0/timing";
import { EDITS } from "../../scripts/instagram/reels-2-0/trials";
import { PYRANDA_FIGHTS } from "../../scripts/instagram/reels-2-0/pyranda-fights";

const sceneOf = (film: string) => SCENES[film] ?? PLAZA_SCENES[film];
const opened = Object.entries(EDITS).filter(([, reel]) => reel.opening);

describe.each(opened)("the opening of %s", (name, reel) => {
  const [opening, first] = cutsOf(reel);

  it("goes on in the very next frame of its film", () => {
    expect(opening).toMatchObject({
      film: openingFilm(name),
      frames: OPENING_FRAMES,
    });
    expect(first).toMatchObject({
      film: reel.opening!.film,
      from: (reel.opening!.from ?? 0) + OPENING_FRAMES,
      fade: 0,
    });
  });

  it("leaves the first blow on a bar of the song", () => {
    const { track, from } = reel.song;
    const blow =
      first.start + sceneOf(first.film).blow! * FPS - reel.shots[1].from * FPS;
    const bars =
      ((from - SONGS[track].first) * FPS + blow) / beatFrames(track) / 4;
    expect(
      Math.abs(bars - Math.round(bars)) * 4 * beatFrames(track),
    ).toBeLessThan(1);
  });

  it("says who it is in two short rows, and the Reel's own opening is the only one", () => {
    expect(reel.opening!.line.length).toBeLessThanOrEqual(2);
    for (const row of reel.opening!.line)
      expect(row.length).toBeLessThanOrEqual(24);
    expect(OPENINGS).not.toHaveProperty(name);
  });
});

it("moves a whole fight, and nothing else of it", () => {
  const fight = PYRANDA_FIGHTS["pyranda-storm"];
  const later = openedEarly(2, fight);
  expect(later.blow).toBe(fight.blow + 2);
  expect(later.seconds).toBe(fight.seconds + 2);
  expect(later.path[0]).toEqual([2, ...fight.path[0].slice(1)]);
  expect(later.actors[1].acts[0]).toEqual({
    ...fight.actors[1].acts[0],
    at: fight.actors[1].acts[0].at + 2,
  });
  expect(later.actors[1].starts).toEqual(fight.actors[1].starts);
});

it("moves the boss's attacks with its fight", () => {
  const boss = {
    boss: "grumblecrag",
    cue: { stands: [0, 0], attacks: [{ kind: "charge", lands: 1.4 }] },
  } as const;
  const fight = { ...PYRANDA_FIGHTS["pyranda-storm"], on: boss };
  expect(openedEarly(2, fight as unknown as Fight).on).toMatchObject({
    cue: { stands: [0, 0], attacks: [{ kind: "charge", lands: 3.4 }] },
  });
});

it("opens no Reel whose film has nothing before its first shot", () => {
  const [name, { opening, shots, ...reel }] = opened[0];
  const early = { ...reel, shots: [{ ...shots[1], from: 1 }] };
  expect(() => putInFront(name, early, opening!)).toThrow(/no opening before/);
});
