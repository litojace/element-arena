/**
 * Reel 1: the last seconds of a real round of four, then all 18.
 *
 * The round is the one that was filmed, not one played now: it was bots', and
 * bots learn new things (healing zones, 27 Dec), so its seed plays another
 * round today. roster-last-round.json is the kept fight (`kept-fights/1-roster/`
 * on the pictures branch), each tick as the number of shots in the air, then
 * x, y and health of each fighter. Another round filmed: write it anew.
 */
import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  MODE_SIZE,
  maxHealth,
  type CharacterId,
} from "../../packages/shared/src/index";
import { inPicture, track } from "../../scripts/instagram/reels-2-0/camera";
import { ROWS } from "../../scripts/instagram/reels-2-0/lineup-layout";
import { OPENS } from "../../scripts/instagram/reels-2-0/openings";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { ROUND } from "../../scripts/instagram/reels-2-0/roster-fights";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";
import { roundOf } from "../../scripts/instagram/reels-2-0/tools/last-standing-search";
import round from "./roster-last-round.json";

/** The filmed round, a tick at a time. */
const TICKS = round.ticks.map(([shots, ...rest]) => ({
  shots,
  fighters: round.fighters.map(([id, champion], i) => {
    const [x, y, hp] = rest.slice(3 * i);
    return { id, champion: champion as CharacterId, x, y, hp };
  }),
}));

describe("roster-last", () => {
  const scene = SCENES["roster-last"];
  /** Seconds after the opening. */
  const at = (i: number) => (i - scene.warm) / FPS - OPENS;
  const frame = (s: number) => Math.round((s + OPENS) * FPS) + scene.warm;
  const bunny = (s: number) =>
    TICKS[frame(s)].fighters.find((p) => p.id === "me")!;
  /** The bunny's share of its health, in percent. */
  const left = (s: number) => {
    const me = bunny(s);
    return Math.round(
      (100 * me.hp) / maxHealth(me.champion, "ffa", MODE_SIZE.ffa),
    );
  };

  it("is the round its seed plays: nobody chosen, placed or told what to do", () => {
    const found = roundOf(scene.seed!);
    const { fighters, ...battle } = scene.battle;
    expect(fighters.map(([, champion]) => champion)).toEqual(
      found.fighters.map(([, champion]) => champion),
    );
    expect(battle).toEqual({
      kind: found.kind,
      mode: found.mode,
      arena: found.arena,
      floors: found.floors,
    });
    expect(scene.cues).toEqual([]);
    expect(scene.script ?? scene.health ?? scene.roam).toBeUndefined();
  });

  it("shows the bunny as the player's own", () => {
    expect(bunny(0).champion).toBe("astrabun");
    expect(round.fighters.map(([, champion]) => champion).toSorted()).toEqual(
      scene.battle.fighters.map(([, champion]) => champion).toSorted(),
    );
  });

  it("knocks out the three others when the Reel says so", () => {
    const outs = TICKS.flatMap(({ fighters }, i) =>
      fighters
        .filter(
          (p) =>
            p.hp <= 0 &&
            TICKS[i - 1]?.fighters.some((q) => q.id === p.id && q.hp > 0),
        )
        .map((p) => ({ who: p.id, at: at(i) })),
    );
    expect(outs.map(({ who }) => who)).toEqual(ROUND.outs.map((o) => o.who));
    outs.forEach((out, i) =>
      expect(Math.abs(out.at - ROUND.outs[i].at)).toBeLessThan(1.5 / FPS),
    );
  });

  it("has the health the words and the story say", () => {
    expect(left(ROUND.sliver + 0.1)).toBe(3);
    expect(left(ROUND.lance - 0.1)).toBe(28);
    expect(left(ROUND.lance + 0.1)).toBe(6);
    expect(left(ROUND.outs[2].at + 1)).toBe(6);
  });

  it("leaves no shot hanging in the air once it is won", () => {
    const won = frame(ROUND.outs[2].at);
    expect(TICKS[won - 3].shots).toBeGreaterThan(0);
    for (const { shots } of TICKS.slice(won + 2)) expect(shots).toBe(0);
  });

  it("keeps the bunny in the middle of the picture all through", () => {
    const where = TICKS.map(({ fighters }) =>
      fighters.map((p) => ({ ...p, alive: p.hp > 0, boss: false })),
    );
    expect(where).toHaveLength(scene.warm + scene.seconds * FPS);
    const shots = track(scene, where);
    for (let i = scene.warm; i < where.length; i++) {
      const me = where[i].find((s) => s.id === "me")!;
      const seen = inPicture(me, shots[i], scene.camera);
      expect(seen.x, `${at(i)} s`).toBeGreaterThan(0.18);
      expect(seen.x, `${at(i)} s`).toBeLessThan(0.82);
      expect(seen.y, `${at(i)} s`).toBeGreaterThan(0.22);
      expect(seen.y, `${at(i)} s`).toBeLessThan(0.8);
    }
  });
});

it("shows all 18 once", () => {
  expect(ROWS.flat().toSorted()).toEqual(Object.keys(CHARACTERS).toSorted());
});
