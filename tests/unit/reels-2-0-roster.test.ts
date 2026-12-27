/** Reel 1: the last seconds of a real round of four, then all 18. */
import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  MODE_SIZE,
  fullHealthOf,
  unpackSnapshot,
} from "../../packages/shared/src/index";
import { inPicture, track } from "../../scripts/instagram/reels-2-0/camera";
import { ROWS } from "../../scripts/instagram/reels-2-0/lineup-layout";
import { OPENS } from "../../scripts/instagram/reels-2-0/openings";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { ROUND } from "../../scripts/instagram/reels-2-0/roster-fights";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";
import { roundOf } from "../../scripts/instagram/reels-2-0/tools/last-standing-search";

describe("roster-last", () => {
  const scene = SCENES["roster-last"];
  const { snaps: packed, where } = play("roster-last", scene.seed!);
  const snaps = packed.map(unpackSnapshot);
  /** Seconds after the opening. */
  const at = (i: number) => (i - scene.warm) / FPS - OPENS;
  const frame = (s: number) => Math.round((s + OPENS) * FPS) + scene.warm;
  const bunny = (s: number) =>
    snaps[frame(s)].players.find((p) => p.id === "me")!;
  /** The bunny's share of its health, in percent. */
  const left = (s: number) => {
    const me = bunny(s);
    return Math.round((100 * me.hp) / fullHealthOf(me, "ffa", MODE_SIZE.ffa));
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
    expect(bunny(0).character).toBe("astrabun");
  });

  it("knocks out the three others when the Reel says so", () => {
    const outs = snaps.flatMap((snap, i) =>
      snap.players
        .filter(
          (p) =>
            p.hp <= 0 &&
            snaps[i - 1]?.players.some((q) => q.id === p.id && q.hp > 0),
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
    expect(snaps[won - 3].projectiles.length).toBeGreaterThan(0);
    for (const snap of snaps.slice(won + 2))
      expect(snap.projectiles).toEqual([]);
  });

  it("keeps the bunny in the middle of the picture all through", () => {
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
